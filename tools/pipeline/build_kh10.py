"""Nhập kế hoạch thi công mục 10 (Drive 10_KH_THI_CONG, 3 file PDF, bản 09/12/2026) vào app.
Số liệu chép tay từ 3 file PDF (ảnh scan). Chạy: python3 -I build_kh10.py <thư mục ban-ve-fso> [<thư mục chứa 6 ảnh trang png: f1-1,f1-2,f2-1,f2-2,f3-1,f3-2>]
Ghi: data/kh10.json, cập nhật data/kehoach.json (T1 theo kế hoạch mới, kéo dài ngày đến 31/12, quân thực tế), data/qaqc.json (báo cáo 136-143), data/workdone.json (sự kiện đổ cột).
"""
import json,sys,os,datetime,copy
R=sys.argv[1] if len(sys.argv)>1 else '.'
IMG=sys.argv[2] if len(sys.argv)>2 else None
J=lambda p:json.load(open(os.path.join(R,p)))
def W(p,o):json.dump(o,open(os.path.join(R,p),'w'),ensure_ascii=False,separators=(',',':'))
D0=datetime.date(2026,12,9)
def dd(n):return (D0+datetime.timedelta(days=n)).isoformat()

# ---------- 1. Bảng điều quân T1 09/12-20/12: (tổ, zone, việc, loại, {ngày: quân}) ----------
# loại: cf = cốp pha sàn, th = thép sàn, cc = cốp pha cột, tc = thép cột, cv = cốp pha vách bể
def r(team,zone,task,kind,start,vals):return (team,zone,task,kind,{start+i:v for i,v in enumerate(vals)})
ROWS=[
 r('VGC','Z1.1','CP vách bể','cv',0,[35,38]),r('Út','Z1.1','CP vách bể','cv',0,[3]),r('Trần Đình','Z1.1','CP vách bể','cv',0,[6,6]),
 r('VGC','Z1.1','CP cột','cc',0,[4]),
 r('VGC','Z3.2','CP cột','cc',0,[5,6]),r('GDcons','Z3.2','CP cột','cc',0,[16,12]),r('Út','Z3.2','CP cột','cc',0,[12,15]),
 r('VGC','Z1.2','CP sàn','cf',2,[4]),r('VGC','Z1.2','thép sàn','th',2,[33,33,33]),
 r('Đức Thịnh','Z2.2','CP sàn','cf',0,[15,15,15,8]),r('Trọng','Z2.2','CP sàn','cf',0,[9,28,14,14]),r('Út','Z2.2','CP sàn','cf',2,[12,15]),r('VGC','Z2.2','CP sàn','cf',2,[7,11]),
 r('VGC','Z2.2','thép sàn','th',5,[6,6]),r('Đức Thịnh','Z2.2','thép sàn','th',3,[7,15,15,15]),r('Trọng','Z2.2','thép sàn','th',4,[9]),r('Chính','Z2.2','thép sàn','th',3,[12,15,15,15]),r('Trần Đình','Z2.2','thép sàn','th',3,[10,3,3,3]),
 r('GDcons','Z2.1','CP sàn','cf',0,[4,4,4]),r('GDcons','Z2.1','thép sàn','th',1,[4,16,20,20]),r('Chính','Z2.1','thép sàn','th',1,[15,7,3]),
 r('Trọng','Z3.1','CP cột','cc',0,[19]),r('Chính','Z3.1','thép cột','tc',0,[3]),
 r('Trọng','Z3.1','CP sàn','cf',2,[14,14,14,14,14]),r('GDcons','Z3.1','CP sàn','cf',5,[9,9]),r('Trọng','Z3.1','thép sàn','th',5,[14,14,28,28]),
 r('Út','Z3.2','CP sàn','cf',4,[15,15,15,15]),r('VGC','Z3.2','CP sàn','cf',4,[11]),r('GDcons','Z3.2','CP sàn','cf',5,[11,11,11]),
 r('GDcons','Z3.2','thép sàn','th',7,[9,9,20,20]),r('Chính','Z3.2','thép sàn','th',7,[15,15,4,4]),
 r('VGC','Z1.1','CP sàn','cf',5,[38,38,38,32]),r('Út','Z1.1','CP sàn','cf',8,[6]),
 r('VGC','Z1.1','thép sàn','th',8,[12,35,38,38]),r('GDcons','Z1.1','thép sàn','th',8,[11]),r('Đức Thịnh','Z1.1','thép sàn','th',8,[5]),r('Trần Đình','Z1.1','thép sàn','th',8,[10,3]),
 r('Trần Đình','P6-P5','CP cột','cc',0,[4,4]),r('Chính','P6-P5','thép cột','tc',0,[1]),
 r('Đức Thịnh','P6-P5','CP sàn','cf',7,[3]),r('Trần Đình','P6-P5','CP sàn','cf',4,[7,7,7,9]),r('Trọng','P6-P5','CP sàn','cf',4,[5]),
 r('Đức Thịnh','P6-P5','thép sàn','th',7,[10,10,3]),r('Trần Đình','P6-P5','thép sàn','th',9,[7,10]),
]
# ---------- 2. Zone T1: thông tin kế hoạch ----------
Z={
 'Z1.2':dict(name='Z1.2',ntp='VGC',area=773.90,pour='2026-12-13',colpour='2026-11-28',colv=65.0,slv=213.4,mcv=15.7,cf_rem=38.7,cf_done=735.0,th_rem=34.0,col_t=30.0,col_cp=190,
   cf=['10–11/12 (10 công): 4 CN'],th=['11–13/12 (139 công): 33 CN'],tv='Thép về sàn 09/12 (cập nhật 08/12 tối)',colnote='Cột đổ 28/11 đã xong (65,0 m³)'),
 'Z2.1':dict(name='Z2.1',ntp='GDcons',area=634.07,pour='2026-12-13',colpour='2026-12-03',colv=58.0,slv=173.5,mcv=14.2,cf_rem=54.6,cf_done=579.0,th_rem=25.1,col_t=23.3,col_cp=156,
   cf=['09–11/12 (14 công): 4 CN'],th=['10–13/12 (126 công): 23 CN'],tv='Thép về: dầm 08/12, sàn 11/12',colnote='Cột đổ 03/12 đã xong (58,0 m³)'),
 'Z2.2':dict(name='Z2.2',ntp='Đức Thịnh',area=1063.61,pour='2026-12-15',colpour='2026-12-09',colv=93.4,slv=291.7,mcv=23.1,cf_rem=1063.6,cf_done=0.0,th_rem=46.8,col_t=32.7,col_cp=241,
   cf=['09–12/12 (263 công): 48 CN'],th=['12–15/12 (234 công): 42 CN'],tv='Thép về: dầm 11/12, sàn 14/12',colnote='Cột: thép, cốp pha xong; đổ 09/12 (93,4 m³)'),
 'Z3.1':dict(name='Z3.1',ntp='Trọng',area=828.67,pour='2026-12-17',colpour='2026-12-10',colv=30.9,slv=237.6,mcv=7.7,cf_rem=375.0,cf_done=454.0,th_rem=30.9,col_t=7.0,col_cp=122,
   cf=['11–15/12 (93 công): 14 CN'],th=['14–17/12 (154 công): 28 CN'],tv='Thép về: dầm 10/12, sàn 14/12',colnote='Cột 9 cột, thép còn 0,7/7,0 t; cốp pha 09/12; đổ 10/12 (30,9 m³)'),
 'Z3.2':dict(name='Z3.2',ntp='Út + Chính',area=614.95,pour='2026-12-19',colpour='2026-12-12',colv=97.9,slv=172.5,mcv=9.6,cf_rem=565.0,cf_done=50.0,th_rem=26.0,col_t=31.1,col_cp=356,
   cf=['13–16/12 (140 công): 26 CN'],th=['16–19/12 (130 công): 24 CN'],tv='Thép về: dầm 12/12, sàn 14/12',colnote='Cột: thép xong; cốp pha 09–10/12; đổ 11/12 (97,9 m³). Phần P11–P9 (≈371 m²) chuyển đổ cùng Z1.1 ngày 20/12'),
 'P6-P5':dict(name='Dải P6-P5',ntp='Trần Đình',area=281.68,pour='2026-12-19',colpour='2026-12-11',colv=9.8,slv=81.0,mcv=2.4,cf_rem=256.7,cf_done=25.0,th_rem=10.9,col_t=2.5,col_cp=39,
   cf=['13–16/12 (64 công): 12 CN'],th=['16–19/12 (54 công): 10 CN'],tv='',colnote='Cột 3 cột hàng P5, thép đã xong 90%; cốp pha 09–10/12; đổ 11/12 (9,8 m³)'),
 'Z1.1':dict(name='Z1.1 + bể + Z3.2 (P11–P9)',ntp='VGC',area=839.54,pour='2026-12-20',colpour='2026-12-10',colv=34.2,slv=234.5,mcv=14.0,cf_rem=839.5,cf_done=0.0,th_rem=42.7,col_t=18.8,col_cp=73,
   cf=['14–17/12 (208 công): 38 CN'],th=['17–20/12 (214 công): 38 CN'],tv='Thép về: dầm 14/12, sàn 17/12',colnote='3 cột thép xong, cốp pha 09/12, đổ cột 10/12 (34,2 m³). Vách bể: cốp pha 564 m² 09–10/12 (119 công, 44 CN), đổ vách 10/12 (96,8 m³ B35R28W10)',
   bede=dict(cp=564,cong=119,days='09–10/12',crew=44,bt=96.8)),
}
ORDER=['Z1.2','Z2.1','Z2.2','Z3.1','Z3.2','P6-P5','Z1.1']

