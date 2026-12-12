/* Dashboard tổng hợp – FSO. Gom số liệu chính từ các tab: Kế hoạch & Tiến độ, QA/QC, Shop/BPTC, Thiết kế, Đặt thép, Thiết bị, Hồ sơ khác.
   Nguyên tắc: mỗi biểu đồ trả lời đúng một câu hỏi, có tiêu đề là câu kết luận, nhãn bằng chữ (không chỉ màu), số liệu viết ngay trên biểu đồ. */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dm=d=>d.slice(8)+'/'+d.slice(5,7);
const fdm=d=>d.slice(8)+'/'+d.slice(5,7)+'/'+d.slice(0,4);
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const diff=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
const n0=x=>(+x).toLocaleString('vi-VN',{maximumFractionDigits:0});
const n1=x=>(+x).toLocaleString('vi-VN',{maximumFractionDigits:1});
const FLN={B1:'Hầm B1',T1:'Tầng 1'};
const CAT={c:'Cột',v:'Vách',ds:'Dầm sàn'};
const C={plan:'#2563eb',act:'#ea580c',ok:'#15803d',warn:'#b45309',bad:'#b91c1c',mute:'#94a3b8'};
let K=null,W=null,Q=null,EQ=null,HK=null,GO=null;

function css(){if(document.getElementById('dbcss'))return;const s=document.createElement('style');s.id='dbcss';s.textContent=`
.db{max-width:820px;margin:0 auto;padding:10px 12px 48px;color:var(--ink)}
.db h2{font-size:20px;margin:6px 2px 2px}.db .sb{color:var(--mute);font-size:13px;margin:0 2px 10px}
.db h3{font-size:15.5px;margin:0 0 2px}.db .cap{font-size:12.5px;color:var(--mute);margin:0 0 8px}
.db .sec{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);font-weight:700;margin:20px 2px 8px}
.dbk{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
@media(min-width:640px){.dbk{grid-template-columns:repeat(4,1fr)}}
.dbt{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;text-align:left;font:inherit;color:inherit;cursor:pointer;display:block;width:100%}
.dbt b{display:block;font-size:26px;line-height:1.1;font-weight:800;letter-spacing:-.01em}
.dbt b small{font-size:14px;font-weight:600;color:var(--mute)}
.dbt span{display:block;font-size:12.5px;color:var(--mute);margin-top:3px;line-height:1.3}
.dbt i{display:inline-block;font-style:normal;font-size:11.5px;font-weight:700;border-radius:999px;padding:1px 7px;margin-top:5px}
.dbt.bad{border-color:#e7b4b4;background:color-mix(in srgb,#b91c1c 7%,var(--card))}
.dbc{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 12px 10px;margin:8px 0}
.dbc svg{display:block;width:100%;height:auto}
.dbn{font-size:12px;color:var(--mute);margin:6px 0 0;line-height:1.4}
.dbl{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;margin:8px 0 0}
.dbl span{display:inline-flex;align-items:center;gap:5px}.dbl i{width:11px;height:11px;border-radius:3px;display:inline-block}
.pill{display:inline-block;font-size:12px;font-weight:700;border-radius:999px;padding:2px 9px;white-space:nowrap}
.p-ok{background:#dcfce7;color:#14532d}.p-late{background:#fee2e2;color:#7f1d1d}.p-warn{background:#fef3c7;color:#78350f}.p-wait{background:#e2e8f0;color:#1e293b}.p-prog{background:#dbeafe;color:#1e3a8a}
@media(prefers-color-scheme:dark){.p-ok{background:#14532d;color:#dcfce7}.p-late{background:#7f1d1d;color:#fee2e2}.p-warn{background:#78350f;color:#fef3c7}.p-wait{background:#334155;color:#e2e8f0}.p-prog{background:#1e3a8a;color:#dbeafe}}
.dbz{width:100%;border-collapse:collapse;font-size:13.5px}
.dbz th{white-space:nowrap;font-size:11.5px;font-weight:700;color:var(--mute);text-align:left;padding:4px 6px;border-bottom:1px solid var(--line)}
.dbz td{padding:7px 6px;border-bottom:1px solid var(--line);vertical-align:middle}
.dbz tr:last-child td{border-bottom:0}.dbz td.r,.dbz th.r{text-align:right}
.dbz td.z{font-weight:700;white-space:nowrap}
.dbseg{display:flex;height:22px;border-radius:7px;overflow:hidden;margin:4px 0 8px;background:var(--line)}
.dbseg div{display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#fff;min-width:0;gap:2px}
.dbp{margin:9px 0}.dbp .h{display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:3px}.dbp .h b{font-weight:700;white-space:nowrap;margin-left:8px}
.dbp .tr{height:12px;border-radius:6px;background:var(--line);overflow:hidden}.dbp .tr div{height:100%;border-radius:6px}
.dbx{display:flex;gap:10px;flex-wrap:wrap}.dbx>div{flex:1 1 230px;min-width:0}
`;document.head.appendChild(s);}

