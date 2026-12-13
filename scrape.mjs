// Async market-research scraper for sites credited "ساخته شده در تابان گوهر"
// Node >= 18, no external deps. Reads data/websites.csv -> writes data/contacts.csv
import { readFileSync, writeFileSync } from 'node:fs';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

// ---------- CSV parsing (simple RFC4180-ish) ----------
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c === '\r') { /* skip */ }
      else field += c;
    }
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// ---------- helpers ----------
const FA_DIGITS = { '۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9' };
const toLatinDigits = s => s.replace(/[۰-۹٠-٩]/g, d => FA_DIGITS[d]);
const decodeEntities = html => html
  .replace(/&#x2F;/gi, '/')
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ');

// ---------- helpers ----------
import https from 'node:https';
import http from 'node:http';

// fetch that tolerates invalid/self-signed TLS certs (common on Iranian sites)
function fetchText(url, timeoutMs = 15000) {
  return new Promise(resolve => {
    const tryUrl = (u, redirects) => {
      const mod = u.startsWith('https') ? https : http;
      const req = mod.get(u, {
        headers: { 'User-Agent': UA, 'Accept-Language': 'fa,en;q=0.8', Accept: 'text/html,*/*' },
        rejectUnauthorized: false,
        timeout: timeoutMs,
      }, res => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
          res.resume();
          tryUrl(new URL(res.headers.location, u).toString(), redirects + 1);
          return;
        }
        const ct = res.headers['content-type'] || '';
        if (res.statusCode !== 200 || (ct && !/text\/html|application\/xhtml|text\/plain/.test(ct))) {
          res.resume(); resolve(null); return;
        }
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          let text = buf.toString('utf-8');
          if (/\uFFFD/.test(text)) { try { text = new TextDecoder('windows-1256').decode(buf); } catch { /* keep utf8 */ } }
          resolve({ url: u, text });
        });
      });
      req.on('timeout', () => { req.destroy(); resolve(null); });
      req.on('error', () => resolve(null));
    };
    try { tryUrl(url, 0); } catch { resolve(null); }
  });
}

