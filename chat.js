/* Trợ lý hỏi đáp – Bản vẽ & BPTC FSO
   Tầng 1 (luôn miễn phí, chạy trong app): tìm các trang liên quan + trả lời số liệu tiến độ từ dữ liệu có sẵn.
   Tầng 2 (miễn phí nếu còn hạn mức): gửi câu hỏi + vài trang liên quan lên hàm "chat" trên Supabase, hàm gọi AI gói miễn phí. */
(function(){
"use strict";
const EP='https://ppdxqcrckbwckqzumlwy.supabase.co/functions/v1/chat',KEY='sb_publishable_obBOmHzVr55kpb2eG2BwAQ_wcNW7tkg';
const $=s=>document.querySelector(s),E=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STOP=new Set('la cua va cho cac co khong bao nhieu the nao gi khi o trong theo duoc can may hay biet ve tai den tu mot nhung nay do voi de thi se da dang ra vao len xuong sao tren duoi hoac nhu neu thay hoi minh toi em anh ban oi vay a nhe nhi giup cho'.split(' '));
const SUG=['Zone nào đang chậm tiến độ?','Khi nào đổ bê tông Z3.2?','Hôm nay quân kế hoạch và thực tế bao nhiêu?','Biện pháp cốp pha đất dùng xà gồ bước bao nhiêu?','Thép về công trường khi nào?'];
let IDX=null,MSG=[],busy=false,HIST=[],aiOff=false,WHO='';
try{WHO=localStorage.getItem('bv_who')||''}catch(e){}
const isQ=q=>/\?|bao nhieu|khi nao|o dau|\bnao\b|\bsao\b|\bgi\b|khong|the nao|bao lau|\bmay\b|cho toi|\btim\b|\bmo\b|\bxem\b/.test(normQ(q));
const wantSrc=q=>/tim|ban ve nao|o dau|trang|mo |lien quan|tai lieu|xem |danh muc|dau muc|ban ve|bptc|shop/.test(normQ(q));
let tdp=null;const loadTD=()=>window.TD&&window.TD.facts?Promise.resolve():(tdp=tdp||new Promise(r=>{const e=document.createElement('script');e.src='tiendo.js?v=12';e.onload=r;e.onerror=r;document.head.appendChild(e);}));
const ZL='https://zaloapp.com/qr/p/4zfg5u4ex8ho?src=qr';
const dev=()=>{try{return localStorage.getItem('bv_vid')||localStorage.getItem('td_dev')||'anon'}catch(e){return'anon'}};

function css(){if($('#cbcss'))return;const s=document.createElement('style');s.id='cbcss';s.textContent=`
#cb{position:fixed;left:calc(100vw - 68px);top:calc(100vh - 150px);z-index:30;width:54px;height:54px;border-radius:50%;border:0;background:var(--acc2);color:#fff;font-size:28px;line-height:1;box-shadow:0 3px 12px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
#cb.dr{cursor:grabbing;opacity:.85}
.dots{display:inline-flex;gap:4px;align-items:center;height:18px}.dots i{width:7px;height:7px;border-radius:50%;background:var(--mute);animation:cbd 1.2s infinite ease-in-out}.dots i:nth-child(2){animation-delay:.2s}.dots i:nth-child(3){animation-delay:.4s}
@keyframes cbd{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-4px)}}
body:has(#v.on) #cb,body:has(#dr.on) #cb{display:none}
#cp{position:fixed;inset:0;z-index:70;background:var(--bg);color:var(--ink);display:none;flex-direction:column}
#cp.on{display:flex}
.ch{background:var(--acc);color:#fff;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;display:flex;align-items:center;gap:10px}
.ch b{flex:1;font-size:16px}.ch button{border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:8px;padding:6px 12px;font-size:14px}
#cm{flex:1;overflow-y:auto;padding:10px 12px;-webkit-overflow-scrolling:touch}
.cu{background:var(--acc);color:#fff;border-radius:14px 14px 4px 14px;padding:8px 12px;margin:8px 0 8px auto;max-width:86%;width:fit-content;overflow-wrap:anywhere}
.cbot{background:var(--card);border:1px solid var(--line);border-radius:14px 14px 14px 4px;padding:9px 12px;margin:8px 0;max-width:96%;overflow-wrap:anywhere;font-size:14.5px}
.cbot .f{background:var(--accbg);border-radius:8px;padding:7px 9px;margin:6px 0;font-size:13.5px}
.cbot .n{font-size:12px;color:var(--mute);margin-top:6px}
.csrc{display:block;width:100%;text-align:left;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;padding:7px 9px;margin:5px 0;font:inherit;font-size:13px}
.csrc b{display:block;font-size:13px}.csrc small{display:block;color:var(--mute);font-size:12px}
.csrc .sn{font-size:12.5px;color:var(--mute);margin-top:2px;max-height:3.6em;overflow:hidden}
.csrc mark{background:var(--hl);color:inherit}
.cref{display:inline-block;border:0;background:var(--acc2);color:#fff;border-radius:6px;padding:0 6px;margin:0 1px;font-size:12px;font-weight:700}
.csg{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.csg button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 12px;font-size:13.5px}
#cf{display:flex;gap:8px;padding:8px 12px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--card)}
#cf input{flex:1;border:1px solid var(--line);border-radius:999px;padding:11px 14px;font:inherit;background:var(--bg);color:var(--ink)}
#cf button{border:0;border-radius:999px;background:var(--acc2);color:#fff;font-weight:700;padding:0 18px}
#cf button:disabled{opacity:.5}
`;document.head.appendChild(s);}


/* ---- dữ liệu bổ sung: báo cáo (QA/QC, cần mở khóa), workdone, đơn đặt hàng ---- */
const SYN=[['cop pha dat','coffa dat','coppha dat','cpd'],['cop pha','coffa','coppha','ván khuôn','van khuon'],['dam san','floor framing','dam va san','san dam'],['cot vach','column','wall'],['xa go','xago','xa-go'],['be tong','bt','concrete'],['thep','cot thep','rebar'],['nhan luc','quan','cong nhan','nhan cong','manpower'],['tien do','ke hoach','schedule'],['dat hang','don hang','dh','order'],['ban ve thi cong','ifc','shop'],['ham','b1','basement'],['bao cao ngay','bao cao','dlr']];
const fdm=d=>d?d.split('-').reverse().join('/'):'';
let X=null,xp=null,WDATA=null;
const unl=()=>{try{return typeof isUnl==='function'&&isUnl()}catch(e){return false}};
function loadX(){
  const u=unl();
  if(X&&X.u===u)return Promise.resolve();
  if(xp&&xp.u===u)return xp.p;
  return (xp={u,p:(async()=>{
    const a=[],get=async f=>{try{const r=await fetch('data/'+f+'.json');return r.ok?await r.json():null}catch(e){return null}};
    const add=(title,where,raw,k,extra)=>a.push(Object.assign({src:'n',p:{src:'n'},n:norm(title+' | '+raw),nt:norm(title),raw:title+'. '+raw,title,where,k:'n'+k},extra||{}));
    const O=await get('order');
    (O||[]).forEach(o=>{
      const sm=(o.sum||[]).map(r=>`${r.l}: ${Math.round(r.kg).toLocaleString('vi-VN')} kg`).join('; ');
      const dia=(o.dia||[]).map(r=>`Ø${r.d}: ${Math.round(r.m)} m (${Math.round(r.kg)} kg)`).join('; ');
      add(`Đơn đặt hàng ${o.code} – ${o.title}`,`ĐẶT HÀNG · ${fdm(o.date)}`,`Ngày ${fdm(o.date)}. ${o.head||''}. Tổng ${Math.round(o.kg).toLocaleString('vi-VN')} kg thép gia công. ${sm}. ${dia}`,'o'+o.id,{date:o.date});
    });
    if(u){
      const Q=await get('qaqc'),W=await get('workdone');WDATA=W;
      if(Q){
        (Q.d||[]).forEach(r=>{const mp=Object.entries(r.mp||{}).map(([k,v])=>k+' '+v).join(', ');
          add(`Báo cáo ngày ${fdm(r.d)}`,`BÁO CÁO NGÀY · ${fdm(r.d)}`,`Công việc đã làm: ${(r.w||[]).join('; ')}. Kế hoạch/kiến nghị: ${(r.p||[]).join('; ')}. Ghi chú: ${(r.n||[]).join('; ')}. Nhân lực: ${mp}.`,'qd'+r.c,{date:r.d});});
        (Q.o||[]).forEach(r=>add(`Báo cáo ${r.k==='w'?'tuần':'tháng'} ${r.pr||fdm(r.d)}`,`BÁO CÁO ${r.k==='w'?'TUẦN':'THÁNG'} · ${fdm(r.d)}`,`Công việc: ${(r.w||[]).join('; ')}. Kế hoạch: ${(r.p||[]).join('; ')}. ${(r.sm||[]).join('; ')}`,'qo'+r.k+r.c,{date:r.d}));
      }
      if(W){
        const zs={};(W.ev||[]).forEach(e=>{const k=e.fl+' '+e.z;(zs[k]=zs[k]||[]).push(e)});
        const CN={ds:'dầm sàn',c:'cột',v:'vách'};
        Object.entries(zs).forEach(([k,es])=>{const [fl,z]=k.split(' ');
          add(`Workdone ${fl==='B1'?'hầm B1':'tầng 1'} ${z}`,`WORKDONE · ${fl} ${z}`,es.map(e=>`${CN[e.c]||e.c} ${e.st==='full'?'đã đổ bê tông xong 100%':'đổ một phần'} ngày ${fdm(e.d)}${e.n?' ('+e.n+')':''}`).join('; ')+'. Hạng mục chưa có trong danh sách này là chưa đổ bê tông.','w'+k);});
      }
    }
    X={u,a};IDX=null;
  })()}).p;
}
function expand(q){
  const n=normQ(q);let add='';
  SYN.forEach(g=>{if(g.some(v=>(' '+n+' ').includes(' '+norm(v)+' ')))add+=' '+g.map(norm).join(' ')});
  return n+add;
}
function dateDocs(q){
  const n=normQ(q),out=[];if(!X)return out;
  const m=[...n.matchAll(/\b(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*(\d{2,4}))?\b/g)];
  const ds=new Set(m.map(x=>`${x[3]?(x[3].length==2?'20'+x[3]:x[3]):'2026'}-${x[2].padStart(2,'0')}-${x[1].padStart(2,'0')}`));
  if(/hom nay|moi nhat|gan nhat|hom qua/.test(n)){const L=X.a.filter(r=>r.k.startsWith('nqd')).sort((a,b)=>b.date.localeCompare(a.date));if(L[0])ds.add(L[0].date);}
  ds.forEach(d=>X.a.forEach(r=>{if(r.date===d&&(r.k.startsWith('nqd')||/bao cao ngay|bao cao|dat hang|don/.test(n)||r.k.startsWith('no')))out.push(r)}));
  return out.slice(0,3);
}
function wdAnswer(q){
  if(!WDATA)return null;const n=normQ(q);
  const zm=[...n.matchAll(/\b(?:z|zone)\s*(\d(?:\.\d)?)/g)].map(m=>m[1]);if(!zm.length)return null;
  if(!/do|xong|hoan thanh|bao nhieu|%|workdone|cot|vach|dam|san/.test(n))return null;
  const t1=/\bt1\b|tang\s*1\b/.test(n)&&!/\bb1\b|\bham\b/.test(n),fl=t1?'T1':'B1';
  const CN={ds:'dầm sàn',c:'cột',v:'vách'};const out=[];
  zm.forEach(k=>{const z='Z'+k;const es=(WDATA.ev||[]).filter(e=>e.fl===fl&&e.z===z);
    const done=es.map(e=>`${CN[e.c]} đã đổ xong ${fdm(e.d)}`);
    out.push(`${fl==='B1'?'Hầm B1':'Tầng 1'} ${z}: ${done.length?done.join('; '):'chưa có hạng mục nào đổ bê tông theo báo cáo'}.`);});
  return out;
}

/* ---- tìm trang liên quan (BM25 đơn giản trên văn bản đã bỏ dấu) ---- */
function build(){
  if(IDX)return IDX;
  if(typeof SHOP==='undefined'||!SHOP.length||!BP.pages.length||!BP.byKey)return null;
  const a=[];
  SHOP.forEach(p=>a.push({src:'s',p:Object.assign({src:'s'},p),n:p.n,nt:p.nt,raw:p.title+' | '+p.txt,k:'s'+p.doc}));
  BP.pages.forEach(p=>{const d=BP.byKey[p.k];a.push({src:'b',p:Object.assign({src:'b'},p),n:p.n+' '+d.nn,nt:d.nn,raw:p.t||'',d,k:'b'+p.k});});
  DS.pages.forEach(p=>a.push({src:'d',p,n:p.n,nt:p.nt,raw:p.t+' | '+p.x,k:'d'+p.k,w:p.lt?1:.85}));
  if(X)X.a.forEach(r=>a.push(r));
  a.forEach(r=>{r.len=r.n.length||1});
  IDX={a,avg:a.reduce((s,r)=>s+r.len,0)/a.length};return IDX;
}
function toks(q){const n=expand(q);return[...new Set((n.match(/[a-zø0-9]+(?:[.\-\/][a-zø0-9]+)*/g)||[]).filter(t=>!STOP.has(t)&&(t.length>=2||/\d/.test(t))))];}
function cnt(n,t){let c=0,i=-1;while((i=n.indexOf(t,i+1))>=0&&c<12)c++;return c;}
function retrieve(q,k){
  const I=build();if(!I)return{t:[],res:[]};const T=toks(q);if(!T.length)return{t:[],res:[]};
  const N=I.a.length,df={};T.forEach(t=>{let c=0;I.a.forEach(r=>{if(r.n.indexOf(t)>=0)c++});df[t]=c;});
  const bi=[];for(let i=0;i+1<T.length;i++)bi.push(T[i]+' '+T[i+1]);
  const res=[];
  I.a.forEach(r=>{let s=0,hit=0;T.forEach(t=>{if(!df[t])return;const f=cnt(r.n,t);if(!f)return;hit++;const idf=Math.log(1+(N-df[t]+.5)/(df[t]+.5));s+=idf*(f*2.2)/(f+1.2*(.25+.75*r.len/I.avg));if(r.nt&&r.nt.indexOf(t)>=0)s+=idf*1.2;});
    if(!hit)return;s*=(1+hit/T.length);bi.forEach(b=>{if(r.n.indexOf(b)>=0)s*=1.25;});if(r.w)s*=r.w;res.push({r,s});});
  res.sort((x,y)=>y.s-x.s);
  const per={},out=[];for(const x of res){per[x.r.k]=(per[x.r.k]||0)+1;if(per[x.r.k]>(x.r.src==='n'?1:2))continue;out.push(x.r);if(out.length>=8)break;}
  return{t:T,res:out};
}
function describe(r){
  if(r.src==='n')return{t:r.title,w:r.where};
  if(r.src==='s')return{t:r.p.title,w:`SHOP · ${r.p.cum} · STR.${r.p.dn} · tr.${r.p.page}`};
  if(r.src==='d'){const d=DS.byKey[r.p.k];return{t:`${d.no} · ${(r.p.dw?r.p.dw+' – ':'')+r.p.t}`,w:`THIẾT KẾ · ${d.title} · tr.${r.p.p}${r.p.lt?'':' · có bản mới hơn'}`};}
  return{t:`MOS.${r.d.no} – ${r.d.title}`,w:`BPTC · ${r.d.cat} · ${r.d.date.split('-').reverse().join('/')} · tr.${r.p.p}`};
}
function plain(r,T){const nr=norm(r.raw);let i=-1;T.forEach(t=>{const j=nr.indexOf(t);if(j>=0&&(i<0||j<i))i=j;});const s=Math.max(0,(i<0?0:i)-250);return r.raw.slice(s,s+900).replace(/\s+/g,' ').trim();}

/* ---- giao diện ---- */
function ui(){
  if($('#cb'))return;css();
  const b=document.createElement('button');b.id='cb';b.type='button';b.setAttribute('aria-label','Hỏi trợ lý');b.textContent='🤖';
  const p=document.createElement('div');p.id='cp';p.innerHTML=`<div class="ch"><b>🤖 Trợ lý công trường</b><button id="cx" type="button">Đóng</button></div><div id="cm"></div><form id="cf"><input id="ci" autocomplete="off" placeholder="Hỏi về bản vẽ, BPTC, tiến độ…" enterkeyhint="send"><button id="cs">Gửi</button></form>`;
  document.body.append(b,p);
  const clamp=(x,y)=>[Math.min(Math.max(4,x),innerWidth-58),Math.min(Math.max(4,y),innerHeight-58)];
  try{const sp=JSON.parse(localStorage.getItem('bv_cbpos')||'null');if(sp){const[x,y]=clamp(sp[0]*innerWidth,sp[1]*innerHeight);b.style.left=x+'px';b.style.top=y+'px';}}catch(e){}
  let dg=null,moved=false;
  b.addEventListener('pointerdown',e=>{dg={x:e.clientX,y:e.clientY,l:b.offsetLeft,t:b.offsetTop};moved=false;try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener('pointermove',e=>{if(!dg)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;if(!moved&&Math.hypot(dx,dy)<8)return;moved=true;b.classList.add('dr');const[x,y]=clamp(dg.l+dx,dg.t+dy);b.style.left=x+'px';b.style.top=y+'px';});
  const end=()=>{if(!dg)return;dg=null;b.classList.remove('dr');if(moved){try{localStorage.setItem('bv_cbpos',JSON.stringify([b.offsetLeft/innerWidth,b.offsetTop/innerHeight]))}catch(e){}}};
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  addEventListener('resize',()=>{const[x,y]=clamp(b.offsetLeft,b.offsetTop);b.style.left=x+'px';b.style.top=y+'px';});
  b.onclick=()=>{if(moved){moved=false;return;}p.classList.add('on');if(!MSG.length)welcome();render();setTimeout(()=>$('#ci').focus(),80);};
  $('#cx').onclick=()=>p.classList.remove('on');
  $('#cf').onsubmit=e=>{e.preventDefault();const i=$('#ci'),q=i.value.trim();if(q&&!busy){i.value='';ask(q);}};
  $('#cm').addEventListener('click',e=>{
    const sg=e.target.closest('[data-sg]');if(sg){ask(SUG[+sg.dataset.sg]);return;}
    const o=e.target.closest('[data-o]');if(o){const[m,i]=o.dataset.o.split('.').map(Number),x=MSG[m]&&MSG[m].src&&MSG[m].src[i];if(x&&x.src==='n'){p.classList.remove('on');const dp=x.k.startsWith('no')?'sb':'qa';const bt=document.querySelector('.di[data-dept="'+dp+'"]');if(bt)bt.click();}else if(x){p.classList.remove('on');openViewer([x.p],0,(MSG[m].q||''));}}
  });
}
function welcome(){MSG.push({r:'b',h:WHO?`<div>Xin chào <b>${E(WHO)}</b>! Bạn cần hỏi gì về bản vẽ, BPTC hay tiến độ?</div>`:`<div>Xin chào! Tôi là trợ lý công trường, sẽ có nhiệm vụ trả lời các câu hỏi thắc mắc của bạn liên quan tới các thông tin có trong ứng dụng của dự án.</div><div style="margin-top:6px">Hãy giới thiệu <b>tên và bộ phận phụ trách</b> của bạn để tôi biết và có thể trả lời các câu hỏi chuẩn hơn nhé.</div>`});}
function render(){const m=$('#cm');if(!m)return;
  m.innerHTML=MSG.map((x,i)=>x.r==='u'?`<div class="cu">${E(x.t)}</div>`:`<div class="cbot">${x.h}${x.src&&x.src.length&&x.show?`<div class="n" style="margin-top:8px"><b>Trang liên quan</b> (bấm để mở)</div>`+x.src.map((r,j)=>{const d=describe(r);return`<button type="button" class="csrc" data-o="${i}.${j}"><b>${x.ai?`<span class="cref">${j+1}</span> `:''}${E(d.t)}</b><small>${E(d.w)}</small><div class="sn">${snippet(r.raw,x.T||[])}</div></button>`}).join(''):''}</div>`).join('')+(busy?'<div class="cbot"><span class="dots"><i></i><i></i><i></i></span></div>':'');
  m.scrollTop=m.scrollHeight;}
function fmt(t,i){return E(t).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/[\[【](\d)[\]】]/g,(m,n)=>`<button type="button" class="cref" data-o="${i}.${n-1}">${n}</button>`).replace(/\n/g,'<br>');}

async function ask(q){
  MSG.push({r:'u',t:q});
  if(!WHO&&!isQ(q)&&q.length<=120){WHO=q.slice(0,120);try{localStorage.setItem('bv_who',WHO)}catch(e){}MSG.push({r:'b',h:`<div>Cảm ơn <b>${E(WHO)}</b>! Bạn cần hỏi gì về bản vẽ, BPTC hay tiến độ?</div>`});render();return;}
  busy=true;render();
  let T=toks(q),q2=q;
  if((T.length<3||/\b(no|do|vay|con|thi|cai nay|cai do|zone do|ban ve do)\b/.test(normQ(q)))&&HIST.length){q2=HIST[HIST.length-1].q+' '+q;}
  try{await loadX();}catch(e){}
  const rt=retrieve(q2,6);
  const dd=dateDocs(q);if(dd.length){const seen=new Set(dd.map(r=>r.k));rt.res=dd.concat(rt.res.filter(r=>!seen.has(r.k))).slice(0,8);}
  let facts=null,sum='';
  try{if(unl()){await loadTD();if(window.TD&&window.TD.answer){facts=await window.TD.answer(q);}}}catch(e){}
  const wa=unl()?wdAnswer(q2):null;if(wa)facts=(facts||[]).concat(wa);
  let ai=null,note='';
  if(!aiOff){
    try{
      if(unl()&&window.TD){sum=(wa?'WORKDONE: '+wa.join(' ')+'\n':'')+(await window.TD.facts());}
      const pass=rt.res.slice(0,6).map((r,i)=>{const d=describe(r);return{n:i+1,title:d.t,where:d.w,text:plain(r,rt.t)};});
      const R='https://ppdxqcrckbwckqzumlwy.supabase.co/rest/v1/rpc/',HD={'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+KEY};
      const ctx=(sum?'SỐ LIỆU TIẾN ĐỘ: '+sum+'\n':'')+(HIST.length?'HỎI TRƯỚC: '+HIST.slice(-2).map(h=>h.q).join(' | ')+'\n':'')+pass.map(p=>`[${p.n}] ${p.title} (${p.where}): ${p.text}`).join('\n');
      const r1=await fetch(R+'chat_ask',{method:'POST',headers:HD,body:JSON.stringify({p_dev:dev(),p_who:WHO,p_q:q,p_ctx:ctx})});
      const id=await r1.json().catch(()=>null);
      if(!r1.ok||typeof id!=='string'){const m=(id&&id.message)||'';note=m==='limit'?'Bạn đã hỏi trợ lý đủ lượt hôm nay, dưới đây là kết quả tìm kiếm. Mai hỏi tiếp được.':'Trợ lý đang bận, dưới đây là kết quả tìm kiếm trong tài liệu.';}
      else{
        const t0=Date.now();let st='new';
        while(Date.now()-t0<90000){
          await new Promise(r=>setTimeout(r,2500));
          const r2=await fetch(R+'chat_get',{method:'POST',headers:HD,body:JSON.stringify({p_id:id,p_dev:dev()})});
          const j=await r2.json().catch(()=>[]);const x=Array.isArray(j)?j[0]:null;
          if(x){st=x.status;if(st==='done'&&x.a){ai=x.a;break;}if(st==='error')break;}
        }
        if(!ai)note='Trợ lý chưa trả lời kịp (máy trợ lý có thể đang tắt), dưới đây là kết quả tìm kiếm trong tài liệu.';
      }
    }catch(e){note=navigator.onLine?'AI đang bận, dưới đây là kết quả tìm kiếm trong tài liệu.':'Đang mất mạng, dưới đây là kết quả tìm kiếm trong dữ liệu đã lưu.';}
  }else note='Dưới đây là kết quả tìm kiếm trong tài liệu. ';
  const m=MSG.length;let h='';
  if(ai)h+=`<div>${fmt(ai,m)}</div>`;
  if(facts&&!ai)h+=`<div class="f"><b>Số liệu tiến độ</b><br>${facts.map(E).join('<br>')}</div>`;
  if(!ai&&!facts&&!rt.res.length)h+='<div>Tôi chưa tìm thấy nội dung phù hợp. Thử hỏi bằng từ khóa cụ thể hơn (số hiệu bản vẽ, tên cấu kiện, tên zone).</div>';
  if(!ai&&rt.res.length&&!facts)h+=`<div class="n" style="margin-top:0">${note||''}</div>`;else if(note&&!(facts&&!ai&&0))h+=`<div class="n">${note}</div>`;
  if(!ai)h+=`<button type="button" class="zl" data-zq="${E(q)}" style="margin-top:8px;border:0;border-radius:8px;background:#0068ff;color:#fff;padding:8px 12px;font-size:14px">Hỏi trợ lý trên Zalo</button><div class="n" style="margin-top:4px">Câu hỏi sẽ được chép sẵn, bạn chỉ cần dán vào Zalo.</div>`;
  MSG.push({r:'b',h,src:(facts&&!ai)?[]:rt.res,show:!ai||wantSrc(q),T:rt.t,q,ai:!!ai});
  HIST.push({q,a:ai||(facts?facts.join(' '):'')});if(HIST.length>4)HIST.shift();
  busy=false;render();
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.zl');if(!b)return;const q=b.getAttribute('data-zq')||'';try{navigator.clipboard.writeText(q)}catch(x){}window.open(ZL,'_blank','noopener');});
const go=()=>{if(document.body)ui();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