/* ---------- biểu đồ nhỏ ---------- */
const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v||1))),f=v/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p;};
function leg(a){return`<div class="dbl">${a.map(x=>`<span><i style="background:${x[1]}${x[2]?';border-radius:50%':''}"></i>${esc(x[0])}</span>`).join('')}</div>`;}
function prog(label,v,color,note){return`<div class="dbp"><div class="h"><span>${esc(label)}</span><b>${v}%</b></div><div class="tr"><div style="width:${Math.max(0,Math.min(100,v))}%;background:${color}"></div></div>${note?`<div class="dbn">${esc(note)}</div>`:''}</div>`;}
function seg(parts,total){ // parts [{n,v,c}]
  return`<div class="dbseg" role="img" aria-label="${esc(parts.map(p=>p.n+' '+p.v).join(', '))}">${parts.filter(p=>p.v>0).map(p=>`<div style="width:${p.v/total*100}%;background:${p.c}" title="${esc(p.n)}: ${p.v}">${p.v/total>.09?p.v:''}</div>`).join('')}</div>`
   +`<div class="dbl">${parts.map(p=>`<span><i style="background:${p.c}"></i>${esc(p.n)}: <b>${p.v}</b></span>`).join('')}</div>`;}

/* quân số: kế hoạch (đường xanh) và thực tế (đường cam) */
function manpower(){
  const dates=K.dates,n=dates.length,today=iso(new Date());
  const plan=dates.map((d,i)=>K.items.reduce((s,it)=>s+(it.plan_ppl[i]||0),0));
  const act=dates.map((d,i)=>{if(K.act_total&&K.act_total[i]!=null)return K.act_total[i];
    return null;});
  const w=380,h=210,l=34,r=44,t=14,b=30,mx=nice(Math.max(...plan,...act.filter(v=>v!=null),10));
  const X=i=>l+(w-l-r)*(n<2?0:i/(n-1)),Y=v=>h-b-(h-b-t)*v/mx;
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Quân số kế hoạch và thực tế theo ngày">`;
  for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);s+=`<line x1="${l}" x2="${w-r}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${l-5}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mute)">${Math.round(v)}</text>`;}
  const step=Math.ceil(n/6);dates.forEach((d,i)=>{if(i%step===0&&(n-1-i>=step*.6||i===n-1))s+=`<text x="${X(i)}" y="${h-10}" text-anchor="middle" font-size="11" fill="var(--mute)">${dm(d)}</text>`});
  const ti=dates.indexOf(today);if(ti>=0)s+=`<line x1="${X(ti)}" x2="${X(ti)}" y1="${t}" y2="${h-b}" stroke="var(--mute)" stroke-dasharray="3 3"/><text x="${X(ti)}" y="${t-3}" text-anchor="middle" font-size="10.5" fill="var(--mute)">hôm nay</text>`;
  const path=(a,cl,wd)=>{let d='',pen=false;a.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1);pen=true});return`<path d="${d}" fill="none" stroke="${cl}" stroke-width="${wd}" stroke-linejoin="round" stroke-linecap="round"/>`};
  s+=path(plan,C.plan,2.5)+path(act,C.act,2.5);
  act.forEach((v,i)=>{if(v!=null)s+=`<circle cx="${X(i)}" cy="${Y(v)}" r="3.2" fill="${C.act}"><title>${dm(dates[i])}: thực tế ${v} người${plan[i]?', kế hoạch '+plan[i]:''}</title></circle>`});
  plan.forEach((v,i)=>{s+=`<circle cx="${X(i)}" cy="${Y(v)}" r="9" fill="transparent"><title>${dm(dates[i])}: kế hoạch ${v} người</title></circle>`});
  let li=-1;act.forEach((v,i)=>{if(v!=null)li=i});
  if(li>=0)s+=`<text x="${X(li)+6}" y="${Y(act[li])+4}" font-size="12" font-weight="700" fill="${C.act}">${act[li]}</text>`;
  s+=`<text x="${w-r+6}" y="${Y(plan[n-1])+4}" font-size="12" font-weight="700" fill="${C.plan}">${plan[n-1]}</text></svg>`;
  const k=[];for(let i=0;i<n;i++)if(act[i]!=null&&i<=li)k.push(i);
  const last7=k.slice(-7),aa=last7.length?last7.reduce((s,i)=>s+act[i],0)/last7.length:0,pp=last7.length?last7.reduce((s,i)=>s+plan[i],0)/last7.length:0;
  return{svg:s,aa,pp,last:li>=0?{d:dates[li],v:act[li],p:plan[li]}:null,cnt:last7.length};
}

