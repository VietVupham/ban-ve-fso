# Thay bộ 261216 bằng bản đã phát hành 261218 (cùng Rev 14/12)
import pymupdf,io,json,struct,os,hashlib,datetime,glob
from PIL import Image
R='/home/claude/ban-ve-fso'
SRC='/mnt/user-data/uploads/01. BP02/261218 - FSO-TKTC - Level 1 (Update) (Đã phát hành)/Ket cau/PDF/FSO-DD-ACO-ZZ-LZZ-M3-S-Construction Design_Level 1.pdf'
OLD,K='261216','261218'
D=json.load(open(f'{R}/data/design.json'));V=json.load(open(f'{R}/version.json'))
old=[dict(p) for p in D['pages'] if p['k']==OLD]
d=pymupdf.open(SRC);assert len(d)==len(old),len(d)
pages=[];imgs=[]
for i,p0 in enumerate(old):
    p=d[i];p0['k']=K;t=' | '.join(l.strip() for l in p.get_text().split('\n') if l.strip())[:600]
    if t:p0['x']=t
    pages.append(p0);z=3600/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
    im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);b=io.BytesIO();im.save(b,'WEBP',quality=72,method=4);imgs.append((i+1,b.getvalue()))
for f in glob.glob(f'{R}/data/c/d{OLD}_*.txt'):os.remove(f)
for h in [h for h in V['h'] if h.startswith('d'+OLD+'_')]:del V['h'][h]
for c in range(0,len(imgs),8):
    ch=imgs[c:c+8];data=struct.pack('<I',len(ch))+b''.join(struct.pack('<HI',pg,len(b)) for pg,b in ch)+b''.join(b for _,b in ch)
    k=f'd{K}_{c//8}';open(f'{R}/data/c/{k}.txt','wb').write(data);V['h'][k]=hashlib.md5(data).hexdigest()[:8]
i=[j for j,x in enumerate(D['docs']) if x['key']==OLD][0]
D['docs'][i]={'key':K,'date':'2026-12-18','title':'Kết cấu tầng 1 – cập nhật 14/12 (Level 1 Update, đã phát hành)','sub':'Level 1 Update · Rev ngày 14/12/2026, phát hành chính thức 18/12/2026 (thư mục 261218, thay bản 261216) · kèm MB kiến trúc Podium L1 261217','np':len(pages)}
D['pages']=[x for x in D['pages'] if x['k']!=OLD]
j=next(n for n,x in enumerate(D['pages']) if x['k']=='261208');D['pages'][j:j]=pages
json.dump(D,open(f'{R}/data/design.json','w'),ensure_ascii=False)
V['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(V,open(f'{R}/version.json','w'));print(len(pages),'pages ok')
