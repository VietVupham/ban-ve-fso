"""Hồ sơ khác (vật liệu, RFI, RFA/RFC) -> data/hosokhac.json + chunk data/c/eh<key>_<n>.txt (12 trang/gói, như Thiết bị).
Dùng: python3 add_hosokhac.py <thư mục 09_HO_SO_KHAC đã stage>. Chạy lại được: tài liệu đã có (theo tên file) được giữ nguyên."""
import pymupdf,json,re,io,struct,hashlib,os,sys,subprocess,tempfile
from PIL import Image
R='/home/claude/ban-ve-fso'
root=sys.argv[1]
J=R+'/data/hosokhac.json'
D=json.load(open(J)) if os.path.exists(J) else {'docs':[],'pages':[]}
v=json.load(open(R+'/version.json'))
have={d['file'] for d in D['docs']}
def cat_of(rel):
    r=rel.replace('\\','/')
    if r.startswith('4-4'): return 'Vật liệu',('Đã duyệt' if 'DUY' in r.split('/')[1].upper() and 'KHONG' not in r.split('/')[1].upper() else 'Không duyệt'),''
    if r.startswith('4-5'): return 'RFI',('Gửi đi' if 'GUI' in r.split('/')[1].upper() else 'Phản hồi'),''
    if r.startswith('4-6'):
        p=r.split('/');return 'RFA / RFC',('Không duyệt' if 'KHONG' in p[1].upper() else 'Đã duyệt'),(p[2] if len(p)>3 else '')
    return 'Khác','',''
def ocr(im):
    try:
        with tempfile.NamedTemporaryFile(suffix='.png') as f:
            im.save(f.name);return ' '.join(subprocess.run(['tesseract',f.name,'-','-l','vie+eng','--psm','6'],capture_output=True,text=True,timeout=120).stdout.split())
    except Exception: return ''
n=max([int(d['key'][1:]) for d in D['docs']]+[0])
for dp,_,fs in os.walk(root):
    for fn in sorted(fs):
        if not fn.lower().endswith('.pdf'): continue
        if fn in have: continue
        rel=os.path.relpath(os.path.join(dp,fn),root);cat,sub,typ=cat_of(rel)
        try: d=pymupdf.open(os.path.join(dp,fn))
        except Exception as e: print('LỖI mở',fn,e);continue
        n+=1;key='h%03d'%n
        m=re.match(r'(\d{6})[. ]',fn);date='20%s-%s-%s'%(fn[:2],fn[2:4],fn[4:6]) if m else ''
        ref=re.search(r'(RF[ACI][.\w]*\d{3}[.\w]*)',fn);ref=ref.group(1) if ref else ''
        title=re.sub(r'^\d{6}[. ]\s*(FSO\.SOL\.BP2\.)?','',fn[:-4]).strip()
        ch={}
        for i,p in enumerate(d):
            t=' '.join(p.get_text().split())
            z=2000/p.rect.width;pix=p.get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
            if len(t)<40:t=ocr(im)
            b=io.BytesIO();im.save(b,'WEBP',quality=62,method=4);ch.setdefault(i//12,[]).append((i+1,b.getvalue()))
            D['pages'].append({'k':key,'p':i+1,'t':t[:6000]})
        for ci,bl in ch.items():
            data=struct.pack('<I',len(bl))+b''.join(struct.pack('<HI',p,len(x)) for p,x in bl)+b''.join(x for _,x in bl)
            k=f'eh{key}_{ci}'.replace('ehh','eh');k='e'+key+'_'+str(ci)
            open(f'{R}/data/c/{k}.txt','wb').write(data);v['h'][k]=hashlib.md5(data).hexdigest()[:8]
        D['docs'].append({'key':key,'cat':cat,'sub':sub,'sup':typ,'title':title,'ref':ref,'date':date,'np':len(d),'nh':cat,'lo':sub,'sp':typ,'file':fn})
        print(key,cat,sub,typ,fn[:70],len(d),'trang')
json.dump(D,open(J,'w'),ensure_ascii=False,separators=(',',':'))
json.dump(v,open(R+'/version.json','w'))
