import pymupdf,glob,io,json,struct,re,os,hashlib,datetime
from PIL import Image
R='/home/claude/ban-ve-fso'; SRC='/mnt/user-data/uploads/01. BP02/261412 - Early Work B1_B4/PDF/'
META={ # file -> list of (dw,rev,rd,title,kind) per page
'FSO-CD-SPA-EL-DG-B1-22-211-B1 Earthing Layout.pdf':[('22-211','','11/12/2026','MẶT BẰNG NỐI ĐẤT TẦNG HẦM 1 BASEMENT 1 EARTHING LAYOUT (MEP)','Nối đất')],
'FSO-CD-SPA-EL-DG-B1-30-310 STANDARD DETAILS.pdf':[('30-310','','12/2026','CHI TIẾT ĐIỂN HÌNH – THÉP THOÁT SÉT Ø16 ÂM CỘT BÊ TÔNG (MEP)','Chi tiết điển hình')],
'FSO-CD-SPA-EL-DG-B1-30-311 STANDARD DETAILS.pdf':[('30-311','','12/2026','CHI TIẾT ĐIỂN HÌNH – HỘP KIỂM TRA / CỌC NỐI ĐẤT, LỖ MỞ THANG MÁY (MEP)','Chi tiết điển hình')],
'FSO-CD-SPA-ME-DG-B1-20-210 Openings Floor Layout.pdf':[
 ('20-210.1','','14/12/2026','MẶT BẰNG CÁC BỂ ÂM SÀN TẦNG HẦM 4 UNDERGROUND TANK BASEMENT 4 (MEP)','Lỗ mở sàn'),
 ('20-210.2','','14/12/2026','MẶT BẰNG LỖ MỞ SÀN TẦNG HẦM 4 BASEMENT 4 FLOOR OPENING (MEP)','Lỗ mở sàn'),
 ('20-211','','14/12/2026','MẶT BẰNG LỖ MỞ SÀN TẦNG HẦM 3 BASEMENT 3 FLOOR OPENING (MEP)','Lỗ mở sàn'),
 ('20-212','','14/12/2026','MẶT BẰNG LỖ MỞ SÀN TẦNG HẦM 2 BASEMENT 2 FLOOR OPENING (MEP)','Lỗ mở sàn'),
 ('20-213','','11/12/2026','MẶT BẰNG LỖ MỞ SÀN TẦNG HẦM 1 BASEMENT 1 FLOOR OPENING (MEP)','Lỗ mở sàn')],
'FSO-CD-SPA-ME-DG-B1-21-210 Openings Wall Layout.pdf':[
 ('21-210','','14/12/2026','MẶT BẰNG LỖ MỞ VÁCH TẦNG HẦM 4 BASEMENT 4 WALL OPENING (MEP)','Lỗ mở vách'),
 ('21-211','','14/12/2026','MẶT BẰNG LỖ MỞ VÁCH TẦNG HẦM 3 BASEMENT 3 WALL OPENING (MEP)','Lỗ mở vách'),
 ('21-212','','14/12/2026','MẶT BẰNG LỖ MỞ VÁCH TẦNG HẦM 2 BASEMENT 2 WALL OPENING (MEP)','Lỗ mở vách'),
 ('21-213','','11/12/2026','MẶT BẰNG LỖ MỞ VÁCH TẦNG HẦM 1 BASEMENT 1 WALL OPENING (MEP)','Lỗ mở vách')]}
K='261412'; pages=[]; imgs=[]
n=0
for f in sorted(META):
    d=pymupdf.open(SRC+f); assert len(d)==len(META[f]),f
    for i,(dw,rev,rd,t,kind) in enumerate(META[f]):
        n+=1; p=d[i]; txt=' | '.join(l.strip() for l in p.get_text().split('\n') if l.strip())[:600]
        pages.append({'k':K,'p':n,'dw':dw,'rev':rev,'rd':rd,'t':t,'kind':kind,'x':txt,'lt':1})
        z=3600/p.rect.width; pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
        im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples); b=io.BytesIO(); im.save(b,'WEBP',quality=72,method=4); imgs.append((n,b.getvalue()))
for c in range(0,len(imgs),8):
    ch=imgs[c:c+8]
    head=struct.pack('<I',len(ch))+b''.join(struct.pack('<HI',pg,len(b)) for pg,b in ch)
    open(f'{R}/data/c/d{K}_{c//8}.txt','wb').write(head+b''.join(b for _,b in ch))
D=json.load(open(f'{R}/data/design.json'))
D['docs']=[x for x in D['docs'] if x['key']!=K]; D['pages']=[x for x in D['pages'] if x['k']!=K]
D['docs'].insert(0,{'key':K,'date':'2026-12-19','title':'MEP Early Work hầm B1–B4 – lỗ mở sàn, lỗ mở vách, nối đất','sub':'Early Work MEP (D&B/Space Eng) · bản vẽ 11–14/12/2026, nhận 16/12, lưu 19/12 (thư mục 261412) · cần phối hợp lỗ mở với kết cấu','np':n})
D['pages']=pages+D['pages']
json.dump(D,open(f'{R}/data/design.json','w'),ensure_ascii=False)
V=json.load(open(f'{R}/version.json'))
for c in range(0,len(imgs),8):
    k=f'd{K}_{c//8}'; V['h'][k]=hashlib.md5(open(f'{R}/data/c/{k}.txt','rb').read()).hexdigest()[:8]
V['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(V,open(f'{R}/version.json','w'))
print(n,'pages ok')