function extractContacts(html) {
  const raw = decodeEntities(html);
  const found = { email: new Set(), phone: new Set(), instagram: new Set(), telegram: new Set(), whatsapp: new Set(), other: new Set() };

  // emails: mailto links + plain emails (filter placeholders/assets)
  for (const m of raw.matchAll(/mailto:([^"'\s<>?\\]+)/gi)) found.email.add(m[1].trim().toLowerCase());
  for (const m of raw.matchAll(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)) {
    const v = m[0].toLowerCase();
    if (/(example|sentry|wixpress|schema|yoursite|yourdomain|domain\.com|email\.com|@2x)/.test(v)) continue;
    if (/\.(png|jpe?g|gif|webp|svg|css|js|ico|woff2?)$/.test(v)) continue;
    found.email.add(v);
  }

  // phones: tel: links + Iranian patterns, normalized to +98XXXXXXXXXX
  const seenNums = new Set();
  const addPhone = (digits) => {
    let d = digits.replace(/^0098/, '').replace(/^98/, '');
    if (d.startsWith('0')) d = d.slice(1);
    // valid Iranian: mobile 9xxxxxxxxx (10), landline [1-8]x + 8 digits (10)
    if (/^9\d{9}$/.test(d) || /^[1-8]\d{9}$/.test(d)) {
      if (seenNums.has(d)) return;
      seenNums.add(d);
      found.phone.add('+98' + d);
    }
  };
  for (const m of raw.matchAll(/tel:([^"'\s<>]+)/gi)) addPhone(toLatinDigits(decodeURIComponent(m[1])).replace(/[^\d]/g, ''));
  const latin = toLatinDigits(raw.replace(/<[^>]+>/g, ' ').replace(/&(amp|nbsp|zwnj);/g, ' '));
  for (const m of latin.matchAll(/(?:\+98|0098|98|0)[\s\-\(]?(\d[\d\s\-]{8,14}\d)/g)) addPhone(m[1].replace(/[^\d]/g, ''));

  // socials
  const socialPats = [
    ['instagram', /(?:https?:)?\/\/(?:www\.)?instagram\.com\/([A-Za-z0-9_.]+)/g],
    ['telegram', /(?:https?:)?\/\/(?:www\.)?(?:t\.me|telegram\.me)\/(?:s\/)?([A-Za-z0-9_]+)/g],
    ['whatsapp', /(?:https?:)?\/\/(?:wa\.me|api\.whatsapp\.com\/send\?phone=)\/?(\+?\d+)/g],
    ['aparat', /(?:https?:)?\/\/(?:www\.)?aparat\.com\/([A-Za-z0-9_.-]+)/g],
    ['linkedin', /(?:https?:)?\/\/(?:www\.)?linkedin\.com\/(?:company|in)\/([A-Za-z0-9_.-]+)/g],
    ['youtube', /(?:https?:)?\/\/(?:www\.)?youtube\.com\/(?:@|channel\/|c\/)([A-Za-z0-9_.-]+)/g],
    ['x-twitter', /(?:https?:)?\/\/(?:www\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]+)/g],
    ['eitaa', /(?:https?:)?\/\/(?:www\.)?eitaa\.com\/([A-Za-z0-9_]+)/g],
    ['bale', /(?:https?:)?\/\/(?:www\.)?ble\.bale\.ai\/([A-Za-z0-9_.-]+)|(?:https?:)?\/\/web\.bale\.ai\/([A-Za-z0-9_.-]+)/g],
    ['rubika', /(?:https?:)?\/\/rubika\.ir\/([A-Za-z0-9_.-]+)/g],
  ];
  const bucketFor = t => ['instagram', 'telegram', 'whatsapp'].includes(t) ? t : 'other';
  for (const [type, re] of socialPats) {
    for (const m of raw.matchAll(re)) {
      const handle = (m[1] || m[2] || '').replace(/\/+$/, '');
      if (!handle || ['p', 'reel', 'explore', 'share', 'stories', 'watch'].includes(handle.toLowerCase())) continue;
      if (/\.(png|jpe?g|svg|php)$/i.test(handle)) continue;
      found[bucketFor(type)].add(`${type}: ${handle}`);
    }
  }

  return found;
}

// ---------- main ----------
const args = process.argv.slice(2);
const inCsv = args[0] || 'data/websites.csv';
const outCsv = args[1] || 'data/contacts.csv';
const concurrency = Number(args[2] || 8);

const rows = parseCsv(readFileSync(inCsv, 'utf8'));
const header = rows.shift();
const iDomain = header.indexOf('domain') >= 0 ? header.indexOf('domain') : 2;
const domains = [...new Set(rows.map(r => r[iDomain]).filter(Boolean))];
console.log(`Unique domains: ${domains.length}`);

const CONTACT_PATHS = ['', 'contact-us/', 'contact/', 'contact-us-2/', 'about-us/', 'about/'];
const records = []; // {domain, type, value, source}
const statusLog = [];

async function scrapeDomain(domain) {
  const bases = [`https://${domain}`, `http://${domain}`]; // https first, http fallback (http-only sites)
  let siteTitle = '';
  for (const path of CONTACT_PATHS) {
    let res = await fetchText(bases[0] + '/' + path);
    if (!res) res = await fetchText(bases[1] + '/' + path);
    if (!res) continue;
    const titleM = res.text.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (!siteTitle && titleM) siteTitle = decodeEntities(titleM[1]).trim().replace(/\s+/g, ' ').slice(0, 150);
    const c = extractContacts(res.text);
    for (const [type, set] of Object.entries(c)) for (const v of set) records.push({ domain, type, value: v, source: res.url });
    // homepage fetched -> that's enough for a first pass; contact pages add the rest
  }
  statusLog.push({ domain, title: siteTitle });
}

// concurrency pool
let idx = 0;
async function worker() {
  while (idx < domains.length) {
    const d = domains[idx++];
    process.stdout.write(`  [${idx}/${domains.length}] ${d}\n`);
    await scrapeDomain(d);
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));

// write contacts.csv
const csvEscape = v => /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
const seen = new Set();
const lines = ['domain,type,value,source_url'];
for (const r of records) {
  const key = r.domain + '|' + r.type + '|' + r.value;
  if (seen.has(key)) continue;
  seen.add(key);
  lines.push([r.domain, r.type, csvEscape(r.value), csvEscape(r.source)].join(','));
}
writeFileSync(outCsv, '\uFEFF' + lines.join('\n'), 'utf8');
writeFileSync('data/site_titles.csv', '\uFEFF' + ['domain,title', ...statusLog.map(s => `${csvEscape(s.domain)},${csvEscape(s.title)}`)].join('\n'), 'utf8');

const withEmail = new Set(records.filter(r => r.type === 'email').map(r => r.domain));
const withPhone = new Set(records.filter(r => r.type === 'phone').map(r => r.domain));
console.log(`\nDone: ${domains.length} domains scanned`);
console.log(`Contacts extracted: ${lines.length - 1} unique records`);
console.log(`Domains with email: ${withEmail.size}, with phone: ${withPhone.size}`);
const failed = domains.filter(d => !statusLog.find(s => s.domain === d) || !records.find(r => r.domain === d));
console.log(`Domains with no contacts found: ${failed.length}`);
if (failed.length) console.log('  -> ' + failed.join(', '));
