import pymupdf,glob,os,re,json,pickle,io,struct,hashlib,unicodedata,collections,sys
from PIL import Image
R='/home/claude/ban-ve-fso'
B="/mnt/user-data/uploads/07. QR tìm thép/4-2-2--DUYET/SDW.STR/"
def nz(s):
    s=unicodedata.normalize('NFD',s.replace('Đ','D').replace('đ','d'));return ''.join(c for c in s if unicodedata.category(c)!='Mn').upper()
DOC={'001':('Capping beam',['Chung'],'Thép dầm capping beam'),'003':('Bể nước PCCC',['Chung'],'Thép bể nước PCCC hầm B1'),
'004':('Cột - Vách',['Zone 2'],'Thép cột Zone 2.1 + 2.2 (hầm B3 lên tầng 1)'),'005':('Cột - Vách',['Zone 3'],'Thép cột Zone 3.1 + 3.2 (hầm B3 lên tầng 1)'),
'006':('Dầm',['Zone 2'],'Thép dầm Zone 2.1 + 2.2 hầm B1'),'007':('Dầm',['Zone 3'],'Thép dầm Zone 3.1 + 3.2 hầm B1'),
'007C':('Cẩu tháp',['Chung'],'Dầm giằng móng cẩu tháp CT1'),'008':('Cột - Vách',['Zone 1'],'Thép cột Zone 1.1 + 1.2 + 1.3 hầm B1'),
'009':('Sàn',['Zone 2'],'Thép sàn Zone 2.1 + 2.2 hầm B1'),'010':('Sàn',['Zone 3'],'Thép sàn Zone 3.1 + 3.2 hầm B1'),
'011':('Dầm',['Zone 1'],'Thép dầm Zone 1.1 + 1.2 + 1.3 hầm B1'),'012':('Sàn',['Zone 1'],'Thép sàn Zone 1.1 + 1.2 + 1.3 hầm B1')}
FILES={}
for f in glob.glob(B+'*.pdf'):
    c=re.search(r'STR\.(\d{3})',f).group(1)
    if 'CT1' in f:c='007C'
    if c!='007C': FILES[c]=f
REV={c:(re.search(r'STR\.\d{3}\.([A-C])\.',FILES[c]) or [None,''])[1] for c in FILES}
oldrows=json.load(open('old_shop/shop.json')); oldby=collections.defaultdict(dict)
for r in oldrows: oldby[r['doc']][r['page']]=r
mp=pickle.load(open('cmp/map.pkl','rb')) if os.path.exists('cmp/map.pkl') else {}
def kind_of(t):
    u=nz(t)
    if not u: return 'Khác'
    if 'DANH MUC' in u: return 'Danh mục bản vẽ'
    if 'DIEN HINH' in u or 'TYPICAL' in u: return 'Chi tiết điển hình'
    if 'CHIA ZONE' in u: return 'Mặt bằng chia Zone'
    if 'O NAM' in u or 'SAN NAM' in u or 'MU COT' in u: return 'Mũ cột (ô nấm)'
    if 'SHEAR WALL PLAN' in u: return 'Mặt bằng cột vách'
    if 'GHI CHU' in u or 'GENERAL NOTE' in u: return 'Ghi chú chung'
    if 'CHI TIET COT' in u or u.startswith('COT ') or u.startswith('COLUMN'): return 'Chi tiết cột'
    if 'CHI TIET DAM' in u or u.startswith('DAM '): return 'Chi tiết dầm'
    if 'MAT BANG DAM SAN' in u: return 'Mặt bằng dầm sàn'
    if 'THEP LOP' in u or 'CHAN KE' in u or 'SAN BIEN PHAP' in u: return 'Thép sàn'
    if 'BE NUOC' in u: return 'Bể nước PCCC'
    if 'VACH' in u: return 'Vách'
    if 'DAM' in u: return 'Chi tiết dầm'
    return 'Khác'
def parse_title(tb):
    t=re.sub(r'\s+',' ',tb)
    m=re.search(r'(?:T[EÊ]N\s*B[AẢÀÃ]N\s*V[EẼÊ]|DRAWING)\s*[:./]*\s*(.+?)\s*(?:DATE|S[OỐ]\s*B[AẢ]N|REVISION|NG[AÀ]Y|TYPICAL|SCALE|$)',t,re.I)
    s=m.group(1) if m else ''
    s=re.sub(r'[^\w\s\-/&.,()+ØØ]',' ',s);s=re.sub(r'\s+',' ',s).strip(' .-')
    return s
def sheet_of(tb):
    m=re.search(r'STR\.?\s*\d{3}\s*[-–]\s*(\d{1,3})',tb);return m.group(1) if m else ''