/* lịch đổ bê tông dầm sàn từng zone */
function pours(){
  const today=iso(new Date()),seen={},rows=[];
  K.items.forEach(it=>{const key=it.floor+' '+it.zone;if(seen[key])return;seen[key]=1;
    const e=W.ev.filter(e=>e.fl===it.floor&&e.z===it.zone&&e.c==='ds').sort((a,b)=>a.d.localeCompare(b.d))[0];
    rows.push({fl:it.floor,z:it.zone,k:key,plan:it.pour,act:e?e.d:null,part:!!(e&&e.st==='part'),ntp:it.ntp});});
  rows.forEach(r=>{
    if(r.act){const d=diff(r.plan,r.act);r.dev=d;r.s=r.part?'prog':d>0?'late':d<0?'early':'ok';}
    else{const d=diff(today,r.plan);r.dev=null;r.rem=d;r.s=d<0?'over':'wait';}
  });
  rows.sort((a,b)=>a.plan.localeCompare(b.plan)||a.k.localeCompare(b.k));
  return rows;
}
const PILL=r=>r.s==='ok'?['p-ok','Đổ đúng kế hoạch']:r.s==='early'?['p-ok','Đổ sớm '+(-r.dev)+' ngày']:r.s==='late'?['p-late','Đổ trễ '+r.dev+' ngày']:r.s==='prog'?['p-prog','Đang đổ']:r.s==='over'?['p-late','Quá hạn '+(-r.rem)+' ngày, chưa đổ']:r.rem===0?['p-warn','Kế hoạch đổ hôm nay']:['p-wait','Còn '+r.rem+' ngày'];

function pctOf(fl,z,c){let best=0;W.ev.forEach(e=>{if(e.fl!==fl||e.z!==z||e.c!==c)return;const v=e.st==='full'?100:(e.p||50);if(v>best)best=v});return best;}
function avgPct(fl,c){const zs=[...new Set(K.items.filter(i=>i.floor===fl).map(i=>i.zone))];if(!zs.length)return 0;return Math.round(zs.reduce((s,z)=>s+pctOf(fl,z,c),0)/zs.length);}

function docStats(){
  const out={};
  const S=(typeof SHOP!=='undefined'&&SHOP.length)?SHOP:[];
  const m={};S.forEach(p=>{const k=p.dn||p.doc;const o=m[k]||(m[k]={ap:0,pe:0});if(p.st==='Đã duyệt')o.ap=1;else if(p.st==='Đang trình')o.pe=1;});
  const sv=Object.values(m);out.shop={ap:sv.filter(x=>x.ap).length,pe:sv.filter(x=>!x.ap&&x.pe).length,all:sv.length};
  const B=(typeof BP!=='undefined'&&BP.docs)?BP.docs:[];
  out.bp={ap:B.filter(d=>d.st!=='Đang trình').length,pe:B.filter(d=>d.st==='Đang trình').length,all:B.length};
  const D=(typeof DS!=='undefined'&&DS.docs)?DS.docs:[];
  const dd=[...D].sort((a,b)=>b.date.localeCompare(a.date));out.ds={n:D.length,last:dd[0]||null,list:dd.slice(0,3)};
  const O=(typeof ORD!=='undefined'&&Array.isArray(ORD))?ORD:[];out.ord=O;
  return out;
}

