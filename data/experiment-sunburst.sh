#!/bin/bash
# Experiment: try-on generation for taban-gohar necklaces
# Model: gpt-image-2.6-sunburst (requested as chatgpt-image-2.6-sunburst, not in catalog)
# Prompt: data/prompts/gemini-prompt-necklaces-openai.md
# Combos: 3 models x 3 necklaces = 9

set -uo pipefail

API_KEY="$(cat .gapgpt.apikey)"
BASE_URL="https://api.gapgpt.ir/v1"
PROMPT_FILE="${PROMPT_FILE:-data/prompts/gemini-prompt-necklaces-openai.md}"
PROMPT="$(cat "$PROMPT_FILE")"

MODEL_REQUESTED="chatgpt-image-2.6-sunburst"
MODEL_FALLBACK="gpt-image-2.6-sunburst"
MODEL="$MODEL_REQUESTED"

OUT_DIR="${OUT_DIR:-data/generated/chatgpt-image-2.6-sunburst}"
LOG="$OUT_DIR/experiment.log"
mkdir -p "$OUT_DIR"

MODELS=("model-0" "model-1" "amie")
MODEL_IMGS=(
  "data/models/model-0.jpg"
  "data/models/model-1.jpg"
  "data/models/amie-model-black-diverse-mixed-curls-portrait-studio-editorial.jpg"
)
NECKLACES=("necklace-01" "necklace-02" "necklace-03")
NECK_IMGS=(
  "data/prep/necklaces-jpg/necklace-01.jpg"
  "data/prep/necklaces-jpg/necklace-02.jpg"
  "data/prep/necklaces-jpg/necklace-03.jpg"
)

log() { echo "[$(date '+%H:%M:%S')] $*" | tee -a "$LOG"; }

# quick sanity check of requested model name
check=$(curl -s --max-time 30 "$BASE_URL/models" -H "Authorization: Bearer $API_KEY" \
  | python3 -c "import json,sys; ids=[m['id'] for m in json.load(sys.stdin).get('data',[])]; print('requested' if '$MODEL_REQUESTED' in ids else ('fallback' if '$MODEL_FALLBACK' in ids else 'none'))")
if [ "$check" = "fallback" ]; then
  log "NOTE: $MODEL_REQUESTED not in catalog -> using $MODEL_FALLBACK"
  MODEL="$MODEL_FALLBACK"
fi

log "=== Experiment start | model=$MODEL ==="

for i in "${!MODELS[@]}"; do
  for j in "${!NECKLACES[@]}"; do
    m="${MODELS[$i]}"
    n="${NECKLACES[$j]}"
    out="$OUT_DIR/${m}-x-${n}.png"
    [ -s "$out" ] && { log "SKIP $m x $n (exists)"; continue; }

    log "GEN  $m x $n ..."
    resp=$(curl -s --max-time 300 -X POST "$BASE_URL/images/edits" \
      -H "Authorization: Bearer $API_KEY" \
      -F "model=$MODEL" \
      -F "prompt=$PROMPT" \
      -F "image[]=@${MODEL_IMGS[$i]}" \
      -F "image[]=@${NECK_IMGS[$j]}" \
      -F "size=1024x1024" \
      -F "n=1")

    parse=$(echo "$resp" | python3 -c "
import json,sys,base64
try:
    d=json.load(sys.stdin)
except Exception as e:
    print(f'ERROR parse {e}'); sys.exit(0)
item=(d.get('data') or [None])[0]
if not item:
    print(f'ERROR api {json.dumps(d)[:300]}'); sys.exit(0)
if item.get('b64_json'):
    open('$out','wb').write(base64.b64decode(item['b64_json']))
    print(f'OK {d.get(\"meta\",{}).get(\"usage\",{}).get(\"usd_spent\",\"?\")}')
elif item.get('url'):
    print(f'URL {item[\"url\"]} {d.get(\"meta\",{}).get(\"usage\",{}).get(\"usd_spent\",\"?\")}')
else:
    print(f'ERROR no-image {json.dumps(item)[:200]}')
" 2>&1) || true

    if [[ "$parse" == URL* ]]; then
      img_url=$(echo "$parse" | awk '{print $2}')
      usd=$(echo "$parse" | awk '{print $3}')
      curl -s --max-time 120 -o "$out" "$img_url"
      log "     OK downloaded (usd=$usd)"
    else
      log "     $parse"
    fi

    if [ -s "$out" ]; then
      log "DONE $m x $n -> $out ($(du -h "$out" | cut -f1))"
    else
      log "FAIL $m x $n"
    fi
    sleep 2
  done
done

log "=== Experiment end ==="
ls -la "$OUT_DIR"/*.png 2>/dev/null
