#!/usr/bin/env python3
"""Gemini image try-on experiment for taban-gohar.
Model: gemini-3-pro-image-preview via api.gapgpt.ir/v1/chat/completions
Styles: dynamic-v3 (per-combo measured prompts), natural-v2, simple-prompt
Combos: model-0, model-1 x necklace-01, necklace-03
"""
import base64, json, re, subprocess, sys, time
from pathlib import Path

KEY = open('.gapgpt.apikey').read().strip()
BASE = 'https://api.gapgpt.ir/v1'
MODEL = 'gemini-3-pro-image-preview'
ROOT = Path('data/generated/gemini-3-pro-image-preview')
LOG = ROOT / 'experiment.log'

COMBOS = [
    ('model-0', 'data/models/model-0.jpg', 'necklace-01', 'data/prep/necklaces-jpg/necklace-01.jpg'),
    ('model-0', 'data/models/model-0.jpg', 'necklace-03', 'data/prep/necklaces-jpg/necklace-03.jpg'),
    ('model-1', 'data/models/model-1.jpg', 'necklace-01', 'data/prep/necklaces-jpg/necklace-01.jpg'),
    ('model-1', 'data/models/model-1.jpg', 'necklace-03', 'data/prep/necklaces-jpg/necklace-03.jpg'),
]

def log(msg):
    line = f"[{time.strftime('%H:%M:%S')}] {msg}"
    print(line, flush=True)
    with open(LOG, 'a') as f:
        f.write(line + '\n')

def b64uri(p):
    return 'data:image/jpeg;base64,' + base64.b64encode(open(p, 'rb').read()).decode()

def load_prompt(style, combo):
    m, _, n, _ = combo
    if style == 'dynamic-v3':
        t = (ROOT / style / f'{m}-x-{n}.prompt.md').read_text()
        if '## Prompt (sent to model)' in t:
            return t.split('## Prompt (sent to model)\n\n', 1)[1].strip()
        return t.strip()
    return (ROOT / style / 'PROMPT.md').read_text().strip()

def extract_image(msg):
    imgs = msg.get('images') or []
    for im in imgs:
        if isinstance(im, dict):
            u = (im.get('image_url') or {}).get('url') or im.get('url')
            if u:
                return u
        elif isinstance(im, str) and im.startswith('data:image'):
            return im
    c = msg.get('content')
    if isinstance(c, str):
        m = re.search(r'!\[[^\]]*\]\((https?://[^)\s]+|data:image/[^)\s]+)\)', c)
        if m:
            return m.group(1)
        if c.strip().startswith('data:image'):
            return c.strip()
    elif isinstance(c, list):
        for part in c:
            if isinstance(part, dict) and part.get('type') == 'image_url':
                return (part.get('image_url') or {}).get('url')
    return None

def call_api(prompt, model_img, neck_img):
    def payload(with_modalities):
        body = {
            'model': MODEL,
            'messages': [{'role': 'user', 'content': [
                {'type': 'text', 'text': prompt},
                {'type': 'image_url', 'image_url': {'url': b64uri(model_img)}},
                {'type': 'image_url', 'image_url': {'url': b64uri(neck_img)}},
            ]}],
        }
        if with_modalities:
            body['modalities'] = ['image', 'text']
        return json.dumps(body)

    for attempt, with_mod in enumerate([True, False], 1):
        r = subprocess.run(
            ['curl', '-s', '--max-time', '300', '-X', 'POST', f'{BASE}/chat/completions',
             '-H', f'Authorization: Bearer {KEY}', '-H', 'Content-Type: application/json',
             '-d', payload(with_mod)],
            capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
        except Exception as e:
            log(f'    json parse error: {e} raw={r.stdout[:200]}')
            return None, None
        if 'error' in d:
            msg_txt = str(d['error'].get('message', d['error']))[:200]
            log(f'    api error (attempt {attempt}, modalities={with_mod}): {msg_txt}')
            if 'modalities' in msg_txt or 'modality' in msg_txt or 'unknown parameter' in msg_txt.lower():
                continue  # retry without modalities
            return None, None
        break
    else:
        return None, None

    choice = (d.get('choices') or [{}])[0]
    msg = choice.get('message') or {}
    usage = d.get('usage')
    url = extract_image(msg)
    if not url:
        content = msg.get('content')
        log(f'    no image in response. content type={type(content).__name__}, keys={list(msg.keys())}')
        if isinstance(content, str):
            log(f'    content head: {content[:300]}')
        return None, usage
    return url, usage

def save_image(url, out_path):
    if url.startswith('data:image'):
        b64 = url.split(',', 1)[1]
        Path(out_path).write_bytes(base64.b64decode(b64))
        return True
    r = subprocess.run(['curl', '-s', '--max-time', '120', '-o', str(out_path), url])
    return r.returncode == 0 and Path(out_path).stat().st_size > 1000

def main(styles, combos):
    for style in styles:
        log(f'=== style: {style} ===')
        out_dir = ROOT / style
        out_dir.mkdir(parents=True, exist_ok=True)
        for combo in combos:
            m, m_img, n, n_img = combo
            out = out_dir / f'{m}-x-{n}.png'
            if out.exists() and out.stat().st_size > 1000:
                log(f'  SKIP {m} x {n} (exists)')
                continue
            prompt = load_prompt(style, combo)
            log(f'  GEN  {m} x {n} ...')
            url, usage = call_api(prompt, m_img, n_img)
            if url and save_image(url, out):
                u = usage.get('total_tokens') if usage else '?'
                log(f'  DONE {m} x {n} -> {out} (tokens={u}, {out.stat().st_size//1024}KB)')
            else:
                log(f'  FAIL {m} x {n}')
            time.sleep(3)

if __name__ == '__main__':
    styles = sys.argv[1].split(',') if len(sys.argv) > 1 else ['dynamic-v3', 'natural-v2', 'simple-prompt']
    combos = COMBOS
    if len(sys.argv) > 2:
        want = set(sys.argv[2].split(','))
        combos = [c for c in COMBOS if f'{c[0]}-x-{c[2]}' in want]
    main(styles, combos)
    log('=== end ===')
