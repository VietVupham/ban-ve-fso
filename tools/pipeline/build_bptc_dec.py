import pymupdf,glob,os,re,json,hashlib,io,struct,subprocess,datetime,shutil
from PIL import Image
R='/home/claude/ban-ve-fso'
U='/mnt/user-data/uploads/CHUA DUYET/'
U2='/mnt/user-data/uploads/'
def key(name): return hashlib.md5(name.encode()).hexdigest()[:10]
DOCS=[
 (U+'4-3-1-20-- BPTCxử lý khuyết tật bê tông/261128. FSO.BP2.RFA.MOS.031.A  Biện pháp thi công xử lý khuyết tật bê tông.pdf','031','A','Biện pháp thi công xử lý khuyết tật bê tông','Hầm - Tổng thể','2026-11-28','Đang trình'),
 (U+'4-3-1-19-- BPTC bể nước/03. Đợt 2 REV01/261130. FSO.BP2.RFA.MOS.032.A Biện pháp thi công cốp pha vách bể nước PCCC.pdf','032','A','Biện pháp thi công cốp pha vách bể nước PCCC hầm B1 (đợt 2)','Cốp pha - Bê tông','2026-11-30','Đang trình'),
 (U+'4-3-1-22-- BPTC xử lý vết nứt/01. Rev01/261128. FSO.BP2.RFA.MOS.033.A Biện pháp thi công xử lý nứt.pdf','033','A','Biện pháp thi công xử lý vết nứt','Hầm - Tổng thể','2026-11-28','Đang trình'),
 (U+'4-3-1-24-- BPTC cột vuông cốp pha nhôm + gông hợp kim/261130.FSO.SOL.BP2.RFA.MOS.034 BPTC CỐP PHA CỘT (CF NHÔM + GÔNG HỢP KIM).pdf','034','','BPTC cốp pha cột vuông (cốp pha nhôm + gông hợp kim)','Cốp pha - Bê tông','2026-11-30','Đang trình'),
 (U+'4-3-1-23-- BPTC xử lý khuyết tật bê tông mặt ngoài dầm đỉnh tường vây/261128.FSO.SOL.BP2.RFA.MOS.035 BPTC XỬ LÝ KHUYẾT TẬT BÊ TÔNG MẶT NGOÀI DẦM ĐỈNH TƯỜNG VÂY.pdf','035','','BPTC xử lý khuyết tật bê tông mặt ngoài dầm đỉnh tường vây','Hầm - Tổng thể','2026-11-28','Đang trình'),
]
OLD=['369fb593c8','b0fe714cab','291d8966ba','3318064137']

bp=json.load(open(R+'/data/bptc.json')); v=json.load(open(R+'/version.json'))
# bỏ bản 029 cũ (31 trang) và chunk của nó
os.makedirs('ocr_b',exist_ok=True)
import glob as _g
for ok in OLD:
    bp['docs']=[x for x in bp['docs'] if x['key']!=ok]; bp['pages']=[x for x in bp['pages'] if x['k']!=ok]
    for f in _g.glob(f'{R}/data/c/b{ok}_*.txt'): os.remove(f)
    for hk in [h for h in v['h'] if h.startswith('b'+ok+'_')]: del v['h'][hk]

for path,no,rev,title,cat,date,stt in DOCS:
    fn=os.path.basename(path); k=key(fn); d=pymupdf.open(path); n=len(d)
    bp['docs']=[x for x in bp['docs'] if x['key']!=k]; bp['pages']=[x for x in bp['pages'] if x['k']!=k]
    bp['docs'].append(dict(key=k,no=no,rev=rev,org='BP2',title=title,cat=cat,date=date,file=fn,**({'st':stt} if stt else {})))
    for i in range(n):
        t=d[i].get_text()
        if len(t.strip())<50:
            o=f'ocr_b/{k}_{i:03d}.txt'
            if not os.path.exists(o):
                png=f'/tmp/ob_{k}_{i}.png'; d[i].get_pixmap(dpi=170,colorspace=pymupdf.csGRAY).save(png)
                open(o,'w').write(subprocess.run(['tesseract',png,'-','-l','vie+eng','--psm','3'],capture_output=True,text=True).stdout); os.remove(png)
            t=open(o).read()
        t=' | '.join(l.strip() for l in t.splitlines() if l.strip())
        bp['pages'].append(dict(k=k,p=i+1,t=t))
    land=d[0].rect.width>d[0].rect.height; W,Q=(2400,62) if land else (1800,60)
    for c in range((n+11)//12):
        blobs=[]
        for i in range(c*12,min(n,c*12+12)):
            p=d[i]; z=W/p.rect.width; pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
            im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples); bb=io.BytesIO(); im.save(bb,'WEBP',quality=Q,method=4); blobs.append((i+1,bb.getvalue()))
        head=struct.pack('<I',len(blobs))+b''.join(struct.pack('<HI',pg,len(x)) for pg,x in blobs)
        data=head+b''.join(x for _,x in blobs); open(f'{R}/data/c/b{k}_{c}.txt','wb').write(data)
        v['h'][f'b{k}_{c}']=hashlib.md5(data).hexdigest()[:8]
    print(no,title[:50],n,'trang')
bp['docs'].sort(key=lambda x:(x['no'] or '999',x['date']))
json.dump(bp,open(R+'/data/bptc.json','w'),ensure_ascii=False,separators=(',',':'))
v['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(v,open(R+'/version.json','w'));print(len(bp['docs']),'docs',len(bp['pages']),'pages')
