import openpyxl,glob,json,re
from openpyxl.utils import get_column_letter as L, column_index_from_string as CI
f=glob.glob('/mnt/user-data/uploads/*B__tr__qu_n_B1_T1.xlsx')[0]
wb=openpyxl.load_workbook(f,data_only=True)
s0,s1,s2,s3=wb.worksheets
# ngày: hàng 3 sheet 1, cột E..
dates=[]
c=CI('E')
while True:
    v=s1.cell(3,c).value
    if not v: break
    d,m=v.split('/'); dates.append(f'2026-{int(m):02d}-{int(d):02d}'); c+=1
nd=len(dates); print(nd,dates[0],dates[-1])
# khối lượng (sheet 0)
kl={}
for r in list(range(6,11))+list(range(15,22)):
    z=s0.cell(r,1).value
    if z and z.startswith(('B1','T1')) and 'Tổng' not in z:
        kl[z]=dict(area=s0.cell(r,2).value,cfdat=s0.cell(r,3).value,thep=s0.cell(r,4).value,bt=s0.cell(r,5).value,do=s0.cell(r,9).value) if z.startswith('B1') else dict(area=s0.cell(r,2).value,cf=s0.cell(r,3).value,thep=s0.cell(r,4).value,bt=s0.cell(r,5).value,do=s0.cell(r,9).value)
print(kl)
items=[];floor=None;zone=None;ntp=None;do=None
r=6
while r<=52:
    a=s1.cell(r,1).value;b=s1.cell(r,2).value;cc=s1.cell(r,3).value;d=s1.cell(r,4).value
    if a and a.startswith('HẦM B1'): floor='B1'
    elif a and a.strip().startswith('TẦNG 1'): floor='T1'
    elif a and a.startswith('Z'): zone=a;ntp=b;do=cc
    if d and not str(d).startswith('SL ngày') and d!='Đã đổ BT' and floor and zone:
        w=[s1.cell(r,CI('E')+i).value for i in range(nd)]
        w=[x if isinstance(x,(int,float)) else 0 for x in w]
        q=[s1.cell(r+1,CI('E')+i).value for i in range(nd)]
        q=[x if isinstance(x,(int,float)) else 0 for x in q]
        lab=s1.cell(r+1,4).value or ''
        unit='tấn' if 'tấn' in lab else 'm²'
        tot=s1.cell(r+1,CI('AM')).value
        # đổ ngày cuối lấy theo ngày (dd/mm)
        dd,mm=do.split('/')
        task={'Cốp pha đất':'cf','Cốp pha sàn':'cf','Lắp đặt thép':'th','Thép sàn':'th'}[d.strip()]
        items.append(dict(id=f'{floor}-{zone}-{task}'.replace(' ',''),floor=floor,zone=zone,ntp=ntp,pour=f'2026-{int(mm):02d}-{int(dd):02d}',
            task=d.strip(),kind=task,unit=unit,total=round(tot,3),plan_ppl=w,plan_qty=[round(x,3) for x in q],note=s1.cell(r,CI('AK')).value or ''))
    r+=1
for it in items: print(it['id'],it['ntp'],it['pour'],it['total'],it['unit'],sum(it['plan_qty']))
# quân cam kết (sheet 3)
cm={}
for r in range(6,15):
    nm=s3.cell(r,1).value
    cm[nm]=[s3.cell(r,4+i).value or 0 for i in range(nd)]
print({k:v[:3] for k,v in cm.items()})
out=dict(base='Excel FSO_Bố trí quân B1_T1 (REV49, 19/11/2026)',dates=dates,kl=kl,items=items,commit=cm,
  coef=dict(day=1.375,eve=0.375,pour=1.5,cf_dm=24.76,th_dm=5.0),
  hours=['Z1.2 25/11','Z2.1 02/12','Z2.2 02/12','Z3.1 04/12','Z1.1 05/12','Z3.2 10/12','Z1.3 12/12'])
json.dump(out,open('/home/claude/ban-ve-fso/data/kehoach.json','w'),ensure_ascii=False,separators=(',',':'))
