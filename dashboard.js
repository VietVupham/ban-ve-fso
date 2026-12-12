/* Dashboard tổng hợp – FSO (bản v3). Gom số liệu chính của các tab. Mọi biểu đồ chạm vào được: chạm một cột, điểm, lát hoặc zone để xem chi tiết ngay trong thẻ.
   Các dạng: ô số, biểu đồ tròn (donut), đường, cột, cột + đường kết hợp, thanh ngang, bảng, bản đồ mặt bằng, sơ đồ quy trình. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dm=d=>d.slice(8)+'/'+d.slice(5,7);
const fdm=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const diff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
const n0=x=>(+x).toLocaleString('vi-VN',{maximumFractionDigits:0});
const n1=x=>(+x).toLocaleString('vi-VN',{maximumFractionDigits:1});
const FLN={B1:'Hầm B1',T1:'Tầng 1',B2:'Hầm B2',B3:'Hầm B3',B4:'Hầm B4'};
const FLS=['T1','B1','B2','B3','B4','all'];
let DF=(function(){try{return localStorage.getItem('db_fl')||'T1'}catch(e){return'T1'}})(),K10=null;
const inF=f=>DF==='all'||DF===f;
const nfl=t=>/tầng\s*1|\bT1\b/i.test(t)?'T1':/\bB[234]\b|hầm\s*B[234]/i.test(t)?(t.match(/B([234])/i)?'B'+t.match(/B([234])/i)[1]:'B1'):'B1';
const CAT={c:'Cột',v:'Vách',ds:'Dầm sàn'};
const C={plan:'#3b6fd4',act:'#e8702a',ok:'#2f9e63',warn:'#d99a1e',bad:'#d64545',mute:'#a8b3bd'};
const ST={ok:['Đúng kế hoạch',C.ok],early:['Đổ sớm',C.ok],late:['Đổ trễ',C.warn],prog:['Đang đổ',C.warn],over:['Quá hạn chưa đổ',C.bad],wait:['Chưa đến hạn',C.mute]};
let K=null,W=null,Q=null,HK=null,GO=null,MAPF='B1';

function css(){const old=document.getElementById('dbcss');if(old)old.remove();const s=document.createElement('style');s.id='dbcss';s.textContent=`
.db{max-width:860px;margin:0 auto;padding:10px 12px 48px;color:var(--ink);font-variant-numeric:tabular-nums}
.db h2{font-size:19px;margin:6px 2px 2px;letter-spacing:-.01em}.db .sb{color:var(--mute);font-size:12.5px;margin:0 2px 8px}
.db h3{font-size:14.5px;margin:0 0 1px;font-weight:700}.db .cap{font-size:12px;color:var(--mute);margin:0 0 6px;line-height:1.35}
.db .sec{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);font-weight:700;margin:18px 2px 6px}
.dbk{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}@media(min-width:640px){.dbk{grid-template-columns:repeat(4,1fr)}}
.dbt{background:var(--card);border:1px solid var(--line);border-radius:11px;padding:9px 11px;text-align:left;font:inherit;color:inherit;cursor:pointer;display:block;width:100%}
.dbt b{display:block;font-size:23px;line-height:1.1;font-weight:700;letter-spacing:-.02em}.dbt b small{font-size:12.5px;font-weight:600;color:var(--mute);letter-spacing:0}
.dbt span{display:block;font-size:11.5px;color:var(--mute);margin-top:2px;line-height:1.3}
.dbt i{display:inline-block;font-style:normal;font-size:10.5px;font-weight:700;border-radius:999px;padding:1px 7px;margin-top:4px}
.dbt.bad{border-color:#e9bcbc}
.dbc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:11px 12px 10px;margin:8px 0}
.dbc svg{display:block;width:100%;height:auto;overflow:visible}
.dbc [data-tip]{cursor:pointer;-webkit-tap-highlight-color:transparent}
.dbc .hit{fill:transparent}.dbc .hit.sel{fill:rgba(100,114,125,.12)}
.dbc .sl{transition:opacity .15s}.dbc.has-sel .sl{opacity:.35}.dbc.has-sel .sl.sel{opacity:1}
.dbd{margin:8px 0 0;padding:7px 10px;border-radius:8px;background:var(--accbg);font-size:12.5px;line-height:1.45;min-height:18px;color:var(--ink)}
.dbd.hint{background:transparent;color:var(--mute);padding-left:0;font-size:11.5px}
.dbl{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;margin:7px 0 0;color:var(--mute)}.dbl span{display:inline-flex;align-items:center;gap:5px}.dbl i{width:9px;height:9px;border-radius:50%;display:inline-block}
.pill{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:1px 8px;white-space:nowrap}
.p-ok{background:#dcfce7;color:#14532d}.p-late{background:#fee2e2;color:#7f1d1d}.p-warn{background:#fef3c7;color:#78350f}.p-wait{background:#e2e8f0;color:#1e293b}.p-prog{background:#dbeafe;color:#1e3a8a}
@media(prefers-color-scheme:dark){.p-ok{background:#14532d;color:#dcfce7}.p-late{background:#7f1d1d;color:#fee2e2}.p-warn{background:#78350f;color:#fef3c7}.p-wait{background:#334155;color:#e2e8f0}.p-prog{background:#1e3a8a;color:#dbeafe}}
.dbz{width:100%;border-collapse:collapse;font-size:12.5px}.dbz th{white-space:nowrap;font-size:11px;font-weight:600;color:var(--mute);text-align:left;padding:3px 6px;border-bottom:1px solid var(--line)}
.dbz td{padding:6px;border-bottom:1px solid var(--line)}.dbz tr:last-child td{border-bottom:0}.dbz td.r,.dbz th.r{text-align:right}.dbz td.z{font-weight:700;white-space:nowrap}
.dbz tr.sel{background:var(--accbg)}
.dbdn{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.dbdn svg{width:150px;flex:none}.dbdn .lg{flex:1 1 150px;font-size:12.5px}.dbdn .lg div{display:flex;align-items:center;gap:7px;padding:4px 0}
.dbdn .lg i{width:9px;height:9px;border-radius:50%;flex:none}.dbdn .lg b{margin-left:auto;font-weight:700}
.dbp{margin:7px 0}.dbp .h{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:3px}.dbp .h b{font-weight:700}
.dbp .tr{height:7px;border-radius:4px;background:var(--line);overflow:hidden}.dbp .tr div{height:100%}
.dbp.sel .h{color:var(--acc)}
.dbx{display:flex;gap:14px;flex-wrap:wrap}.dbx>div{flex:1 1 220px;min-width:0}
.dbfl{display:flex;align-items:stretch;overflow-x:auto;padding:2px 0 4px}
.dbfl .nd{flex:1 0 92px;border:1px solid var(--line);border-radius:10px;padding:8px 7px;text-align:center;background:var(--card);position:relative}
.dbfl .nd b{display:block;font-size:17px;font-weight:700}.dbfl .nd span{display:block;font-size:11px;color:var(--mute);margin-top:1px;line-height:1.25}
.dbfl .nd.sel{border-color:var(--acc);background:var(--accbg)}
.dbfl .ar{flex:0 0 16px;display:flex;align-items:center;justify-content:center;color:var(--mute);font-size:14px}
.dbch{display:flex;gap:6px;margin:2px 0 6px}.dbch button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:3px 11px;font-size:12px;cursor:pointer}.dbch button.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.dbn{font-size:11.5px;color:var(--mute);margin:6px 0 0;line-height:1.4}
`;document.head.appendChild(s);}

const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v||1))),f=v/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p;};
const T=s=>' data-tip="'+esc(s)+'"';
function card(title,cap,body,hint){return`<div class="dbc"><h3>${title}</h3>${cap?`<p class="cap">${cap}</p>`:''}${body}<div class="dbd hint">${hint||'Chạm vào biểu đồ để xem chi tiết.'}</div></div>`;}
const leg=a=>`<div class="dbl">${a.map(x=>`<span><i style="background:${x[1]}"></i>${esc(x[0])}</span>`).join('')}</div>`;
const AXT='font-size="10" fill="#8593a0"';

function pours(){
  const today=iso(new Date()),seen={},rows=[];
  K.items.forEach(it=>{const key=it.floor+' '+it.zone;if(seen[key])return;seen[key]=1;
    const e=W.ev.filter(e=>e.fl===it.floor&&e.z===it.zone&&e.c==='ds').sort((a,b)=>a.d.localeCompare(b.d))[0];
    rows.push({fl:it.floor,z:it.zone,k:key,plan:it.pour,act:e?e.d:null,part:!!(e&&e.st==='part'),ntp:it.ntp});});
  if(K10)K10.sched.forEach(o=>{if(!o.pour1)return;rows.push({fl:o.fl,z:o.z,k:o.fl+' '+o.z,plan:o.pour1,act:null,part:false,ntp:o.ntp});});
  rows.forEach(r=>{
    if(r.act){const d=diff(r.plan,r.act);r.dev=d;r.s=r.part?'prog':d>0?'late':d<0?'early':'ok';}
    else{const d=diff(today,r.plan);r.rem=d;r.s=d<0?'over':'wait';}
  });
  rows.sort((a,b)=>a.plan.localeCompare(b.plan)||a.k.localeCompare(b.k));
  return rows;
}
const STX=r=>r.s==='ok'?'Đổ đúng kế hoạch':r.s==='early'?'Đổ sớm '+(-r.dev)+' ngày':r.s==='late'?'Đổ trễ '+r.dev+' ngày':r.s==='prog'?'Đang đổ':r.s==='over'?'Quá hạn '+(-r.rem)+' ngày, chưa đổ':r.rem===0?'Kế hoạch đổ hôm nay':'Còn '+r.rem+' ngày đến hạn';
const PCL=r=>r.s==='ok'||r.s==='early'?'p-ok':r.s==='late'||r.s==='over'?'p-late':r.s==='prog'?'p-prog':'p-wait';
const grp=r=>r.s==='ok'||r.s==='early'?'ok':r.s==='late'||r.s==='prog'?'late':r.s;
function pctOf(fl,z,c){let b=0;W.ev.forEach(e=>{if(e.fl!==fl||e.z!==z||e.c!==c)return;const v=e.st==='full'?100:(e.p||50);if(v>b)b=v});return b;}
function avgPct(fl,c){const zs=[...new Set(K.items.filter(i=>i.floor===fl).map(i=>i.zone))];return zs.length?Math.round(zs.reduce((s,z)=>s+pctOf(fl,z,c),0)/zs.length):0;}
function docStats(){
  const o={},S=(typeof SHOP!=='undefined'&&SHOP.length)?SHOP:[],m={};
  S.forEach(p=>{const k=p.dn||p.doc,x=m[k]||(m[k]={ap:0,pe:0});if(p.st==='Đã duyệt')x.ap=1;else if(p.st==='Đang trình')x.pe=1;});
  const sv=Object.values(m);o.shop={ap:sv.filter(x=>x.ap).length,pe:sv.filter(x=>!x.ap&&x.pe).length,all:sv.length};
  const B=(typeof BP!=='undefined'&&BP.docs)?BP.docs:[];o.bp={ap:B.filter(d=>d.st!=='Đang trình').length,pe:B.filter(d=>d.st==='Đang trình').length,all:B.length};
  const D=(typeof DS!=='undefined'&&DS.docs)?DS.docs:[],dd=[...D].sort((a,b)=>b.date.localeCompare(a.date));o.ds={n:D.length,last:dd[0]||null,list:dd.slice(0,3)};
  o.ord=(typeof ORD!=='undefined'&&Array.isArray(ORD))?ORD:[];return o;}

function donut(parts,total,center){
  const R=38,Cc=2*Math.PI*R;let off=0,s=`<svg viewBox="0 0 100 100" role="img" aria-label="Biểu đồ tròn"><g transform="rotate(-90 50 50)">`;
  parts.forEach((p,i)=>{if(p.v<=0)return;const len=p.v/total*Cc;s+=`<circle class="sl" data-i="${i}" cx="50" cy="50" r="${R}" fill="none" stroke="${p.c}" stroke-width="9" stroke-dasharray="${(len-1.2).toFixed(2)} ${(Cc-len+1.2).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}"${T(p.tip)}/>`;off+=len;});
  return s+`</g><text x="50" y="49" text-anchor="middle" font-size="17" font-weight="700" fill="currentColor">${center[0]}</text><text x="50" y="62" text-anchor="middle" font-size="7.5" fill="#8593a0">${esc(center[1])}</text></svg>`;}

function lineChart(){
  const dates=K.dates,n=dates.length,today=iso(new Date());
  const plan=dates.map((d,i)=>K.items.filter(it=>inF(it.floor)).reduce((s,it)=>s+(it.plan_ppl[i]||0),0));
  const act=dates.map((d,i)=>(inF('T1')&&K.act_total&&K.act_total[i]!=null)?K.act_total[i]:null);
  const w=400,h=190,l=30,r=36,t=14,b=24,mx=nice(Math.max(...plan,...act.filter(v=>v!=null),10));
  const X=i=>l+(w-l-r)*(n<2?0:i/(n-1)),Y=v=>h-b-(h-b-t)*v/mx,bw=(w-l-r)/Math.max(1,n-1);
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Quân số theo ngày">`;
  for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);s+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="#e3e8ec" stroke-width=".8"/><text x="${l-5}" y="${y+3}" text-anchor="end" ${AXT}>${Math.round(v)}</text>`;}
  const step=Math.ceil(n/6);dates.forEach((d,i)=>{if(i%step===0&&(n-1-i>=step*.6||i===n-1))s+=`<text x="${X(i)}" y="${h-8}" text-anchor="middle" ${AXT}>${dm(d)}</text>`});
  const ti=dates.indexOf(today);if(ti>=0)s+=`<line x1="${X(ti)}" x2="${X(ti)}" y1="${t}" y2="${h-b}" stroke="#a8b3bd" stroke-dasharray="2 3" stroke-width=".8"/><text x="${X(ti)}" y="${t-4}" text-anchor="middle" ${AXT}>hôm nay</text>`;
  let ad='';plan.forEach((v,i)=>{ad+=(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)});ad+=`L${X(n-1)},${Y(0)}L${X(0)},${Y(0)}Z`;
  s+=`<path d="${ad}" fill="${C.plan}" opacity=".07"/>`;
  const path=(a,cl)=>{let dd='',pen=false;a.forEach((v,i)=>{if(v==null){pen=false;return}dd+=(pen?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1);pen=true});return`<path d="${dd}" fill="none" stroke="${cl}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`};
  s+=path(plan,C.plan)+path(act,C.act);
  act.forEach((v,i)=>{if(v!=null)s+=`<circle cx="${X(i)}" cy="${Y(v)}" r="2.2" fill="${C.act}"/>`});
  let li=-1;act.forEach((v,i)=>{if(v!=null)li=i});
  if(li>=0)s+=`<text x="${X(li)+5}" y="${Y(act[li])+3}" font-size="10.5" font-weight="700" fill="${C.act}">${act[li]}</text>`;
  s+=`<text x="${w-r+5}" y="${Y(plan[n-1])+3}" font-size="10.5" font-weight="700" fill="${C.plan}">${plan[n-1]}</text>`;
  dates.forEach((d,i)=>{const tip=dm(d)+'\nKế hoạch: '+plan[i]+' người\nThực tế: '+(act[i]!=null?act[i]+' người'+(plan[i]?' ('+(act[i]>=plan[i]?'+':'')+(act[i]-plan[i])+' so với kế hoạch)':''):'chưa có số');
    s+=`<rect class="hit" x="${(X(i)-bw/2).toFixed(1)}" y="${t}" width="${bw.toFixed(1)}" height="${h-b-t}"${T(tip)}/>`});
  s+='</svg>';
  const idx=[];act.forEach((v,i)=>{if(v!=null)idx.push(i)});const l7=idx.slice(-7);
  const aa=l7.length?l7.reduce((s,i)=>s+act[i],0)/l7.length:0,pp=l7.length?l7.reduce((s,i)=>s+plan[i],0)/l7.length:0;
  return{svg:s+leg([['Kế hoạch',C.plan],['Thực tế',C.act]]),aa,pp,cnt:l7.length,last:li>=0?{d:dates[li],v:act[li],p:plan[li]}:null};
}

function barChart(){
  const q=Q.d.slice(0,21).reverse(),NF=r=>(r.n||[]).filter(x=>DF==='all'||nfl(String(x))===DF),vals=q.map(r=>NF(r).length),mx=nice(Math.max(1,...vals));
  const w=400,h=160,l=26,r=6,t=8,b=22,sx=(w-l-r)/q.length,bw=Math.min(9,sx-4);
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Nghiệm thu mỗi ngày">`;
  for(let k=0;k<=4;k++){const v=mx*k/4,y=h-b-(h-b-t)*v/mx;s+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="#e3e8ec" stroke-width=".8"/><text x="${l-5}" y="${y+3}" text-anchor="end" ${AXT}>${Math.round(v)}</text>`;}
  q.forEach((rw,i)=>{const cx=l+sx*(i+.5),hh=(h-b-t)*vals[i]/mx,nl=NF(rw).map(x=>String(x).replace(/\s+/g,' ').slice(0,70)),tip=fdm(rw.d)+'\n'+vals[i]+' lượt nghiệm thu'+(nl.length?'\n• '+nl.slice(0,4).join('\n• ')+(nl.length>4?'\n… và '+(nl.length-4)+' lượt khác':''):'');
    s+=`<rect x="${(cx-bw/2).toFixed(1)}" y="${(h-b-hh).toFixed(1)}" width="${bw}" height="${hh.toFixed(1)}" rx="${(bw/2.5).toFixed(1)}" fill="${C.ok}"/><rect class="hit" x="${(cx-sx/2).toFixed(1)}" y="${t}" width="${sx.toFixed(1)}" height="${h-b-t}"${T(tip)}/>`;
    if(i%4===0)s+=`<text x="${cx}" y="${h-7}" text-anchor="middle" ${AXT}>${dm(rw.d)}</text>`});
  return s+'</svg>';
}

function mixedChart(ord){
  const o=ord.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')),vals=o.map(x=>(x.kg||0)/1000);let acc=0;const cum=vals.map(v=>acc+=v);
  const mx=nice(Math.max(...cum,1)),w=400,h=170,l=30,r=10,t=12,b=26,sx=(w-l-r)/o.length,bw=Math.min(30,sx*.42);
  const Y=v=>h-b-(h-b-t)*v/mx,cx=i=>l+sx*(i+.5);
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Thép đặt theo đợt">`;
  for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);s+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="#e3e8ec" stroke-width=".8"/><text x="${l-5}" y="${y+3}" text-anchor="end" ${AXT}>${Math.round(v)}</text>`;}
  o.forEach((x,i)=>{s+=`<rect x="${(cx(i)-bw/2).toFixed(1)}" y="${Y(vals[i]).toFixed(1)}" width="${bw}" height="${(h-b-Y(vals[i])).toFixed(1)}" rx="3" fill="${C.plan}" opacity=".85"/><text x="${cx(i)}" y="${h-10}" text-anchor="middle" ${AXT}>${esc(x.code)}</text>`});
  let d='';cum.forEach((v,i)=>{d+=(i?'L':'M')+cx(i).toFixed(1)+','+Y(v).toFixed(1)});
  s+=`<path d="${d}" fill="none" stroke="${C.act}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  cum.forEach((v,i)=>{s+=`<circle cx="${cx(i)}" cy="${Y(v)}" r="2.8" fill="var(--card)" stroke="${C.act}" stroke-width="1.5"/>`;});
  o.forEach((x,i)=>{s+=`<rect class="hit" x="${(cx(i)-sx/2).toFixed(1)}" y="${t}" width="${sx.toFixed(1)}" height="${h-b-t}"${T(x.code+' · '+(x.title||'')+'\nNgày đặt: '+(x.date?fdm(x.date):'')+'\nĐợt này: '+n1(vals[i])+' tấn\nLũy kế: '+n1(cum[i])+' tấn')}/>`});
  return s+'</svg>'+leg([['Mỗi đợt (tấn)',C.plan],['Lũy kế (tấn)',C.act]]);
}

function mapChart(fl,P){
  if(!inF(fl)&&DF!=='all'){fl=DF;}
  if(!W.maps[fl])return'<p class="dbn">Chưa có mặt bằng chia zone cho '+FLN[fl]+'. Xem bảng zone và kế hoạch bên trên.</p>';
  const M=W.maps[fl],byz={};P.filter(r=>r.fl===fl).forEach(r=>byz[r.z]=r);
  const w=M.w,h=M.h;let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Mặt bằng ${FLN[fl]}"><image href="${M.img}" x="0" y="0" width="${w}" height="${h}" opacity=".55"/>`;
  Object.entries(M.z).forEach(([z,p])=>{
    const r=byz[z],col=r?ST[r.s][1]:'#8593a0',pts=p.map(a=>(a[0]*w).toFixed(0)+','+(a[1]*h).toFixed(0)).join(' ');
    let cx=0,cy=0;p.forEach(a=>{cx+=a[0];cy+=a[1]});cx=cx/p.length*w;cy=cy/p.length*h;
    const tip=FLN[fl]+' · '+z+(r?'\nTổ đội: '+r.ntp+'\nKế hoạch đổ: '+dm(r.plan)+'\nThực tế: '+(r.act?dm(r.act):'chưa đổ')+'\n'+STX(r):'\nKhông thuộc vành khăn (lõi), không theo dõi đổ bê tông riêng')+'\nCột '+pctOf(fl,z,'c')+'% · Vách '+pctOf(fl,z,'v')+'% · Dầm sàn '+pctOf(fl,z,'ds')+'%';
    s+=`<polygon class="sl" points="${pts}" fill="${col}" fill-opacity="${r?.42:.14}" stroke="${col}" stroke-width="5" stroke-linejoin="round"${T(tip)}/>`
     +`<text x="${cx.toFixed(0)}" y="${cy.toFixed(0)}" text-anchor="middle" font-size="46" font-weight="700" fill="#1c2428" stroke="#fff" stroke-width="7" paint-order="stroke" pointer-events="none">${z}</text>`;});
  return s+'</svg>'+leg(Object.values(ST).map(v=>[v[0],v[1]]));
}

function build(el){
  const today=iso(new Date()),P=pours().filter(r=>inF(r.fl)),L=lineChart(),DSs=docStats();
  const NFx=r=>(r.n||[]).filter(x=>DF==='all'||nfl(String(x))===DF);
  const cnt=k=>P.filter(r=>grp(r)===k).length,done=P.filter(r=>r.act).length,over=cnt('over'),late=P.filter(r=>r.s==='late').length;
  const lastQ=Q.d[0],wk=Q.d.slice(0,7).reduce((s,r)=>s+NFx(r).length,0),kg=DSs.ord.reduce((s,o)=>s+(o.kg||0),0),hk=HK&&HK.docs?HK.docs:[];
  const tile=(go,big,unit,label,extra,bad)=>`<button class="dbt${bad?' bad':''}" data-go="${go}"><b>${big}${unit?` <small>${unit}</small>`:''}</b><span>${label}</span>${extra||''}</button>`;
  let h=`<div class="db"><h2>Dashboard công trường</h2><p class="sb">Five Star Odyssey · tổng hợp từ các tab · ${fdm(today)}. Chạm vào ô số để mở tab, chạm vào biểu đồ để xem chi tiết.</p><div class="dbch" id="dbfl" style="position:sticky;top:0;z-index:3;background:var(--bg);padding:6px 0">${FLS.map(f=>`<button data-df="${f}" class="${DF===f?'on':''}">${f==='all'?'Tất cả':f}</button>`).join('')}</div>`;
  h+=`<div class="sec">Tóm tắt · ${DF==='all'?'tất cả các tầng':FLN[DF]}</div><div class="dbk">`
   +tile('kh',done+'/'+P.length,'zone','đã đổ bê tông dầm sàn',(over||late)?`<i class="pill p-late">${over?over+' quá hạn':''}${over&&late?' · ':''}${late?late+' đổ trễ':''}</i>`:`<i class="pill p-ok">Đúng kế hoạch</i>`,over>0)
   +tile('kh',L.last?L.last.v:'–','người','quân số thực tế'+(L.last?' '+dm(L.last.d):''),L.last&&L.last.p?`<i class="pill ${L.last.v>=L.last.p?'p-ok':'p-warn'}">Kế hoạch ${L.last.p}</i>`:'')
   +tile('qa',wk,'lượt','nghiệm thu 7 báo cáo gần nhất',lastQ?`<i class="pill p-wait">Mới nhất ${dm(lastQ.d)}</i>`:'')
   +tile('sb',DSs.shop.ap,'/ '+DSs.shop.all,'bộ shop đã duyệt',DSs.shop.pe?`<i class="pill p-warn">${DSs.shop.pe} đang trình</i>`:'')
   +tile('sb',DSs.bp.ap,'/ '+DSs.bp.all,'biện pháp thi công đã duyệt',DSs.bp.pe?`<i class="pill p-warn">${DSs.bp.pe} đang trình</i>`:'')
   +tile('sb',n1(kg/1000),'tấn','thép gia công đã đặt',`<i class="pill p-wait">${DSs.ord.length} đợt</i>`)
   +tile('sb',DSs.ds.n,'đợt','bản vẽ thiết kế',DSs.ds.last?`<i class="pill p-prog">Mới nhất ${esc(DSs.ds.last.key.slice(0,6))}</i>`:'')
   +tile('rfx',hk.length,'hồ sơ','RFI và RFC',hk.length?`<i class="pill p-wait">${hk.filter(d=>d.cat==='RFI').length} RFI · ${hk.filter(d=>d.cat==='RFC').length} RFC</i>`:'')
   +`</div>`;

  const FL=[
    ['Thiết kế',DSs.ds.n+' đợt','Bản vẽ thiết kế do Artelia phát hành.\nMới nhất: '+(DSs.ds.last?DSs.ds.last.key.slice(0,6)+' · '+DSs.ds.last.title:'chưa có')],
    ['Shop drawing',DSs.shop.ap+'/'+DSs.shop.all,'Bộ shop đã duyệt trên tổng số bộ.\nĐang trình: '+DSs.shop.pe+' bộ'],
    ['BPTC',DSs.bp.ap+'/'+DSs.bp.all,'Biện pháp thi công đã duyệt trên tổng số.\nĐang trình: '+DSs.bp.pe+' bộ'],
    ['Đặt thép',n1(kg/1000)+' tấn','Thép gia công đã đặt qua '+DSs.ord.length+' đợt.'],
    ['Nghiệm thu',wk+' lượt','Số lượt nghiệm thu trong 7 báo cáo ngày gần nhất.'],
    ['Đổ bê tông',done+'/'+P.length,'Zone đã đổ bê tông dầm sàn trên tổng số zone theo kế hoạch.']];
  h+=`<div class="sec">Quy trình thi công</div>`+card('Từ bản vẽ đến đổ bê tông','Sơ đồ quy trình, mỗi bước hiện số liệu hiện tại. Chạm vào một bước để xem giải thích.',`<div class="dbfl">${FL.map((f,i)=>`${i?'<div class="ar">›</div>':''}<div class="nd"${T(f[0]+'\n'+f[2])}><b>${esc(f[1])}</b><span>${esc(f[0])}</span></div>`).join('')}</div>`);

  const parts=[['ok','Đúng hạn hoặc sớm',C.ok],['late','Đã đổ nhưng trễ',C.warn],['over','Quá hạn chưa đổ',C.bad],['wait','Chưa đến hạn',C.mute]].map(([k,n,c])=>{const rs=P.filter(r=>grp(r)===k);return{n,c,v:rs.length,tip:n+': '+rs.length+' zone'+(rs.length?'\n'+rs.map(r=>FLN[r.fl]+' '+r.z+' ('+STX(r)+')').join('\n'):'')};});
  h+=`<div class="sec">Tiến độ đổ bê tông dầm sàn</div>`+card(done+' trong '+P.length+' zone đã đổ'+(over?', '+over+' zone quá hạn':''),'Biểu đồ tròn: tỷ lệ zone theo tình trạng. Chạm vào lát tròn hoặc dòng chú giải để xem danh sách zone.',
    `<div class="dbdn">${donut(parts,P.length,[done+'/'+P.length,'zone đã đổ'])}<div class="lg">${parts.map((p,i)=>`<div data-i="${i}"${T(p.tip)}><i style="background:${p.c}"></i>${esc(p.n)}<b>${p.v}</b></div>`).join('')}</div></div>`);
  h+=card('Chi tiết từng zone','Bảng: chạm vào một dòng để xem ngày kế hoạch, ngày thực tế và số ngày lệch.',
    ['T1','B1','B2','B3','B4'].filter(inF).map(f=>{const rs=P.filter(r=>r.fl===f);return rs.length?`<div style="font-weight:700;font-size:12.5px;margin:8px 0 2px">${FLN[f]}</div><table class="dbz"><tr><th>Zone</th><th>Tổ đội</th><th class="r">Kế hoạch</th><th class="r">Thực tế</th><th>Tình trạng</th></tr>${rs.map(r=>`<tr${T(FLN[r.fl]+' · '+r.z+' ('+r.ntp+')\nKế hoạch đổ: '+fdm(r.plan)+'\nThực tế: '+(r.act?fdm(r.act):'chưa đổ')+'\n'+STX(r))}><td class="z">${esc(r.z)}</td><td>${esc(r.ntp||'')}</td><td class="r">${dm(r.plan)}</td><td class="r">${r.act?dm(r.act):'–'}</td><td><span class="pill ${PCL(r)}">${esc(STX(r))}</span></td></tr>`).join('')}</table>`:''}).join(''));
  h+=card('Bản đồ zone trên mặt bằng','Bản đồ: màu theo tình trạng đổ bê tông. Chạm vào zone để xem chi tiết.',`<div class="dbch">${['T1','B1'].filter(inF).map(f=>`<button data-mf="${f}" class="${MAPF===f?'on':''}">${FLN[f]}</button>`).join('')}</div><div id="dbmap">${mapChart(MAPF,P)}</div>`);

  h+=`<div class="sec">Khối lượng và nhân lực</div>`+card('Mức độ hoàn thành theo hạng mục','Thanh ngang: 100% là đã đổ bê tông xong hạng mục (theo báo cáo ngày). Chạm vào thanh để xem từng zone.',`<div class="dbx">${['T1','B1'].filter(inF).map(f=>`<div><div style="font-weight:700;font-size:12.5px">${FLN[f]}</div>${['c','v','ds'].map(c=>{const v=avgPct(f,c),zs=[...new Set(K.items.filter(i=>i.floor===f).map(i=>i.zone))];return`<div class="dbp"${T(FLN[f]+' · '+CAT[c]+': '+v+'% trung bình\n'+zs.map(z=>z+': '+pctOf(f,z,c)+'%').join(' · '))}><div class="h"><span>${CAT[c]}</span><b>${v}%</b></div><div class="tr"><div style="width:${v}%;background:${v>=100?C.ok:C.plan};border-radius:4px"></div></div></div>`}).join('')}</div>`).join('')}</div>`);
  h+=card(L.cnt?`Quân số thực tế ${n0(L.aa)} người/ngày, kế hoạch ${n0(L.pp)} (${L.cnt} ngày gần nhất)`:'Quân số theo ngày','Biểu đồ đường: kế hoạch bố trí quân và quân số thực tế (số thực tế hiện có đến '+(L.last?dm(L.last.d):'–')+'). Chạm vào một ngày để xem số liệu.',L.svg);
  h+=`<div class="sec">Chất lượng</div>`+card(wk+' lượt nghiệm thu trong 7 báo cáo ngày gần nhất','Biểu đồ cột: số lượt nghiệm thu mỗi ngày (21 báo cáo gần nhất). Chạm vào cột để xem nội dung nghiệm thu.',barChart());

  if(K10&&(DF==='all'||/^B[234]$/.test(DF))){const fs=DF==='all'?['B2','B3','B4']:[DF];
    h+=`<div class="sec">Kế hoạch hầm B2 → B4</div>`+card('Ngày đào xong và đổ bê tông','Bảng: chạm vào một dòng để xem ngày đào xong, ngày đổ bê tông và tổ đội.',fs.map(f=>`<div style="font-weight:700;font-size:12.5px;margin:8px 0 2px">${FLN[f]}</div><table class="dbz"><tr><th>Zone</th><th>Tổ đội</th><th class="r">Đào xong</th><th class="r">Đổ BT</th></tr>${K10.sched.filter(o=>o.fl===f).map(o=>`<tr${T(FLN[f]+' · '+o.z+'\nTổ đội: '+o.ntp+'\nĐào xong: '+(o.dig_end?fdm(o.dig_end):'–')+'\nĐổ BT: '+(o.pour1?fdm(o.pour1):'–')+(o.pour2?'\nĐổ sàn: '+fdm(o.pour2):''))}><td class="z">${o.z}</td><td>${esc(o.ntp)}</td><td class="r">${o.dig_end?dm(o.dig_end):'–'}</td><td class="r">${o.pour1?dm(o.pour1):'–'}</td></tr>`).join('')}</table>`).join(''));
    h+=card('Mốc so với tiến độ tổng được duyệt 14/10/2026','Thanh: chênh lệch số ngày giữa kế hoạch mới và tiến độ duyệt. Chạm vào một mốc để xem.',`<div class="dbx">${K10.miles.map(o=>`<div class="dbp"${T(o.n+' (ID '+o.id+')\nDuyệt: '+fdm(o.a0)+' – '+fdm(o.a1)+'\nKế hoạch mới: '+(o.k0?fdm(o.k0)+' – ':'')+fdm(o.k1)+'\nChênh: '+(o.off?'+'+o.off+' ngày':'đúng'))}><div class="h"><span>${esc(o.n)}</span><b>${o.off?'+'+o.off+' ngày':'đúng'}</b></div><div class="tr"><div style="width:${Math.min(100,o.off*12)}%;background:${o.off>0?C.warn:C.ok};border-radius:4px"></div></div></div>`).join('')}</div>`);}
  h+=`<div class="sec">Hồ sơ và vật tư (toàn dự án)</div>`;
  const seg=(label,a,p)=>`<div class="dbp"${T(label+'\nĐã duyệt: '+a+'\nĐang trình: '+p)}><div class="h"><span>${label}</span><b>${a}/${a+p}</b></div><div class="tr" style="display:flex"><div style="width:${a/Math.max(1,a+p)*100}%;background:${C.ok}"></div><div style="width:${p/Math.max(1,a+p)*100}%;background:${C.warn}"></div></div></div>`;
  h+=card('Tình trạng trình duyệt','Phần xanh là đã duyệt, phần vàng là đang trình.',seg('Bản vẽ shop',DSs.shop.ap,DSs.shop.pe)+seg('Biện pháp thi công',DSs.bp.ap,DSs.bp.pe));
  if(DSs.ord.length)h+=card('Thép gia công đã đặt: '+n1(kg/1000)+' tấn qua '+DSs.ord.length+' đợt','Biểu đồ kết hợp: cột là khối lượng mỗi đợt, đường là lũy kế. Chạm vào một đợt để xem.',mixedChart(DSs.ord));
  if(DSs.ds.list.length)h+=card('Bản vẽ thiết kế phát hành gần nhất','Chạm vào một dòng để xem nội dung đợt.',`<table class="dbz"><tr><th>Đợt</th><th>Nội dung</th><th class="r">Trang</th></tr>${DSs.ds.list.map(d=>`<tr${T(d.key.slice(0,6)+' · '+d.title+'\n'+(d.sub||'')+'\n'+d.np+' trang')}><td class="z">${esc(d.key.slice(0,6))}</td><td>${esc(d.title)}</td><td class="r">${d.np}</td></tr>`).join('')}</table>`);
  h+=`<p class="dbn">Dashboard chỉ đọc số liệu có sẵn trong app. Muốn sửa số liệu hãy vào tab gốc của từng phần.</p></div>`;
  el.innerHTML=h;
  el.querySelectorAll('[data-df]').forEach(b=>b.onclick=()=>{DF=b.dataset.df;try{localStorage.setItem('db_fl',DF)}catch(e){}if(DF==='B1'||DF==='T1')MAPF=DF;build(el);window.scrollTo(0,0);});
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(GO)GO(b.dataset.go)});
  el.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{MAPF=b.dataset.mf;el.querySelectorAll('[data-mf]').forEach(x=>x.classList.toggle('on',x.dataset.mf===MAPF));el.querySelector('#dbmap').innerHTML=mapChart(MAPF,P);});
  el.onclick=e=>{const t=e.target.closest('[data-tip]');if(!t)return;const c=t.closest('.dbc');if(!c)return;
    c.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));
    const i=t.dataset.i;if(i!=null)c.querySelectorAll('[data-i="'+i+'"]').forEach(x=>x.classList.add('sel'));
    t.classList.add('sel');c.classList.toggle('has-sel',t.classList.contains('sl')||i!=null);
    const d=c.querySelector('.dbd');d.classList.remove('hint');d.innerHTML=esc(t.dataset.tip).replace(/\n/g,'<br>');};
}

window.DB={open(el,go){css();GO=go;el.innerHTML='<div class="db"><p class="dbn">Đang tải số liệu…</p></div>';
  const g=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  Promise.all([K||g('data/kehoach.json'),W||g('data/workdone.json'),Q||g('data/qaqc.json'),g('data/hosokhac.json'),g('data/kh10.json')]).then(a=>{
    K=a[0];W=a[1];Q=a[2];HK=a[3];K10=a[4];if(DF==='B1'||DF==='T1')MAPF=DF;
    if(!K||!W||!Q){el.innerHTML='<div class="db"><p class="dbn">Không tải được dữ liệu. Kiểm tra mạng rồi mở lại.</p></div>';return;}
    try{build(el)}catch(e){el.innerHTML='<div class="db"><p class="dbn">Lỗi dựng Dashboard: '+esc(e.message)+'</p></div>'}
  });}};
})();
