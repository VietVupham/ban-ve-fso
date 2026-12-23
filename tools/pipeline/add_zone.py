import pymupdf,os,json,hashlib,io,struct,datetime,glob
from PIL import Image
R='/home/claude/ban-ve-fso'; B='/mnt/user-data/uploads/1. VPM - QL dự án/03_BPTC/03_BAN_VE_MACH_NGUNG/'
ITEMS=[(B+'Hầm B2/261208. MB CHIA ZONE TẦNG HẦM B2.pdf','Mặt bằng chia Zone tầng hầm B2 (mạch ngừng)','2026-12-08'),
       (B+'Tầng 1/261210.MB CHIA ZONE T1 (CẬP NHẬT).pdf','Mặt bằng chia Zone tầng 1 – cập nhật (mạch ngừng)','2026-12-10')]
def key(n): return hashlib.md5(n.encode()).hexdigest()[:10]
bp=json.load(open(R+'/data/bptc.json')); v=json.load(open(R+'/version.json'))
for P,title,date in ITEMS:
    fn=os.path.basename(P);k=key(fn)
    bp['docs']=[x for x in bp['docs'] if x['key']!=k]; bp['pages']=[x for x in bp['pages'] if x['k']!=k]
    d=pymupdf.open(P);n=len(d)
    bp['docs'].append(dict(key=k,no='',rev='',org='BP2',title=title,cat='Cốp pha - Bê tông',date=date,file=fn,st='Đang trình'))
    for i in range(n): bp['pages'].append(dict(k=k,p=i+1,t=' | '.join(l.strip() for l in d[i].get_text().splitlines() if l.strip())))
    land=d[0].rect.width>d[0].rect.height;W,Q=(3600,70) if land else (1800,60)
    for c in range((n+11)//12):
        blobs=[]
        for i in range(c*12,min(n,c*12+12)):
            p=d[i];z=W/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
            im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);bb=io.BytesIO();im.save(bb,'WEBP',quality=Q,method=4);blobs.append((i+1,bb.getvalue()))
        head=struct.pack('<I',len(blobs))+b''.join(struct.pack('<HI',pg,len(x)) for pg,x in blobs)
        data=head+b''.join(x for _,x in blobs);open(f'{R}/data/c/b{k}_{c}.txt','wb').write(data)
        v['h'][f'b{k}_{c}']=hashlib.md5(data).hexdigest()[:8]
    print(k,title,n)
bp['docs'].sort(key=lambda x:(x['no'] or '999',x['date']))
json.dump(bp,open(R+'/data/bptc.json','w'),ensure_ascii=False,separators=(',',':'))
v['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(v,open(R+'/version.json','w'));print(len(bp['docs']),'docs')
