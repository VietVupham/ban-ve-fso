/* QA/QC – Sản lượng thi công (Workdone trên mặt bằng) + Báo cáo ngày/tuần/tháng
   Dữ liệu: data/qaqc.json (báo cáo), data/workdone.json (mặt bằng + sự kiện đổ BT lấy từ báo cáo ngày) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>d.split('-').reverse().join('/');
const link=i=>'https://drive.google.com/file/d/'+i+'/view';
const prev=i=>'https://drive.google.com/file/d/'+i+'/preview';
const CAT={c:['Cột','#d62828'],v:['Vách','#7b2cbf'],d:['Dầm','#1d4ed8'],s:['Sàn','#2a9d8f']};
const ACT={bt:['Đổ bê tông','#d62828',5],nt:['Nghiệm thu','#2a9d8f',4],th:['Lắp thép','#1d4ed8',3],cf:['Cốp pha','#e36414',2],bd:['Bảo dưỡng','#7a8b99',1]};
let D=null,W=null,TAB=(function(){try{return sessionStorage.getItem('qa_tab')||'sl'}catch(e){return'sl'}})();
let st={k:'d',q:'',n:40},sl={fl:'B1',cat:'all'};
function css(){if(document.getElementById('qrcss'))return;const s=document.createElement('style');s.id='qrcss';s.textContent=`
.qrw{padding:10px 12px 40px;max-width:760px;margin:0 auto}
.qrw .bar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.qrw input[type=search]{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r);padding:10px 12px;font-size:15px}
.qrc{background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:8px 0;overflow:hidden}
.qrc>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;gap:8px;align-items:center;justify-content:space-between}
.qrc>summary::-webkit-details-marker{display:none}
.qrc .t b{display:block;font-size:15px}.qrc .t small{color:var(--mute)}
.qrc .bd{padding:0 12px 12px;font-size:14px}
.qrc h4{margin:10px 0 4px;font-size:13px;color:var(--acc)}
.qrc ul{margin:0;padding-left:18px}.qrc li{margin:2px 0}
.qrb{display:inline-block;margin:10px 8px 0 0;background:var(--acc);color:#fff;border:0;border-radius:var(--r);padding:8px 12px;text-decoration:none;font-weight:600;font-size:14px}
.qrb.g{background:var(--card);color:var(--acc);border:1px solid var(--acc)}
.qrc mark{background:var(--hl);color:inherit}
.qrn{color:var(--mute);font-size:13px;margin:6px 2px}
.qrm{display:block;width:100%;margin:10px 0;padding:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r)}
.qrp{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:var(--r);background:#fff}
.qrl{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12.5px;margin:6px 0;color:var(--ink)}
.qrl i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-2px}
.qrt{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
.qrt th,.qrt td{border-bottom:1px solid var(--line);padding:5px 4px;text-align:center}
.qrt th{color:var(--mute);font-weight:600}.qrt td:first-child,.qrt th:first-child{text-align:left}
.qrt small{display:block;color:var(--mute);font-size:11px}
.qrv{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.6);display:flex;flex-direction:column}
.qrv .h{background:var(--acc);color:#fff;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;display:flex;gap:8px;align-items:center}
.qrv .h b{flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qrv .h a,.qrv .h button{color:#fff;background:rgba(255,255,255,.18);border:0;border-radius:8px;padding:6px 10px;text-decoration:none;font-size:14px}
.qrv iframe{flex:1;border:0;background:#fff;width:100%}
`;document.head.appendChild(s);}
/* ---------- mặt bằng SVG ---------- */
function cen(p){let x=0,y=0;p.forEach(a=>{x+=a[0];y+=a[1]});return[x/p.length,y/p.length];}
function planSvg(fl,fill,opt){opt=opt||{};
  const M=W.maps[fl],A=M.w,B=M.h,img=opt.abs?new URL(M.img,location.href).href:M.img;
  let s=`<svg class="qrp" viewBox="0 0 ${A} ${B}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><image href="${img}" xlink:href="${img}" width="${A}" height="${B}"/><rect width="${A}" height="${B}" fill="#fff" opacity=".35"/>`;
  Object.entries(M.z).forEach(([z,p])=>{
    const f=fill(z);if(!f)return;
    const pts=p.map(a=>(a[0]*A).toFixed(0)+','+(a[1]*B).toFixed(0)).join(' ');
    s+=`<polygon points="${pts}" fill="${f.c}" fill-opacity="${f.o==null?.55:f.o}" stroke="${f.c}" stroke-width="${f.dash?5:4}"${f.dash?' stroke-dasharray="18 10"':''}/>`;
  });
  Object.entries(M.z).forEach(([z,p])=>{
    const f=fill(z);if(!f)return;const c=cen(p),x=c[0]*A,y=c[1]*B;
    const lab=f.t||['Z'+z.slice(1)];
    const w=Math.max(...lab.map(t=>t.length))*15+20,h=lab.length*30+10;
    s+=`<g><rect x="${(x-w/2).toFixed(0)}" y="${(y-h/2).toFixed(0)}" width="${w}" height="${h}" rx="8" fill="#fff" fill-opacity=".92" stroke="#333" stroke-width="2"/>`+
      lab.map((t,i)=>`<text x="${x.toFixed(0)}" y="${(y-h/2+28+i*30).toFixed(0)}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${i?24:28}" font-weight="${i?400:700}" fill="${i?'#222':'#000'}">${esc(t)}</text>`).join('')+`</g>`;
  });
  return s+'</svg>';
}
/* ---------- Sản lượng thi công ---------- */
function status(fl,z,c){
  let best=null;
  W.ev.forEach(e=>{if(e.fl!==fl||e.z!==z)return;if(!(e.c===c||(e.c==='ds'&&(c==='d'||c==='s'))))return;
    if(!best||(e.st==='full'&&best.st!=='full')||(e.st===best.st&&e.d<best.d))best=e;});
  return best;
}
function mkFill(){
  const cats=sl.cat==='all'?['c','v','d','s']:[sl.cat];
  return z=>{
    if(sl.cat==='all'){const done=cats.map(c=>status(sl.fl,z,c));const n=done.filter(Boolean).length;
      const t=['Z'+z.slice(1),...cats.map((c,i)=>CAT[c][0]+(done[i]?(done[i].st==='full'?' ✔':' ◐'):' –'))];
      return n?{c:'#2a9d8f',o:.15+.1*n,t}:{c:'#999',o:.08,t};}
    const s=status(sl.fl,z,sl.cat),col=CAT[sl.cat][1];
    return s?{c:col,o:s.st==='full'?.6:.3,dash:s.st!=='full',t:['Z'+z.slice(1),(s.st==='full'?'Đã đổ ':'Đang đổ ')+fd(s.d).slice(0,5)]}:{c:'#999',o:.06,t:['Z'+z.slice(1),'Chưa đổ']};
  };
}
function slView(box){
  const fill=mkFill(),zs=Object.keys(W.maps[sl.fl].z),last=D&&D.d[0]?D.d[0].d:W.upd;
  const rows=zs.map(z=>`<tr><td><b>${z}</b></td>${['c','v','d','s'].map(c=>{const s=status(sl.fl,z,c);return `<td>${s?(s.st==='full'?'✔':'◐')+`<small>${fd(s.d).slice(0,5)}</small>`:'–'}</td>`}).join('')}</tr>`).join('');
  const evs=W.ev.filter(e=>e.fl===sl.fl).sort((a,b)=>b.d.localeCompare(a.d));
  const rl=new Map((D?D.d:[]).map(r=>[r.c,r]));
  const list=evs.map(e=>{const r=rl.get(e.r);return `<li><b>${e.z}</b> ${fd(e.d)} · ${esc(e.n)}${r?` · <a href="#" data-v="${r.i}" data-t="Báo cáo ngày ${fd(r.d)}">báo cáo số ${esc(r.c)}</a>`:''}</li>`}).join('');
  box.innerHTML=`<div class="qrw">
  <div class="bar">${['B1','T1'].map(f=>`<button class="chip" data-fl="${f}" aria-pressed="${sl.fl===f}">${f==='B1'?'Hầm B1':'Tầng 1'}</button>`).join('')}</div>
  <div class="bar">${[['all','Tất cả'],['c','Cột'],['v','Vách'],['d','Dầm'],['s','Sàn']].map(([k,l])=>`<button class="chip" data-cat="${k}" aria-pressed="${sl.cat===k}">${l}</button>`).join('')}</div>
  ${planSvg(sl.fl,fill)}
  <div class="qrl">${sl.cat==='all'?'<span>✔ đã đổ · ◐ đang đổ / đổ một phần · – chưa đổ</span>':`<span><i style="background:${CAT[sl.cat][1]}"></i>${CAT[sl.cat][0]} đã đổ bê tông</span><span><i style="background:${CAT[sl.cat][1]};opacity:.4"></i>đang đổ / một phần</span><span><i style="background:#999;opacity:.3"></i>chưa đổ</span>`}</div>
  <button class="qrb" id="qpdf">Xuất PDF</button>
  <p class="qrn">Workdone = hạng mục đã đổ bê tông, lấy từ báo cáo ngày (tới ${fd(last)}). Dầm và sàn đổ cùng nhau nên dùng chung ngày. Mặt bằng tô theo cả zone vì báo cáo chỉ ghi theo zone, ranh zone vẽ gần đúng theo mặt bằng.</p>
  <table class="qrt"><tr><th>${sl.fl==='B1'?'Hầm B1':'Tầng 1'}</th><th>Cột</th><th>Vách</th><th>Dầm</th><th>Sàn</th></tr>${rows}</table>
  <h4 style="margin:14px 0 4px;font-size:13px;color:var(--acc)">Nguồn từ báo cáo ngày</h4><ul style="margin:0;padding-left:18px;font-size:13.5px">${list||'<li>Chưa có</li>'}</ul></div>`;
  box.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{sl.fl=b.dataset.fl;slView(box)});
  box.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{sl.cat=b.dataset.cat;slView(box)});
  box.querySelectorAll('[data-v]').forEach(a=>a.onclick=e=>{e.preventDefault();viewer(a.dataset.v,a.dataset.t)});
  box.querySelector('#qpdf').onclick=()=>exportPdf(fill,last);
}
function exportPdf(fill,last){
  const w=window.open('','_blank');if(!w){alert('Trình duyệt chặn cửa sổ mới, hãy cho phép rồi bấm lại');return;}
  const title=`Sản lượng thi công – ${sl.fl==='B1'?'Hầm B1':'Tầng 1'} – ${sl.cat==='all'?'tất cả hạng mục':CAT[sl.cat][0]}`;
  const rows=Object.keys(W.maps[sl.fl].z).map(z=>`<tr><td>${z}</td>${['c','v','d','s'].map(c=>{const s=status(sl.fl,z,c);return `<td>${s?(s.st==='full'?'Đã đổ ':'Đang đổ ')+fd(s.d):'Chưa đổ'}</td>`}).join('')}</tr>`).join('');
  w.document.write(`<!doctype html><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:A4 portrait;margin:10mm}body{font:12px Arial,sans-serif;color:#111}h1{font-size:16px;margin:0 0 2px}p{margin:2px 0 6px;color:#555}svg{width:100%;max-height:200mm;border:1px solid #bbb}table{border-collapse:collapse;width:100%;margin-top:6px}td,th{border:1px solid #bbb;padding:3px 5px;text-align:center}td:first-child{text-align:left}</style>
  <h1>${esc(title)}</h1><p>Dự án Five Star Odyssey · tính đến ${fd(last)} (theo báo cáo ngày) · tô theo zone</p>${planSvg(sl.fl,fill,{abs:true})}
  <table><tr><th>Zone</th><th>Cột</th><th>Vách</th><th>Dầm</th><th>Sàn</th></tr>${rows}</table>
  <script>var im=document.querySelector('image');var i=new Image();i.onload=function(){setTimeout(function(){print()},300)};i.onerror=i.onload;i.src=im.getAttribute('href');<\/script>`);
  w.document.close();
}
/* ---------- xem file ngay trong app ---------- */
function viewer(id,t){
  const v=document.createElement('div');v.className='qrv';
  v.innerHTML=`<div class="h"><button id="qvx">← Đóng</button><b>${esc(t)}</b><a href="${link(id)}" target="_blank" rel="noopener">Mở Drive ↗</a></div><iframe src="${prev(id)}" allow="autoplay" title="${esc(t)}"></iframe>`;
  document.body.appendChild(v);v.querySelector('#qvx').onclick=()=>v.remove();
}
/* ---------- Báo cáo ---------- */
function items(r){
  const out=[];
  (r.w||[]).concat(r.n||[]).forEach(t=>{
    const f=fold(t);if(!/zon|\bz\s*\d/.test(f))return;
    const fl=/ham|\bb1\b/.test(f)?'B1':/tang\s*1|san tang/.test(f)?'T1':'B1';
    let act=null;
    if(/nghiem thu/.test(f))act='nt';else if(/bao duong/.test(f))act='bd';else if(/d[oô]\s*b[eé]\s*t[oô]ng|do\s*bt|\bbt\b/.test(f))act='bt';
    else if(/thep|coupler/.test(f))act='th';else if(/coffa|cofa|cop pha|van khuon/.test(f))act='cf';
    if(!act)return;
    const zs=new Set();let m;const re=/(?:zon[ea]?|\bz)\s*([123])\s*[.,]\s*([1-4])((?:\s*(?:va|,|-|&)\s*(?:zon[ea]?\s*)?[123]\s*[.,]\s*[1-4])*)/g;
    while((m=re.exec(f))){zs.add('Z'+m[1]+'.'+m[2]);(m[3]||'').replace(/([123])\s*[.,]\s*([1-4])/g,(a,b,c)=>zs.add('Z'+b+'.'+c));}
    zs.forEach(z=>out.push({fl,z,act}));
  });
  return out;
}
function dayPlan(r){
  const it=items(r);if(!it.length)return'';
  const fls=[...new Set(it.map(a=>a.fl))];
  return fls.map(fl=>{
    const by={};it.filter(a=>a.fl===fl&&W.maps[fl].z[a.z]).forEach(a=>{(by[a.z]=by[a.z]||new Set()).add(a.act)});
    if(!Object.keys(by).length)return'';
    const ord=s=>[...s].sort((a,b)=>ACT[b][2]-ACT[a][2]);
    const fill=z=>{const s=by[z];if(!s)return null;const o=ord(s);return{c:ACT[o[0]][1],o:.5,t:['Z'+z.slice(1),...o.slice(0,3).map(k=>ACT[k][0])]}};
    const used=ord(new Set(Object.values(by).flatMap(s=>[...s])));
    return `<h4>Vị trí thi công trên mặt bằng ${fl==='B1'?'hầm B1':'tầng 1'}</h4>${planSvg(fl,fill)}<div class="qrl">${used.map(k=>`<span><i style="background:${ACT[k][1]}"></i>${ACT[k][0]}</span>`).join('')}</div>`;
  }).join('');
}
function hl(t,q){t=esc(t);if(!q)return t;try{const re=new RegExp('('+q.split(/\s+/).filter(Boolean).map(x=>esc(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return t.replace(re,'<mark>$1</mark>');}catch(e){return t;}}
function dayCard(r,q){
  const sec=(h,a)=>a&&a.length?`<h4>${h}</h4><ul>${a.map(x=>`<li>${hl(x,q)}</li>`).join('')}</ul>`:'';
  const nm=(r.w||[]).length+(r.n||[]).length+(r.x||[]).length+(r.p||[]).length;
  const m=r.mp||{},mt=[m.cf!=null?'Cốp pha '+m.cf:'',m.ct!=null?'Cốt thép '+m.ct:'',m.ren!=null?'Tiện ren '+m.ren:''].filter(Boolean).join(' · ');
  const body=(mt?`<h4>Nhân lực (cao nhất trong báo cáo)</h4><p style="margin:0">${mt}</p>`:'')+sec('Công việc trong ngày',r.w)+sec('Nghiệm thu',r.n)+sec('Thí nghiệm / quan trắc',r.x)+sec('Kế hoạch ngày tiếp theo',r.p)
    +(nm?'':'<p class="qrn">Chưa đọc được nội dung chi tiết, mở file gốc để xem. Nội dung do máy đọc từ bản scan nên có thể sai chữ, hãy đối chiếu file gốc.</p>');
  return `<details class="qrc" data-id="${r.c}"><summary><span class="t"><b>Báo cáo ngày ${fd(r.d)}</b><small>Số ${esc(r.c)}${r.n&&r.n.length?` · ${r.n.length} nghiệm thu`:''}</small></span><span>›</span></summary><div class="bd">${body}<div class="plan"></div><button class="qrb" data-v="${r.i}" data-t="Báo cáo ngày ${fd(r.d)}">Xem file trong app</button><a class="qrb g" href="${link(r.i)}" target="_blank" rel="noopener">Mở Drive ↗</a></div></details>`;
}
function otherCard(r){
  const nm=r.k==='w'?'Báo cáo tuần':'Báo cáo tháng';
  return `<div class="qrc"><div style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="t"><b>${nm} số ${esc(r.c)}</b><small>Ngày phát hành ${fd(r.d)}</small></span><span><button class="qrb" style="margin:0" data-v="${r.i}" data-t="${nm} số ${esc(r.c)}">Xem</button></span></div></div>`;
}
function repView(box){
  const q=fold(st.q.trim()),qs=st.q.trim();
  let list;
  if(st.k==='d'){list=D.d.filter(r=>!q||(r.s||'').includes(q)||fd(r.d).includes(q)||r.c===q);}
  else list=D.o.filter(r=>r.k===st.k&&(!q||fd(r.d).includes(q)||r.c===q));
  const shown=st.k==='d'?list.slice(0,st.n):list;
  const cnt={d:D.d.length,w:D.o.filter(r=>r.k==='w').length,m:D.o.filter(r=>r.k==='m').length};
  box.innerHTML=`<div class="qrw"><input id="qrq" type="search" placeholder="Tìm trong báo cáo: nghiệm thu thép cột zone 2.1, đổ bê tông…" value="${esc(st.q)}" autocomplete="off">
  <div class="bar">${[['d','Ngày'],['w','Tuần'],['m','Tháng']].map(([k,l])=>`<button class="chip" data-k="${k}" aria-pressed="${st.k===k}">${l} (${cnt[k]})</button>`).join('')}</div>
  <div class="qrn">${list.length} báo cáo${q?' khớp từ khoá':''} · cập nhật ${fd(D.upd)}</div>
  ${shown.map(r=>st.k==='d'?dayCard(r,qs):otherCard(r)).join('')||'<p class="qrn">Không có kết quả.</p>'}
  ${st.k==='d'&&list.length>shown.length?`<button class="qrm" id="qrmore">Xem thêm (${list.length-shown.length})</button>`:''}</div>`;
  const i=box.querySelector('#qrq');
  i.oninput=()=>{st.q=i.value;st.n=40;clearTimeout(repView.t);repView.t=setTimeout(()=>{const p=i.selectionStart;repView(box);const j=box.querySelector('#qrq');j.focus();try{j.setSelectionRange(p,p)}catch(e){}},250);};
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;st.n=40;repView(box);});
  box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>viewer(b.dataset.v,b.dataset.t));
  const byc=new Map(D.d.map(r=>[r.c,r]));
  box.querySelectorAll('details.qrc').forEach(d=>d.addEventListener('toggle',()=>{if(!d.open)return;const p=d.querySelector('.plan');if(p&&!p.dataset.done){p.dataset.done=1;p.innerHTML=dayPlan(byc.get(d.dataset.id))}}));
  const m=box.querySelector('#qrmore');if(m)m.onclick=()=>{st.n+=40;const y=scrollY;repView(box);scrollTo(0,y);};
}
function main(box){
  box.innerHTML=`<div class="qrw" style="padding-bottom:0"><div class="bar">${[['sl','Sản lượng thi công'],['rep','Báo cáo']].map(([k,l])=>`<button class="chip" data-tab="${k}" aria-pressed="${TAB===k}">${l}</button>`).join('')}</div></div><div id="qrbody"></div>`;
  box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;try{sessionStorage.setItem('qa_tab',TAB)}catch(e){}main(box)});
  const bd=box.querySelector('#qrbody');(TAB==='sl'?slView:repView)(bd);
}
window.QR_={open(box){css();box.innerHTML='<div class="qrw"><p class="qrn">Đang tải…</p></div>';
  const g=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
  Promise.all([D?D:g('data/qaqc.json'),W?W:g('data/workdone.json')]).then(a=>{D=a[0];W=a[1];main(box)}).catch(()=>{box.innerHTML='<div class="qrw"><p class="qrn">Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.</p></div>'});}};
})();
