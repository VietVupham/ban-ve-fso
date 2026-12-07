import pandas as pd,json,hashlib,re,math
x=pd.read_excel('kho.ods',sheet_name=None,header=None,engine='odf')
b=x['BÁO CÁO TỒN KHO'].iloc[3:]
items={};order=[]
def clean(v):return '' if (v is None or (isinstance(v,float) and math.isnan(v))) else str(v).strip()
def num(v):
    try:q=float(v)
    except:return 0
    if math.isnan(q):return 0
    return int(q) if q==int(q) else round(q,2)
for _,r in b.iterrows():
    ten,ma=r[1],r[2]
    if pd.isna(ten) or pd.isna(ma):continue
    items[str(ma)]=dict(l=str(ma).split('.')[0],ma=str(ma),ten=clean(ten),dvt=clean(r[3]),n=0,x=0,m=[]);order.append(str(ma))
d=x['NHẬP DỮ LIỆU'].iloc[7:].copy();d.columns=['loai','ten','ma','dvt','pgn','nhap','xuat','ngay','sl','nhom','ghichu']
d=d[d.ten.notna()]
for _,r in d.iterrows():
    ma=str(r.ma)
    if ma not in items:
        items[ma]=dict(l=clean(r.loai),ma=ma,ten=clean(r.ten),dvt=clean(r.dvt),n=0,x=0,m=[]);order.append(ma)
    q=num(r.sl);it=items[ma];t='N' if r.nhap=='x' else 'X'
    it['n' if t=='N' else 'x']+=q
    it['m'].append([str(r.ngay)[:10],t,q,clean(r.nhom).replace('_',' '),clean(r.ghichu)[:80]])
out=[]
for ma in order:
    it=items[ma];it['t']=round(it['n']-it['x'],2)
    for k in('n','x','t'):
        if it[k]==int(it[k]):it[k]=int(it[k])
    it['m'].sort(key=lambda z:z[0],reverse=True);out.append(it)
last=max(m[0] for it in out for m in it['m'])
j=dict(updated=last,file='FSO_Sổ kho_30-11-2026',items=out)
s=json.dumps(j,ensure_ascii=False,separators=(',',':'))
R='/home/claude/ban-ve-fso'
open(R+'/data/sokho.json','w').write(s)
v=json.load(open(R+'/version.json'));v['h']['sokho']=hashlib.md5(s.encode()).hexdigest()[:8];json.dump(v,open(R+'/version.json','w'))
print(len(out),len(s)//1024,'KB',last,sum(1 for i in out if i['t']>0),[ (i['ten'],i['t']) for i in out if i['t']<0][:6])
