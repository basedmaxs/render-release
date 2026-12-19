# Map Whisper's word times onto the exact script words (Whisper heard a few words wrong, and the prompt leaked the script tail at 0.0-0.46 s).
import json, re, sys
sys.path.insert(0, '.')
import timing
raw = json.load(open('work/words.whisper_raw.json'))
script = open('work/script.txt', encoding='utf-8').read().split()
# drop junk: leaked prompt (first 5), hallucinated gap words, mis-heard "Saat melongok keluar, emosinya"
drop = {'ketiga,@0.00','langkasang','petugas@0.46','mendadak@0.46','berhenti.@0.46','.ANSHA','I','volunteer.','màyoklñk','vei','Muli,','rumunan','emosi'}
def key(w): return f"{w['w']}@{w['s']:.2f}"
keep = []
for i, w in enumerate(raw):
    if i < 5: continue
    if w['w'] in ('.ANSHA', 'I', 'volunteer.', 'màyoklñk', 'vei', 'Muli,', 'rumunan', 'emosi'): continue
    keep.append(dict(w))
# merge the two-token mistakes
out = []; i = 0
while i < len(keep):
    w = keep[i]
    if w['w'] == 'Ali' and keep[i+1]['w'] == '-ali':
        out.append({'w': 'Alih-alih', 's': w['s'], 'e': keep[i+1]['e']}); i += 2; continue
    if w['w'] == 'memukul' and keep[i+1]['w'] == '-mukul':
        out.append({'w': 'memukul-mukul', 's': w['s'], 'e': keep[i+1]['e']}); i += 2; continue
    out.append(w); i += 1
words = out
# insert the corrected words by hand (times from the silence segments 8.59-9.60 and 9.85-12.96, and the first segment 0.30-2.81)
def at(name, s, e):
    return {'w': name, 's': s, 'e': e}
fixed = []
inserted = False
for w in words:
    if w['w'] == 'Renoh': fixed.append(at('Reno', 0.31, 0.60)); continue
    if w['w'] == 'makin' and not inserted:
        fixed += [at('Saat', 8.59, 8.82), at('melongok', 8.82, 9.22), at('keluar,', 9.22, 9.60), at('emosinya', 9.85, 10.28)]
        inserted = True
    if w['w'] == 'Pria': w['s'] = 15.05
    fixed.append(w)
# order by time, fix "makin" start, then check the 1:1 match with the script
fixed.sort(key=lambda w: w['s'])
for k, w in enumerate(fixed):
    if w['w'] == 'makin': w['s'] = 10.28
    if w['w'] == 'itu' and fixed[k-1]['w'] == 'Pria': w['s'] = max(w['s'], fixed[k-1]['s'] + 0.2)
norm = lambda t: re.sub(r'[^0-9a-z]', '', t.lower())
assert len(fixed) == len(script), (len(fixed), len(script))
bad = [(a['w'], b) for a, b in zip(fixed, script) if norm(a['w']) != norm(b)]
print('mismatch before snap:', bad)
for a, b in zip(fixed, script): a['w'] = b
for k, w in enumerate(fixed):          # ends: no overlap, never longer than the next start
    nxt = fixed[k+1]['s'] if k + 1 < len(fixed) else 57.8
    w['e'] = round(min(max(w['e'], w['s'] + 0.08), nxt), 3)
    w['s'] = round(w['s'], 3); w['f'] = int(round(w['s'] * 30))
assert all(fixed[k]['s'] <= fixed[k+1]['s'] for k in range(len(fixed)-1))
json.dump(fixed, open('work/words.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
# phrases + match.md the way timing.py does it
ph = json.load(open('work/phrases.json'))
phr = []; cur = []
for w in fixed:
    cur.append(w)
    if re.search(r'[,.;:!?]$', w['w']): phr.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']}); cur = []
if cur: phr.append({'text': ' '.join(x['w'] for x in cur), 's': cur[0]['s'], 'e': cur[-1]['e']})
ph['phrases'] = phr; ph['source'] = 'whisper (words snapped to the script by fixwords.py)'
json.dump(ph, open('work/phrases.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
timing.write_match('work/match.md', phr, fixed, 'id', ph['duration'])
for p in phr: print(f"{p['s']:6.2f}-{p['e']:6.2f}  {p['text']}")
print(len(fixed), 'words')
