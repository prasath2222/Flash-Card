import json, re, os, time, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(ROOT, "index.html")
BACKUP_PATH = os.path.join(ROOT, "data", "backup_original_cards.json")
MAP_PATH = os.path.join(ROOT, "data", "hindi_devanagari_map.json")

with open(INDEX_PATH, "r", encoding="utf-8") as f:
    src = f.read()

def extract_json_var(text, var_name):
    m = re.search(rf'(const|var|let)\s+{re.escape(var_name)}\s*=\s*', text)
    if not m:
        raise RuntimeError(f"Could not find {var_name}")
    start = m.end()
    depth = 0
    in_str = False
    esc = False
    end_idx = None
    for i in range(start, len(text)):
        c = text[i]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        else:
            if c == '"':
                in_str = True
            elif c in "[{":
                depth += 1
            elif c in "]}":
                depth -= 1
                if depth == 0:
                    end_idx = i + 1
                    break
    assert end_idx is not None
    return start, end_idx, json.loads(text[start:end_idx])

SPLITS = [
    "split1DeckCards", "split2DeckCards", "split5DeckCards",
    "split6DeckCards", "split7DeckCards", "split8DeckCards"
]

# Hand-verified overrides for ultra-common words where exact Hindi spelling matters most for pronunciation
OVERRIDES = {
    "main": "मैं",
    "mein": "में",
    "hum": "हम",
    "tum": "तुम",
    "aap": "आप",
    "woh": "वो",
    "yeh": "यह",
    "hai": "है",
    "hain": "हैं",
    "tha": "था",
    "thi": "थी",
    "the": "थे",
    "ho": "हो",
    "hona": "होना",
    "karna": "करना",
    "dena": "देना",
    "lena": "लेना",
    "jaana": "जाना",
    "aana": "आना",
    "nahi": "नहीं",
    "nahin": "नहीं",
    "haan": "हाँ",
    "kya": "क्या",
    "kyun": "क्यों",
    "kaun": "कौन",
    "kab": "कब",
    "kahan": "कहाँ",
    "kaise": "कैसे",
    "kitna": "कितना",
    "kitni": "कितनी",
    "kitne": "कितने",
    "bhi": "भी",
    "aur": "और",
    "ya": "या",
    "par": "पर",
    "se": "से",
    "ko": "को",
    "ka": "का",
    "ki": "की",
    "ke": "के",
    "ne": "ने",
    "tak": "तक",
    "saath": "साथ",
    "bina": "बिना",
    "paas": "पास",
    "door": "दूर",
    "upar": "ऊपर",
    "neeche": "नीचे",
    "andar": "अंदर",
    "bahar": "बाहर",
    "pehle": "पहले",
    "baad": "बाद",
    "abhi": "अभी",
    "ab": "अब",
    "tab": "तब",
    "jab": "जब",
    "sab": "सब",
    "kuch": "कुछ",
    "koi": "कोई",
    "har": "हर",
    "ek": "एक",
    "do": "दो",
    "teen": "तीन",
    "chaar": "चार",
    "paanch": "पाँच",
    "chhe": "छह",
    "saat": "सात",
    "aath": "आठ",
    "nau": "नौ",
    "das": "दस",
    "sau": "सौ",
    "hazaar": "हज़ार",
    "laakh": "लाख",
    "shaanti": "शांति",
    "shanti": "शांति",
    "aman": "अमन",
    "sukoon": "सुकून",
    "ilzaam": "इल्ज़ाम",
    "dosh": "दोष",
    "qubool": "क़ुबूल",
    "kabool": "क़ुबूल",
    "manna": "मानना",
    "maanna": "मानना",
    "inkaar": "इनकार",
    "mukarna": "मुकरना",
    "shikayat": "शिकायत",
    "khushi": "ख़ुशी",
    "dukh": "दुख",
    "gham": "ग़म",
    "pyaar": "प्यार",
    "zindagi": "ज़िंदगी",
    "waqt": "वक़्त",
    "zaroorat": "ज़रूरत",
    "zaroori": "ज़रूरी",
    "zaroor": "ज़रूर",
    "kaafi": "काफ़ी",
    "zyaada": "ज़्यादा",
    "zyada": "ज़्यादा",
    "bohot": "बहुत",
    "bahut": "बहुत",
    "thoda": "थोड़ा",
    "thodi": "थोड़ी",
    "thode": "थोड़े",
    "achha": "अच्छा",
    "accha": "अच्छा",
    "bura": "बुरा",
    "bada": "बड़ा",
    "badi": "बड़ी",
    "bade": "बड़े",
    "chhota": "छोटा",
    "chhoti": "छोटी",
    "chhote": "छोटे",
    "saaf": "साफ़",
    "ganda": "गंदा",
    "sahi": "सही",
    "galat": "ग़लत",
    "theek": "ठीक",
    "thik": "ठीक",
    "log": "लोग",
    "cheez": "चीज़",
    "baat": "बात",
    "kaam": "काम",
    "naam": "नाम",
    "jagah": "जगह",
    "tarah": "तरह",
    "taraf": "तरफ़",
    "wajah": "वजह",
    "barbaadi": "बर्बादी",
    "fizool": "फ़िज़ूल",
    "kharchi": "ख़र्ची",
    "kachra": "कचरा",
    "kooda": "कूड़ा",
    "dropped": "",
    "in": "में",
    "hindi": "हिंदी",
}