# ---------- 3. kehoach.json ----------
K=J('data/kehoach.json')
ND=43 # đến 31/12
d0=datetime.date.fromisoformat(K['dates'][0])
K['dates']=[(d0+datetime.timedelta(days=i)).isoformat() for i in range(ND)]
def pad(a,n=ND,fill=0):
    return (list(a)+[fill]*n)[:n]
dix=lambda s:(datetime.date.fromisoformat(s)-d0).days
for it in K['items']:
    it['plan_ppl']=pad(it['plan_ppl']);it['plan_qty']=pad(it['plan_qty'])
for k in list(K['act']):K['act'][k]=pad(K['act'][k],ND,None)
for k in list(K['commit']):K['commit'][k]=pad(K['commit'][k],ND,(K['commit'][k] or [0])[-1])
K['items']=[i for i in K['items'] if i['floor']!='T1']
K['act']={k:v for k,v in K['act'].items() if not k.startswith('T1')} # số thực tế T1 cũ theo kế hoạch cũ, đã nằm trong base 09/12
KIND={'cf':('Cốp pha sàn','m²'),'th':('Thép sàn','tấn'),'cc':('Cốp pha cột','m²'),'tc':('Thép cột','tấn'),'cv':('Cốp pha vách bể','m²')}
TOT={}  # tổng quân theo kind/zone/ngày
agg={}
for team,zone,task,kind,vals in ROWS:
    a=agg.setdefault((zone,kind),{'teams':[],'ppl':[0]*ND})
    if team not in a['teams']:a['teams'].append(team)
    for off,v in vals.items():
        a['ppl'][dix(dd(off))]+=v
