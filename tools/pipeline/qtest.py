import sys,json,re
sys.path.insert(0,'/home/claude/ban-ve-fso/tools')
import qr_batch
from playwright.sync_api import sync_playwright
def load(p):
    s=open(p,encoding='utf8').read();i,k=qr_batch.find_D(s);return json.loads(s[i:k])
D=load('/home/claude/thep-qr-b1/index.html');O=load('/tmp/qr_before.html')
new=[t for t in D['tags'] if t not in O['tags']]
pick={}
for t in new:
    f=t.split('/');m=qr_batch.parse(t)['member'] if qr_batch.parse(t) else ''
    k='sanTC' if 'LOP' in m or 'CHAN' in m else 'dam1F' if m.startswith('L1.') else 'dai' if 'DAI' in t.upper() else 'other'
    pick.setdefault(k,t)
    if 'LOP TREN-TC-X' in m: pick.setdefault('lop',t)
    if m=='D2000': pick.setdefault('d2000',t)
print(pick)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':420,'height':900})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    pg.goto('file:///home/claude/thep-qr-b1/index.html');pg.wait_for_timeout(1500)
    for k,t in pick.items():
        pg.evaluate("t=>handleScan(t)",t);pg.wait_for_timeout(800)
        pl=pg.evaluate('[curPlan,(planView&&planView.segs.length)]');print('PLAN',k,pl);txt=pg.evaluate("document.body.innerText")[:600].replace('\n',' | ')
        pg.screenshot(path=f'/tmp/qt_{k}.png');print('==',k,t[-70:]);print(txt)
    print('ERR',errs[:5]);b.close()