function tile(go,big,unit,label,extra,bad){return`<button class="dbt${bad?' bad':''}" data-go="${go}"><b>${big}${unit?` <small>${unit}</small>`:''}</b><span>${label}</span>${extra||''}</button>`;}

function build(el){
  const today=iso(new Date()),P=pours(),M=manpower(),DS_=docStats();
  const poured=P.filter(r=>r.act),done=poured.length,over=P.filter(r=>r.s==='over'),late=P.filter(r=>r.s==='late');
  const cnt=k=>P.filter(r=>r.s===k).length;
  const lastQ=Q.d[0],wk=Q.d.slice(0,7).reduce((s,r)=>s+(r.n||[]).length,0);
  const kg=DS_.ord.reduce((s,o)=>s+(o.kg||0),0);
  const hk=HK&&HK.docs?HK.docs:null;
  let h=`<div class="db"><h2>Dashboard công trường</h2><p class="sb">Five Star Odyssey · số liệu tổng hợp từ các tab, cập nhật ${fdm(today)}. Chạm vào ô số để mở tab tương ứng.</p>`;
  h+=`<div class="sec">Tóm tắt nhanh</div><div class="dbk">`
   +tile('kh',done+'/'+P.length,'zone','đã đổ bê tông dầm sàn',(over.length+late.length)?`<i class="pill p-late">${over.length?over.length+' quá hạn':''}${over.length&&late.length?' · ':''}${late.length?late.length+' đổ trễ':''}</i>`:`<i class="pill p-ok">Đúng kế hoạch</i>`,over.length>0)
   +tile('kh',M.last?M.last.v:'–','người','quân số thực tế'+(M.last?' ngày '+dm(M.last.d):''),M.last&&M.last.p?`<i class="pill ${M.last.v>=M.last.p?'p-ok':'p-warn'}">Kế hoạch ${M.last.p} người</i>`:'')
   +tile('qa',wk,'lượt','nghiệm thu trong 7 báo cáo ngày gần nhất',lastQ?`<i class="pill p-wait">Báo cáo mới nhất ${dm(lastQ.d)}</i>`:'')
   +tile('sb',DS_.shop.ap,'/ '+DS_.shop.all,'bộ shop đã duyệt',DS_.shop.pe?`<i class="pill p-warn">${DS_.shop.pe} bộ đang trình</i>`:'')
   +tile('sb',DS_.bp.ap,'/ '+DS_.bp.all,'biện pháp thi công đã duyệt',DS_.bp.pe?`<i class="pill p-warn">${DS_.bp.pe} đang trình</i>`:'')
   +tile('sb',n1(kg/1000),'tấn','thép gia công đã đặt ('+DS_.ord.length+' đợt)','')
   +tile('sb',DS_.ds.n,'đợt','bản vẽ thiết kế đã phát hành',DS_.ds.last?`<i class="pill p-prog">Mới nhất ${esc(DS_.ds.last.key.slice(0,6))}</i>`:'')
   +(hk?tile('hk',hk.length,'hồ sơ','vật liệu, RFI, RFC',''):tile('eq',EQ&&EQ.docs?EQ.docs.length:'–','hồ sơ','hồ sơ thiết bị',''))
   +`</div>`;

  h+=`<div class="sec">Tiến độ đổ bê tông</div><div class="dbc"><h3>${done} trong ${P.length} zone đã đổ bê tông dầm sàn${over.length?`, ${over.length} zone quá hạn chưa đổ`:''}</h3><p class="cap">Mỗi zone một dòng, xếp theo ngày kế hoạch đổ. Nhãn bên phải cho biết zone đúng hạn, trễ hay còn bao nhiêu ngày.</p>`
   +seg([{n:'Đã đổ đúng hạn / sớm',v:cnt('ok')+cnt('early'),c:C.ok},{n:'Đã đổ trễ',v:cnt('late')+cnt('prog'),c:C.warn},{n:'Quá hạn chưa đổ',v:cnt('over'),c:C.bad},{n:'Chưa đến hạn',v:cnt('wait'),c:C.mute}],P.length);
  ['B1','T1'].forEach(f=>{const rows=P.filter(r=>r.fl===f);if(!rows.length)return;
    h+=`<div style="font-weight:700;font-size:13.5px;margin:12px 0 2px">${FLN[f]}</div><table class="dbz"><tr><th>Zone</th><th>Tổ đội</th><th class="r">Kế hoạch</th><th class="r">Thực tế</th><th>Tình trạng</th></tr>`
     +rows.map(r=>{const p=PILL(r);return`<tr><td class="z">${esc(r.z)}</td><td>${esc(r.ntp||'')}</td><td class="r">${dm(r.plan)}</td><td class="r">${r.act?dm(r.act):'–'}</td><td><span class="pill ${p[0]}">${esc(p[1])}</span></td></tr>`}).join('')+`</table>`;});
  h+=`<p class="dbn">Ngày thực tế lấy từ báo cáo ngày (ngày đổ bê tông dầm sàn đầu tiên của zone). Kế hoạch theo file bố trí quân REV49.</p></div>`;

  h+=`<div class="dbc"><h3>Mức độ hoàn thành theo hạng mục</h3><p class="cap">Trung bình các zone, theo các báo cáo ngày đã ghi nhận. 100% là đã đổ bê tông xong hạng mục.</p><div class="dbx">`;
  ['B1','T1'].forEach(f=>{h+=`<div><div style="font-weight:700;font-size:13.5px">${FLN[f]}</div>${['c','v','ds'].map(c=>{const v=avgPct(f,c);return prog(CAT[c],v,v>=100?C.ok:C.plan)}).join('')}</div>`});
  h+=`</div></div>`;

  h+=`<div class="sec">Nhân lực</div><div class="dbc"><h3>${M.cnt?`Quân số thực tế ${n0(M.aa)} người/ngày, kế hoạch ${n0(M.pp)} người/ngày (trung bình ${M.cnt} ngày gần nhất)`:'Quân số theo ngày'}</h3><p class="cap">Đường xanh là kế hoạch bố trí quân, đường cam là số quân thực tế đã ghi nhận (hiện có đến 01/12). Rê hoặc chạm vào điểm để xem số từng ngày.</p>${M.svg}${leg([['Kế hoạch',C.plan],['Thực tế',C.act]])}</div>`;

  const q30=Q.d.slice(0,21).reverse(),qv=q30.map(r=>(r.n||[]).length),qm=nice(Math.max(1,...qv));
  const qw=380,qh=170,ql=30,qr=8,qt=10,qb=28,bw=Math.max(4,(qw-ql-qr)/q30.length-3);
  let qs=`<svg viewBox="0 0 ${qw} ${qh}" role="img" aria-label="Số lượt nghiệm thu mỗi ngày">`;
  for(let k=0;k<=4;k++){const v=qm*k/4,y=qh-qb-(qh-qb-qt)*v/qm;qs+=`<line x1="${ql}" x2="${qw-qr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${ql-5}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mute)">${Math.round(v)}</text>`}
  q30.forEach((r,i)=>{const x=ql+(qw-ql-qr)*i/q30.length+1.5,hh=(qh-qb-qt)*qv[i]/qm;qs+=`<rect x="${x.toFixed(1)}" y="${(qh-qb-hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="2.5" fill="${C.ok}"><title>${dm(r.d)}: ${qv[i]} lượt nghiệm thu</title></rect>`;if(i%4===0)qs+=`<text x="${(x+bw/2).toFixed(1)}" y="${qh-10}" text-anchor="middle" font-size="11" fill="var(--mute)">${dm(r.d)}</text>`});
  qs+='</svg>';
  h+=`<div class="sec">Chất lượng (QA/QC)</div><div class="dbc"><h3>${wk} lượt nghiệm thu trong 7 báo cáo ngày gần nhất</h3><p class="cap">Số lượt nghiệm thu ghi trong mỗi báo cáo ngày (21 báo cáo gần nhất).</p>${qs}</div>`;

  h+=`<div class="sec">Hồ sơ, bản vẽ và vật tư</div><div class="dbc"><h3>Tình trạng trình duyệt</h3><p class="cap">Số bộ hồ sơ theo trạng thái.</p>`
   +`<div style="font-size:13.5px;font-weight:700">Bản vẽ shop (${DS_.shop.all} bộ)</div>`+seg([{n:'Đã duyệt',v:DS_.shop.ap,c:C.ok},{n:'Đang trình',v:DS_.shop.pe,c:C.warn}],Math.max(1,DS_.shop.ap+DS_.shop.pe))
   +`<div style="font-size:13.5px;font-weight:700;margin-top:10px">Biện pháp thi công (${DS_.bp.all} bộ)</div>`+seg([{n:'Đã duyệt',v:DS_.bp.ap,c:C.ok},{n:'Đang trình',v:DS_.bp.pe,c:C.warn}],Math.max(1,DS_.bp.ap+DS_.bp.pe))
   +(hk&&hk.length?`<div style="font-size:13.5px;font-weight:700;margin-top:10px">Hồ sơ khác: vật liệu, RFI, RFA/RFC (${hk.length})</div>`+seg(hkSegs(hk),hk.length):'')+`</div>`;

  if(DS_.ord.length){const mx=Math.max(...DS_.ord.map(o=>o.kg||0),1);
    h+=`<div class="dbc"><h3>Thép gia công đã đặt: ${n1(kg/1000)} tấn qua ${DS_.ord.length} đợt</h3><p class="cap">Khối lượng mỗi đợt đặt hàng (tấn).</p>`
     +DS_.ord.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')).map(o=>`<div class="dbp"><div class="h"><span>${esc(o.code)} · ${esc(o.title||'')}</span><b>${n1((o.kg||0)/1000)} tấn</b></div><div class="tr"><div style="width:${(o.kg||0)/mx*100}%;background:${C.plan}"></div></div></div>`).join('')+`</div>`;}

  if(DS_.ds.list.length)h+=`<div class="dbc"><h3>Bản vẽ thiết kế phát hành gần nhất</h3><table class="dbz"><tr><th>Đợt</th><th>Nội dung</th><th class="r">Số trang</th></tr>${DS_.ds.list.map(d=>`<tr><td class="z">${esc(d.key.slice(0,6))}</td><td>${esc(d.title)}</td><td class="r">${d.np}</td></tr>`).join('')}</table></div>`;
  h+=`<p class="dbn">Dashboard chỉ đọc số liệu có sẵn trong app. Muốn sửa số liệu hãy vào tab gốc của từng phần.</p></div>`;
  el.innerHTML=h;
  el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(GO)GO(b.dataset.go)});
}
function hkSegs(hk){const col={'Vật liệu':C.plan,'RFI':C.warn,'RFA / RFC':C.ok},m={};hk.forEach(d=>{m[d.cat]=(m[d.cat]||0)+1});return Object.entries(m).map(([n,v])=>({n,v,c:col[n]||C.mute}));}

window.DB={open(el,go){css();GO=go;el.innerHTML='<div class="db"><p class="dbn">Đang tải số liệu…</p></div>';
  const g=(u,opt)=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  Promise.all([K||g('data/kehoach.json'),W||g('data/workdone.json'),Q||g('data/qaqc.json'),EQ||g('data/thietbi.json'),g('data/hosokhac.json')]).then(a=>{
    K=a[0];W=a[1];Q=a[2];EQ=a[3];HK=a[4];
    if(!K||!W||!Q){el.innerHTML='<div class="db"><p class="dbn">Không tải được dữ liệu. Kiểm tra mạng rồi mở lại.</p></div>';return;}
    try{build(el)}catch(e){el.innerHTML='<div class="db"><p class="dbn">Lỗi dựng Dashboard: '+esc(e.message)+'</p></div>'}
  });}};
})();
