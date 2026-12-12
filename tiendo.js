/* Kế hoạch & Tiến độ – FSO (bản xem thử v2). Kế hoạch: data/kehoach.json (Excel bố trí quân B1–T1, REV49).
   Thực tế: số quân ghi tay 19–26/11 (bảng giấy) + báo cáo nhập trên app. Báo cáo hiện lưu trên máy này; bước sau đồng bộ chung. */
(function(){
const $=s=>document.querySelector(s);
const DM={cf:24.76/100,th:5.0},HE=1.375,PER={cf:HE/DM.cf,th:HE/DM.th};
const WK=['CN','T2','T3','T4','T5','T6','T7'],ST=['Chưa đặt','Đã đặt','Đang về','Đã về'];
const NTPS=['VGC','GDcons','Trọng'],NT2=['VGC','GDcons','Trọng','Đức Thịnh','Út','Chính','Trần Đình'];
let K10=null;const WIN=()=>{const v=+ld('td_win',3);return v>=1&&v<=14?v:3;};
let K=null,tab='ov',fl=(function(){try{return localStorage.getItem('td_fl3')||'T1'}catch(e){return'T1'}})(),zsel=null,RK='td_rep2',MK='td_mat',bdate=null,OPEN=new Set(),TIMER=null;
const SBU='https://ppdxqcrckbwckqzumlwy.supabase.co/rest/v1/rpc/',SBK='sb_publishable_obBOmHzVr55kpb2eG2BwAQ_wcNW7tkg';
let DEV='';try{DEV=localStorage.getItem('bv_vid')||localStorage.getItem('td_dev')||'';if(!DEV){DEV='d-'+Math.random().toString(36).slice(2,12);localStorage.setItem('td_dev',DEV);}}catch(e){DEV=DEV||'d-'+Math.random().toString(36).slice(2,12);}
const FLN={B1:'Hầm B1',T1:'Tầng 1'};
const ld=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const f1=(x,n=1)=>(+x).toLocaleString('vi-VN',{maximumFractionDigits:n,minimumFractionDigits:0});
const dm=d=>d.slice(8)+'/'+d.slice(5,7);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dow=d=>WK[new Date(d+'T00:00:00').getDay()];
const diff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const todayS=()=>iso(new Date());
const N=()=>K.dates.length;
function ix(d){const i=K.dates.indexOf(d);return i>=0?i:(d<K.dates[0]?-1:N());}
const clampI=d=>Math.min(Math.max(ix(d),0),N()-1);
let RC=null,RS=null,SYN={t:null,err:false,busy:false};
const setRC=a=>{RC=a;RS=null;sv(RK,a);};
const reps=()=>{if(!RC)RC=ld(RK,[]);return RS||(RS=RC.concat((K&&K.sl_seed)||[]).sort((a,b)=>(a.date+a.ses+a.ts).localeCompare(b.date+b.ses+b.ts)));};
async function rpc(fn,body){const r=await fetch(SBU+fn,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw new Error(r.status);const t=await r.text();return t?JSON.parse(t):null;}
async function sync(){
  if(SYN.busy)return false;SYN.busy=true;let ch=false;
  try{
    reps();
    for(const r of RC.filter(x=>!x.sy)){const o=Object.assign({},r);delete o.sy;await rpc('td_save',{p:o});r.sy=true;ch=true;}
    const L=await rpc('td_list',{p_from:iso(new Date(Date.now()-45*864e5))})||[];
    const m={};RC.forEach(r=>m[r.id]=r);const ids=new Set();
    L.forEach(o=>{ids.add(o.id);const n=Object.assign({},o.data,{sy:true});if(!m[o.id]||JSON.stringify(m[o.id])!==JSON.stringify(n))ch=true;m[o.id]=n;});
    const nr=Object.values(m).filter(r=>!r.sy||ids.has(r.id));if(nr.length!==RC.length)ch=true;
    setRC(nr);SYN={t:Date.now(),err:false,busy:false};
  }catch(e){SYN.err=true;SYN.busy=false;}
  SYN.busy=false;return ch;}
const wgt=it=>it.total*DM[it.kind];
const sum=a=>a.reduce((x,y)=>x+(+y||0),0);
const itemsF=()=>K.items.filter(it=>fl==='all'||it.floor===fl);
/* ---- thực tế ---- */
function apl(it,j){ // quân thực tế của đầu việc ngày j (null = chưa có số)
  let v=null;const s=K.act&&K.act[it.id];if(s&&s[j]!=null)v=s[j];
  const d=K.dates[j];reps().forEach(r=>{if(r.date===d&&r.ppl&&r.ppl[it.id]!=null&&r.ppl[it.id]!=='')v=+r.ppl[it.id];});return v;}
function lastPct(it,d){const r=reps(),a=it.id,b=`${it.floor}|${it.zone}|ds|${it.kind}`;for(let i=r.length-1;i>=0;i--){const p=r[i].pct;if(!p||(d&&r[i].date>d))continue;const k=p[a]!=null&&p[a]!==''?a:p[b]!=null&&p[b]!==''?b:null;if(k)return{v:+p[k],date:r[i].date};}return null;}
function planPct(it,i){let s=0;for(let j=0;j<i&&j<it.plan_qty.length;j++)s+=it.plan_qty[j];return Math.min(100,s/it.total*100);}
const RATE=it=>{const q=sum(it.plan_qty),p=sum(it.plan_ppl);return q>0&&p>0?q/p:PER[it.kind];}; // KL làm được / người-ngày theo kế hoạch của chính tổ đó
const sibTh=it=>K.items.find(x=>x.floor===it.floor&&x.zone===it.zone&&x.kind==='th'&&(x.sub||'')===(it.sub==='cc'||it.sub==='cv'?'tc':it.sub==='cf'?'th':''));
const isCol=it=>it.sub==='cc'||it.sub==='tc'||it.sub==='cv';
function calc(it,t0,d){ // KL đã làm ước tính: số quân thực tế các ngày đã qua (chỉ số < t0) × năng suất; zone đã đổ BT = 100%
  const r=RATE(it);let est=it.base?it.base.q:0,pa=0,pk=0,miss=0;
  for(let j=0;j<t0&&j<N();j++){const v=apl(it,j),pl=it.plan_ppl[j]||0;pk+=pl;if(v!=null){est+=v*r;pa+=v;}else if(pl>0)miss++;}
  let act=Math.min(100,est/it.total*100);
  const a=lastPct(it,d);if(a&&a.v>act)act=a.v;
  if(it.kind==='cf'){const sb=sibTh(it),b=sb&&lastPct(sb,d);if(b&&b.v>=99.5)act=100;} // thép đã nghiệm thu thì cốp pha đã xong
  const pz=pouredDate(it.floor,it.zone);if(pz&&pz<=d)act=100;
  if(isCol(it)&&it.pour<d)act=100; // cột/vách đã qua ngày đổ theo báo cáo ngày
  return{act,pa,pk,miss,est,r};
}
function info(it,d){
  const t=ix(d),t0=Math.min(Math.max(t,0),N()),i=Math.min(Math.max(t,0),N()-1),pi=ix(it.pour);
  const pp=planPct(it,t0),c=calc(it,t0,d),act=c.act,r=c.r;
  const done=act>=99.5,rem=done?0:it.total*(1-act/100);
  const dl=t>pi?0:Math.max(0,pi-Math.max(t,0)+1),dlc=Math.max(1,dl>0?dl:WIN());
  let pn=0;for(let j=Math.max(t,0);j<=Math.min(pi,N()-1);j++)pn+=it.plan_ppl[j]||0;
  const capKH=pn*r,short=done?0:Math.max(0,rem-capKH),gap=act-pp,sev=done?0:Math.max(-gap,short/it.total*100);
  const lateF=!done&&sev>=3,xp=Math.max(0,rem/(r*dlc)-(dl>0?pn/dl:0)),st=done?'ok':(pp<0.5&&act<0.5&&!lateF)?'na':lateF?(xp>=3||gap<-10?'bd':'wn'):gap>=-3?'ok':'wn';
  let s3=0,n3=0;for(let j=t0-1;j>=0&&n3<3;j--){const v=apl(it,j);if(v!=null){s3+=v;n3++;}}
  const avg3=n3?s3/n3:null;
  return{pp,act,cur:act,rem,remPp:it.total*(1-pp/100),dl,pplNeed:done?0:rem/(r*dlc),pplPlan:dl>0?pn/dl:0,pplToday:it.plan_ppl[i]||0,pplAct:apl(it,i),
    cong:rem*DM[it.kind],congPp:it.total*(1-pp/100)*DM[it.kind],short,gap,late:!done&&sev>=3,st,done,hd:c.pk>0?c.pa/c.pk*100:null,pa:c.pa,pk:c.pk,miss:c.miss,r,avg3,eta:!done&&avg3>0?Math.ceil(rem/(avg3*r)):null,capKH};
}
function zones(){const m={};K.items.forEach(it=>{const k=it.floor+' '+it.zone;(m[k]=m[k]||{k,floor:it.floor,zone:it.zone,ntp:it.ntp,pour:it.pour,items:[]}).items.push(it);});return Object.values(m).sort((a,b)=>a.pour.localeCompare(b.pour)||a.k.localeCompare(b.k));}
const zonesF=()=>zones().filter(z=>fl==='all'||z.floor===fl);
const RANK={na:0,ok:1,wn:2,bd:3};
function zInfo(z,d){let w=0,pp=0,ac=0,cong=0,st='na',pa=0,pk=0,ppl=0,pat=0,pah=false,late=0;
  z.items.forEach(it=>{const x=info(it,d),ww=wgt(it);w+=ww;pp+=x.pp*ww;ac+=x.act*ww;cong+=x.cong;if(RANK[x.st]>RANK[st])st=x.st;pa+=x.pa;pk+=x.pk;ppl+=x.pplToday;if(x.pplAct!=null){pat+=x.pplAct;pah=true;}if(x.late)late++;});
  return{pp:pp/w,act:ac/w,cur:ac/w,cong,has:true,st,hd:pk>0?pa/pk*100:null,ppl,pat:pah?pat:null,late};}
const COL={ok:'#2e8b57',wn:'#e0a100',bd:'#c0392b',na:'#7b8a91'};
const LAB={ok:'Đạt kế hoạch',wn:'Chậm nhẹ',bd:'Chậm nhiều',na:'Chưa đến kế hoạch làm'};
const FC={B1:'#6a4c93',T1:'#1d7a8c'};
const chip=st=>`<span class="tdc" style="background:${COL[st]}">${LAB[st]}</span>`;
const bar=(pp,act,col,hd)=>`<div class="tdb" style="background:${col}33"><i style="width:${Math.min(100,act==null?0:act)}%;background:${col}"></i><u style="left:${Math.min(100,pp)}%"></u><span class="tdbt">${act==null?'TT chưa nhập %'+(hd!=null?' (huy động '+f1(hd,0)+'%)':''):'TT '+f1(act,0)+'%'} · KH ${f1(pp,0)}%</span></div>`;
function css(){if($('#tdcss'))return;const s=document.createElement('style');s.id='tdcss';s.textContent=`
.tdsum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}.tdsm{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 10px 9px}.tdsm b{display:block;font-size:24px;font-weight:800;line-height:1.1}.tdsm span{display:block;font-size:12.5px;margin-top:3px}.tdsm small{display:block;font-size:11.5px;color:var(--mute);margin-top:4px;line-height:1.3}

#tdr{max-width:980px;margin:0 auto;padding:10px 12px calc(40px + env(safe-area-inset-bottom))}
#tdr h3{font-size:15px;margin:18px 0 6px}
.tdfl{position:sticky;top:0;z-index:3;background:var(--bg);padding:6px 0;display:flex;gap:6px}
.tdfl{align-items:center}.tdfl label{font-weight:700;font-size:14px}.tdfl select{flex:1;border:2px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:10px;font-weight:700;font-size:15px}
.tdt{display:flex;gap:6px;overflow-x:auto;margin:6px 0 10px;scrollbar-width:none}.tdt::-webkit-scrollbar{display:none}
.tdt button{flex:1 0 auto;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 14px;font-weight:600;white-space:nowrap}
.tdt button[aria-pressed=true]{background:var(--acc);border-color:var(--acc);color:#fff}
.tdcols{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.tdcol{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:8px 10px}
.tdcol.kh{border-top:4px solid #3b6fb6}.tdcol.tt{border-top:4px solid var(--acc2)}
.tdcol h4{margin:0 0 4px;font-size:12px;letter-spacing:.3px;text-transform:uppercase;color:var(--mute)}
.tdcol .v{font-size:19px;font-weight:700;line-height:1.25}.tdcol .s{font-size:12px;color:var(--mute)}
.tdcard{background:var(--card);border:1px solid var(--line);border-left:6px solid var(--mute);border-radius:var(--r);padding:10px 12px;margin:8px 0}
.tdh{display:flex;justify-content:space-between;gap:8px;align-items:center}.tdh b{font-size:15px}
.tds{font-size:12.5px;color:var(--mute)}
.tdb{position:relative;height:20px;border-radius:6px;background:var(--line);margin:8px 0 4px}.tdbt{position:absolute;left:8px;top:0;line-height:20px;font-size:11.5px;font-weight:700;color:#111;text-shadow:0 0 3px #fff,0 0 3px #fff}
.tdb i{position:absolute;left:0;top:0;bottom:0;border-radius:6px}.tdb u{position:absolute;top:-3px;bottom:-3px;width:3px;z-index:1;background:#3b6fb6;text-decoration:none;border-radius:2px}
.tdc{color:#fff;border-radius:999px;font-size:11.5px;padding:2px 9px;white-space:nowrap}
.tdn{font-size:12.5px;background:var(--accbg);border-radius:var(--r);padding:8px 10px;margin:8px 0}
.tdw{overflow-x:auto;-webkit-overflow-scrolling:touch}
table.tdtb{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}
.tdtb th,.tdtb td{border-bottom:1px solid var(--line);padding:6px 5px;text-align:right;white-space:nowrap}.tdtb th:first-child,.tdtb td:first-child{text-align:left;white-space:normal}
.tdtb th{font-size:11.5px;color:var(--mute);font-weight:600}.tdtb .k{background:rgba(59,111,182,.10)}.tdtb .t{background:rgba(227,100,20,.10)}
.tdtb tr.dz td:first-child{border-left:5px solid var(--c)}
.tdtb td.today,.tdtb th.today{outline:2px solid var(--acc2);outline-offset:-2px}
.tdmap{position:relative;max-width:430px;margin:8px auto;border:1px solid var(--line);border-radius:var(--r);overflow:hidden;background:#fff}
.tdmap img{display:block;width:100%}
.tdpin{position:absolute;transform:translate(-50%,-50%);border:2px solid #fff;border-radius:10px;padding:3px 7px;color:#fff;font-size:11.5px;font-weight:700;line-height:1.2;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.45);white-space:nowrap}
.tdpin small{display:block;font-weight:500;font-size:10px}.tdpin.sel{outline:3px solid #000}
.tdmt{font-size:12px;font-weight:700;color:#fff;padding:4px 10px;display:inline-block;border-radius:0 0 8px 0;position:absolute;left:0;top:0;z-index:2}
.tdlg{display:flex;flex-wrap:wrap;gap:8px;font-size:11.5px;color:var(--mute);margin:4px 0}.tdlg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.tdz{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}
.tdz button{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:7px 10px;font-size:13px;border-left:5px solid var(--c)}
.tdz button[aria-pressed=true]{background:var(--acc);color:#fff}
.tdf label{display:block;font-size:13px;color:var(--mute);margin:8px 0 3px}
.tdf input,.tdf select,.tdf textarea{width:100%;border:1px solid var(--line);border-radius:8px;padding:9px;font:inherit;background:var(--card);color:var(--ink)}
.tdrow{display:grid;grid-template-columns:1fr 78px 78px;gap:6px;align-items:center;margin:5px 0}
.tdrow.h{font-size:11.5px;color:var(--mute)}
.tdbtn{border:0;border-radius:var(--r);background:var(--acc2);color:#fff;font-weight:700;padding:12px 16px;width:100%;margin-top:12px}
.tdbtn.s{background:var(--accbg);color:var(--ink);width:auto;padding:6px 10px;margin:0;font-weight:600;font-size:12px}
.late{color:#c0392b;font-weight:700}
.tdcard.lt{border:1px solid #c0392b;border-left:6px solid #c0392b;background:rgba(192,57,43,.07)}
.tdalert{background:#c0392b;color:#fff;border-radius:var(--r);padding:9px 12px;font-weight:700;font-size:13px;margin:8px 0}
.tdok2{background:#2e8b57;color:#fff;border-radius:var(--r);padding:9px 12px;font-weight:700;font-size:13px;margin:8px 0}
.tdm{font-size:13px;margin:6px 0}.tdcard .tdtb{font-size:12px}.tdcard .tdtb th,.tdcard .tdtb td{padding:5px 3px}.tdcard .tdtb td:first-child{white-space:nowrap}.tdtb tr.lrow td{background:rgba(192,57,43,.12)}
.tdfh{color:#fff;font-weight:700;padding:5px 12px;border-radius:8px;margin:14px 0 6px;font-size:14px}
.tdfb{color:#fff;border-radius:6px;padding:1px 6px;font-size:11px}
details.tdzd{background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:8px 0}
details.tdzd>summary{list-style:none;cursor:pointer;padding:10px 12px;border-radius:var(--r)}details.tdzd>summary::-webkit-details-marker{display:none}
details.tdzd[open]>summary{border-bottom:1px solid var(--line)}.tdzb{padding:6px 10px 10px}
details.tdmd>summary{cursor:pointer;font-weight:700;font-size:14px;padding:10px 12px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:8px 0}
.tdsl{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}.tdsl label{font-size:12px;color:var(--mute);margin:0}.tdsl input{width:100%;margin-top:2px}
.tdbd{display:flex;gap:6px;align-items:center;margin:6px 0}
.tdpop{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:50;display:flex;align-items:center;justify-content:center;padding:20px}
.tdpb{background:var(--card);color:var(--ink);border-radius:14px;padding:22px 20px;max-width:340px;width:100%;text-align:center}
.tdok{width:56px;height:56px;border-radius:50%;background:#2e8b57;color:#fff;font-size:34px;line-height:56px;margin:0 auto 8px}
.tdsvg{width:100%;height:auto;min-width:640px}
`;document.head.appendChild(s);}
const head=()=>{const d=todayS();return`<div class="tds">Kết cấu vành khăn Tầng 1 và Hầm B1 · hôm nay ${dow(d)} ${dm(d)}</div>`};
function flbar(){return`<div class="tdfl"><label for="flsel">Tầng</label><select id="flsel" style="border-color:${fl==='all'?'#3d4a50':FC[fl]}"><option value="T1"${fl==='T1'?' selected':''}>Tầng 1</option><option value="B1"${fl==='B1'?' selected':''}>Hầm B1</option><option value="all"${fl==='all'?' selected':''}>Tất cả (chia theo tầng)</option></select></div>`;}
const legend=()=>`<div class="tdlg">${['ok','wn','bd','na'].map(k=>`<span><i style="background:${COL[k]}"></i>${LAB[k]}</span>`).join('')}</div>`;
function maps(sel,mode){ // mode 'go' = bấm pin mở tab Zone; 'f' = lọc
  const d=todayS(),fls=fl==='all'?['B1','T1']:[fl];let h='';
  fls.forEach(f=>{const M=K.maps[f];h+=`<div class="tdmap"><span class="tdmt" style="background:${FC[f]}">${f==='B1'?'Mặt bằng hầm B1':'Mặt bằng tầng 1'}</span><img src="${M.img}" alt="">`;
    zones().filter(z=>z.floor===f).forEach(z=>{const p=M.pins[z.zone],x=zInfo(z,d);if(!p)return;
      h+=`<button class="tdpin${sel===z.k?' sel':''}" data-pin="${esc(z.k)}" data-mode="${mode}" style="left:${p[0]*100}%;top:${p[1]*100}%;background:${COL[x.st]}">${z.zone}<small>đổ ${dm(z.pour)}</small></button>`;});
    h+='</div>';});
  return h+legend();}
/* ---- biểu đồ nhân lực + tiến độ + mốc ---- */
function chart(items,flAll){
  const d=todayS(),n=N(),W=Math.max(760,n*26),H=270,L=34,R=34,T=92,B=26,pw=(W-L-R)/n,ph=H-T-B;
  const kh=K.dates.map((_,j)=>sum(items.map(it=>it.plan_ppl[j])));
  const tt=K.dates.map((x,j)=>{let any=false,s=0;items.forEach(it=>{const v=apl(it,j);if(v!=null){any=true;s+=v}});return any?s:null});
  const mx=Math.max(10,...kh,...tt.map(v=>v||0))*1.1;
  const X=j=>L+j*pw,Y=v=>T+ph-v/mx*ph,Yp=p=>T+ph-p/100*ph;
  const tw=sum(items.map(wgt))||1;
  let cum=0;const khp=K.dates.map((_,j)=>{items.forEach(it=>{cum+=(it.plan_qty[j]||0)*DM[it.kind]});return cum/tw*100});
  let s=`<svg class="tdsvg" viewBox="0 0 ${W} ${H}" font-family="system-ui,sans-serif">`;
  for(let g=0;g<=4;g++){const v=mx/1.1*g/4;s+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#8884" /><text x="${L-4}" y="${Y(v)+3}" font-size="9" text-anchor="end" fill="#888">${Math.round(v)}</text>`;s+=`<text x="${W-R+4}" y="${Yp(g*25)+3}" font-size="9" fill="#888">${g*25}%</text>`;}
  K.dates.forEach((x,j)=>{const bw=pw*0.38;s+=`<rect x="${X(j)+pw*0.08}" y="${Y(kh[j])}" width="${bw}" height="${T+ph-Y(kh[j])}" fill="#3b6fb6" opacity=".4"/>`;
    if(tt[j]!=null)s+=`<rect x="${X(j)+pw*0.08+bw}" y="${Y(tt[j])}" width="${bw}" height="${T+ph-Y(tt[j])}" fill="#e36414"/>`;
    s+=`<text x="${X(j)+pw/2}" y="${H-12}" font-size="8" text-anchor="middle" fill="#888">${x.slice(8)}</text>`;if(x.slice(8)==='01'||j===0)s+=`<text x="${X(j)+pw/2}" y="${H-2}" font-size="8" text-anchor="middle" fill="#888">/${x.slice(5,7)}</text>`;});
  if(flAll&&K.act_total)K.act_total.forEach((v,j)=>{s+=`<circle cx="${X(j)+pw/2}" cy="${Y(v)}" r="2.6" fill="none" stroke="#888" stroke-width="1.4"/>`;});
  s+=`<polyline fill="none" stroke="#3b6fb6" stroke-width="2.4" points="${khp.map((p,j)=>`${X(j)+pw/2},${Yp(p)}`).join(' ')}"/>`;
  const pts=[];K.dates.forEach((x,j)=>{if(x>=d)return;let w=0,a=0;items.forEach(it=>{a+=calc(it,j+1,x).act*wgt(it);w+=wgt(it)});if(w)pts.push([X(j)+pw/2,Yp(a/w)]);});
  if(pts.length){s+=`<polyline fill="none" stroke="#e36414" stroke-width="2.6" points="${pts.map(p=>p.join(',')).join(' ')}"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#e36414"/>`).join('');}
  const ti=ix(d);if(ti>=0&&ti<n)s+=`<line x1="${X(ti)+pw/2}" x2="${X(ti)+pw/2}" y1="${T-8}" y2="${T+ph}" stroke="#e36414" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${X(ti)+pw/2}" y="${T-12}" font-size="9" font-weight="700" fill="#e36414" text-anchor="middle">hôm nay</text>`;
  const seen={};items.forEach(it=>{const k=it.floor+' '+it.zone;if(seen[k])return;seen[k]=1;const j=ix(it.pour);if(j<0||j>=n)return;const x=X(j)+pw/2;
    s+=`<line x1="${x}" x2="${x}" y1="${T-4}" y2="${T+ph}" stroke="${FC[it.floor]}" stroke-width="1.4" stroke-dasharray="2 2"/><polygon points="${x},${T-6} ${x-5},${T-14} ${x+5},${T-14}" fill="${FC[it.floor]}"/><text transform="translate(${x+3},${T-17}) rotate(-62)" font-size="9" font-weight="700" fill="${FC[it.floor]}">Đổ ${k}</text>`;});
  Object.keys(K.thep_ve||{}).forEach(k=>{if(!items.some(it=>it.floor+' '+it.zone===k))return;const j=ix(K.thep_ve[k]);if(j<0||j>=n)return;const x=X(j)+pw/2;s+=`<rect x="${x-4}" y="${T+ph-8}" width="8" height="8" transform="rotate(45 ${x} ${T+ph-4})" fill="#1f9d55"><title>Thép về ${k}</title></rect>`;});
  s+='</svg>';
  return`<div class="tdw">${s}</div><div class="tdlg"><span><i style="background:#3b6fb6;opacity:.5"></i>Quân kế hoạch/ngày</span><span><i style="background:#e36414"></i>Quân thực tế/ngày</span><span><i style="background:#3b6fb6"></i>% tiến độ kế hoạch (trục phải)</span><span><i style="background:#e36414"></i>% khối lượng đã làm (ước tính từ quân thực tế)</span><span>▼ đổ bê tông</span><span><i style="background:#1f9d55;transform:rotate(45deg)"></i>thép về</span>${flAll?'<span>◯ tổng quân ghi tay trong bảng giấy</span>':''}</div>`;
}
/* ---- màn hình ---- */
const fgroup=(list,fn)=>{ // chia theo tầng khi chọn Tất cả
  if(fl!=='all')return list.length?fn(list):'';
  return ['B1','T1'].map(f=>{const l=list.filter(x=>(x.floor||x.z&&x.z.floor)===f);return l.length?`<div class="tdfh" style="background:${FC[f]}">${FLN[f]}</div>`+fn(l):''}).join('');};
function mapBox(sel,mode,open){return`<details class="tdmd" data-k="map-${tab}"${open?' open':''}><summary>Mặt bằng chia zone (màu theo mức độ) · bấm để ${open?'thu gọn':'mở'}</summary>${maps(sel,mode)}</details>`;}
function vOv(){
  const d=todayS(),Z=zonesF(),it=itemsF(),i=clampI(d);
  let W=0,P=0,A=0,kq=0,tq=0,tqh=false;
  it.forEach(x=>{const f=info(x,d),w=wgt(x);W+=w;P+=f.pp*w;A+=f.act*w;kq+=x.plan_ppl[i]||0;if(f.pplAct!=null){tq+=f.pplAct;tqh=true;}});
  const open=Z.filter(z=>!poured(z)),dn=Z.filter(z=>poured(z)),nxt=open.filter(z=>z.pour>=d)[0]||open[0];
  const lateZ=open.filter(z=>zInfo(z,d).late>0);
  const box=(v,l,s)=>`<div class="tdsm"><b>${v}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
  let h=head()+`<div class="tdsum">`
    +box(dn.length+'/'+Z.length,'zone đã đổ BT',nxt?'Tiếp theo: '+esc(nxt.k)+' · '+dm(nxt.pour):'Đã đổ hết')
    +box(f1(A/W,0)+'%','khối lượng đã làm','Kế hoạch: '+f1(P/W,0)+'%')
    +box(tqh?tq:'–','quân thực tế hôm nay','Kế hoạch: '+kq+' người')
    +`</div>`;
  h+=lateZ.length?`<div class="tdalert">⚠ ${lateZ.length} zone đang chậm so với ngày đổ BT: ${lateZ.map(z=>esc(z.k)).join(', ')}. Quân kế hoạch không đủ để kịp.</div>`:`<div class="tdok2">✔ Các zone chưa đổ đang đạt kế hoạch.</div>`;
  const today=fgroup(it.filter(x=>(x.plan_qty[i]||0)>0||(x.plan_ppl[i]||0)>0),l=>{let t=`<div class="tdw"><table class="tdtb"><tr><th>Zone · việc</th><th class="k">KH quân</th><th class="t">TT quân</th><th class="k">KL kế hoạch</th></tr>`;
    l.forEach(x=>{const q=x.plan_qty[i]||0,p=x.plan_ppl[i]||0,a=apl(x,i);t+=`<tr><td>${esc(x.floor+' '+x.zone)} · ${esc(x.task)}${d===x.pour?' <b>(ngày đổ)</b>':''}</td><td class="k">${p}</td><td class="t">${a==null?'—':a}</td><td class="k">${q?f1(q,1)+' '+x.unit:'—'}</td></tr>`;});return t+'</table></div>';});
  if(today)h+='<h3>Việc hôm nay</h3>'+today;
  if(open.length)h+='<h3>Zone chưa đổ bê tông</h3>'+fgroup(open,l=>l.map(z=>zcard(z,d,false)).join(''));
  if(dn.length)h+=`<details class="tdmd" data-k="done-ov"><summary>Zone đã đổ BT (${dn.length})</summary>${dn.map(z=>`<div class="tdcard" style="border-left-color:${COL.ok}"><b>${esc(z.k)}</b> · ${esc(z.ntp)}<div class="tdm">${pourLine(z,d)}</div></div>`).join('')}</details>`;
  h+=mapBox(null,'go',false);
  h+=stepsHtml(false);
  h+=`<details class="tdmd" data-k="calc-ov"><summary>Cách tính các con số</summary><div class="tdn"><b>Kế hoạch</b> lấy từ file bố trí quân REV49 (19/11). <b>Khối lượng đã làm</b> = số quân thực tế các ngày đã qua × năng suất theo kế hoạch của tổ đó; zone đã đổ BT tính 100%, cốp pha tính xong khi thép đã nghiệm thu. <b>Quân cần</b> = khối lượng còn lại ÷ năng suất ÷ số ngày còn đến ngày đổ. Biểu đồ nhân lực và tiến độ xem ở tab <b>Dashboard</b>.</div></details>`;
  return h;
}
function zoneChips(){const d=todayS();return`<div class="tdz">${zonesF().map(z=>`<button data-zs="${esc(z.k)}" aria-pressed="${z.k===zsel}" style="--c:${COL[zInfo(z,d).st]}">${esc(z.k)}</button>`).join('')}</div>`;}
function dayGrid(it,d){
  const x=info(it,d),t=ix(d),pi=ix(it.pour),W=WIN(),r=x.r,f0=it.plan_ppl.findIndex(v=>v>0),lateP=!x.done&&t>pi;
  const a=Math.max(0,Math.min(f0<0?0:f0-(it.base?0:1),Math.max(t,0)));
  let b=lateP?t+W-1:Math.max(pi,t+2);b=Math.min(N()-1,Math.max(b,a+6));
  const todayA=apl(it,t),endD=lateP?t+W-1:pi,from=todayA!=null?t+1:t,days=Math.max(1,endD-from+1),rem2=Math.max(0,x.rem-(todayA!=null?todayA*r:0));
  const need=j=>x.done||j<t||j>endD?null:(j===t&&todayA!=null?null:rem2/(r*days));
  const dd=it.kind==='th'?2:1;
  let h='<div class="tdw"><table class="tdtb"><tr><th></th>'+K.dates.slice(a,b+1).map((y,j)=>`<th class="${a+j===t?'today':''}">${dow(y)}<br>${dm(y)}${a+j===pi?'<br><b>đổ BT</b>':a+j>pi&&!x.done&&a+j<=endD?'<br><b class="late">chậm +'+(a+j-pi)+'</b>':''}</th>`).join('')+'</tr>';
  const row=(lab,fn,cls)=>{h+=`<tr><td>${lab}</td>`+K.dates.slice(a,b+1).map((y,j)=>{const o=fn(a+j);return`<td class="${cls}${a+j===t?' today':''}${o&&o[1]==='l'?' late':''}">${o?(o[1]==='p'?'<i style="opacity:.6">'+o[0]+'</i>':o[1]==='a'?'<b>'+o[0]+'</b>':o[0]):'·'}</td>`;}).join('')+'</tr>'};
  row('Quân KH',j=>it.plan_ppl[j]?[it.plan_ppl[j]]:null,'k');
  row('Quân thực tế',j=>{const v=apl(it,j);return v==null?null:[v]},'t');
  const nd=j=>{ // quân cần để kịp: có số thực tế → lấy thực tế; ngày qua chưa có số → lấy KH; ngày tới → tính lại theo định mức
    const v=apl(it,j);if(j<=t&&v!=null)return[v,'a'];
    if(j<t)return it.plan_ppl[j]?[it.plan_ppl[j],'p']:null;
    const n=need(j);return n==null?null:[f1(n,0),n>(it.plan_ppl[j]||0)+0.5?'l':'n'];};
  row('Quân cần để kịp',nd,'t');
  row(`KL (${it.unit})`,j=>{const c=nd(j);if(!c)return it.plan_qty[j]?[f1(it.plan_qty[j],dd),'p']:null;const q=c[1]==='a'||c[1]==='p'?(c[1]==='a'?c[0]*r:it.plan_qty[j]||0):(+String(c[0]).replace(',','.'))*r;return[f1(q,dd),c[1]==='l'?'l':c[1]];},'k');
  return h+'</table></div><div class="tds">Đậm = số thực tế · nghiêng mờ = ngày chưa có số thực tế (lấy theo kế hoạch) · đỏ = quân cần để kịp'+(lateP?` (đã quá ngày đổ, cộng thêm ${W} ngày chậm, giữ quân thực tế)`:'')+'. KL ngày có quân thực tế = quân × định mức.</div>';}
function causeNote(z,d){
  const t=ix(d),L=[],its=K.items.filter(i=>i.floor===z.floor);
  let sa=0,sp=0,n=0;for(let j=Math.max(0,t-7);j<t;j++){const a=K.act_total&&K.act_total[j],p=sum(its.map(i=>i.plan_ppl[j]));if(a!=null&&p>0){sa+=a;sp+=p;n++;}}
  if(n>=2&&sa<sp*0.92)L.push(`quân thực tế bình quân ${n} ngày qua chỉ ${f1(sa/n,0)} người/ngày so với kế hoạch ${f1(sp/n,0)} (thiếu ${f1((1-sa/sp)*100,0)}%)`);
  const col=z.items.filter(i=>isCol(i)&&!poured(z)&&i.pour>=d);if(col.length)L.push('cột/vách bể của zone chưa đổ xong nên chưa vào được dầm sàn hết');
  const tv=thepVe(z);if(tv&&tv>d)L.push('thép dầm sàn chưa về, kế hoạch về '+dm(tv));
  if(K10&&z.floor==='T1'){const fr=Object.entries(K10.t1.free).filter(([k,v])=>v<0&&k>=d).map(e=>e[0]);if(fr.length)L.push(`quân kế hoạch cả tầng vượt năng lực ${K10.t1.cap} người/ngày (${dm(fr[0])}–${dm(fr[fr.length-1])}), nên đội không đủ người cho mọi zone cùng lúc`);
    const nt=(K10.notes||[]).filter(o=>o.d<=d).slice(-1)[0];if(nt)L.push(`TVGS nhắc ngày ${dm(nt.d)}: ${nt.t.length>150?nt.t.slice(0,150)+'…':nt.t}`);}
  return`<div class="tdm" style="border-left:4px solid #8a5a00;padding-left:8px;background:rgba(224,161,0,.1)"><b>Nguyên nhân chậm:</b> ${L.length?L.join('; ')+'.':'chưa đủ số liệu để xác định, cần nhập thêm quân thực tế theo zone.'}</div>`;}
const KN=(it,z)=>it.task&&it.sub?it.task:it.kind==='th'?'Cốt thép':z.floor==='B1'?'Cốp pha đất':'Cốp pha sàn';
const KS=(it)=>it.sub?it.task:it.kind==='th'?'Thép':'Cốp pha';
const KD=it=>it.kind==='th'?1:0;
function thepVe(z){const th=z.items.find(i=>i.kind==='th');if(!th)return null;if(K.thep_ve&&K.thep_ve[z.k])return K.thep_ve[z.k];const j=th.plan_ppl.findIndex(v=>v>0);return j>=0?K.dates[j]:null;}
function pourLine(z,d){const pd=poured(z),n=diff(d,z.pour);
  if(pd){const g=diff(z.pour,pd);return`<b style="color:${COL.ok}">✔ Đã đổ BT ngày ${dm(pd)}</b> (KH ${dm(z.pour)}${g<0?' · sớm '+(-g)+' ngày':g>0?' · trễ '+g+' ngày':' · đúng KH'})`;}
  if(n>0)return`Đổ BT theo KH: <b>${dm(z.pour)}</b> · còn ${n} ngày · chưa đổ`;
  if(n===0)return`Đổ BT theo KH: <b>hôm nay ${dm(z.pour)}</b> · chưa có báo cáo đã đổ`;
  return`<b style="color:${COL.bd}">Quá hạn đổ BT ${-n} ngày (KH ${dm(z.pour)}) · chưa có báo cáo đã đổ</b>`;}
function zcard(z,d,full){
  const zi=zInfo(z,d),m=K.kl[z.k]||{},pd=poured(z),xs=z.items.map(it=>({it,x:info(it,d)})),late=xs.filter(o=>o.x.late),tv=thepVe(z);
  let h=`<div class="tdcard${late.length?' lt':''}" style="border-left-color:${COL[zi.st]}"><div class="tdh"><b><span class="tdfb" style="background:${FC[z.floor]}">${z.floor}</span> ${esc(z.zone)} · ${esc(z.ntp)}</b>${chip(zi.st)}</div>`;
  h+=`<div class="tdm">${pourLine(z,d)}</div>`;
  if(late.length)h+=`<div class="tdalert">⚠ CHẬM – quân kế hoạch còn lại không đủ để kịp ngày đổ, cần tăng quân</div>`;
  h+=`<div class="tdw"><table class="tdtb"><tr><th>Hạng mục</th><th>Tổng</th><th class="t">Đã làm</th><th>Còn lại</th><th class="k">Quân KH</th><th class="t">Quân cần</th></tr>`;
  xs.forEach(({it,x})=>{const dd=KD(it);h+=`<tr class="${x.late?'lrow':''}"><td><b>${KS(it)}</b><br><small>${it.unit}</small></td><td>${f1(it.total,dd)}</td><td class="t">${f1(it.total*x.act/100,dd)}<br><small>${f1(x.act,0)}%</small></td><td>${f1(x.rem,dd)}</td><td class="k">${x.done?'—':f1(x.pplPlan,0)}</td><td class="t ${x.late?'late':''}">${x.done?'xong':f1(x.pplNeed,0)}</td></tr>`;});
  if(m.bt)h+=`<tr><td><b>Bê tông</b><br><small>m³</small></td><td>${f1(m.bt,0)}</td><td class="t">${pd?f1(m.bt,0):0}<br><small>${pd?'100':'0'}%</small></td><td>${pd?0:f1(m.bt,0)}</td><td colspan="2" class="tds" style="text-align:center">${pd?'đã đổ':'đổ '+dm(z.pour)}</td></tr>`;
  h+='</table></div><div class="tds">Quân KH / Quân cần = người mỗi ngày, trung bình từ hôm nay đến ngày đổ BT.</div>';
  late.forEach(({it,x})=>{h+=`<div class="tdm late">⚠ ${KN(it,z)}: còn ${f1(x.rem,KD(it))} ${it.unit} ${x.dl>0?'trong '+x.dl+' ngày':'– đã quá ngày đổ'} → cần <b>${f1(x.pplNeed,0)}</b> người/ngày, KH chỉ bố trí ${f1(x.pplPlan,0)} → <b>thiếu ${f1(Math.max(0,x.pplNeed-x.pplPlan),0)} người/ngày</b>.${x.avg3!=null?' 3 ngày qua thực tế TB '+f1(x.avg3,0)+' người/ngày'+(x.eta?' – giữ mức đó cần thêm '+x.eta+' ngày':''):''}</div>`;});
  if(late.length||(!pd&&diff(d,z.pour)<0))h+=causeNote(z,d);
  if(!late.length&&xs.some(o=>!o.x.done))h+=`<div class="tdm" style="color:${COL.ok}">✔ Kịp ngày đổ nếu giữ quân theo kế hoạch.</div>`;
  const cg=xs.reduce((a,o)=>a+o.x.cong,0),pa=xs.reduce((a,o)=>a+o.x.pa,0),pk=xs.reduce((a,o)=>a+o.x.pk,0);
  if(cg>0)h+=`<div class="tds">Công còn lại theo định mức: <b>${f1(cg,0)} công</b> (≈ ${f1(cg/HE,0)} người làm 1 ngày 11h)${pk>0?' · đã dùng từ '+dm(K.dates[0])+' đến hôm qua: '+f1(pa,0)+' người-ngày (KH '+f1(pk,0)+')':''}</div>`;
  if(tv)h+=`<div class="tds">Thép về công trường theo KH: <b>${dm(tv)}</b> (theo dõi thép về thực tế ở app QR thép)${m.area?' · sàn '+f1(m.area,0)+' m²':''}</div>`;
  if(full)xs.forEach(({it})=>{if(it.plan_ppl.some(v=>v>0))h+=`<details class="tdmd" data-k="dg-${esc(it.id)}"${OPEN.has('dg-'+it.id)?' open':''}><summary>Từng ngày: ${KN(it,z)}</summary>${dayGrid(it,d)}</details>`;});
  return h+'</div>';}
function zsum(z,d,extra){const zi=zInfo(z,d),n=diff(d,z.pour);
  return`<summary style="border-left:6px solid ${COL[zi.st]}"><div class="tdh"><b><span class="tdfb" style="background:${FC[z.floor]}">${z.floor}</span> ${esc(z.zone)} · ${esc(z.ntp)}</b>${chip(zi.st)}</div><div class="tds">KH đổ ${dm(z.pour)} · ${pourBadge(z)}${n>0&&!poured(z)?' (còn '+n+' ngày)':''}${extra?' · '+extra:''}</div>${bar(zi.pp,zi.has?zi.cur:null,COL[zi.st],zi.hd)}</summary>`;}
function zdet(z,d,key,body,extra){const ok=OPEN.has(key)||zsel===z.k;return`<details class="tdzd" data-k="${esc(key)}"${ok?' open':''}>${zsum(z,d,extra)}<div class="tdzb">${body}</div></details>`;}
function vZone(){
  const d=todayS(),Z=zonesF();if(zsel&&!Z.find(z=>z.k===zsel))zsel=null;
  let h=head()+mapBox(zsel,'f',true)+zoneChips();
  const list=(zsel?Z.filter(z=>z.k===zsel):Z).slice().sort((a,b)=>(poured(a)?1:0)-(poured(b)?1:0)||a.pour.localeCompare(b.pour));
  h+='<div class="tdn">Mỗi thẻ là một zone: ngày đổ BT, khối lượng tổng / đã làm / còn lại, quân KH và quân cần để kịp. Bấm "Từng ngày" để xem quân KH, thực tế và quân cần theo từng ngày.</div>';
  h+=`<div class="tdf"><label>Nếu chậm hơn ngày đổ: tính quân để kịp trong</label><select id="winsel">${[2,3,5,7].map(v=>`<option value="${v}"${v===WIN()?' selected':''}>${v} ngày</option>`).join('')}</select></div>`+fgroup(list,l=>l.map(z=>zcard(z,d,true)).join(''));
  return h+`<div class="tdn">Năng suất lấy theo kế hoạch của từng tổ (khoảng ${f1(PER.cf,1)} m² cốp pha và ${f1(PER.th,2)} tấn thép mỗi người mỗi ngày 11h theo định mức Excel).</div>`;
}
function vMan(){
  const d=todayS(),i=clampI(d),Z=zonesF();if(zsel&&!Z.find(z=>z.k===zsel))zsel=null;
  const its=itemsF().filter(it=>!zsel||(it.floor+' '+it.zone)===zsel);
  let h=head()+mapBox(zsel,'f',true)+zoneChips()+'<h3>Quân theo ngày: kế hoạch và thực tế</h3>'+chart(its,fl==='all'&&!zsel);
  h+='<h3>Tổ đội: cần bao nhiêu quân để kịp tiến độ</h3>';
  const CM={VGC:'VGC cộng',GDcons:'GDcons – ban ngày','Trọng':'Tổ Trọng'};
  const tbl=(fi)=>{if(fi==='T1'&&K10){const rows=K10.t1.rows,days=Object.keys(K10.t1.day_tot);let t='<div class="tdw"><table class="tdtb"><tr><th>Tổ</th><th class="k">KH hôm nay</th><th class="t">TT hôm nay</th><th>KH 7 ngày tới</th></tr>';
      let pt=0,p7=0;NT2.forEach(n=>{const mine=rows.filter(o=>o.team===n),pl=sum(mine.map(o=>o.ppl[d]||0)),w=sum(mine.map(o=>days.filter(y=>y>=d&&diff(d,y)<7).reduce((a,y)=>a+(o.ppl[y]||0),0)));pt+=pl;p7+=w;if(!pl&&!w)return;t+=`<tr><td><b>${n}</b></td><td class="k">${pl||'·'}</td><td class="t">—</td><td>${f1(w/7,0)}/ngày</td></tr>`;});
      const at=K.act_total&&K.act_total[i];return t+`<tr><td><b>Tổng</b></td><td class="k"><b>${pt}</b></td><td class="t"><b>${at!=null?at:'—'}</b></td><td>${f1(p7/7,0)}/ngày</td></tr></table></div><div class="tds">KH theo bảng điều quân 09–20/12 (năng lực ${K10.t1.cap}). Thực tế là tổng cốp pha + cốt thép + tiện ren của cả công trường theo báo cáo ngày, chưa tách từng tổ.</div>`;}
    const l0=its.filter(it=>!fi||it.floor===fi);let t='<div class="tdw"><table class="tdtb"><tr><th rowspan=2>Tổ</th><th rowspan=2>Cam kết</th><th class="k">Kế hoạch</th><th class="t">Thực tế</th><th rowspan=2>Cần</th></tr><tr><th class="k">hôm nay</th><th class="t">hôm nay</th></tr>';
    NTPS.forEach(n=>{let pl=0,tt=0,th=false,nd=0;l0.filter(it=>it.ntp===n&&it.pour>=d).forEach(it=>{const x=info(it,d);if(x.done)return;if((it.plan_ppl[i]||0)>0||(x.pp>0&&x.cur<x.pp)){pl+=it.plan_ppl[i]||0;nd+=x.pplNeed;}});
      l0.filter(it=>it.ntp===n).forEach(it=>{const v=apl(it,i);if(v!=null){tt+=v;th=true;}});const cm=K.commit[CM[n]][i];
      t+=`<tr><td><b>${n}</b></td><td>${fi?'—':cm}</td><td class="k">${pl}</td><td class="t">${th?tt:'—'}</td><td class="${!fi&&nd>cm+0.5?'late':''}">${f1(nd,0)}</td></tr>`;});return t+'</table></div>';};
  h+=fl==='all'?['B1','T1'].map(f=>`<div class="tdfh" style="background:${FC[f]}">${FLN[f]}</div>`+tbl(f)).join(''):tbl(fl);
  h+='<div class="tds">Cam kết là số người tổ cam kết cho cả hai tầng (chỉ hiện ở bảng một tầng khi chọn tầng cụ thể là "—").</div>';
  h+='<h3>Theo zone: quân kế hoạch và thực tế từng ngày</h3>'+fgroup(Z.filter(z=>!zsel||z.k===zsel),l=>l.map(z=>zdet(z,d,'mn-'+z.k,z.items.map(it=>`<div class="tdcard" style="border-left-color:${COL[info(it,d).st]}"><b>${esc(it.task)}</b> <span class="tds">· ${esc(z.ntp)}</span>${dayGrid(it,d)}</div>`).join(''))).join(''));
  return h+'<div class="tds">Ô "·" = chưa có số. Thực tế ghi tay trong bảng giấy chỉ có từ 19/11.</div>';
}
/* ---- KH T1–B4 (mục 10) ---- */
const FF=x=>x?dm(x)+(x.slice(0,4)!=='2026'?'/'+x.slice(2,4):''):'—';
function vKh(){
  if(!K10)return head()+'<div class="tdn">Chưa tải được kế hoạch mục 10. Kiểm tra mạng rồi mở lại.</div>';
  const T=K10.t1,B=K10.b2,d=todayS();
  let h=`<div class="tds">Nguồn: ${esc(K10.src)} · bản ${dm(K10.date)}</div>`;
  h+=`<h3>Tầng 1: ${esc(T.hdr)}</h3><div class="tdw"><table class="tdtb"><tr><th>Zone</th><th>Tổ</th><th>S m²</th><th>Cột</th><th>Sàn</th><th>BT cột/sàn/mũ (m³)</th><th>CP còn m²</th><th>Thép còn t</th></tr>`;
  T.zones.forEach(z=>{h+=`<tr><td><b>${esc(z.name)}</b></td><td>${esc(z.ntp)}</td><td>${f1(z.area,0)}</td><td>${FF(z.colpour)}</td><td><b>${FF(z.pour)}</b></td><td>${f1(z.colv,1)} / ${f1(z.slv,1)} / ${f1(z.mcv,1)}</td><td>${f1(z.cf_rem,0)}</td><td>${f1(z.th_rem,1)}</td></tr>`;});
  h+=`<tr><td colspan=5><b>Tổng</b></td><td>${f1(T.total.col,1)} / ${f1(T.total.slab,1)} / ${f1(T.total.mc,1)}</td><td colspan=2></td></tr></table></div>`;
  h+='<div class="tds">Z1.1 gồm bể nước và phần Z3.2 (P11–P9). Thép về công trường: '+T.zones.map(z=>z.tv?esc(z.name.split(' ')[0])+': '+esc(z.tv.replace('Thép về: ','').replace('Thép về sàn ','sàn ')):'').filter(Boolean).join(' · ')+'</div>';
  // bảng điều quân
  const days=Object.keys(T.day_tot),agg={};
  T.rows.forEach(o=>{const k=o.zone+'|'+o.task;(agg[k]=agg[k]||{zone:o.zone,task:o.task,v:{}});Object.entries(o.ppl).forEach(([dd,v])=>agg[k].v[dd]=(agg[k].v[dd]||0)+v);});
  h+=`<h3>Bảng điều quân 09/12 → 20/12 (người/ngày)</h3><div class="tdw"><table class="tdtb"><tr><th>Zone · việc</th>${days.map(y=>`<th class="${y===d?'today':''}">${dm(y)}</th>`).join('')}</tr>`;
  Object.values(agg).forEach(a=>{h+=`<tr><td>${esc(a.zone)} · ${esc(a.task)}</td>${days.map(y=>`<td class="k${y===d?' today':''}">${a.v[y]||'·'}</td>`).join('')}</tr>`;});
  h+=`<tr><td><b>Tổng cần</b></td>${days.map(y=>`<td><b>${T.day_tot[y]}</b></td>`).join('')}</tr><tr><td>Năng lực ${T.cap}</td>${days.map(y=>`<td class="${T.free[y]<0?'late':''}">${T.free[y]>0?'+':''}${T.free[y]}</td>`).join('')}</tr></table></div><div class="tds">Dòng cuối: dư (+) hoặc thiếu (−) so với năng lực ${T.cap} người/ngày. Thiếu nghĩa là kế hoạch điều quân đã vượt năng lực của các tổ.</div>`;
  // B2 đào đất
  h+=`<h3>${esc(B.title)}</h3><div class="tdn">${esc(B.rule)}<br>${esc(B.depth)}</div><div class="tdw"><table class="tdtb"><tr><th>Zone</th><th>Nhóm</th><th>T1 đổ</th><th>Bắt đầu</th><th>Xong</th><th>KL m³</th></tr>`;
  B.zones.forEach(z=>{h+=`<tr><td><b>${z.z}</b><br><small>${esc(z.ntp)}</small></td><td>${z.grp}</td><td>${z.t1?FF(z.t1):'—'}</td><td>${FF(z.start)}</td><td><b>${FF(z.end)}</b></td><td>${f1(z.vol,0)}</td></tr>`;});
  h+=`<tr><td colspan=5><b>Tổng B2</b></td><td><b>${f1(sum(B.zones.map(z=>z.vol)),0)}</b></td></tr></table></div>`;
  h+=`<details class="tdmd" data-k="kh-eq"><summary>Thiết bị và khối lượng đào theo ngày</summary><div class="tdw"><table class="tdtb"><tr><th>Thiết bị</th><th>SL</th><th>Năng suất</th></tr>${B.equip.map(e=>`<tr><td>${esc(e.n)}</td><td>${esc(e.q)}</td><td>${esc(e.p)}</td></tr>`).join('')}</table></div><div class="tdw"><table class="tdtb"><tr><th>Ngày</th><th>m³</th><th>%</th><th>Chuyến</th><th>Xe</th><th>Zone đào</th></tr>${B.daily.map(o=>`<tr><td>${o[0]}<br><small>${o[1]}</small></td><td>${f1(o[2],0)}</td><td>${o[3]}%</td><td>${o[4]}</td><td>${o[5]}</td><td style="white-space:normal">${esc(o[6])}</td></tr>`).join('')}</table></div><div class="tdn">${esc(B.gates)}</div></details>`;
  // lịch B2-B4
  const hasP2=f=>f==='B4';
  ['B2','B3','B4'].forEach(f=>{h+=`<details class="tdmd" data-k="kh-${f}"${f==='B2'?' open':''}><summary>Hầm ${f}: đào xong và đổ bê tông</summary><div class="tdw"><table class="tdtb"><tr><th>Zone</th><th>Tổ</th><th>Đào xong</th><th>${f==='B4'?'Đổ móng':'Đổ BT'}</th>${hasP2(f)?'<th>Đổ sàn</th>':''}</tr>${K10.sched.filter(o=>o.fl===f).map(o=>`<tr><td><b>${o.z}</b>${o.note?'<br><small>'+esc(o.note)+'</small>':''}</td><td>${esc(o.ntp)}</td><td>${FF(o.dig_end)}</td><td>${FF(o.pour1)}</td>${hasP2(f)?`<td>${FF(o.pour2)}</td>`:''}</tr>`).join('')}</table></div></details>`;});
  h+=`<h3>Mốc so với tiến độ tổng được duyệt 14/10/2026</h3><div class="tdw"><table class="tdtb"><tr><th>Hạng mục</th><th>Duyệt</th><th>Kế hoạch mới</th><th>Chênh</th></tr>${K10.miles.map(o=>`<tr><td>${esc(o.n)}<br><small>ID ${o.id}</small></td><td>${FF(o.a0)}–${FF(o.a1)}<br><small>${o.ad} ngày</small></td><td>${o.k0?FF(o.k0)+'–':'→'}${FF(o.k1)}${o.kd?'<br><small>'+o.kd+' ngày</small>':''}</td><td class="${o.off>0?'late':''}">${o.off>0?'+'+o.off+' ngày':'đúng'}</td></tr>`).join('')}</table></div>`;
  h+=`<h3>Nhân lực tổng T1 → B4 (năng lực ${T.cap} người/ngày)</h3><div class="tdw"><table class="tdtb"><tr><th>Giai đoạn</th><th>Người/ngày</th><th>Công việc</th></tr>${K10.mp_peaks.map(o=>`<tr><td>${o[0]}</td><td><b>${o[1]}</b></td><td style="white-space:normal">${esc(o[2])}</td></tr>`).join('')}</table></div>`;
  h+=`<details class="tdmd" data-k="kh-img"><summary>Bản kế hoạch gốc (6 trang) · bấm để xem</summary>${K10.images.map((u,i)=>`<div class="tds" style="margin-top:8px">${esc(K10.image_names[i])}</div><div class="tdw"><img src="${u}" style="width:100%;min-width:700px" loading="lazy" alt=""></div>`).join('')}</details>`;
  return h;
}
/* ---- Tính quân số theo định mức ---- */
let DMS={fl:'T1',z:'Z1.2',S:'',th:'',start:'',pour:'',pct:0};
function dmRef(){const o={};
  if(K10)K10.t1.zones.forEach(z=>o['T1|'+z.k]={S:z.area,th:z.th_rem,cf:z.cf_rem,bt:z.slv+z.mcv});
  if(K10)K10.b2.zones.forEach(z=>{if(z.s)o['B2|'+z.z]={S:z.s};});
  Object.keys(K.kl||{}).forEach(k=>{if(k.startsWith('B1 ')){const m=K.kl[k];o['B1|'+k.slice(3)]={S:m.area,th:m.thep,cf:m.cf,bt:m.bt};}});return o;}
function dmCalc(){
  const S=+DMS.S,pc=Math.min(100,Math.max(0,+DMS.pct||0))/100,thT=DMS.th===''?S*K10.dm.th_per_m2:+DMS.th,ref=dmRef()[DMS.fl+'|'+DMS.z];
  if(!(S>0)||!DMS.start||!DMS.pour)return'<div class="tdn">Nhập diện tích sàn, ngày bắt đầu và ngày đổ bê tông để tính.</div>';
  const n=diff(DMS.start,DMS.pour)+1;if(n<1)return'<div class="tdn late">Ngày đổ phải sau hoặc bằng ngày bắt đầu.</div>';
  const M=K10.dm,cc=S*M.cf*(1-pc),ct=thT*M.th*(1-pc),pc1=cc/(n*M.he),pt1=ct/(n*M.he),bt=S*M.bt_per_m2,tot=pc1+pt1;
  const dev=ref&&ref.S?(S-ref.S)/ref.S*100:null;
  let h=`<div class="tdsum"><div class="tdsm"><b>${f1(pc1,0)}</b><span>quân cốp pha/ngày</span><small>${f1(cc,0)} công</small></div><div class="tdsm"><b>${f1(pt1,0)}</b><span>quân cốt thép/ngày</span><small>${f1(ct,0)} công</small></div><div class="tdsm"><b>${f1(tot,0)}</b><span>tổng quân/ngày</span><small>${n} ngày làm</small></div></div>`;
  h+=`<div class="tdw"><table class="tdtb"><tr><th>Hạng mục</th><th>Khối lượng</th><th>Công</th><th>Người/ngày (11h)</th></tr><tr><td>Cốp pha sàn (${f1(M.cf,4)} công/m²)</td><td>${f1(S*(1-pc),0)} m²</td><td>${f1(cc,0)}</td><td>${f1(pc1,1)}</td></tr><tr><td>Cốt thép (${M.th} công/tấn)</td><td>${f1(thT*(1-pc),1)} tấn</td><td>${f1(ct,0)}</td><td>${f1(pt1,1)}</td></tr><tr><td>Bê tông sàn + mũ cột (ước theo m²)</td><td>${f1(bt,0)} m³</td><td colspan=2>đội đổ ${M.team_bt} người</td></tr></table></div>`;
  h+=`<div class="tds">Người/ngày = công ÷ (số ngày × ${M.he}); ${M.he} = 11 giờ ÷ 8 giờ. Ước BT = ${M.bt_per_m2} m³/m² theo tỉ lệ T1, thép dự kiến = ${M.th_per_m2} tấn/m² khi chưa nhập.</div>`;
  if(tot>M.cap)h+=`<div class="tdalert">⚠ Cần ${f1(tot,0)} người/ngày, vượt năng lực ${M.cap} người/ngày. Nên kéo dài thêm ngày hoặc tăng tổ.</div>`;else h+=`<div class="tdok2">✔ Trong năng lực ${M.cap} người/ngày (chưa tính các zone khác làm cùng lúc).</div>`;
  if(dev!=null){h+=Math.abs(dev)>3?`<div class="tdalert">⚠ Diện tích nhập ${f1(S,0)} m² lệch ${f1(dev,1)}% so với bản vẽ/kế hoạch (${f1(ref.S,0)} m²). Kiểm tra lại bản vẽ trước khi dùng.</div>`:`<div class="tdok2">✔ Khớp bản vẽ: ${f1(ref.S,0)} m² (lệch ${f1(dev,1)}%).</div>`;
    if(ref.th!=null)h+=`<div class="tds">Đối chiếu với kế hoạch zone ${esc(DMS.fl+' '+DMS.z)}: cốp pha ${f1(ref.cf,0)} m², thép ${f1(ref.th,1)} tấn, BT ${f1(ref.bt,0)} m³.</div>`;}
  else h+='<div class="tds">Zone này chưa có diện tích bản vẽ để đối chiếu, cần nhập tay từ bản vẽ.</div>';
  return h;}
function vDm(){
  const ref=dmRef(),fls=['T1','B1','B2','B3','B4'],zs=Object.keys(ref).filter(k=>k.startsWith(DMS.fl+'|')).map(k=>k.split('|')[1]);
  const sel=ref[DMS.fl+'|'+DMS.z];
  let h=head()+`<div class="tdn">Nhập ngày hoàn thành theo kế hoạch và diện tích sàn. App tính quân cốp pha, cốt thép mỗi ngày theo định mức (cốp pha ${DM.cf*100} công/100 m², thép 5 công/tấn) và đối chiếu với diện tích trong bản vẽ.</div><div class="tdf">
<label>Tầng</label><select id="dmf">${fls.map(f=>`<option${f===DMS.fl?' selected':''}>${f}</option>`).join('')}</select>
<label>Zone (tự điền diện tích từ bản vẽ nếu có)</label><select id="dmz"><option value="">— nhập tay —</option>${zs.map(z=>`<option${z===DMS.z?' selected':''}>${esc(z)}</option>`).join('')}</select>
<label>Diện tích sàn (m²)</label><input id="dmS" type="number" step="0.01" inputmode="decimal" value="${DMS.S}">
<label>Khối lượng thép (tấn), để trống = ước theo m²</label><input id="dmT" type="number" step="0.1" inputmode="decimal" value="${DMS.th}">
<label>Ngày bắt đầu</label><input id="dmA" type="date" value="${DMS.start}">
<label>Ngày đổ bê tông theo kế hoạch</label><input id="dmB" type="date" value="${DMS.pour}">
<label>Đã làm (%)</label><input id="dmP" type="number" min="0" max="100" inputmode="decimal" value="${DMS.pct}"></div><div id="dmo">${dmCalc()}</div>`;
  return h;}
function bindDm(r){
  const g=id=>r.querySelector('#'+id);if(!g('dmS'))return;
  const upd=()=>{DMS.S=g('dmS').value;DMS.th=g('dmT').value;DMS.start=g('dmA').value;DMS.pour=g('dmB').value;DMS.pct=g('dmP').value;g('dmo').innerHTML=dmCalc();};
  ['dmS','dmT','dmA','dmB','dmP'].forEach(i=>g(i).oninput=upd);
  g('dmf').onchange=()=>{DMS.fl=g('dmf').value;DMS.z='';draw();};
  g('dmz').onchange=()=>{DMS.z=g('dmz').value;const o=dmRef()[DMS.fl+'|'+DMS.z];if(o){DMS.S=String(o.S);DMS.th=o.th!=null?String(o.th):'';}draw();};
}

/* ---- báo cáo ---- */
const hhmm=ts=>{const x=new Date(ts);return String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
/* ---- sản lượng theo BPTC hầm tổng thể ---- */
const LVS=[['B1','Hầm B1'],['T1','Tầng 1'],['B2','Hầm B2'],['B3','Hầm B3'],['B4','Hầm B4 (móng, sàn)'],['S','Tiến trình chung (đào đất, shoring…)']];
const LVN=Object.fromEntries(LVS);
const STEPS=[
 [1,'Thi công tường vây, kingpost, dầm capping beam','m'],
 [2,'Đào đất đến đáy sàn B1, đào cục bộ đến đáy dầm','m'],
 [3,'Cốp pha đất, cốt thép, đổ bê tông sàn vành khăn B1','L','B1'],
 [4,'Giáo chống, cốp pha, cốt thép, đổ bê tông sàn vành khăn T1','L','T1'],
 [5,'Sàn T1 đạt 100% cường độ, đào đất đến cao độ -12.250','m'],
 [6,'Cốp pha chống, cốt thép, đổ bê tông sàn vành khăn B2','L','B2'],
 [7,'Sàn B2 đạt 70% cường độ, đào đất đến cao độ -15.750','m'],
 [8,'Cốp pha chống, cốt thép, đổ bê tông sàn vành khăn B3','L','B3'],
 [9,'Thi công hệ shoring lớp 3','m'],
 [10,'Sàn B3 đạt 100%, đào đến đáy sàn B4 (-18.35), móng bè (-20.35), móng pít (-22.35)','m'],
 [11,'Đổ bê tông móng và sàn hầm B4','L','B4'],
 [12,'Fill lỗ mở biện pháp, đổ sàn lỗ mở B3','F','B3'],
 [13,'Fill lỗ mở biện pháp, đổ sàn lỗ mở B2','F','B2'],
 [14,'Fill lỗ mở biện pháp, đổ sàn lỗ mở B1','F','B1'],
 [15,'Fill lỗ mở biện pháp, đổ sàn lỗ mở T1','F','T1']];
const WP={cf:.3,th:.3,bt:.4},WL={cf:'Cốp pha',th:'Cốt thép',bt:'Bê tông'};
const lvZones=lv=>{const p=K.maps&&K.maps[lv]&&K.maps[lv].pins;return p&&(lv==='B1'||lv==='T1')?Object.keys(p).sort():[];};
// danh mục hạng mục: [mã, tên, nhãn cốp pha]
function cat(lv,zn){
  const cfn=lv==='B1'?'Cốp pha đất':'Cốp pha';
  if(lv==='S')return STEPS.filter(s=>s[2]==='m').map(s=>['S'+s[0],'Bước '+s[0]+': '+s[1],null]);
  const zs=lvZones(lv).length>0;
  if(zs&&zn!=='ALL')return [['ds','Dầm – sàn (+ mũ cột)',cfn],['cot','Cột','Cốp pha'],['vach','Vách','Cốp pha']];
  if(lv==='B1')return [['bn1','Bể nước PCCC B1 – đợt 1: chân vách (BPTC 030)','Cốp pha'],['bn2','Bể nước PCCC B1 – đợt 2: vách (BPTC 032)','Cốp pha'],['lomo','Fill lỗ mở biện pháp, sàn lỗ mở','Cốp pha']];
  if(lv==='T1')return [['lomo','Fill lỗ mở biện pháp, sàn lỗ mở','Cốp pha']];
  if(lv==='B4')return [['mong','Móng bè, sàn hầm B4, móng pít','Cốp pha'],['cot','Cột','Cốp pha'],['vach','Vách','Cốp pha']];
  return [['ds','Dầm – sàn (+ mũ cột) vành khăn','Cốp pha'],['cot','Cột','Cốp pha'],['vach','Vách','Cốp pha'],['lomo','Fill lỗ mở biện pháp, sàn lỗ mở','Cốp pha']];
}
const sid=(lv,zn,code,w)=>w?`${lv}|${zn}|${code}|${w}`:`${lv}|${zn}|${code}`;
function lastId(id,d){const r=reps();for(let i=r.length-1;i>=0;i--){const p=r[i].pct;if(p&&p[id]!=null&&p[id]!==''&&(!d||r[i].date<=d))return{v:+p[id],date:r[i].date,who:r[i].who,ts:r[i].ts};}return null;}
const slId=it=>`${it.floor}|${it.zone}|ds|${it.kind}`;
function elPct(lv,zn,code){ // % hạng mục + từng đầu việc
  const v={};['cf','th','bt'].forEach(w=>{const a=lastId(sid(lv,zn,code,w));v[w]=a?a.v:null;});
  const any=['cf','th','bt'].some(w=>v[w]!=null&&v[w]>0);
  const p=v.bt!=null&&v.bt>=99.5?100:['cf','th','bt'].reduce((s,w)=>s+(v[w]||0)*WP[w],0);
  const st=p>=99.5?'ok':any?'wn':'na';
  return{v,p,st,any};
}
function manPct(n){const a=lastId('S|'+n);return a?a.v:null;}
function pouredDate(lv,zn,code){ // ngày bê tông đạt 100% lần đầu
  const id=sid(lv,zn,code||'ds','bt');let d=null;reps().forEach(r=>{if(d)return;if(r.pct&&r.pct[id]!=null&&+r.pct[id]>=99.5)d=r.date;});return d;}
const poured=z=>pouredDate(z.floor,z.zone);
function stepInfo(s){
  const t=s[2];let p=null;
  if(t==='m'){p=manPct(s[0]);}
  else{const lv=s[3];const zs=lvZones(lv);
    const code=t==='F'?'lomo':lv==='B4'?'mong':'ds';
    const list=(t==='L'&&zs.length)?zs.map(z=>elPct(lv,z,'ds')):[elPct(lv,'ALL',code)];
    p=list.some(x=>x.any)?list.reduce((a,x)=>a+x.p,0)/list.length:null;
    s=Object.assign([],s,{pours:t==='L'&&zs.length?zs.filter(z=>pouredDate(lv,z)).length:null,nz:zs.length});}
  const st=p==null?'na':p>=99.5?'ok':'wn';
  return{p,st,pours:s.pours,nz:s.nz};
}
const SLB={ok:'Hoàn thành',wn:'Đang thi công',na:'Chưa thi công'};
const schip=(st,p)=>`<span class="tdc" style="background:${COL[st]}">${SLB[st]}${st==='wn'&&p!=null?' '+f1(p,0)+'%':''}</span>`;
const pbar=(p,st)=>`<div class="tdb" style="background:${COL[st]}33"><i style="width:${Math.min(100,p||0)}%;background:${COL[st]}"></i><span class="tdbt">${p==null?'chưa có số liệu':f1(p,0)+'%'}</span></div>`;
function stepsHtml(open){
  const I=STEPS.map(s=>({s,i:stepInfo(s)}));const cur=I.find(x=>x.i.st!=='ok');
  let h=`<details class="tdmd" data-k="steps"${open?' open':''}><summary>Tiến trình hầm theo BPTC tổng thể · ${cur?'đang ở bước '+cur.s[0]:'hoàn thành'}</summary>`;
  I.forEach(({s,i})=>{h+=`<div class="tdcard" style="border-left-color:${COL[i.st]}"><div class="tdh"><b>Bước ${s[0]}</b>${schip(i.st,i.p)}</div><div class="tds">${esc(s[1])}${i.pours!=null?' · đã đổ BT '+i.pours+'/'+i.nz+' zone':''}</div>${pbar(i.p,i.st)}</div>`;});
  return h+'<div class="tds">Nguồn: BPTC hầm tổng thể MOS.010 (15 bước). Bước đào đất, shoring do GS BCH nhập % ở mục "Tiến trình chung". Các bước còn lại tính tự động từ sản lượng từng zone (cốp pha 30%, cốt thép 30%, bê tông 40%; bê tông đổ xong tính 100%).</div></details>';
}
function pourBadge(z){const d=poured(z),t=todayS();
  if(d)return`<b style="color:${COL.ok}">✔ đã đổ BT ${dm(d)}</b>`;
  return z.pour<t?`<b style="color:${COL.bd}">chưa báo cáo đã đổ (KH ${dm(z.pour)})</b>`:'chưa đổ BT';}
function slLevels(){ // bảng tổng hợp từng tầng, từng zone
  let h='';
  ['B1','T1','B2','B3','B4'].forEach(lv=>{
    const zs=lvZones(lv),unit=zs.length?zs:['ALL'];
    let tot=0,n=0;const rows=unit.map(zn=>{
      const cs=cat(lv,zn),ds=zs.length?elPct(lv,zn,'ds'):null;
      const body=cs.map(c=>{const e=elPct(lv,zn,c[0]);
        return`<tr><td>${esc(c[1])}</td>${['cf','th','bt'].map(w=>`<td class="t">${e.v[w]==null?'·':f1(e.v[w],0)+'%'}</td>`).join('')}<td>${schip(e.st,e.p)}</td></tr>`;}).join('');
      const m=cs.map(c=>elPct(lv,zn,c[0]));const zp=m.length?m.reduce((a,x)=>a+x.p,0)/m.length:0;tot+=zp;n++;
      const zst=m.every(x=>x.st==='ok')?'ok':m.some(x=>x.any)?'wn':'na';
      const key='sl-'+lv+'-'+zn;
      const pz=zs.length?pouredDate(lv,zn):null,kz=zs.length?K.items.find(i=>i.floor===lv&&i.zone===zn):null;
      const sub=zs.length?(pz?`<b style="color:${COL.ok}">✔ đã đổ BT dầm sàn ${dm(pz)}</b>`:kz&&kz.pour<todayS()?`<b style="color:${COL.bd}">chưa báo cáo đã đổ (KH ${dm(kz.pour)})</b>`:kz?'chưa đổ BT · KH '+dm(kz.pour):'chưa đổ BT · không có trong kế hoạch REV49'):'';
      return`<details class="tdzd" data-k="${esc(key)}"${OPEN.has(key)?' open':''}><summary style="border-left:6px solid ${COL[zst]}"><div class="tdh"><b>${zn==='ALL'?'Toàn tầng':'Zone '+esc(zn.slice(1))}</b>${schip(zst,zp)}</div>${sub?`<div class="tds">${sub}</div>`:''}${pbar(m.length?zp:null,zst)}</summary><div class="tdzb"><div class="tdw"><table class="tdtb"><tr><th>Hạng mục</th><th>Cốp pha</th><th>Cốt thép</th><th>Bê tông</th><th>Trạng thái</th></tr>${body}</table></div></div></details>`;}).join('');
    h+=`<div class="tdfh" style="background:${FC[lv]||'#3d4a50'}">${LVN[lv]} · tiến độ chung ${f1(tot/n,0)}%</div>`+rows;
  });
  return h;
}

let MODE='plan';
const QF={fl:'B1',z:'',who:'',d:null,s:null};
const WHK={qn:'td_who',sl:'td_who_sl'};
const PPL={qn:[['Phan Tiến Đạt','GSHT'],['Phạm Tiến Sỹ','GSHT'],['Nguyễn Anh Tân','GSHT'],['Huỳnh Viết Minh Quân','GSTB'],['Nguyễn Minh Long','GSHT'],['Lê Đình Tú','GSHT'],['Nguyễn Thanh Trực','MEP'],['Đỗ Trường Hải','Giám sát chính']],
 sl:[['Nguyễn Khắc Vũ','QAQC'],['Lê Tuấn Anh','QAQC'],['Phạm Viết Vũ','SHOP/BPTC'],['Huỳnh Tấn Phát','SHOP/BPTC']]};
function whoField(kind,label){const L=PPL[kind],inL=L.some(x=>x[0]===QF.who),oth=QF.who&&!inL;
  return`<label>${label}</label><select id="rwho"><option value="">— Chọn tên —</option>${L.map(x=>`<option value="${esc(x[0])}"${QF.who===x[0]?' selected':''}>${esc(x[0])}</option>`).join('')}<option value="__o"${oth?' selected':''}>Khác (nhập tên)</option></select>${oth?`<input id="rwo" placeholder="Họ và tên" value="${esc(QF.who)}" autocomplete="off">`:''}`;}
const isK=(r,k)=>k==='qn'?(r.k?r.k==='qn':!!r.ppl&&Object.keys(r.ppl).length>0):(r.k?r.k==='sl':!!r.pct&&Object.keys(r.pct).length>0);
const itName=id=>{const it=K.items.find(x=>x.id===id);return it?it.task:id;};
function board(kind){
  if(kind==='sl')return boardSl();
  const d=bdate||todayS(),R=reps().filter(r=>r.date===d&&isK(r,kind)).sort((a,b)=>a.ts-b.ts);
  const T=kind==='qn'?'Bảng theo dõi báo cáo quân số':'Bảng theo dõi sản lượng đã nhập';
  let h=`<div class="tdh"><b>${T}</b><span class="tds">${SYN.err?'<span class="late">chưa kết nối được</span>':SYN.t?'cập nhật '+hhmm(SYN.t):'đang tải…'}</span></div><div class="tdbd"><button class="tdbtn s" data-bd="-1">‹</button><b>${dow(d)} ${dm(d)}${d===todayS()?' (hôm nay)':''}</b><button class="tdbtn s" data-bd="1">›</button><button class="tdbtn s" data-bd="r">Làm mới</button></div>`;
  const unsent=reps().filter(r=>!r.sy).length;if(unsent)h+=`<div class="tdn late">Có ${unsent} báo cáo chưa gửi được lên hệ thống. App sẽ tự gửi lại khi có mạng.</div>`;
  if(!R.length)return h+'<div class="tdn">Chưa có báo cáo nào trong ngày này.</div>';
  const zname=r=>r.zone||'—';
  h+=`<div class="tdw"><table class="tdtb"><tr><th>Giám sát</th><th>Tầng</th><th>Zone</th><th>${kind==='qn'?'Công nhân':'Sản lượng (% tích lũy)'}</th><th>Giờ</th></tr>`;
  R.forEach(r=>{const own=r.dev===DEV;let v;
    if(kind==='qn'){v=Object.values(r.ppl||{}).reduce((a,b)=>a+(+b||0),0)+' người<br><small class="tds">'+(r.ses==='am'?'đầu ngày':'cuối ngày')+'</small>';}
    else v=Object.keys(r.pct||{}).map(k=>esc(itName(k))+' '+f1(r.pct[k],0)+'%').join('<br>');
    h+=`<tr><td><b>${esc(r.who||'—')}</b></td><td>${esc(r.fl||'')}</td><td>${esc(zname(r))}</td><td>${v}</td><td>${hhmm(r.ts)}${own?` <button class="tdbtn s" data-rd="${esc(r.id)}" title="Xóa báo cáo này">✕</button>`:''}</td></tr>`;});
  return h+'</table></div><div class="tds">Báo cáo của mọi người trên các máy đều hiện ở đây. Chỉ người gửi mới xóa được báo cáo của mình.</div>';
}
function formHead(kind){
  const d=todayS(),Z=zones().filter(z=>z.floor===QF.fl).sort((a,b)=>(b.pour>=d)-(a.pour>=d)||a.pour.localeCompare(b.pour));
  if(!QF.z||!Z.find(z=>z.k===QF.z))QF.z=Z.length?Z[0].k:'';
  const whos=[...new Set(reps().map(r=>r.who).filter(Boolean))];
  const hr=new Date().getHours();
  if(QF.who==='')QF.who=ld(WHK[kind],'')||'';
  if(!QF.d)QF.d=d;if(!QF.s)QF.s=hr>=15?'pm':'am';
  return whoField(kind,'1. Giám sát phụ trách'+(kind==='sl'?' (người nhập)':'')+' (bắt buộc)')+`
  <label>2. Tầng</label><select id="qfl"><option value="B1"${QF.fl==='B1'?' selected':''}>Hầm B1</option><option value="T1"${QF.fl==='T1'?' selected':''}>Tầng 1</option></select>
  <label>3. Zone</label><select id="qz">${Z.map(z=>`<option value="${esc(z.k)}"${z.k===QF.z?' selected':''}>${esc(z.zone)} · ${esc(z.ntp)}${z.pour<d?' (đã đổ)':' · đổ '+dm(z.pour)}</option>`).join('')}</select>
  <label>Ngày báo cáo</label><input type="date" id="rd" value="${QF.d}">`+(kind==='qn'?`<label>Phiên báo cáo</label><select id="rs"><option value="am"${QF.s==='am'?' selected':''}>Đầu ngày (7h–8h)</option><option value="pm"${QF.s==='pm'?' selected':''}>Cuối ngày (17h30–19h)</option></select>`:'');
}
function vQn(){
  const d=todayS(),i=clampI(d),z=zones().find(x=>x.k===QF.z);
  let h=head()+`<div class="tdcard" id="tdboard" style="border-left-color:var(--acc2)">${board('qn')}</div><h3>Gửi báo cáo quân số</h3><div class="tdf">`+formHead('qn');
  const zz=zones().find(x=>x.k===QF.z);
  h+=`<label>4. Số công nhân từng đầu việc${zz?' · '+esc(zz.k)+' ('+esc(zz.ntp)+')':''}</label>`;
  if(zz){h+='<div class="tdrow h"><span>Đầu việc</span><span>Công nhân</span></div>';
    zz.items.forEach(it=>{const cur=apl(it,i);h+=`<div class="tdrow" style="grid-template-columns:1fr 96px"><span>${esc(it.task)}<br><small class="tds">KH hôm nay: ${it.plan_ppl[i]||0} người</small></span><input type="number" inputmode="numeric" min="0" data-p="${esc(it.id)}" placeholder="${it.plan_ppl[i]||0}" value="${cur==null?'':cur}"></div>`;});}
  h+=`<label>Quân tăng ca sau 17h30 (tổng)</label><input type="number" inputmode="numeric" min="0" id="rot" value="0"><label>Ghi chú (vật tư, vướng mắc, thiếu quân…)</label><textarea id="rn" rows="3"></textarea><button class="tdbtn" id="rsv">Gửi báo cáo</button></div>`;
  return h;
}
function slContent(r){
  const g={};
  Object.keys(r.pct||{}).forEach(id=>{const q=id.split('|');
    if(q[0]==='S'){g['S'+q[1]]={n:'Bước '+q[1],x:[f1(r.pct[id],0)+'%']};return;}
    const lv=q[0],zn=q[1],code=q[2],w=q[3];const c=cat(lv,zn).find(x=>x[0]===code);const k=zn+'|'+code;
    (g[k]=g[k]||{n:c?c[1]:code,x:[],o:{}}).o[w]=r.pct[id];});
  return Object.values(g).map(e=>e.o?esc(e.n)+': '+['cf','th','bt'].filter(w=>e.o[w]!=null).map(w=>WL[w]+' '+f1(e.o[w],0)+'%').join(' · '):esc(e.n)+': '+e.x.join('')).join('<br>');
}
function boardSl(){
  const d=bdate||todayS(),R=reps().filter(r=>r.date===d&&isK(r,'sl')).sort((a,b)=>b.ts-a.ts);
  let h=`<div class="tdh"><b>Nhật ký báo cáo sản lượng của GS BCH</b><span class="tds">${SYN.err?'<span class="late">chưa kết nối được</span>':SYN.t?'cập nhật '+hhmm(SYN.t):'đang tải…'}</span></div><div class="tdbd"><button class="tdbtn s" data-bd="-1">‹</button><b>${dow(d)} ${dm(d)}${d===todayS()?' (hôm nay)':''}</b><button class="tdbtn s" data-bd="1">›</button><button class="tdbtn s" data-bd="r">Làm mới</button></div>`;
  const unsent=reps().filter(r=>!r.sy).length;if(unsent)h+=`<div class="tdn late">Có ${unsent} báo cáo chưa gửi được lên hệ thống. App sẽ tự gửi lại khi có mạng.</div>`;
  if(!R.length)return h+'<div class="tdn">Chưa có báo cáo sản lượng trong ngày này.</div>';
  h+='<div class="tdw"><table class="tdtb"><tr><th>GS BCH báo cáo</th><th>Ngày · giờ</th><th>Tầng · Zone</th><th>Nội dung</th></tr>';
  R.forEach(r=>{const own=r.dev===DEV;h+=`<tr><td><b>${esc(r.who||'—')}</b></td><td>${dm(r.date)}<br><small class="tds">${hhmm(r.ts)}</small></td><td>${esc(r.fl==='S'?'Chung':r.fl)}<br><small class="tds">${esc(r.zone||'')}</small></td><td>${slContent(r)}${own?` <button class="tdbtn s" data-rd="${esc(r.id)}" title="Xóa báo cáo này">✕</button>`:''}</td></tr>`;});
  return h+'</table></div><div class="tds">Mỗi báo cáo lưu tên GS BCH, ngày và giờ gửi. Chỉ người gửi mới xóa được báo cáo của mình.</div>';
}
function formSl(){
  const d=todayS(),zs=lvZones(QF.fl);
  if(!QF.d)QF.d=d;if(QF.who==='')QF.who=ld(WHK.sl,'')||'';
  if(zs.length){if(QF.z!=='ALL'&&!zs.includes(QF.z))QF.z=zs[0];}else QF.z='ALL';
  const whos=[...new Set(reps().map(r=>r.who).filter(Boolean))];
  let h=whoField('sl','1. Tên người báo cáo – nhân sự QA/QC (bắt buộc)')+`
  <label>2. Tầng</label><select id="qfl">${LVS.map(l=>`<option value="${l[0]}"${QF.fl===l[0]?' selected':''}>${l[1]}</option>`).join('')}</select>`;
  if(zs.length)h+=`<label>3. Zone (mẻ đổ)</label><select id="qz">${zs.map(z=>`<option value="${z}"${QF.z===z?' selected':''}>Zone ${esc(z.slice(1))}</option>`).join('')}<option value="ALL"${QF.z==='ALL'?' selected':''}>Hạng mục chung của tầng (bể nước, lỗ mở…)</option></select>`;
  h+=`<label>Ngày báo cáo</label><input type="date" id="rd" value="${QF.d}">
  <label>${zs.length?'4':'3'}. % hoàn thành tích lũy từng hạng mục (để trống = không đổi)</label>`;
  cat(QF.fl,QF.z).forEach(c=>{
    if(QF.fl==='S'){const a=lastId('S|'+c[0].slice(1));h+=`<div class="tdcard"><b>${esc(c[1])}</b><div class="tds">${a?'gần nhất '+f1(a.v,0)+'% ('+dm(a.date)+')':'chưa có số liệu'}</div><input type="number" inputmode="decimal" min="0" max="100" data-i="S|${c[0].slice(1)}" data-o="${a?a.v:''}" placeholder="%" value="${a?a.v:''}"></div>`;return;}
    const e=elPct(QF.fl,QF.z,c[0]);
    h+=`<div class="tdcard" style="border-left-color:${COL[e.st]}"><div class="tdh"><b>${esc(c[1])}</b>${schip(e.st,e.p)}</div><div class="tdsl">`+['cf','th','bt'].map(w=>{const v=e.v[w];const lab=w==='cf'?c[2]:WL[w];return`<label>${lab}<input type="number" inputmode="decimal" min="0" max="100" data-i="${sid(QF.fl,QF.z,c[0],w)}" data-o="${v==null?'':v}" placeholder="%" value="${v==null?'':v}"></label>`;}).join('')+`</div></div>`;});
  return h;
}
let slTab='map',slF='B1',slZ=null;
function elTable(lv,zn){const body=cat(lv,zn).map(c=>{const e=elPct(lv,zn,c[0]);return`<tr><td>${esc(c[1])}</td>${['cf','th','bt'].map(w=>`<td class="t">${e.v[w]==null?'·':f1(e.v[w],0)+'%'}</td>`).join('')}<td>${schip(e.st,e.p)}</td></tr>`;}).join('');
  return`<div class="tdw"><table class="tdtb"><tr><th>Hạng mục</th><th>Cốp pha</th><th>Cốt thép</th><th>Bê tông</th><th>Trạng thái</th></tr>${body}</table></div>`;}
function slMapView(){
  const f=slF,M=K.maps[f];
  let h=`<div class="tdfl"><label for="slf">Tầng</label><select id="slf" style="border-color:${FC[f]}"><option value="B1"${f==='B1'?' selected':''}>Hầm B1</option><option value="T1"${f==='T1'?' selected':''}>Tầng 1</option></select></div>`;
  let np=0,nw=0;const zs=lvZones(f);
  h+=`<div class="tdmap"><span class="tdmt" style="background:${FC[f]}">Mặt bằng sản lượng ${f==='B1'?'hầm B1':'tầng 1'}</span><img src="${M.img}" alt="">`;
  zs.forEach(zn=>{const p=M.pins[zn];if(!p)return;const e=elPct(f,zn,'ds'),pd=pouredDate(f,zn);if(pd)np++;else if(e.any)nw++;
    const col=pd?COL.ok:e.any?COL.wn:COL.na;
    h+=`<button class="tdpin${slZ===zn?' sel':''}" data-slpin="${zn}" style="left:${p[0]*100}%;top:${Math.max(p[1],0.08)*100}%;background:${col}">${zn}<small>${pd?'✔ đổ '+dm(pd):e.any?f1(e.p,0)+'%':'chưa thi công'}</small></button>`;});
  h+=`</div><div class="tdlg"><span><i style="background:${COL.ok}"></i>Đã đổ BT dầm sàn</span><span><i style="background:${COL.wn}"></i>Đang thi công</span><span><i style="background:${COL.na}"></i>Chưa thi công</span></div><div class="tds">${np}/${zs.length} zone đã đổ BT · ${nw} zone đang thi công · bấm vào zone để xem cốp pha, cốt thép, bê tông từng hạng mục.</div>`;
  if(slZ&&zs.includes(slZ)){const e=elPct(f,slZ,'ds'),pd=pouredDate(f,slZ),kz=K.items.find(i=>i.floor===f&&i.zone===slZ);
    const last=['cf','th','bt'].map(w=>lastId(sid(f,slZ,'ds',w))).filter(Boolean).sort((a,b)=>(b.date+b.ts).localeCompare(a.date+a.ts))[0];
    h+=`<div class="tdcard" style="border-left-color:${pd?COL.ok:e.any?COL.wn:COL.na}"><div class="tdh"><b><span class="tdfb" style="background:${FC[f]}">${f}</span> Zone ${esc(slZ.slice(1))}</b>${schip(pd?'ok':e.st,e.p)}</div><div class="tds">${pd?'<b style="color:'+COL.ok+'">✔ đã đổ BT dầm sàn '+dm(pd)+'</b>':kz&&kz.pour<todayS()?'<b style="color:'+COL.bd+'">chưa báo cáo đã đổ (KH '+dm(kz.pour)+')</b>':'chưa đổ BT'+(kz?' · KH '+dm(kz.pour):' · không có trong kế hoạch REV49')}${last?' · cập nhật '+dm(last.date)+' bởi '+esc(last.who||'—'):''}</div>${elTable(f,slZ)}<button class="tdbtn" data-slrep="1" style="margin-top:8px">Nhập báo cáo cho zone này</button></div>`;}
  const ca=cat(f,'ALL');
  h+=`<h3>Hạng mục chung của ${f==='B1'?'hầm B1':'tầng 1'}</h3><div class="tdcard">${elTable(f,'ALL')}<button class="tdbtn" data-slrep="ALL" style="margin-top:8px">Nhập báo cáo hạng mục chung</button></div>`;
  return h;
}
function vSl(){
  const T=[['map','Mặt bằng sản lượng'],['sum','Tổng hợp'],['rep','Báo cáo']];
  let h=`<div class="tdt">${T.map(t=>`<button data-st="${t[0]}" aria-pressed="${t[0]===slTab}">${t[1]}</button>`).join('')}</div>`;
  if(slTab==='map')return h+`<div class="tdn">Tracking sản lượng do GS BCH nhập theo mẻ đổ (zone). Màu zone cập nhật theo báo cáo mới nhất; số liệu cũng đưa vào Kế hoạch & Tiến độ.</div>`+slMapView();
  if(slTab==='sum')return h+'<h3>Tổng hợp theo BPTC hầm tổng thể</h3>'+stepsHtml(false)+'<h3>Chi tiết theo tầng và zone</h3>'+slLevels();
  return h+`<h3>Nhật ký báo cáo</h3><div class="tdcard" id="tdboard" style="border-left-color:var(--acc2)">${boardSl()}</div><h3>Nhập sản lượng</h3><div class="tdf">`+formSl()+`<label>Ghi chú</label><textarea id="rn" rows="3"></textarea><button class="tdbtn" id="rsv">Gửi báo cáo sản lượng</button></div>`;
}
function popup(t,m){let p=$('#tdpop');if(p)p.remove();p=document.createElement('div');p.id='tdpop';p.className='tdpop';p.innerHTML=`<div class="tdpb"><div class="tdok">✓</div><h3>${t}</h3><p>${m}</p><button class="tdbtn" id="tdpx">Đóng</button></div>`;document.body.appendChild(p);$('#tdpx').onclick=()=>p.remove();p.onclick=e=>{if(e.target===p)p.remove();};}
const V={ov:vOv,zn:vZone,mn:vMan,kh:vKh,dm:vDm};
const TB=[['ov','Tổng quan'],['zn','Zone'],['mn','Nhân lực'],['kh','KH T1–B4'],['dm','Tính định mức']];
function bindBoard(r){
  r.querySelectorAll('[data-bd]').forEach(b=>b.onclick=async()=>{const v=b.dataset.bd;if(v==='r'){await sync();const e=$('#tdboard');if(e){e.innerHTML=board(MODE);bindBoard(e);}return;}const d=new Date((bdate||todayS())+'T00:00:00');d.setDate(d.getDate()+(+v));bdate=iso(d);const e=$('#tdboard');e.innerHTML=board(MODE);bindBoard(e);});
  r.querySelectorAll('[data-rd]').forEach(b=>b.onclick=async()=>{if(!confirm('Xóa báo cáo này khỏi hệ thống?'))return;const id=b.dataset.rd;try{await rpc('td_del',{p_id:id,p_dev:DEV});}catch(e){alert('Chưa xóa được, kiểm tra mạng');return;}setRC(RC.filter(x=>x.id!==id));draw();});
}
function draw(){
  const r=$('#tdr');if(!r)return;const y=window.scrollY;
  r.innerHTML=(MODE==='plan'?flbar()+`<div class="tdt">${TB.map(t=>`<button data-tb="${t[0]}" aria-pressed="${t[0]===tab}">${t[1]}</button>`).join('')}</div>`+V[tab]():MODE==='qn'?vQn():vSl());
  const fs=$('#flsel');if(fs)fs.onchange=()=>{fl=fs.value;try{localStorage.setItem('td_fl3',fl)}catch(e){}if(fl!=='all'&&zsel&&!zsel.startsWith(fl))zsel=null;draw();};
  r.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{tab=b.dataset.tb;draw();window.scrollTo(0,0);});
  r.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zsel=b.dataset.z;tab='zn';draw();window.scrollTo(0,0);});
  r.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const k=b.dataset.pin;if(b.dataset.mode==='go'){zsel=k;tab='zn';draw();window.scrollTo(0,0);}else{zsel=zsel===k?null:k;draw();window.scrollTo(0,y);}});
  r.querySelectorAll('[data-zs]').forEach(b=>b.onclick=()=>{zsel=zsel===b.dataset.zs?null:b.dataset.zs;draw();window.scrollTo(0,y);});
  r.querySelectorAll('details[data-k]').forEach(e=>e.ontoggle=()=>{const k=e.dataset.k;if(e.open)OPEN.add(k);else OPEN.delete(k);});
  r.querySelectorAll('[data-m]').forEach(s=>s.onchange=()=>{const M=ld(MK,{});(M[s.dataset.m]=M[s.dataset.m]||{}).s=s.value;sv(MK,M);draw();window.scrollTo(0,y);});
  r.querySelectorAll('[data-md]').forEach(s=>s.onchange=()=>{const M=ld(MK,{});(M[s.dataset.md]=M[s.dataset.md]||{}).d=s.value;sv(MK,M);});
  const ws=r.querySelector('#winsel');if(ws)ws.onchange=()=>{sv('td_win',+ws.value);draw();window.scrollTo(0,y);};
  bindBoard(r);if(MODE==='plan'&&tab==='dm')bindDm(r);
  r.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{slTab=b.dataset.st;draw();window.scrollTo(0,0);});
  const sf=$('#slf');if(sf)sf.onchange=()=>{slF=sf.value;slZ=null;draw();};
  r.querySelectorAll('[data-slpin]').forEach(b=>b.onclick=()=>{slZ=slZ===b.dataset.slpin?null:b.dataset.slpin;draw();window.scrollTo(0,y);});
  r.querySelectorAll('[data-slrep]').forEach(b=>b.onclick=()=>{QF.fl=slF;QF.z=b.dataset.slrep==='ALL'?'ALL':slZ;slTab='rep';draw();window.scrollTo(0,0);});
  const cap=()=>{const w=$('#rwho');if(w){QF.who=w.value==='__o'?(($('#rwo')&&$('#rwo').value)||'__o'):w.value;}const dd=$('#rd');if(dd)QF.d=dd.value;const ss=$('#rs');if(ss)QF.s=ss.value;};
  const rw=$('#rwho');if(rw)rw.onchange=()=>{const v=rw.value;cap();if(v==='__o')QF.who=QF.who&&QF.who!=='__o'?QF.who:'__o';draw();};
  const qf=$('#qfl');if(qf)qf.onchange=()=>{cap();QF.fl=qf.value;QF.z='';draw();};
  const qz=$('#qz');if(qz)qz.onchange=()=>{cap();QF.z=qz.value;draw();};
  const sb=$('#rsv');if(sb)sb.onclick=async()=>{
    cap();const kind=MODE,who=(QF.who==='__o'?'':QF.who).trim();
    if(!who){alert('Chọn hoặc nhập tên người báo cáo trước khi gửi');$('#rwho').focus();return;}
    if(!QF.z){alert('Chọn zone');return;}
    if(!QF.d){alert('Chọn ngày báo cáo');return;}
    sv(WHK[kind],who);
    const rec={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),k:kind,date:QF.d,ses:kind==='qn'?QF.s:'sl',fl:QF.fl,zone:kind==='sl'?(QF.fl==='S'?'Chung':QF.z==='ALL'?'Toàn tầng':QF.z):QF.z,who,dev:DEV,ppl:{},pct:{},ot:kind==='qn'?(+$('#rot').value||0):0,note:$('#rn').value.trim(),ts:Date.now()};
    r.querySelectorAll('[data-p]').forEach(e=>{if(e.value!=='')rec.ppl[e.dataset.p]=+e.value;});
    let bad=false;r.querySelectorAll('[data-i]').forEach(e=>{if(e.value===''||e.value===e.dataset.o)return;const v=+e.value;if(!(v>=0&&v<=100))bad=true;rec.pct[e.dataset.i]=v;});
    if(bad){alert('% phải nằm trong khoảng 0–100');return;}
    if(kind==='qn'&&!Object.keys(rec.ppl).length){alert('Nhập số công nhân của ít nhất một đầu việc');return;}
    if(kind==='sl'&&!Object.keys(rec.pct).length){alert('Nhập hoặc sửa % của ít nhất một hạng mục');return;}
    sb.disabled=true;sb.textContent='Đang gửi…';
    reps();setRC(RC.concat([rec]));
    await sync();
    const sent=reps().find(x=>x.id===rec.id);
    bdate=rec.date;draw();window.scrollTo(0,0);
    const nm=kind==='qn'?'báo cáo quân số':'báo cáo sản lượng';
    if(sent&&sent.sy)popup('Đã gửi báo cáo','Đã gửi '+nm+' của '+esc(who)+' ('+esc(rec.fl==='S'?'chung':rec.fl+' '+rec.zone)+', '+dm(rec.date)+'). Mọi người dùng app đều thấy trong bảng theo dõi.');
    else popup('Đã lưu báo cáo','Chưa gửi được lên hệ thống (có thể mất mạng). Báo cáo được giữ trên máy và app sẽ tự gửi lại khi có mạng.');
  };
}
function tick(){
  if(!$('#tdr')){clearInterval(TIMER);TIMER=null;return;}
  sync().then(ch=>{if(!$('#tdr'))return;const a=document.activeElement;const typing=a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName);
    if(MODE!=='plan'){const e=$('#tdboard');if(e){if(!(a&&e.contains(a))){e.innerHTML=board(MODE);bindBoard(e);}}else if(ch&&!typing)draw();}
    else if(ch&&!typing)draw();});
}
window.TD={open:async function(el,mode){
  MODE=mode||'plan';QF.fl='B1';QF.z='';QF.who='';QF.d=null;
  css();el.innerHTML='<div id="tdr"><div class="tdn">Đang tải kế hoạch…</div></div>';
  try{if(!K){const r=await fetch('data/kehoach.json',{cache:'no-cache'});K=await r.json();}if(!K10)try{K10=await (await fetch('data/kh10.json',{cache:'no-cache'})).json();}catch(e2){}}
  catch(e){el.innerHTML='<div id="tdr"><div class="tdn">Chưa tải được dữ liệu kế hoạch. Kiểm tra mạng rồi mở lại.</div></div>';return;}
  RS=null;slTab='map';slF='B1';slZ=null;reps();draw();
  sync().then(ch=>{if(ch&&$('#tdr'))draw();});
  if(!TIMER)TIMER=setInterval(tick,45000);
}};

async function ensureK(){if(!K){const r=await fetch('data/kehoach.json',{cache:'no-cache'});K=await r.json();}if(!K10)try{K10=await (await fetch('data/kh10.json',{cache:'no-cache'})).json();}catch(e2){}RS=null;}
function zline(z,d){const m=K.kl[z.k]||{},pd=poured(z),n=diff(d,z.pour),tv=thepVe(z);
  let t=`${z.k} (${z.ntp}): `+(pd?`đã đổ BT ${dm(pd)} (KH ${dm(z.pour)})`:n>0?`chưa đổ, KH đổ ${dm(z.pour)}, còn ${n} ngày`:n===0?`KH đổ hôm nay ${dm(z.pour)}, chưa có báo cáo đã đổ`:`quá hạn đổ ${-n} ngày (KH ${dm(z.pour)}), chưa có báo cáo đã đổ`);
  z.items.forEach(it=>{const x=info(it,d);t+=`; ${KN(it,z)} ${f1(it.total,KD(it))} ${it.unit}: đã làm ${f1(x.act,0)}%`+(x.done?' (xong)':`, còn ${f1(x.rem,KD(it))}, cần ${f1(x.pplNeed,0)} người/ngày (KH ${f1(x.pplPlan,0)})${x.late?' → CHẬM':''}`);});
  if(m.bt)t+=`; bê tông ${f1(m.bt,0)} m³`;if(tv)t+=`; thép về KH ${dm(tv)}`;return t+'.';}
const zsorted=()=>zones().slice().sort((a,b)=>a.pour.localeCompare(b.pour)||a.k.localeCompare(b.k));
window.TD.facts=async function(){await ensureK();const d=todayS();
  let t=`Hôm nay ${dm(d)}. Nguồn: file bố trí quân REV49 (19/11), báo cáo ngày, bảng quân ghi tay. Khối lượng đã làm là ước tính (quân thực tế × năng suất theo KH); hầm B1 tính trên khối lượng còn lại tại 19/11. Quân KH/cần là người mỗi ngày từ hôm nay đến ngày đổ.\n`;
  zsorted().forEach(z=>{t+=zline(z,d)+'\n';});return t;};
window.TD.answer=async function(q){await ensureK();const d=todayS(),n=norm(q);const Z=zsorted();
  const nums=[...n.matchAll(/\b(?:z|zone)\s*(\d(?:\.\d)?)/g)].map(m=>m[1]);
  const flB=/\bb1\b|\bham\b/.test(n),flT=/\bt1\b|tang\s*1\b/.test(n);
  let hit=nums.length?Z.filter(z=>nums.some(k=>z.zone==='Z'+k||(k.indexOf('.')<0&&z.zone.startsWith('Z'+k+'.')))&&(flB&&!flT?z.floor==='B1':flT&&!flB?z.floor==='T1':true)):[];
  const out=[];
  if(hit.length){hit.forEach(z=>out.push(zline(z,d)));}
  else if(/cham|tre\b|thieu|kip|nguy co|tre tien do/.test(n)){const L=Z.filter(z=>!poured(z)&&zInfo(z,d).late>0);out.push(L.length?'Zone đang chậm so với ngày đổ BT: '+L.map(z=>z.k).join(', ')+'.':'Hiện không zone nào chậm so với kế hoạch.');L.forEach(z=>out.push(zline(z,d)));}
  else if(/\bdo\b.*(bt|be tong)|ngay do|be tong|\bbt\b/.test(n)&&!/cot thep|coffa|cop pha|xa go/.test(n)){Z.filter(z=>!poured(z)).slice(0,6).forEach(z=>out.push(zline(z,d)));}
  else if(/quan|nhan luc|nhan cong|cong nhan|bao nhieu nguoi/.test(n)){let kh=0,tt=0,has=false;const i=clampI(d);K.items.forEach(it=>{kh+=it.plan_ppl[i]||0;const a=apl(it,i);if(a!=null){tt+=a;has=true;}});out.push(`Hôm nay ${dm(d)}: quân kế hoạch ${kh} người, quân thực tế ${has?tt+' người':'chưa có số liệu'} (toàn bộ B1 và T1).`);}
  else if(/thep ve|thep gia cong|povina/.test(n)){Z.forEach(z=>{const tv=thepVe(z);if(tv)out.push(`${z.k}: thép về theo KH ${dm(tv)}`);});}
  return out.length?out:null;};
})();
