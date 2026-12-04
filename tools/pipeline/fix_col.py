import sys,json,re;sys.path.insert(0,'/home/claude/ban-ve-fso/tools')
import qr_batch as q
from zone1 import fit,zone
MOS='/mnt/user-data/uploads/CHUA DUYET/4-3-1-18--BPTC cốp pha dầm sàn Tầng 1/261114.FSO.SOL.BP2.RFA.MOS.029 Biện pháp thi công cốp pha dầm sàn T1.pdf'
sx,sy=fit(MOS,37,'/home/claude/work/design/s6.pdf',3);Z=2.2;O=(60,30)
px2mos=lambda x,y:(((x/Z+O[0])-sx[1])/sx[0],((y/Z+O[1])-sy[1])/sy[0])
C=json.load(open('colpins.json'))
import pymupdf,numpy as np
_D=pymupdf.open('design/s2.pdf');_W=_D[14].get_text('words')
MK=[(w[4],(w[0]+w[2])/2-8,(w[1]+w[3])/2+5) for w in _W if re.fullmatch(r'P-C\d[A-Z]?',w[4]) and w[0]<1200]
SCH=dict(re.findall(r'(P-C\d[A-Z]?) (D\d{4}) \d',re.sub(r'\s+',' ',_D[15].get_text())))
def mark(x,y,dia):
    d,k=min((np.hypot(x-mx,y-my),n) for n,(nm,mx,my) in enumerate(MK))
    return MK[k][0] if d<70 and SCH.get(MK[k][0])=='D'+dia else None
for path in sys.argv[1:]:
    s=open(path,encoding='utf8').read();a,b=q.find_D(s);D=json.loads(s[a:b])
    for dia,pts in C.items():
        name='D'+dia;segs=[]
        for k,(x0,y0,dx,dy) in enumerate(sorted(pts,key=lambda p:(p[3],p[2])),1):
            px,py=round((dx-O[0])*Z),round((dy-O[1])*Z);z=zone(*px2mos(px,py))
            mk=mark(x0,y0,dia);segs.append(dict(l=(mk+' · '+name) if mk else f'{name} · cột {k}',x=px,y=py,g='Zone '+z,z=z))
        kg=sum(t.get('kg',0) for t in []) 
        D['members'][name]=dict(segs=segs,n=sum(1 for t in D['tags'] if t.endswith('/'+name+'/DC')),kg=0,dot=9,plan='L1',title='Đai cột tròn '+name+' (tầng 1) · tên cột theo bản thiết kế',
          note='Vị trí lấy theo bản vẽ thiết kế "Column & shear wall plan – from Level 1": mỗi ghim ghi tên cột (P-C…) đặt cạnh nhãn D = '+dia+'; tem chỉ ghi đường kính nên hiện tất cả cột cùng đường kính.')
    s=s[:a]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+s[b:]
    open(path,'w',encoding='utf8').write(s);print(path,{k:len(v) for k,v in C.items()})
