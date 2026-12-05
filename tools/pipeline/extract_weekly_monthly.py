import re,glob,os,json,unicodedata
L=json.load(open('/tmp/reports_list.json'))
def fold(s):
    s=unicodedata.normalize('NFD',s.lower().replace('đ','d'));return ''.join(c for c in s if unicodedata.category(c)!='Mn')
VERB=re.compile(r'^(thi c[oô]ng|l[aắ]p|d[oô]|đ[oổỗ]|nghi[eệ]m thu|v[aậ]n chuy[eể]n|đ[aà]o|b[aả]o d[uư][oỡ]ng|gia c[oô]ng|x[uử] l[yý]|quan tr[aắ]c|th[ií] nghi|ti[eê]́?n h[aà]nh|tri[eể]n khai|nh[aậ]p|c[oô]ng t[aá]c|san n[eề]n|ph[aá] d[oỡ]|c[aắ]t|khoan|ki[eể]m tra|ho[aà]n thi[eệ]n|b[oơ]m|đ[uụ]c|tr[aả]i|ch[oố]ng|th[aá]o|đ[oọ]c|l[aấ]y m[aẫ]u)',re.I)
def lines(t):
    out=[]
    for ln in t.split('\n'):
        l=ln.strip(' |_-.:~`\'¢•*')
        l=re.sub(r'^\d{1,2}\s*[\|\.\)]?\s*','',l).strip(' |')
        if len(l)<12:continue
        if re.match(r'(Don|Đơn|C[OÔ]NG T[AÁ]C|CONG TAC|N[oộ]i dung)',l):continue
        if not re.match(r'(Nghi[eệ]m thu|Ki[eể]m tra)',l,re.I):
            l=re.sub(r'\s+(?:m3?|m2|cái|%|tấn|kg|Chu|Hoàn|Hoan|Đang|Dang|Nhanh|Chậm|Cham|Đạt|Dat)\b.*$','',l).strip(' |')
            l=re.sub(r'\s+[\d\.,]+(?:\s+[\d\.,/%]+){2,}.*$','',l).strip(' |')
        if len(l)<12:continue
        out.append(l[:150])
    return out
def uniq(a,n):
    seen=set();o=[]
    for v in a:
        k=fold(v)[:60]
        if k in seen:continue
        seen.add(k);o.append(v)
    return o[:n]
def between(t,a,b,last=True):
    ms=[m for m in re.finditer(a,t,re.I)]
    if not ms:return ''
    m=ms[-1] if last else ms[0]
    e=re.search(b,t[m.end():],re.I)
    return t[m.end():m.end()+(e.start() if e else 3000)]
out={}
for x in L:
    m=re.search(r'(WRP|MRP)\.(\d+)',x['t'])
    if not m or x['k'].startswith('01'):continue
    key=m[1]+m[2];fs=sorted(glob.glob(f'/tmp/ocr2/{key}_*.txt'))
    if not fs:continue
    pages=[open(f).read() for f in fs];t='\n'.join(pages)
    pr=''
    pm=re.search(r'T[uừ]\s*ng[aà]y\s*(\d{1,2}/\d{1,2}/\d{4})\s*[đd][eế]n\s*(\d{1,2}/\d{1,2}/\d{4})',t,re.I)
    if pm:pr=f'Từ {pm[1]} đến {pm[2]}'
    else:
        pm=re.search(r'(\d{1,2}/\d{1,2}/\d{4})\s*[-–—~]+\s*(\d{1,2}/\d{1,2}/\d{4})',t)
        if pm:pr=f'Từ {pm[1]} đến {pm[2]}'
    sm=between(t,r'T[OÓ]M T[AẮ]T[^\n]*\n',r'2\.\s*C[OÔ]NG T[AÁ]C THI C[OÔ]NG|B[AẢ]NG\s*1\b')
    w=between(t,r'B[AẢ]NG\s*5\s*[-–—~]+\s*C[OÔ]NG T[AÁ]C TRI[EỂ]N KHAI[^\n]*\n',r'B[AẢ]NG\s*6\b')
    w2=between(t,r'C[OÔ]NG T[AÁ]C THI C[OÔ]NG TRONG (?:TU[AẦẤ]N|TH[AÁ]NG)[^\n]*\n',r'B[AẢ]NG\s*1\b|3\.\s*C[OÔ]NG T[AÁ]C AT')
    p=between(t,r'B[AẢ]NG\s*13\s*[-–—~]+[^\n]*\n',r'B[AẢ]NG\s*14\b|5\.\s*PH[UỤ]\s*L[UỤ]C')
    nt=between(t,r'B[AẢ]NG\s*1[1I]\s*[-–—~]+\s*T[IÌ]NH TR[AẠ]NG C[OÔ]NG T[AÁ]C NGHI[EỆ]M THU[^\n]*\n',r'B[AẢ]NG\s*12\b')
    keepv=lambda a:[l for l in lines(a) if VERB.match(l) or re.search(r'zone|nghi[eệ]m thu|đ[oổ]\s*b[eê]\s*t[oô]ng',fold(l))]
    S=keepv(sm);Wk=keepv(w) or keepv(w2);P=keepv(p);N=keepv(nt)
    sm_l=uniq(S,10);w_l=uniq(Wk+N,14);p_l=uniq(P,12)
    out[key]=dict(pr=pr,sm=sm_l,w=w_l,p=p_l,s=fold(' '.join(sm_l+w_l+p_l)))
json.dump(out,open('/tmp/wm.json','w'),ensure_ascii=False)
for k in ('WRP017','WRP010','WRP001','MRP004'):
    print(k,json.dumps(out.get(k),ensure_ascii=False)[:1100])
print({k:(bool(v['pr']),len(v['sm']),len(v['w']),len(v['p'])) for k,v in out.items()})
