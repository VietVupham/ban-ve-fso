import re,json,glob,io,struct,hashlib,os,unicodedata,pymupdf
from PIL import Image,ImageDraw
src=open('build_shop2.py',encoding='utf8').read()
a=src.index('def nz');b=src.index("DOC={");exec(src[a:b])
a=src.index('def kind_of');b=src.index('rows=[];chunks')
exec(src[a:b])
R='/home/claude/ban-ve-fso';C=R+'/data/c/'
B="/mnt/user-data/uploads/07. QR tìm thép/4-2-2--DUYET/SDW.STR/"
NEW={'010d':(glob.glob(B+'261123*STR.009.A*')[0],'010','Sàn','Thép sàn Zone 3.1 + 3.2 hầm B1','A'),
     '015d':(glob.glob(B+'261123*STR.015*')[0],'015','Dầm','Thép dầm Zone 3.1 + 3.2 hầm B1 (STR.015)','')}
rows=json.load(open(R+'/data/shop.json')); rows=[r for r in rows if r['doc'] not in NEW]
v=json.load(open(R+'/version.json'))
for k in [k for k in v['h'] if re.match(r's(010d|015d)_',k)]: del v['h'][k]
def enc(im,q):
    bb=io.BytesIO();im.save(bb,'WEBP',quality=q,method=4);return bb.getvalue()
for doc,(f,dn,cat,cum,rev) in NEW.items():
    d=pymupdf.open(f);n=len(d);fi=0;chunks={}
    for i in range(n):
        j=json.load(open(f'ocr_s/{doc}_{i:03d}.json'));W,H=j['W'],j['H'];words=j['words']
        title=parse_title(j['tb']) if W>H else '';sh=sheet_of(j['tb']) if W>H else ''
        txt=re.sub(r'\s+',' ',' '.join(w[0] for w in words))[:6000]
        if W<=H:
            fi+=1;kind='Phiếu duyệt';title='Phiếu yêu cầu phê duyệt (Request for approval)' if fi==1 else 'Nhận xét hồ sơ của TVGS (Comment sheet)'
        else:
            nt=nz(j['tb'])
            if (i<=3 and 'DANH MUC' not in nz(title) and len(words)<40 and 'SOL' in nt) or (i<=3 and len(words)<25):
                kind='Bìa';title='Bìa / thông tin dự án'
            else:
                kind=kind_of(title) if title else 'Khác'
                if 'DANH MUC' in nz(j['tb'])[:400] and i<=5: kind='Danh mục bản vẽ';title=title or 'Danh mục bản vẽ'
                if not title: title=f'Trang {i+1}'
        z=set(re.findall(r'ZONE\s*(\d)',nz(title)));zn=['Zone '+x for x in sorted(z)] if z else ['Zone 3']
        hits=find_label(words) if W>H else []
        zz=3200/W if W>H else 1600/W
        pix=d[i].get_pixmap(matrix=pymupdf.Matrix(zz,zz),colorspace=pymupdf.csRGB);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
        if hits:
            dr=ImageDraw.Draw(im);k=zz*72/150
            for x0,y0,x1,y1 in hits: dr.rectangle([x0*k-8,y0*k-8,x1*k+8,y1*k+8],fill='white')
        chunks.setdefault((i)//8,[]).append((i+1,enc(im,62)))
        row=dict(id=f'S{dn}d-{i+1:02d}',doc=doc,page=i+1,title=title,cat=cat,kind=kind,zones=zn,cum=cum,txt=txt,st='Đã duyệt',dn=dn,ver='d')
        if rev: row['rev']=rev
        if hits: row['up']=1
        rows.append(row)
    for ci,bl in chunks.items():
        bl.sort();head=struct.pack('<I',len(bl))+b''.join(struct.pack('<HI',p,len(x)) for p,x in bl)
        data=head+b''.join(x for _,x in bl);k=f's{doc}_{ci}';open(f'{C}{k}.txt','wb').write(data);v['h'][k]=hashlib.md5(data).hexdigest()[:8]
    print(doc,n,'trang',flush=True)
for r in rows:
    if r['doc']=='010': r['st']='Đã có bản duyệt'
rows.sort(key=lambda r:(r['ver'],r['dn'],r['page']))
json.dump(rows,open(R+'/data/shop.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(v,open(R+'/version.json','w'))