newitems=[]
for zk in ORDER:
    z=Z[zk]
    for kind in ['cf','th','cc','tc','cv']:
        a=agg.get((zk,kind))
        if not a:continue
        if kind=='cf':rem=z['cf_rem'];total=round(z['cf_rem']+z['cf_done'],2);base=z['cf_done'];pour=z['pour']
        elif kind=='th':rem=z['th_rem'];total=z['th_rem'];base=0;pour=z['pour']
        elif kind=='cc':rem=z['col_cp'];total=z['col_cp'];base=0;pour=z['colpour']
        elif kind=='tc':rem={'Z3.1':0.7,'P6-P5':0.3}.get(zk,0.3);total=z['col_t'];base=total-rem;pour=z['colpour']
        else:rem=z['bede']['cp'];total=rem;base=0;pour=z['colpour']
        sp=sum(a['ppl']) or 1
        qty=[round(rem*v/sp,3) for v in a['ppl']]
        newitems.append(dict(id=f'T1-{zk}-{kind}',floor='T1',zone=zk,ntp=a['teams'][0] if zk!='Z3.2' else ('Út' if kind in('cf','cc') else 'Chính'),pour=pour,
            task=KIND[kind][0],kind='cf' if kind in('cf','cc','cv') else 'th',sub=kind,unit=KIND[kind][1],total=total,plan_ppl=a['ppl'],plan_qty=qty,
            base=dict(d='2026-12-09',q=round(base,3)),note=' + '.join(a['teams'])))
# zone Z1.1 tên hiển thị
order_key={k:i for i,k in enumerate(['cf','th','cc','tc','cv'])}
newitems.sort(key=lambda i:(ORDER.index(i['zone']),order_key[i['sub']]))
K['items']+=newitems
K['kl']={k:v for k,v in K['kl'].items() if not k.startswith('T1')}
for zk in ORDER:
    z=Z[zk];K['kl']['T1 '+zk]=dict(area=z['area'],cf=round(z['cf_rem']+z['cf_done'],1),thep=z['th_rem'],bt=round(z['slv']+z['mcv'],1),do=z['pour'][8:]+'/'+z['pour'][5:7])
K['thep_ve']={k:v for k,v in K['thep_ve'].items() if not k.startswith('T1')}
K['thep_ve'].update({'T1 Z1.2':'2026-12-09','T1 Z2.1':'2026-12-08','T1 Z2.2':'2026-12-11','T1 Z3.1':'2026-12-10','T1 Z3.2':'2026-12-12','T1 Z1.1':'2026-12-14'})
K['maps']['T1']['pins']['P6-P5']=[0.2,0.64]
K['maps']['T1']['pins'].pop('Z1.3',None)
K['base']='Kế hoạch REV mục 10 (Drive 10_KH_THI_CONG, bản 09/12/2026) cho T1; B1 theo Excel REV49 (19/11)'
# quân thực tế theo ngày (cốp pha + cốt thép + tiện ren) từ báo cáo ngày
MP={'2026-12-02':(19,74,1),'2026-12-03':(14,27,1),'2026-12-04':(14,45,1),'2026-12-05':(55,13,0),'2026-12-06':(11,11,0),'2026-12-07':(39,40,0),'2026-12-08':(39,43,1),'2026-12-09':(57,35,0),'2026-12-10':(70,13,1),'2026-12-11':(76,25,1)}
at=pad(K['act_total'],ND,None)
for d,(cf,ct,rn) in MP.items():at[dix(d)]=cf+ct+rn
K['act_total']=at
K['mp_act']={d:dict(cf=v[0],th=v[1],ren=v[2],tot=sum(v)) for d,v in MP.items()}
W('data/kehoach.json',K)