CL=['CAP','NHAT','THIET','KE']
def find_label(words):
    n=[nz(w[0]) for w in words];hits=[]
    for i in range(len(words)-3):
        if all(n[i+k].startswith(CL[k][:3]) for k in range(4)):
            xs=[words[i+k] for k in range(4)]
            if max(w[2] for w in xs)-min(w[2] for w in xs)<60:
                hits.append((min(w[1] for w in xs),min(w[2] for w in xs),max(w[1]+w[3] for w in xs),max(w[2]+w[4] for w in xs)))
    return hits
rows=[];chunks={}
def enc(im,q):
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=4);return b.getvalue()
def put(doc,page,blob):
    chunks.setdefault((doc,(page-1)//8),[]).append((page,blob))
nlab=0
for c in sorted(FILES):
    d=pymupdf.open(FILES[c]);n=len(d);m=dict((b,a) for a,b,s in mp.get(c,[]) if s>=0.40);fi=0
    for i in range(n):
        j=json.load(open(f'ocr_s/{c}_{i:03d}.json'));W,H=j['W'],j['H'];words=j['words']
        title=parse_title(j['tb']) if W>H else '';sh=sheet_of(j['tb']) if W>H else ''
        txt=re.sub(r'\s+',' ',' '.join(w[0] for w in words))[:6000]
        o=oldby.get(c,{}).get(m.get(i+1)) if m else None
        if W<=H:
            fi+=1;kind='Phiếu duyệt';title='Phiếu yêu cầu phê duyệt (Request for approval)' if fi==1 else 'Nhận xét hồ sơ của TVGS (Comment sheet)'
        elif o:
            title,kind=o['title'],o['kind']
        else:
            nt=nz(j['tb'])
            if i<=3 and 'DANH MUC' not in nz(title) and len(words)<40 and 'SOL' in nt or (i<=3 and len(words)<25):
                kind='Bìa';title='Bìa / thông tin dự án'
            else:
                kind=kind_of(title) if title else 'Khác'
                if 'DANH MUC' in nz(j['tb'])[:400] and i<=5: kind='Danh mục bản vẽ';title=title or 'Danh mục bản vẽ'
                if not title:title=f'Trang {i+1}'
        zn=o['zones'] if o else None
        if not zn:
            z=set(re.findall(r'ZONE\s*(\d)',nz(title)));zn=['Zone '+x for x in sorted(z)] if z else DOC[c][1]
        hits=find_label(words) if W>H else []
        z=3200/W if W>H else 1600/W
        pix=d[i].get_pixmap(matrix=pymupdf.Matrix(z,z),colorspace=pymupdf.csRGB);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
        if hits:
            from PIL import ImageDraw
            dr=ImageDraw.Draw(im);k=z*72/150
            for x0,y0,x1,y1 in hits: dr.rectangle([x0*k-8,y0*k-8,x1*k+8,y1*k+8],fill='white')
            nlab+=1
        put(c,i+1,enc(im,62))
        row=dict(id=f'S{c}-{i+1:02d}',doc=c,page=i+1,title=title,cat=DOC[c][0],kind=kind,zones=zn,cum=DOC[c][2],txt=txt,st='Đã duyệt')
        if REV[c]:row['rev']=REV[c]
        if hits or (o and o.get('doc')=='008' and o['page']==10):row['up']=1
        rows.append(row)
    print(c,n,'trang',flush=True)
# 010: giữ nguyên bản thực hiện (đang trình)
for r in oldrows:
    if r['doc']=='010': r=dict(r);r['st']='Đang trình';rows.append(r)
rows.sort(key=lambda r:(r['doc'],r['page']))
json.dump(rows,open(R+'/data/shop.json','w'),ensure_ascii=False,separators=(',',':'))
v=json.load(open(R+'/version.json'))
import shutil
for f in glob.glob(R+'/data/c/s*.txt'):
    if os.path.basename(f).startswith('s010_'):continue
    os.remove(f)
for k in [k for k in v['h'] if k.startswith('s') and not k.startswith('s010_')]: del v['h'][k]
for (doc,ci),bl in chunks.items():
    bl.sort();head=struct.pack('<I',len(bl))+b''.join(struct.pack('<HI',p,len(x)) for p,x in bl)
    data=head+b''.join(x for _,x in bl);k=f's{doc}_{ci}';open(f'{R}/data/c/{k}.txt','wb').write(data);v['h'][k]=hashlib.md5(data).hexdigest()[:8]
json.dump(v,open(R+'/version.json','w'))
print(len(rows),'trang; nhãn cập nhật TK:',nlab)
