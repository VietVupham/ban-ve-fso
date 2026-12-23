import pymupdf,glob,io,json,struct,re,hashlib,datetime,collections
from PIL import Image
R='/home/claude/ban-ve-fso'
f=glob.glob('/mnt/user-data/uploads/1. VPM - QL dự án/02_SHOP/02_DUYET/SDW.STR/261219*')[0]
ocr={i:full for i,full,tb in json.load(open('/tmp/ocr016.json'))}
T={1:('Bìa / thông tin dự án','Bìa'),2:('Bìa có chữ ký TVGS – Tổng thầu','Bìa'),3:('DANH MỤC BẢN VẼ (có ghi chú tay của TVGS)','Danh mục bản vẽ'),
4:('GHI CHÚ CHUNG - TIẾNG ANH (GENERAL NOTES - EN)','Ghi chú chung'),5:('GHI CHÚ CHUNG - TIẾNG VIỆT (GENERAL NOTES - TV)','Ghi chú chung')}
for k in range(1,7): T[5+k]=(f'CHI TIẾT ĐIỂN HÌNH - 0{k} (TYPICAL DETAILS - 0{k})','Chi tiết điển hình')
T[12]=('MẶT BẰNG CHIA ZONE','Mặt bằng chia Zone'); T[13]=('MẶT BẰNG DẦM SÀN TẦNG 1','Mặt bằng dầm sàn')
beams=['L1.VB9.2','L1.HB3.4','L1.HB2.6->L1.HB3.2','L1.HB3.2->L1.HB3.3','L1.HB2.4->L1.HB2.5','L1.HB1.3','L1.HB1.3','L1.HB1.3','L1.HB2.3','L1.VB4.1->L1.VB4.3','L1.VB4.1->L1.VB4.3','L1.VB5.1','L1.VB5.2','L1.VB7.1->L1.VB7.3','L1.VB8.1','L1.VB8.2','L1.VB9.1','L1.HB26','L1.VB7.1','BB','L1.HB2.1','L1.HB1','L1.HB1.1','L1.VB1.1','L1.HB1.1A','L1.HB20.1','L1.VB3.2->L1.VB3.4','L1.VB3.2->L1.VB3.4','L1.HB20.2','L1.VB3.1','L1.VB1.3 - TRỤC PA','L1.HB2.3A','B4','CT3','L1.VB1.2->L1.VB1.4 - TRỤC PB']
assert len(beams)==35
for j,b in enumerate(beams): T[14+j]=('CHI TIẾT DẦM '+b,'Chi tiết dầm')
BOIL=re.compile(r'TEL|FAX|E - ?MAIL|APPROVAL|PHÊ DUYỆT|SCALE|DWG|DRAWN BY|THỰC HIỆN|REVISION|HIỆU CHỈNH|NGÀY HOÀN|DATE|CIVIL|SITE MANAGER|CHỈ HUY|ISSUED|LOẠI HỒ|ADDRESS|WEBSITE',re.I)
def clean(t):
    out=[];seen=set()
    for ln in t.split('\n'):
        ln=ln.strip()
        if len(ln)<3 or BOIL.search(ln) or re.fullmatch(r'[\d\s.,\-+/()xX°ØøaA@]+',ln): continue
        if ln in seen: continue
        seen.add(ln); out.append(ln)
    return ' | '.join(out)[:3000]
d=pymupdf.open(f); n=len(d); assert n==48
CUM='Thép dầm Zone 2.2 + 3.1 tầng 1 (STR.016)'
rows=[];imgs=[]
for i in range(n):
    pg=i+1; t,k=T[pg]
    rows.append({'id':f'S016d-{pg:02d}','doc':'016d','page':pg,'title':t,'cat':'Dầm','kind':k,'zones':['Zone 2','Zone 3'],'cum':CUM,'txt':clean(ocr[i]),'st':'Đã duyệt','rev':'A','dn':'016','ver':'d'})
    p=d[i]; z=3600/p.rect.width; pm=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
    im=Image.frombytes('RGB',(pm.width,pm.height),pm.samples); b=io.BytesIO(); im.save(b,'WEBP',quality=72,method=4); imgs.append((pg,b.getvalue()))
for c in range(0,n,8):
    ch=imgs[c:c+8]
    head=struct.pack('<I',len(ch))+b''.join(struct.pack('<HI',pg,len(b)) for pg,b in ch)
    open(f'{R}/data/c/s016d_{c//8}.txt','wb').write(head+b''.join(b for _,b in ch))
S=json.load(open(f'{R}/data/shop.json'))
S=[x for x in S if x['doc']!='016d']+rows
json.dump(S,open(f'{R}/data/shop.json','w'),ensure_ascii=False)
V=json.load(open(f'{R}/version.json'))
for c in range(0,n,8):
    k=f's016d_{c//8}'; V['h'][k]=hashlib.md5(open(f'{R}/data/c/{k}.txt','rb').read()).hexdigest()[:8]
V['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(V,open(f'{R}/version.json','w'))
print('ok',len(S))