# ---------- 4. kh10.json ----------
EXT=dict(
 date='2026-12-09',src='Drive 10_KH_THI_CONG: 1. KH thi công và biểu đồ nhân lực tầng 1; 2. KH đào đất B2 và phương án thoát đất; 3. KH và biểu đồ nhân lực tổng T1,B2,B3,B4',
 t1=dict(title='Kế hoạch thi công kết cấu vành khăn tầng 1',hdr='T1 xong 20/12 · Z1.2 + Z2.1 đổ cùng 13/12 · tăng ca 3h',cap=147,
   zones=[dict(k=k,**{x:y for x,y in Z[k].items() if x!='name'},name=Z[k]['name']) for k in ORDER],
   total=dict(col=389.1,slab=1404.1,mc=86.7),
   rows=[dict(team=t,zone=zn,task=tk,kind=kd,ppl={dd(o):v for o,v in vs.items()}) for t,zn,tk,kd,vs in ROWS],
   day_tot=dict(zip([dd(i) for i in range(12)],[160,160,126,160,150,160,160,138,138,72,72,38])),
   free=dict(zip([dd(i) for i in range(12)],[-13,-13,21,-13,-3,-13,-13,9,9,75,75,109])),
   contact=dict(Z1_1='GS: Sỹ, Đạt · QA/QC: A.Hải, Phát',Z2='GS: Long, Tú · QA/QC: Khắc Vũ',Z3_1_P6='GS: Quân, Tấn · QA/QC: Viết Vũ')),
 b2=dict(title='Kế hoạch thi công đào đất hầm B2',rule='Điều kiện đào zone = sàn T1 phía trên đổ đủ 7 ngày. Bắt đầu đào 20/12 (Z1.2, Z2.1: T1 đổ 13/12 + 7), xong 09/01/2027. KL B2: 33.154 m³ = vành khăn 24.588 + lỗ mở 8.567. 1 gầu ngoạm 288 m³/ca × 2 ca = 576 m³/ngày.',
   depth='Dưới sàn: -5,50/-6,30 → -10,55 (đáy sàn B2). Lỗ mở: -7,50 → -11,55 (đáy sàn + 1 m).',
   zones=[
    dict(z='Z1.2',grp='A',ntp='VGC',s=793.84,t1='2026-12-13',start='2026-12-20',end='2026-12-26',vol=4009,delta=-7),
    dict(z='Z2.1',grp='A',ntp='GDcons',s=863.15,t1='2026-12-13',start='2026-12-20',end='2026-12-27',vol=4359,delta=-6),
    dict(z='Z2.2',grp='B',ntp='Đức Thịnh',s=726.96,t1='2026-12-15',start='2026-12-22',end='2026-12-30',vol=3671,delta=-3),
    dict(z='LM1.3',grp='A',ntp='VGC',s=None,t1='',start='2026-12-18',end='2026-12-31',vol=2561,delta=-2),
    dict(z='Z3.2',grp='C',ntp='Út + Chính',s=938.96,t1='2026-12-19',start='2026-12-26',end='2027-01-03',vol=4291,delta=1),
    dict(z='LM2.3',grp='B',ntp='GDcons',s=None,t1='',start='2026-12-22',end='2027-01-03',vol=3408,delta=1),
    dict(z='Z3.1',grp='B',ntp='Trọng',s=1014.69,t1='2026-12-17',start='2026-12-26',end='2027-01-09',vol=5124,delta=7),
    dict(z='Z1.1',grp='C',ntp='VGC',s=697.87,t1='2026-12-20',start='2026-12-27',end='2027-01-06',vol=3133,delta=4),
    dict(z='LM3.3',grp='C',ntp='Út + Chính',s=None,t1='',start='2026-12-26',end='2027-01-07',vol=2598,delta=5)],
   equip=[dict(n='PC200/PC130 dưới sàn',q='2/zone · 8',p='562 m³/máy'),dict(n='PC200 lỗ mở',q='2/lỗ mở · 4',p='637 m³/máy'),dict(n='Xúc lật 1,25 m³ (mini B3)',q='10',p='gom đất về gàu'),dict(n='Cẩu bánh xích + gàu ngoạm 2,0 m³',q='4 bộ × 2 ca',p='288 m³/ca/gàu'),dict(n='Xe ben 12 m³',q='26 xe',p='230 chuyến/ngày')],
   daily=[['20/12','CN',1152,100,115,13,'Z1.2, Z2.1'],['21/12','T2',1152,100,115,13,'Z1.2, Z2.1'],['22/12','T3',1152,100,115,13,'Z1.2, Z2.1'],['23/12','T4',1152,100,115,13,'Z1.2, Z2.1'],['24/12','T5',1728,100,173,20,'Z1.2, Z2.1, Z2.2'],['25/12','T6',1728,100,173,20,'Z1.2, Z2.1, Z2.2'],['26/12','T7',2304,100,230,26,'Z1.2, Z2.1, Z2.2, Z3.2, LM1.3'],['27/12','CN',2304,100,230,26,'Z2.1, Z2.2, Z3.2, LM1.3, LM2.3'],['28/12','T2',2304,100,230,26,'Z2.2, Z3.2, LM1.3, LM2.3'],['29/12','T3',2304,100,230,26,'Z2.2, Z3.2, LM1.3, LM2.3'],['30/12','T4',2304,100,230,26,'Z2.2, Z3.1, Z3.2, LM1.3, LM2.3'],['31/12','T5',2304,100,230,26,'Z3.1, Z3.2, Z1.1, LM1.3, LM2.3'],['01/01','T6',2304,100,230,26,'Z3.1, Z3.2, Z1.1, LM2.3'],['02/01','T7',2006,87,201,23,'Z3.1, Z3.2, Z1.1, LM2.3, LM3.3'],['03/01','CN',1728,75,173,20,'Z3.1, Z1.1, LM3.3'],['04/01','T2',1728,75,173,20,'Z3.1, Z1.1, LM3.3'],['05/01','T3',1639,71,164,19,'Z3.1, Z1.1, LM3.3'],['06/01','T4',1129,49,113,13,'Z3.1, LM3.3'],['07/01','T5',576,25,58,7,'Z3.1'],['08/01','T6',155,7,16,2,'Z3.1']],
   gates='Phương án thoát đất qua 4 cổng. Tuyến TÂY: vào cổng 2, ra cổng 1 (Z2.1, LM2.3, Z3.1, Z2.2: 4.936 chuyến). Tuyến BẮC: cổng 3 (Z3.2, LM3.3: 2.270 chuyến). Tuyến ĐÔNG: cổng 4 (Z1.2, Z1.1, LM1.3: 2.800 chuyến). Cổng 5 bỏ. Lượt xe đỉnh: B2 230 chuyến/ngày (26 xe), B3 202, B4 230.'),
 sched=[
  dict(fl='B2',z='Z1.2',ntp='VGC',dig_end='2026-12-26',pour1='2027-01-22'),dict(fl='B2',z='Z2.1',ntp='GDcons',dig_end='2026-12-27',pour1='2027-01-23'),
  dict(fl='B2',z='Z2.2',ntp='Đức Thịnh',dig_end='2026-12-30',pour1='2027-01-21'),dict(fl='B2',z='Z3.1',ntp='Trọng',dig_end='2027-01-09',pour1='2027-01-29'),
  dict(fl='B2',z='Z3.2',ntp='Út + Chính',dig_end='2027-01-03',pour1='2027-01-24'),dict(fl='B2',z='Z1.1',ntp='VGC',dig_end='2027-01-06',pour1='2027-01-30'),
  dict(fl='B2',z='LM1.3',ntp='VGC',dig_end='2026-12-31',pour1=''),dict(fl='B2',z='LM2.3',ntp='GDcons',dig_end='2027-01-03',pour1=''),dict(fl='B2',z='LM3.3',ntp='Út + Chính',dig_end='2027-01-07',pour1=''),
  dict(fl='B3',z='Z1.2',ntp='VGC',dig_end='2027-01-31',pour1='2027-02-16'),dict(fl='B3',z='Z2.1',ntp='GDcons',dig_end='2027-01-31',pour1='2027-02-17'),
  dict(fl='B3',z='Z2.2',ntp='Đức Thịnh',dig_end='2027-02-13',pour1='2027-02-22'),dict(fl='B3',z='Z3.1',ntp='Trọng',dig_end='2027-02-20',pour1='2027-03-04'),
  dict(fl='B3',z='Z3.2',ntp='Út + Chính',dig_end='2027-02-15',pour1='2027-02-26'),dict(fl='B3',z='Z1.1',ntp='VGC',dig_end='2027-02-16',pour1='2027-03-13'),
  dict(fl='B3',z='LM1.3',ntp='VGC',dig_end='2027-02-11',pour1='',note='shoring 12/03'),dict(fl='B3',z='LM2.3',ntp='GDcons',dig_end='2027-02-13',pour1='',note='shoring 12/03'),dict(fl='B3',z='LM3.3',ntp='Út + Chính',dig_end='2027-02-19',pour1='',note='shoring 12/03'),
  dict(fl='B4',z='Z1.2',ntp='VGC',dig_end='2027-03-22',pour1='2027-04-01',pour2='2027-05-13'),dict(fl='B4',z='Z2.1',ntp='GDcons',dig_end='2027-03-24',pour1='2027-04-12',pour2='2027-05-15'),
  dict(fl='B4',z='Z2.2',ntp='Đức Thịnh',dig_end='2027-03-26',pour1='2027-04-15',pour2='2027-05-16'),dict(fl='B4',z='Z3.1',ntp='Trọng',dig_end='2027-03-22',pour1='2027-04-10',pour2='2027-05-20'),
  dict(fl='B4',z='Z3.2',ntp='Út + Chính',dig_end='2027-03-31',pour1='2027-04-21',pour2='2027-05-24'),dict(fl='B4',z='Z1.1',ntp='VGC',dig_end='2027-03-30',pour1='2027-04-21',pour2='2027-05-15'),
  dict(fl='B4',z='LM1.3',ntp='VGC',dig_end='2027-03-16',pour1='2027-04-04',pour2='2027-05-07'),dict(fl='B4',z='LM2.3',ntp='GDcons',dig_end='2027-03-19',pour1='2027-04-08',pour2='2027-05-13'),dict(fl='B4',z='LM3.3',ntp='Út + Chính',dig_end='2027-03-27',pour1='2027-04-24',pour2='2027-05-16')],
 t1pour=[dict(z='Z1.2',d='2026-12-13'),dict(z='Z2.1',d='2026-12-13'),dict(z='Z2.2',d='2026-12-15'),dict(z='Z3.1',d='2026-12-17'),dict(z='Z3.2',d='2026-12-19'),dict(z='P6-P5',d='2026-12-19'),dict(z='Z1.1',d='2026-12-20')],
 miles=[
  dict(id=117,n='Đổ BT vành khăn T1',a0='2026-11-19',a1='2026-12-12',ad=24,k0='',k1='2026-12-20',kd=None,off=8),
  dict(id=119,n='Đào đất B2',a0='2026-12-03',a1='2027-01-02',ad=30,k0='2026-12-20',k1='2027-01-09',kd=20,off=7),
  dict(id=123,n='Đổ BT vành khăn B2',a0='2026-12-31',a1='2027-01-24',ad=24,k0='2027-01-21',k1='2027-01-30',kd=10,off=6),
  dict(id=125,n='Đào đất B3',a0='2027-01-08',a1='2027-02-15',ad=32,k0='2027-01-26',k1='2027-02-20',kd=19,off=5),
  dict(id=129,n='Đổ BT vành khăn B3',a0='2027-02-14',a1='2027-03-09',ad=24,k0='2027-02-16',k1='2027-03-13',kd=26,off=4),
  dict(id=130,n='Lắp shoring lỗ mở',a0='2027-02-28',a1='2027-03-09',ad=10,k0='2027-02-23',k1='2027-03-12',kd=18,off=3),
  dict(id=132,n='Đào đến đáy đài móng, PIT, bể nước',a0='2027-02-28',a1='2027-03-29',ad=30,k0='2027-03-13',k1='2027-03-31',kd=19,off=2),
  dict(id=133,n='Đục đầu cọc',a0='2027-03-07',a1='2027-04-05',ad=30,k0='2027-03-17',k1='2027-04-06',kd=21,off=1),
  dict(id=136,n='Đổ BT móng, PIT, bể nước',a0='2027-03-20',a1='2027-04-24',ad=35,k0='2027-04-01',k1='2027-04-24',kd=23,off=0),
  dict(id=141,n='Đổ BT sàn hầm B4',a0='2027-05-15',a1='2027-05-24',ad=10,k0='2027-05-07',k1='2027-05-24',kd=18,off=0)],
 mp_peaks=[['09–13/12 (T1)',160,'T1 + bể nước'],['14–16/12',138,'T1 + bể nước'],['17/12',92,'T1 + B2'],['18–20/12',62,'T1 + B2'],['21–28/12',29,'Kết cấu B2'],['11/01/2027',120,'Đỉnh B2'],['Đầu 02/2027',147,'B3, đạt năng lực 147'],['03–04/2027',147,'B3 + B4 (đỉnh)'],['05/2027',99,'B4 giảm dần đến 11']],
 notes=[
  dict(d='2026-12-05',by='TVGS Artelia',t='Số lượng CN cốp pha, cốt thép 68/127 CN → yêu cầu tổng thầu SOL tăng thêm 30–40 CN vào ngày 06/12/2026 để đảm bảo tiến độ cam kết ngày 03/12/2026 (kiểm tra theo bảng theo dõi tiến độ, nhân lực ngày).'),
  dict(d='2026-12-07',by='TVGS Artelia',t='Tiến độ tổng thầu SOL cập nhật ngày 03/12/2026 cho tầng T1 tiếp tục chậm trễ → yêu cầu tổng thầu SOL tăng cường thêm 63 CN/ngày để lấy lại tiến độ chậm trễ.')],
 rep_pct=dict(date='2026-12-11',t1_cf=32,t1_th=10,b1_thep_cot=85,b1_cf_cot=76,b1_bt_cot=71),
 dm=dict(cf=0.2476,th=5.0,he=1.375,bt_per_m2=0.279,th_per_m2=0.0553,team_bt=7,cap=147),
 images=['data/kh10_1.webp','data/kh10_2.webp','data/kh10_3.webp','data/kh10_4.webp','data/kh10_5.webp','data/kh10_6.webp'],
 image_names=['T1: Kế hoạch thi công kết cấu vành khăn','T1: Bảng điều quân 09/12 → 20/12','B2: Kế hoạch thi công đào đất','B2: Phương án thoát đất 4 cổng','Tiến độ đào đất + kết cấu T1 → B4','So sánh với tiến độ tổng duyệt 14/10 + biểu đồ nhân lực T1 → B4'],
)
W('data/kh10.json',EXT)

