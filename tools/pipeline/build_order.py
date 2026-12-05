import openpyxl,glob,re,json,os,io,struct,hashlib,pymupdf,collections,datetime
from PIL import Image
R='/home/claude/ban-ve-fso'; B='/mnt/user-data/uploads/1. VPM - QL dự án/04_DAT_HANG_THEP/'

from PIL import ImageDraw,ImageFont
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf';FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def fnt(sz,b=False): return ImageFont.truetype(FB if b else FR,sz)
def fm(x,d=1): return f"{x:,.{d}f}".replace(',','#').replace('.',',').replace('#','.')
def compose(o,pdf):
    p=pymupdf.open(pdf)[0]; clip=pymupdf.Rect(35,22,700,832); z=3.6
    pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),clip=clip,colorspace=pymupdf.csRGB); pl=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
    W,H=3200,2300; hh=230; im=Image.new('RGB',(W,H),'#ffffff'); d=ImageDraw.Draw(im)
    d.rectangle([0,0,W,hh],fill='#0f3a47')
    d.text((70,38),'MẶT BẰNG THEO DÕI ĐẶT HÀNG THÉP',font=fnt(60,True),fill='#9ddcee')
    d.text((70,118),f"{o['code']} · {o['title']}",font=fnt(84,True),fill='#ffffff')
    dt='/'.join(reversed(o.get('date','').split('-')))
    tx=f"Ngày đặt {dt}"; d.text((W-70-d.textlength(tx,font=fnt(60,True)),42),tx,font=fnt(60,True),fill='#ffffff')
    tx=f"{fm(o['kg'],0)} kg" if o.get('kg') else ''; d.text((W-70-d.textlength(tx,font=fnt(96,True)),110),tx,font=fnt(96,True),fill='#ffd166')
    ph=H-hh-165; sc=ph/pl.height; pl=pl.resize((int(pl.width*sc),ph),Image.LANCZOS)
    d.rectangle([48,hh+38,48+pl.width+4,hh+38+ph+4],outline='#164b59',width=4); im.paste(pl,(50,hh+40))
    X=50+pl.width+110; PW=W-X-60; y=hh+40
    d.text((X,y),'KÝ HIỆU',font=fnt(52,True),fill='#164b59'); y+=90
    for col,lab in (('#ff00ff',f"{o['code']} – đặt hàng đợt này"),('#ffee33','Chưa đặt hàng')):
        d.rectangle([X,y,X+150,y+54],fill=col,outline='#444',width=2); d.text((X+190,y-2),lab,font=fnt(56),fill='#111'); y+=95
    y+=30; d.line([X,y,X+PW,y],fill='#cfdde2',width=4); y+=40
    d.text((X,y),'KHỐI LƯỢNG ĐẶT HÀNG',font=fnt(52,True),fill='#164b59'); y+=90
    for r in o.get('sum',[]):
        tot=r['l'].startswith('TỔNG'); f=fnt(54,tot or not r['sub']); ind=60 if r['sub'] else 0
        if tot: d.rectangle([X-10,y-8,X+PW,y+74],fill='#e2f2fc')
        d.text((X+ind,y),r['l'].title() if not tot else r['l'],font=f,fill='#111'); t=fm(r['kg'])+' kg'; d.text((X+PW-d.textlength(t,font=f),y),t,font=f,fill='#0b2c35'); y+=84
    y+=20; d.line([X,y,X+PW,y],fill='#cfdde2',width=4); y+=40
    d.text((X,y),'THEO ĐƯỜNG KÍNH',font=fnt(52,True),fill='#164b59'); y+=90
    mx=max([r['kg'] for r in o.get('dia',[])] or [1]); bw=PW-560
    for r in o.get('dia',[]):
        d.text((X,y),f"Ø{r['d']}",font=fnt(52,True),fill='#111'); w=max(6,int(bw*r['kg']/mx))
        d.rectangle([X+170,y+8,X+170+w,y+58],fill='#2b8aa6'); t=fm(r['kg'],0)+' kg'; d.text((X+PW-d.textlength(t,font=fnt(50)),y),t,font=fnt(50),fill='#111'); y+=80
    d.text((50,H-80),'Mặt bằng dầm sàn hầm B1 · Tỉ lệ gốc 1:200 · Phóng to để xem tên cấu kiện',font=fnt(44),fill='#6a7d84')
    return im
