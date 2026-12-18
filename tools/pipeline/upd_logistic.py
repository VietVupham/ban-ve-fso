# Thay MB Logistic T1 bằng bản mới (REV02, 18/12/2026)
import pymupdf,os,json,hashlib,io,struct,subprocess,datetime,glob
from PIL import Image
R='/home/claude/ban-ve-fso'
P='/mnt/user-data/uploads/02. REV02/261218. MB LOGISTIC T1.pdf'
OLD=['8918405b06']
def key(n): return hashlib.md5(n.encode()).hexdigest()[:10]
bp=json.load(open(R+'/data/bptc.json')); v=json.load(open(R+'/version.json'))
for ok in OLD:
    bp['docs']=[x for x in bp['docs'] if x['key']!=ok]; bp['pages']=[x for x in bp['pages'] if x['k']!=ok]
    for f in glob.glob(f'{R}/data/c/b{ok}_*.txt'): os.remove(f)
    for hk in [h for h in v['h'] if h.startswith('b'+ok+'_')]: del v['h'][hk]
fn=os.path.basename(P);k=key(fn);d=pymupdf.open(P);n=len(d)
bp['docs'].append(dict(key=k,no='',rev='02',org='BP2',title='Mặt bằng bố trí công trường tầng 1 (Logistic) – Rev 02',cat='Tổ chức công trường',date='2026-12-18',file=fn,st='Đang trình'))
for i in range(n):
    t=d[i].get_text()
    if len(t.strip())<50:
        png=f'/tmp/lg_{i}.png';d[i].get_pixmap(dpi=200,colorspace=pymupdf.csGRAY).save(png)
        t=subprocess.run(['tesseract',png,'-','-l','vie+eng','--psm','3'],capture_output=True,text=True).stdout;os.remove(png)
    bp['pages'].append(dict(k=k,p=i+1,t=' | '.join(l.strip() for l in t.splitlines() if l.strip())))
land=d[0].rect.width>d[0].rect.height;W,Q=(3600,70) if land else (1800,60)
for c in range((n+11)//12):
    blobs=[]
    for i in range(c*12,min(n,c*12+12)):
        p=d[i];z=W/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB)
        im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);bb=io.BytesIO();im.save(bb,'WEBP',quality=Q,method=4);blobs.append((i+1,bb.getvalue()))
    head=struct.pack('<I',len(blobs))+b''.join(struct.pack('<HI',pg,len(x)) for pg,x in blobs)
    data=head+b''.join(x for _,x in blobs);open(f'{R}/data/c/b{k}_{c}.txt','wb').write(data)
    v['h'][f'b{k}_{c}']=hashlib.md5(data).hexdigest()[:8];print('chunk',k,c,len(data)//1024,'KB')
bp['docs'].sort(key=lambda x:(x['no'] or '999',x['date']))
json.dump(bp,open(R+'/data/bptc.json','w'),ensure_ascii=False,separators=(',',':'))
v['updated']=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(timespec='minutes')
json.dump(v,open(R+'/version.json','w'));print(len(bp['docs']),'docs',k)