existing_map = {}
if os.path.exists(MAP_PATH):
    try:
        with open(MAP_PATH, "r", encoding="utf-8") as f:
            existing_map = json.load(f)
    except Exception:
        existing_map = {}

def extract_hi_phrases(hi_str):
    # Return list of clean tokens (excluding sense labels like "1. Trash/debris:")
    parts = re.split(r'\s*\|\s*|\s*\/\s*(?=\d+\.)', hi_str or "")
    toks = []
    for p in parts:
        p = re.sub(r'^\d+\.\s*', '', p.strip())
        m = re.match(r'^([^:]+):\s*(.+)$', p)
        body = m.group(2) if m else p
        body = re.sub(r'\([^)]*\)', ' ', body)
        for w in re.findall(r"[a-zA-Z]+", body.lower()):
            toks.append(w)
    return toks

all_tokens = set()
split_data = {}
for sv in SPLITS:
    a, b, arr = extract_json_var(src, sv)
    split_data[sv] = (a, b, arr)
    for c in arr:
        hi = c.get("trans", {}).get("hi", "")
        for t in extract_hi_phrases(hi):
            all_tokens.add(t)

token_map = dict(existing_map)
token_map.update(OVERRIDES)
missing = sorted(t for t in all_tokens if t not in token_map)
print(f"Total unique tokens: {len(all_tokens)} | To transliterate: {len(missing)}")

def transliterate_batch(words):
    out = {}
    # Send one token per word separated by spaces; Google Input Tools handles word-by-word well when space-separated
    query = " ".join(words)
    url = "https://inputtools.google.com/request?text=" + urllib.parse.quote(query) + "&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    res = json.loads(urllib.request.urlopen(req, timeout=15).read().decode("utf-8"))
    if res and res[0] == "SUCCESS" and res[1]:
        dev_str = res[1][0][1][0]
        dev_words = dev_str.split()
        if len(dev_words) == len(words):
            for w, dw in zip(words, dev_words):
                out[w] = dw
            return out
    # Fallback individually if space-split count differed
    for w in words:
        try:
            u = "https://inputtools.google.com/request?text=" + urllib.parse.quote(w) + "&itc=hi-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8"
            r = json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=10).read().decode("utf-8"))
            if r and r[0] == "SUCCESS" and r[1] and r[1][0][1]:
                out[w] = r[1][0][1][0]
            else:
                out[w] = w
        except Exception:
            out[w] = w
    return out