orders=[]
DATES={'010':'2026-12-05','009':'2026-11-28','008':'2026-11-20'}
for d in sorted(glob.glob(B+'ĐH-*')):
    name=os.path.basename(d); m=re.match(r'ĐH-(\d+)\s*-\s*(.*)',name); no=m.group(1); title=m.group(2).strip()
    title=re.sub(r'(?i)zone','Zone',title).replace('1.2+2.1','1.2 + 2.1').replace(' Tầng',' – Tầng'); o=dict(id=no,code='ĐH-'+no,title=title[0].upper()+title[1:])
    pdfs=glob.glob(d+'/*THEO D*.pdf'); 
    if pdfs:
        dt=re.match(r'(\d{4})(\d{2})(\d{2})',os.path.basename(pdfs[0])); o['date']='-'.join(dt.groups()) if dt else ''
    if not o.get('date') and no in DATES: o['date']=DATES[no]
    if not o.get('date'):
        dw=[os.path.basename(x) for x in glob.glob(d+'/*.dwg')]
        for x in dw:
            mm=re.match(r'(\d{2})(\d{2})-',x)
            if mm: o['date']=f"2026-{mm.group(2)}-{mm.group(1)}"; break
    xs=[f for f in glob.glob(d+'/*.xlsx') if not os.path.basename(f).startswith('~')]
    if xs:
        ws=openpyxl.load_workbook(xs[0],data_only=True).worksheets[0]; rows=[]
        for r in ws.iter_rows(values_only=True):
            if r[1] and r[3]=='kg' and isinstance(r[4],(int,float)):
                rows.append(dict(l=str(r[1]).strip(),kg=round(float(r[4]),2),sub=r[0] is None and not str(r[1]).startswith('TỔNG')))
        o['sum']=rows; o['kg']=next((x['kg'] for x in rows if x['l'].startswith('TỔNG')),None)
        o['head']=ws['D1'].value if ws['D1'].value else ''
    xm=glob.glob(d+'/*.xlsm')
    if xm:
        wb=openpyxl.load_workbook(xm[0],data_only=True)
        dia=[]
        for r in wb['TKT_DCE'].iter_rows(min_row=1,max_row=60):
            for c in r:
                if isinstance(c.value,str):
                    mm=re.search(r'Ø(\d+): Tổng chiều dài ([\d.]+)\(m\), Tổng khối lượng: ([\d.]+)\(kg\)',c.value)
                    if mm: dia.append(dict(d=int(mm.group(1)),m=float(mm.group(2)),kg=float(mm.group(3))))
        o['dia']=dia
        mem=collections.OrderedDict()
        for r in wb['Input'].iter_rows(values_only=True):
            if isinstance(r[0],(int,float)) and r[1] and isinstance(r[3],(int,float)) and isinstance(r[4],(int,float)):
                mm=mem.setdefault(str(r[1]).strip(),[]); mm.append([str(r[2]),int(r[3]),int(r[4]),int(r[5] or 0)])
        o['mem']=[dict(ck=k,b=v,n=sum(x[2] for x in v),m=round(sum(x[2]*x[3] for x in v)/1000,1)) for k,v in mem.items()]
    if pdfs:
        k='o'+no; im=compose(o,pdfs[0]); bb=io.BytesIO(); im.save(bb,'WEBP',quality=80,method=4)
        blobs=[(1,bb.getvalue())]
        head=struct.pack('<I',1)+struct.pack('<HI',1,len(blobs[0][1]))
        data=head+blobs[0][1]; open(f'{R}/data/c/{k}_0.txt','wb').write(data)
        o['np']=1; o['h']=hashlib.md5(data).hexdigest()[:8]
    orders.append(o)
json.dump(orders,open(R+'/data/order.json','w'),ensure_ascii=False,separators=(',',':'))
for o in orders: print(o['code'],o['title'],o.get('date'),o.get('kg'),len(o.get('mem',[])),(o.get('dia') or [])[:2],o.get('np'),[(x['l'],x['kg']) for x in o['sum']])
