import re,glob,json,os,unicodedata
L=json.load(open('/tmp/reports_list.json'))
id_by={}
for x in L:
    m=re.search(r'\.(DLR|WRP|MRP)\.(\d+)',x['t'])
    if m: id_by[(m[1],m[2])]=x
def fold(s):
    s=unicodedata.normalize('NFD',s.lower().replace('đ','d'))
    return ''.join(c for c in s if unicodedata.category(c)!='Mn')
def num(s):
    m=re.search(r'\d+',s or ''); return int(m[0]) if m else None
def sect(t,a,b):
    i=re.search(a,t,re.I)
    if not i:return ''
    j=re.search(b,t[i.end():],re.I)
    return t[i.end():i.end()+(j.start() if j else 1500)]
def clean_items(blk):
    out=[]
    for ln in blk.split('\n'):
        ln=ln.strip(' |_-.:')
        ln=re.sub(r'^(\d{1,2}|[IVX]{1,3})\s*[\.\)|]?\s*','',ln).strip(' |')
        if len(ln)<8:continue
        if re.match(r'(STT|M[ôo]|CÔNG VIỆC|CONG VIEC|HÌNH|ĐẠI DIỆN)',ln,re.I):continue
        out.append(ln[:160])
    return out
rows=[]
VERB=r'(?=(?:Thi c[ôo]ng|B[ảa]o d[ưu][ỡo]ng|Quan tr[ắa]c|Nghi[ệe]m thu|X[ửu] l[ýy]|Th[íi] nghi[ệe]m|Gia c[ôo]ng|V[ậa]n chuy[ểe]n|L[ắa]p d[ựa]ng|Th[áa]o d[ỡo]|Ki[ểe]m tra)\b)'
def hdr(ln):
    return re.match(r'(STT|ST\b|M[ôo] t[ảa]|C[ÔO]NG VI[ỆE]C|HÌNH|ĐẠI DI|I+\s+C[ôo]ng t[áa]c|[IVX]+\s+C[ôo]ng t[áa]c)',ln.strip(' |_-.:'),re.I)
def strip_no(ln):
    ln=ln.strip(' |_-.:~\'`')
    return re.sub(r'^(\d{1,2}|[IVX]{1,3})\s*[\.\)|]?\s*','',ln).strip(' |')
def uniq(a,n):
    seen=set();o=[]
    for v in a:
        k=fold(v)
        if k in seen:continue
        seen.add(k);o.append(v)
    return o[:n]
for f in sorted(glob.glob('/tmp/ocr/*_0.txt')):
    code=os.path.basename(f).split('_')[0]
    x=id_by.get(('DLR',code))
    if not x:continue
    pages=[open(p).read() for p in sorted(glob.glob(f'/tmp/ocr/{code}_*.txt'))]
    allt='\n'.join(pages)
    mm=re.match(r'(\d\d)(\d\d)(\d\d)',x['t']); date=f'20{mm[1]}-{mm[2]}-{mm[3]}'
    mp={}
    for k,rx in (('tot',r'T[ôo]ng nh[âa]n l[ựu]c (?:thi c[ôo]ng|trong ng[àa]y)[^\d\n]{0,12}(\d{1,3})'),('cf',r'C[ôo]ng nh[âa]n (?:coffa|cốp ?pha|cofa)[^:\n]*:\s*(\d+)'),('ct',r'C[ôo]ng nh[âa]n c[ốo]t th[ée]p[^:\n]*:\s*(\d+)'),('ren',r'ti[ệe]n ren[^:\n]*:\s*(\d+)')):
        m=re.findall(rx,allt,re.I)
        m=[int(v) for v in m if int(v)<=150]
        if m: mp[k]=max(m)
    # các cột hai bên: công việc hôm nay | ngày tiếp theo (trang báo cáo)
    work=[];nxt=[];ngh=[];tn=[]
    rep=''
    i=re.search(r'C[ÔO]NG VI[ỆE]C TRONG NG[ÀA]Y',allt,re.I)
    if i:
        j=re.search(r'H[ÌI]NH [ẢA]NH|C[ÔO]NG T[ÁA]C V[ĂA]N PH[ÒO]NG',allt[i.end():],re.I)
        rep=allt[i.end():i.end()+(j.start() if j else 3000)]
    sec='w'
    for ln in rep.split('\n'):
        if not ln.strip() or hdr(ln) and not re.search(r'nghi[ệe]m thu|th[íi] nghi',fold(ln) if False else ln,re.I):
            m=re.search(r'C[ôo]ng t[áa]c (nghi[ệe]m thu)|C[ôo]ng t[áa]c (th[íi] ?nghi[ệe]m)',ln,re.I)
            if m: sec='n' if m[1] else 't'
            elif re.search(r'C[ôo]ng t[áa]c thi c[ôo]ng',ln,re.I): sec='w'
            continue
        m=re.search(r'C[ôo]ng t[áa]c (nghi[ệe]m thu)|C[ôo]ng t[áa]c (th[íi] ?nghi[ệe]m)',ln,re.I)
        if m: sec='n' if m[1] else 't'; continue
        t=strip_no(ln)
        if len(t)<8 or re.search(r'TI[ẾE]P THEO|C[ÔO]NG VI[ỆE]C',t):continue
        parts=[p.strip(' |') for p in re.split(VERB,t) if p.strip(' |')]
        if not parts:continue
        left=parts[0]; right=' '.join(parts[1:])
        if len(left)<8: continue
        (work if sec=='w' else ngh if sec=='n' else tn).append(left[:150])
        if right and len(right)>8: nxt.append(right[:150])
    # nghiệm thu / thí nghiệm / quan trắc từ phiếu kế hoạch (nếu báo cáo không có)
    for ln in allt.split('\n'):
        l=strip_no(ln)
        if re.match(r'Nghi[ệe]m thu',l,re.I) and len(l)>14: ngh.append(re.sub(r'\s+\d{1,2}h\d{0,2}\s*$','',l)[:140])
        if re.match(r'(Th[íi] ?nghi[ệe]m|Quan tr[ắa]c)',l,re.I) and len(l)>14: tn.append(l[:140])
    work=uniq(work,16);ngh=uniq(ngh,14);tn=uniq(tn,10);nxt=uniq(nxt,12)
    rows.append(dict(k='d',c=code,d=date,t=x['t'],i=x['id'],mp=mp,w=work,p=nxt,n=ngh,x=tn,
        s=fold(' '.join(work+nxt+ngh+tn))[:1500]))
rows.sort(key=lambda r:r['d'],reverse=True)
other=[]
for x in L:
    m=re.search(r'(\d{6})\.FSO\.SOL\.BP2\.REP\.(WRP|MRP)\.(\d+)',x['t'])
    if m:
        d=f'20{m[1][:2]}-{m[1][2:4]}-{m[1][4:]}'
        other.append(dict(k='w' if m[2]=='WRP' else 'm',c=m[3],d=d,t=x['t'],i=x['id']))
other.sort(key=lambda r:r['d'],reverse=True)
json.dump(dict(d=rows,o=other,upd='2026-12-05'),open('/home/claude/ban-ve-fso/data/qaqc.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(rows),len(other),os.path.getsize('/home/claude/ban-ve-fso/data/qaqc.json'))
nm=sum(1 for r in rows if 'tot' in r['mp']);nw=sum(1 for r in rows if r['w']);print('manpower',nm,'work',nw)
print(json.dumps(rows[0],ensure_ascii=False)[:900])
