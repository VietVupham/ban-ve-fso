/* Hồ sơ khác: vật liệu (4-4), RFI (4-5), RFA/RFC (4-6). Dữ liệu: data/hosokhac.json, ảnh trang: data/c/e<key>_<n>.txt (cùng định dạng Thiết bị) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>!d?'':d.split('-').reverse().join('/');
const TABS=[['Vật liệu','Vật liệu','Trình duyệt nhà cung cấp vật liệu'],['RFI','RFI','Yêu cầu cung cấp thông tin'],['RFA / RFC','RFA / RFC','Trình duyệt khác, RFC']];
let H=null,st={t:'Vật liệu',sub:'',q:'',n:30};
function css(){if(document.getElementById('hkcss'))return;const s=document.createElement('style');s.id='hkcss';s.textContent=`
.hkw{padding:10px 12px 40px;max-width:760px;margin:0 auto}
.hkw input[type=search]{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r);padding:10px 12px;font-size:15px}
.hkw .chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.hkw .chip{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:20px;padding:6px 12px;font-size:13px;cursor:pointer}
.hkw .chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.hkw .row{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:6px 0;padding:10px 12px;color:var(--ink);cursor:pointer}
.hkw .row b{display:block;font-size:14.5px}.hkw .row small{color:var(--mute);font-size:12.5px}
.hkw .n{color:var(--mute);font-size:13px;margin:8px 2px}.hkw .em{background:var(--card);border:1px dashed var(--line);border-radius:var(--r);padding:16px;color:var(--mute);font-size:14px;text-align:center;margin:10px 0}
.hkw .tg{display:inline-block;font-size:11.5px;font-weight:700;border-radius:999px;padding:1px 8px;margin-right:6px;background:#e2e8f0;color:#1e293b}
.hkw .tg.ok{background:#dcfce7;color:#14532d}.hkw .tg.no{background:#fee2e2;color:#7f1d1d}
`;document.head.appendChild(s);}
function reg(){window.EQ=window.EQ||{};window.EQ.byKey=window.EQ.byKey||{};H.docs.forEach(d=>window.EQ.byKey[d.key]=d);}
const pagesOf=k=>H.pages.filter(p=>p.k===k).map(p=>Object.assign({src:'e'},p)).sort((a,b)=>a.p-b.p);
function paint(el){
  const q=fold(st.q.trim()),all=H.docs.filter(d=>d.cat===st.t);
  const subs=[...new Set(all.map(d=>d.sub).filter(Boolean))];
  const ds=all.filter(d=>!st.sub||d.sub===st.sub);
  let h='<div class="hkw"><div class="chips" style="margin-top:0">'+TABS.map(t=>`<button class="chip${st.t===t[0]?' on':''}" data-t="${esc(t[0])}">${esc(t[1])} (${H.docs.filter(d=>d.cat===t[0]).length})</button>`).join('')+'</div>';
  h+=`<input type="search" id="hkq" placeholder="Tìm trong hồ sơ: số hiệu, nội dung, nhà cung cấp…" value="${esc(st.q)}">`;
  if(subs.length>1)h+='<div class="chips"><button class="chip'+(st.sub?'':' on')+'" data-s="">Tất cả</button>'+subs.map(s=>`<button class="chip${st.sub===s?' on':''}" data-s="${esc(s)}">${esc(s)}</button>`).join('')+'</div>';
  const tg=d=>`<span class="tg${d.sub==='Đã duyệt'?' ok':d.sub==='Không duyệt'?' no':''}">${esc(d.sub||d.cat)}</span>`+(d.sup?`<span class="tg">${esc(d.sup)}</span>`:'');
  if(!q){
    h+=`<div class="n">${ds.length} hồ sơ · ${esc(TABS.find(t=>t[0]===st.t)[2])}</div>`;
    if(!ds.length)h+='<div class="em">Chưa có hồ sơ nào trong mục này. Hồ sơ sẽ hiện ở đây sau khi được đưa lên Drive và cập nhật vào app.</div>';
    ds.sort((a,b)=>b.date.localeCompare(a.date)||b.title.localeCompare(a.title)).slice(0,st.n).forEach(d=>{h+=`<button class="row" data-k="${d.key}"><b>${esc(d.title)}</b><small>${tg(d)} ${esc(fd(d.date))}${d.date?' · ':''}${d.np} trang</small></button>`;});
    if(ds.length>st.n)h+='<button class="chip" id="hkm" style="margin:10px 0">Xem thêm</button>';
  }else{
    const ok=new Set(ds.map(d=>d.key)),ws=q.split(/\s+/).filter(Boolean),by={};H.docs.forEach(d=>by[d.key]=d);
    const res=H.pages.filter(p=>ok.has(p.k)).map(p=>{const d=by[p.k],hay=fold(d.title+' '+d.ref+' '+d.sub+' '+d.sup+' '+p.t);let s=0;for(const w of ws){if(!hay.includes(w)){s=-1;break}s+=fold(d.title+' '+d.ref).includes(w)?3:1}return{p,d,s}}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s||b.d.date.localeCompare(a.d.date)||a.p.p-b.p.p);
    h+=`<div class="n">${res.length} trang khớp</div>`;
    res.slice(0,st.n).forEach((r,i)=>{h+=`<button class="row" data-r="${i}"><b>${esc(r.d.title)} · tr.${r.p.p}</b><small>${tg(r.d)} ${esc(fd(r.d.date))}</small></button>`});
    if(res.length>st.n)h+='<button class="chip" id="hkm" style="margin:10px 0">Xem thêm</button>';
    st._res=res;
  }
  el.innerHTML=h+'</div>';
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{st.t=b.dataset.t;st.sub='';st.n=30;paint(el)});
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{st.sub=b.dataset.s;st.n=30;paint(el)});
  const inp=el.querySelector('#hkq');let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=inp.value;st.n=30;const p=inp.selectionStart;paint(el);const i2=el.querySelector('#hkq');i2.focus();i2.setSelectionRange(p,p)},250)};
  const m=el.querySelector('#hkm');if(m)m.onclick=()=>{st.n+=40;paint(el)};
  el.querySelectorAll('.row[data-k]').forEach(b=>b.onclick=()=>{reg();window.openViewer(pagesOf(b.dataset.k),0,'')});
  el.querySelectorAll('.row[data-r]').forEach(b=>b.onclick=()=>{reg();const r=st._res[+b.dataset.r],l=pagesOf(r.d.key);window.openViewer(l,l.findIndex(x=>x.p===r.p.p),st.q)});
}
window.HK_={open:async function(el){css();el.innerHTML='<div class="hkw"><div class="n">Đang tải…</div></div>';
  try{H=await fetch('data/hosokhac.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{docs:[],pages:[]})}catch(e){H={docs:[],pages:[]}}
  reg();paint(el);}};
})();