# ---------- 5. báo cáo ngày 136-143 ----------
Q=J('data/qaqc.json')
have={x['c'] for x in Q['d']}
ids={'136':'180ftfHMa4OjVeFcYGPa-Nehmv_gLn1TE','137':'1v2esZfj9VRtsYidF6MW5kOCnUok7BEZM','138':'1ukJ8amluEoFyO2eGFndW_f_55rdRclzl','139':'1Wd3nP8sxZK13QEZP_VC2bKVRPDeTbnv8','140':'1A5mkbRbRWX9IkLRH3OnlBU8oSewtlM9Y','141':'1-FgP3p7hWOCrMuRZu_CriD4_ZvmgJ3-O','142':'1NahyekySt5wAVp6y3Y5z9XRMV7UDxWUF','143':'1zF4I28GZAghba5wx10oT-L9z3R9ddhXO'}
names={'136':'261204.FSO.SOL.BP2.REP.DLR.136.pdf','137':'261205.FSO.SOL.BP2.REP.DLR.137.pdf','138':'261206.FSO.SOL.BP2.REP.DRL.138.pdf','139':'261207.FSO.SOL.BP2.REP.DLR.139.pdf','140':'261208.FSO.SOL.BP2.REP.DLR.140.pdf','141':'261209.FSO.SOL.BP2.REP.DLR.141.pdf','142':'261210.FSO.SOL.BP2.REP.DLR.142.pdf','143':'261211.FSO.SOL.BP2.REP.DLR.143.pdf'}
RP={
 '136':dict(d='2026-12-04',mp=dict(cf=14,ct=45,ren=1,tot=114),bt=0,
  w=['Bảo dưỡng bê tông dầm, sàn, mũ cột Zone 1.3 và Zone 3.2','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2','Lắp đặt thép cột, cốp pha cột Zone 2.2, 2.1','Lắp đặt thép dầm sàn tầng 1','Lắp đặt ống sleeve vách bể PCCC','Xử lý lỗi bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu cốp pha dầm, sàn và cốt thép dầm, sàn Zone 1.3','Nghiệm thu cốt thép cột Zone 1.1','Nghiệm thu cốt thép vách bể Zone 1.1','Nghiệm thu cốp pha sàn tầng 1 Zone 1.2','Nghiệm thu thép cột Zone 2.1']),
 '137':dict(d='2026-12-05',mp=dict(cf=55,ct=13,ren=0,tot=111),bt=42.5,
  w=['Đổ bê tông cột Zone 2.2 (42,5 m³)','Bảo dưỡng bê tông dầm, sàn, mũ cột Zone 1.3 và Zone 3.2','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2','Lắp đặt thép cột, cốp pha cột','Lắp đặt thép vách bể PCCC','Lắp đặt thép dầm sàn tầng 1','Xử lý lỗi bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu thép cột Zone 2.2','Nghiệm thu siết lực coupler thép lớp trong cột C7J','Nghiệm thu cốt thép vách bể, cốt thép cột và cốp pha sàn tầng 1 Zone 1.1']),
 '138':dict(d='2026-12-06',mp=dict(cf=11,ct=11,ren=0,tot=63),bt=0,
  w=['Bảo dưỡng bê tông cột Zone 2.2, dầm sàn Zone 1.3','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2, 3.1, 2.1','Lắp đặt thép cột và cốp pha cột Zone 3.1, 3.2','Lắp đặt thép dầm sàn tầng 1','Xử lý lỗi bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu siết coupler cột C7I, kiểm tra thép cột C7H','Thí nghiệm vật liệu đầu vào coupler']),
 '139':dict(d='2026-12-07',mp=dict(cf=39,ct=40,ren=0,tot=126),bt=12.4,
  w=['Đổ bê tông cột biện pháp P-CBP Zone 1.1 (5,44 m³; trong ngày nhập 12,4 m³)','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2, 3.1, 2.1','Lắp đặt thép cột tầng hầm B1 Zone 3.1, 3.2','Lắp đặt thép dầm sàn tầng 1','Lắp đặt thép vách bể PCCC','Xử lý lỗi, vệ sinh bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu cốp pha cột biện pháp P-CBP Zone 1.1','Nghiệm thu cốp pha sàn tầng 1 Zone 1.2','Nghiệm thu cốt thép vách bể nước Zone 1.1','Nghiệm thu thép cột Zone 2.2'],
  note='TVGS: tiến độ tổng thầu SOL cập nhật 03/12 cho T1 tiếp tục chậm, yêu cầu tăng cường thêm 63 CN/ngày'),
 '140':dict(d='2026-12-08',mp=dict(cf=39,ct=43,ren=1,tot=136),bt=0,
  w=['Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2, 3.1, 2.1, 2.2','Lắp đặt thép dầm sàn tầng 1 Zone 1.2','Lắp đặt thép vách bể tầng hầm B1 Zone 1.1','Lắp đặt thép cột Zone 3.1, 3.2','Lắp đặt cốp pha cột Zone 1.1, 3.1, 3.2','Xử lý lỗi, vệ sinh bê tông tường vây cao độ -6.0m','Thí nghiệm nén mẫu bê tông dầm, sàn, cột (LAS 498)'],
  n=['Nghiệm thu thí nghiệm kéo thép','Nghiệm thu cốp pha cột Zone 2.2, 3.1','Nghiệm thu cốp pha sàn tầng 1','Nghiệm thu thép vách bể nước PCCC','Nghiệm thu thép cột','Nghiệm thu siết coupler cột']),
 '141':dict(d='2026-12-09',mp=dict(cf=57,ct=35,ren=0,tot=144),bt=23.0,
  w=['Đổ bê tông cột Zone 2.2 (23,0 m³, hoàn tất cột Z2.2)','Lắp đặt cốp pha dầm sàn tầng 1','Lắp đặt thép vách bể tầng hầm B1 Zone 1.1','Lắp đặt thép cột và cốp pha cột Zone 1.1, 3.1, 3.2','Xử lý lỗi bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu siết coupler, thí nghiệm kéo thép khoan cấy Zone 1.2 tầng 1','Nghiệm thu cốp pha sàn tầng 1 Zone 1.1 và Zone 2.1','Nghiệm thu thép cột Zone 3.1, 3.2 và siết coupler cột Zone 3.2','Nghiệm thu thép cột, thép vách bể nước PCCC Zone 1.1']),
 '142':dict(d='2026-12-10',mp=dict(cf=70,ct=13,ren=1,tot=136),bt=28.0,
  w=['Đổ bê tông cột Zone 3.1 (≈28 m³)','Bảo dưỡng bê tông cột','Lắp đặt cốp pha cột Zone 1.1, 3.1, 3.2','Lắp đặt thép dầm sàn và cốp pha dầm sàn tầng 1','Lắp đặt thép vách bể PCCC','Quan trắc Inclinometer chu kỳ 21','Xử lý lỗi bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu cốp pha cột Zone 2.2, 3.2','Nghiệm thu siết coupler lớp ngoài cột P-C7J/P10']),
 '143':dict(d='2026-12-11',mp=dict(cf=76,ct=25,ren=1,tot=158),bt=30.0,
  w=['Đổ bê tông cột Zone 3.2 (30,0 m³, đợt 1)','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2, 2.2, 3.1','Lắp đặt thép dầm sàn tầng 1 Zone 1.2, 2.1','Lắp đặt cốp pha vách bể PCCC Zone 1.1','Lắp đặt cốp pha cột Zone 3.1, 1.1','Bảo dưỡng bê tông cột Zone 3.2','Xử lý lỗi, vệ sinh bê tông tường vây cao độ -6.0m'],
  n=['Nghiệm thu cốp pha cột Zone 3.1 và 3.2','Nghiệm thu cốt thép cột C7J/P10; bảo dưỡng bê tông cột'],
  p=['Đổ bê tông cột Zone 3.1 và 3.2','Lắp đặt cốp pha dầm sàn tầng 1 Zone 1.2, 2.2, 3.1','Lắp đặt thép dầm sàn tầng 1 Zone 1.2, 2.1']),
}
import unicodedata
def fold(s):
    s=unicodedata.normalize('NFD',s.lower().replace('đ','d'))
    return ''.join(c for c in s if unicodedata.category(c)!='Mn')
