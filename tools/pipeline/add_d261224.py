# Thêm bộ 261224 - Kết cấu hầm B2 cập nhật (Rev 21/12/2026)
import pymupdf,io,json,struct,hashlib,datetime
from PIL import Image
R='/home/claude/ban-ve-fso';K='261224'
SRC='/mnt/user-data/uploads/01. BP02/261224 - FSO-TKTC - B2 Structure Update/DRAWING/PDF/FSO-DD-ACO-ZZ-LZZ-M3-S-Construction Design_B2.pdf'
INFO=[(4,'02-104','02','MẶT BẰNG DẦM SÀN TẦNG HẦM 2 FLOOR FRAMING LAYOUT - BASEMENT 2','Mặt bằng dầm sàn'),
(5,'04-109','02','MẶT BẰNG BỐ TRÍ THÉP SÀN HẦM 2 - PHƯƠNG X - LỚP TRÊN','Thép sàn'),
(6,'04-110','01','MẶT BẰNG BỐ TRÍ THÉP SÀN HẦM 2 - PHƯƠNG Y - LỚP TRÊN','Thép sàn'),
(7,'04-111','01','MẶT BẰNG BỐ TRÍ THÉP SÀN HẦM 2 - PHƯƠNG X - LỚP DƯỚI','Thép sàn'),
(8,'04-112','01','MẶT BẰNG BỐ TRÍ THÉP SÀN HẦM 2 - PHƯƠNG Y - LỚP DƯỚI','Thép sàn'),
(9,'06-105','01','CHI TIẾT THÉP DẦM HẦM B2 - PHẦN 1','Chi tiết dầm'),
(10,'06-106','01','CHI TIẾT THÉP DẦM HẦM B2 - PHẦN 2','Chi tiết dầm'),
(11,'06-106A','01','CHI TIẾT THÉP DẦM HẦM B2 - PHẦN 3','Chi tiết dầm')]
d=pymupdf.open(SRC);pages=[];imgs=[]
for n,(pg,dw,rev,t,kind) in enumerate(INFO):
  p=d[pg-1];x=' | '.join(l.strip() for l in p.get_text().split('\n') if l.strip())[:600]
  pages.append({'k':K,'p':n+1,'dw':dw,'rev':rev,'rd':'21/12/2026','t':t,'kind':kind,'x':x,'lt':1})
  z=3600/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
  im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);b=io.BytesIO();im.save(b,'WEBP',quality=72,method=4);imgs.append((n+1,b.getvalue()))
D=json.load(open(f'{R}/data/design.json'));V=json.load(open(f'{R}/version.json'))
for c in range(0,len(imgs),8):
  ch=imgs[c:c+8];data=struct.pack('<I',len(ch))+b''.join(struct.pack('<HI',pg,len(b)) for pg,b in ch)+b''.join(b for _,b in ch)
  k=f'd{K}_{c//8}';open(f'{R}/data/c/{k}.txt','wb').write(data);V['h'][k]=hashlib.md5(data).hexdigest()[:8]
D['docs']=[x for x in D['docs'] if x['key']!=K];D['pages']=[x for x in D['pages'] if x['k']!=K]
D['docs'].insert(0,{'key':K,'date':'2026-12-24','title':'Kết cấu hầm B2 – cập nhật (B2 Structure Update)','sub':'Rev ngày 21/12/2026 · SOL gửi 24/12, IBST xác nhận KNCL 24/12, chờ Artelia phát hành · dầm sàn 02-104, thép sàn 04-109…112, thép dầm 06-105/106/106A','np':len(pages)})
D['pages']=pages+D['pages'];json.dump(D,open(f'{R}/data/design.json','w'),ensure_ascii=False)
V['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes');json.dump(V,open(f'{R}/version.json','w'));print(len(pages),'ok')
