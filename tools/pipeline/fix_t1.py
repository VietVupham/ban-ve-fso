import sys,re,json,math;sys.path.insert(0,'/home/claude/ban-ve-fso/tools')
import qr_batch as q
TIT={'LOP TREN-TC-X':'Thép tăng cường sàn tầng 1 · lớp trên · phương X','LOP TREN-TC-Y':'Thép tăng cường sàn tầng 1 · lớp trên · phương Y',
 'LOP DUOI-TC-X':'Thép tăng cường sàn tầng 1 · lớp dưới · phương X','LOP DUOI-TC-Y':'Thép tăng cường sàn tầng 1 · lớp dưới · phương Y',
 'LOP DUOI TC-Y':'Thép tăng cường sàn tầng 1 · lớp dưới · phương Y','CHAN KE':'Chân kê thép sàn tầng 1'}
def spread(P,k=5):
    if len(P)<=k:return P
    out=[min(P,key=lambda p:p[0])]
    while len(out)<k: out.append(max(P,key=lambda p:min(math.hypot(p[0]-o[0],p[1]-o[1]) for o in out)))
    return out
for path in sys.argv[1:]:
    s=open(path,encoding='utf8').read();a,b=q.find_D(s);D=json.loads(s[a:b])
    zp={}
    for m in D['members'].values():
        if m.get('plan')=='L1':
            for g in m.get('segs',[]): zp.setdefault(g['z'],[]).append((g['x'],g['y']))
    # 1) dầm HB2.3 theo Zone ghi trong tên
    for n,m in D['members'].items():
        zm=re.search(r'ZONE\s*(\d\.\d)',n)
        if zm and n.startswith('L1.HB2.3') and len(m['segs'])==2:
            lo=max(m['segs'],key=lambda g:g['y']);up=min(m['segs'],key=lambda g:g['y'])
            g=dict(lo if zm.group(1)=='2.2' else up);g['z']=zm.group(1);g['g']='Zone '+zm.group(1);m['segs']=[g]
    # 2) tem sàn TC / chân kê / đai dầm GC -> ghim rải trong Zone
    c=0
    for raw,v in D['tags'].items():
        if 'loc' in v:continue
        f=raw.split('/');
        if len(f)<10 or '1F' not in f[1].upper():continue
        mem=q.parse(raw)['member'];zs=re.findall(r'(?:ZONE|Z)\s*(\d\.\d)',f[1].upper()+' '+mem.upper())
        title=TIT.get(mem) or ('Đai dầm gia cường tầng 1' if 'DAI DAM GC' in mem else None)
        if not title or not zs:continue
        pts=[]
        for z in zs:
            for x,y in spread(zp.get(z,[]),5 if len(zs)==1 else 3):pts.append(dict(l='Zone '+z,x=x,y=y,g='Thép rải trong Zone '+z,z=z))
        if not pts:continue
        v['loc']=dict(p='L1',pts=pts,title=title,q='thép rải trong Zone '+' + '.join(zs)+' (các ghim chỉ là điểm đại diện trong zone, xem bản vẽ thép sàn tầng 1)',none='Chưa tìm thấy vị trí');c+=1
    s=s[:a]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+s[b:]
    open(path,'w',encoding='utf8').write(s);print(path,c)
