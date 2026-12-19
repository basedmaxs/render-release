import json,re,sys,difflib
sys.path.insert(0,'/mnt/skills/plugins/ricksmatch/tools')
import timing
heard=json.load(open('t2/work/words.json')); ph=json.load(open('t2/work/phrases.json'))
script=open('work/script.txt',encoding='utf-8').read()
S=script.split()
def norm(t): return re.sub(r'[^a-z]','',t.lower())
# heard text -> letters with times (digits spoken as words)
hc=[];ht=[]
for h in heard:
    t=h['w']
    t=re.sub(r'\d+',lambda m:timing.id_words(int(m.group())),t)
    L=norm(t)
    if not L: continue
    n=len(L)
    for i,c in enumerate(L):
        hc.append(c); ht.append(h['s']+(h['e']-h['s'])*(i+0.5)/n)
sc=[];sw=[]
for wi,w in enumerate(S):
    for c in norm(w): sc.append(c); sw.append(wi)
A=''.join(hc);B=''.join(sc)
sm=difflib.SequenceMatcher(None,A,B,autojunk=False)
print('char match ratio',round(sm.ratio(),3))
tim=[None]*len(B)
for a,b,n in sm.get_matching_blocks():
    for k in range(n): tim[b+k]=ht[a+k]
# interpolate unmatched
idx=[i for i,t in enumerate(tim) if t is not None]
first,last=idx[0],idx[-1]
for i in range(len(tim)):
    if tim[i] is None:
        p=max([j for j in idx if j<i],default=None); q=min([j for j in idx if j>i],default=None)
        if p is None: tim[i]=0.0 if True else tim[q]
        elif q is None: tim[i]=tim[p]+0.05*(i-p)
        else: tim[i]=tim[p]+(tim[q]-tim[p])*(i-p)/(q-p)
# per script word
words=[]
for wi,w in enumerate(S):
    cs=[i for i in range(len(B)) if sw[i]==wi]
    s=tim[cs[0]]-0.03; e=tim[cs[-1]]+0.03
    words.append({'w':w,'s':max(0,s),'e':e})
# monotonic, no overlap, sane minimum
for i in range(len(words)):
    if i and words[i]['s']<words[i-1]['e']:
        mid=(words[i]['s']+words[i-1]['e'])/2; words[i-1]['e']=mid; words[i]['s']=mid
    if words[i]['e']<=words[i]['s']: words[i]['e']=words[i]['s']+0.08
D=ph['duration']
words[-1]['e']=min(words[-1]['e'],D)
for w in words:
    w['s']=round(w['s'],3); w['e']=round(w['e'],3); w['f']=int(round(w['s']*30))
phr=[];cur=[]
for w in words:
    cur.append(w)
    if re.search(r'[,.;:!?]$',w['w']): phr.append({'text':' '.join(x['w'] for x in cur),'s':cur[0]['s'],'e':cur[-1]['e']});cur=[]
if cur: phr.append({'text':' '.join(x['w'] for x in cur),'s':cur[0]['s'],'e':cur[-1]['e']})
json.dump(words,open('work/words.json','w'),indent=1,ensure_ascii=False)
ph['phrases']=phr; ph['source']='whisper (heard words) snapped to the script by letter alignment'
json.dump(ph,open('work/phrases.json','w'),indent=1,ensure_ascii=False)
timing.write_match('work/match.md',phr,words,'id',D)
print(len(words),'words; duration',D,'frames',int(round(D*30)))
for p in phr: print(f"{p['s']:6.2f}-{p['e']:6.2f} f{int(p['s']*30):4d}-{int(p['e']*30):4d} {p['text']}")
