import pymupdf,io,json,struct,hashlib,datetime
from PIL import Image
R='/home/claude/ban-ve-fso';SRC='/mnt/user-data/uploads/01. BP02/FSO_Kien truc_L1_261218/FSO-BD-MHA-PD-LZZ-M3-A-PODIUM_L1.pdf';K='261218kt'
d=pymupdf.open(SRC);p=d[0];txt=' | '.join(l.strip() for l in p.get_text().split('\n') if l.strip())[:600]
pages=[{'k':K,'p':1,'dw':'AR-01_101','rev':'00','rd':'16/11/2026','t':'MẶT BẰNG TẦNG 1 LEVEL (1) FLOOR PLAN (KIẾN TRÚC – PODIUM)','kind':'Kiến trúc','x':txt,'lt':1}]
z=3600/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);b=io.BytesIO();im.save(b,'WEBP',quality=72,method=4);bb=b.getvalue()
data=struct.pack('<I',1)+struct.pack('<HI',1,len(bb))+bb;open(f'{R}/data/c/d{K}_0.txt','wb').write(data)
D=json.load(open(f'{R}/data/design.json'))
D['docs']=[x for x in D['docs'] if x['key']!=K];D['pages']=[x for x in D['pages'] if x['k']!=K]
D['docs'].insert(0,{'key':K,'date':'2026-12-18','title':'Kiến trúc tầng 1 – mặt bằng Podium L1 (tham chiếu)','sub':'MHA · Rev 00 16/11/2026, nhận 18/12 (thư mục FSO_Kien truc_L1_261218) · vùng giữa đang cập nhật thiết kế','np':1})
D['pages']=pages+D['pages'];json.dump(D,open(f'{R}/data/design.json','w'),ensure_ascii=False)
V=json.load(open(f'{R}/version.json'));V['h'][f'd{K}_0']=hashlib.md5(data).hexdigest()[:8]
V['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes');json.dump(V,open(f'{R}/version.json','w'));print('ok')