for c,v in RP.items():
    if c in have:continue
    n=v['n'];p=v.get('p',v['w'][1:5])
    e=dict(k='d',c=c,d=v['d'],t=names[c],i=ids[c],mp=v['mp'],w=v['w'],p=p,n=n,x=[],s=' '.join(fold(x) for x in v['w']+p+n))
    if v.get('bt'):e['bt']=v['bt']
    if v.get('note'):e['note']=v['note']
    Q['d'].append(e)
Q['d'].sort(key=lambda x:x['d'],reverse=True)
Q['upd']='2026-12-12'
W('data/qaqc.json',Q)

# ---------- 6. workdone.json: sự kiện đổ cột ----------
Wd=J('data/workdone.json')
def addev(**e):
    if not any(x['fl']==e['fl'] and x['z']==e['z'] and x['c']==e['c'] and x['d']==e['d'] for x in Wd['ev']):Wd['ev'].append(e)
addev(fl='B1',z='Z2.2',c='c',st='part',p=73,d='2026-12-05',r='137',n='Đổ BT cột (42,5 m³)')
addev(fl='B1',z='Z1.1',c='c',st='part',p=36,d='2026-12-07',r='139',n='Đổ BT cột biện pháp P-CBP (5,44 m³)')
addev(fl='B1',z='Z2.2',c='c',st='full',d='2026-12-09',r='141',n='Đổ BT cột (23,0 m³) – hoàn tất cột Z2.2')
addev(fl='B1',z='Z3.1',c='c',st='part',p=91,d='2026-12-10',r='142',n='Đổ BT cột (≈28 m³ / 30,9 m³)')
addev(fl='B1',z='Z3.2',c='c',st='part',p=31,d='2026-12-11',r='143',n='Đổ BT cột đợt 1 (30,0 m³ / 97,9 m³)')
Wd['upd']='2026-12-12'
W('data/workdone.json',Wd)

# ---------- 7. ảnh 6 trang ----------
if IMG:
    from PIL import Image
    for i,n in enumerate(['f1-1','f1-2','f2-1','f2-2','f3-1','f3-2'],1):
        im=Image.open(os.path.join(IMG,n+'.png')).convert('RGB');im.thumbnail((1900,1900));im.save(os.path.join(R,f'data/kh10_{i}.webp'),'WEBP',quality=70)
print('ok',len(newitems),'items T1;',len(Q['d']),'reports')