BATCH = 20
for idx in range(0, len(missing), BATCH):
    chunk = missing[idx:idx+BATCH]
    try:
        res_chunk = transliterate_batch(chunk)
        token_map.update(res_chunk)
    except Exception as e:
        print("Batch retry:", idx, e)
        time.sleep(0.5)
        res_chunk = transliterate_batch(chunk)
        token_map.update(res_chunk)
    if (idx // BATCH) % 15 == 0:
        print(f"Progress: {min(idx+BATCH, len(missing))}/{len(missing)}")

# Re-apply overrides to guarantee preferred spelling
token_map.update(OVERRIDES)

os.makedirs(os.path.dirname(MAP_PATH), exist_ok=True)
with open(MAP_PATH, "w", encoding="utf-8") as f:
    json.dump(token_map, f, ensure_ascii=False, indent=2, sort_keys=True)
print(f"Saved {len(token_map)} Devanagari tokens to {MAP_PATH}")

def convert_hi_body_to_devanagari(body):
    # Remove parenthetical English hints like (carpenter), (spoken), (aasmaani -> keep Hindi inside parens if Hindi? Actually strip English explanations)
    # Replace word tokens with Devanagari while keeping / and - and , cleanly
    if "dropped in hindi" in body.lower():
        return ""
    body_clean = re.sub(r'\([^)]*\)', '', body).strip()
    def repl(m):
        w = m.group(0)
        lw = w.lower()
        return token_map.get(lw, w)
    dev = re.sub(r"[a-zA-Z]+", repl, body_clean)
    dev = re.sub(r'\s+', ' ', dev).strip()
    return dev

def convert_full_hi_field(hi_str):
    if not hi_str:
        return ""
    # Check if multi-sense
    if ("1." in hi_str and "2." in hi_str) or "|" in hi_str:
        parts = re.split(r'\s*\|\s*|\s*\/\s*(?=\d+\.)', hi_str)
        out_parts = []
        for i, p in enumerate(parts):
            p = p.strip()
            m = re.match(r'^(\d+\.\s*[^:]+:\s*)(.+)$', p)
            if m:
                prefix, body = m.group(1), m.group(2)
                out_parts.append(prefix + convert_hi_body_to_devanagari(body))
            else:
                m2 = re.match(r'^(\d+\.\s*)(.+)$', p)
                if m2:
                    out_parts.append(m2.group(1) + convert_hi_body_to_devanagari(m2.group(2)))
                else:
                    out_parts.append(convert_hi_body_to_devanagari(p))
        return " | ".join(out_parts)
    return convert_hi_body_to_devanagari(hi_str)

slices = []
updated_by_num = {}
for sv in SPLITS:
    a, b, arr = split_data[sv]
    for c in arr:
        hi = c.get("trans", {}).get("hi", "")
        dev = convert_full_hi_field(hi)
        c["hiDevanagari"] = dev
        updated_by_num[c["num"]] = dev
    slices.append((a, b, json.dumps(arr, ensure_ascii=False)))

slices.sort(key=lambda x: x[0], reverse=True)
new_src = src
for a, b, rep in slices:
    new_src = new_src[:a] + rep + new_src[b:]

with open(INDEX_PATH, "w", encoding="utf-8") as f:
    f.write(new_src)

if os.path.exists(BACKUP_PATH):
    with open(BACKUP_PATH, "r", encoding="utf-8") as f:
        backup = json.load(f)
    items = backup.values() if isinstance(backup, dict) else backup
    for c in items:
        n = c.get("num") or c.get("originalNum")
        if n in updated_by_num:
            c["hiDevanagari"] = updated_by_num[n]
    with open(BACKUP_PATH, "w", encoding="utf-8") as f:
        json.dump(backup, f, ensure_ascii=False, indent=2)

# Print verification samples
print("Samples:")
for num in (1, 2, 51, 76, 822, 977, 1094, 1095, 1096, 1262, 1365):
    print(f"  #{num}: {updated_by_num.get(num)}")
