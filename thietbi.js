/* Thiết bị – hồ sơ thiết bị (chi phí, kiểm tra, bàn giao, tần số, hồ sơ khác). Dữ liệu: data/thietbi.json, ảnh trang: data/c/e<key>_<n>.txt */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>!d?'':(d.endsWith('-00')?'tháng '+d.slice(5,7)+'/'+d.slice(0,4):d.split('-').reverse().join('/'));
let E=null,st={cat:'',sub:'',q:'',n:30};
function css(){if(document.getElementById('eqcss'))return;const s=document.createElement('style');s.id='eqcss';s.textContent=`
.eqw{padding:10px 12px 40px;max-width:760px;margin:0 auto}
.eqw input[type=search]{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r);padding:10px 12px;font-size:15px}
.eqw .chips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.eqw .chip{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:20px;padding:6px 12px;font-size:13px;cursor:pointer}
.eqw .chip.on{background:var(--acc);color:#fff;border-color:var(--acc)}
.eqw .row{display:block;width:100%;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:6px 0;padding:10px 12px;color:var(--ink);cursor:pointer}
.eqw .row b{display:block;font-size:14.5px}.eqw .row small{color:var(--mute);font-size:12.5px}
.eqw .act{display:flex;gap:6px;margin-top:6px}.eqw .act button{border:1px solid var(--acc);background:var(--card);color:var(--acc);border-radius:var(--r);padding:5px 10px;font-size:12.5px;font-weight:600}
.eqw .n{color:var(--mute);font-size:13px;margin:8px 2px}.eqw mark{background:var(--hl);color:inherit}
.eqw h4{margin:14px 0 2px;font-size:13px;color:var(--acc)}
`;document.head.appendChild(s);}
const pagesOf=k=>E.pages.filter(p=>p.k===k).map(p=>Object.assign({src:'e'},p)).sort((a,b)=>a.p-b.p);
function hl(t,q){t=esc(t);if(!q)return t;const w=fold(q).split(/\s+/).filter(Boolean);return t;}
function draw(el){
  const q=fold(st.q.trim()),cats=[...new Set(E.docs.map(d=>d.cat))];
  const subs=st.cat?[...new Set(E.docs.filter(d=>d.cat===st.cat&&d.sub).map(d=>d.sub))]:[];
  let h='<div class="eqw"><input type="search" id="eqq" placeholder="Tìm: nhà cung cấp, thiết bị, ngày, nội dung trong hồ sơ…" value="'+esc(st.q)+'">';
  h+='<div class="chips"><button class="chip'+(st.cat?'':' on')+'" data-c="">Tất cả</button>'+cats.map(c=>'<button class="chip'+(st.cat===c?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';
  if(subs.length)h+='<div class="chips"><button class="chip'+(st.sub?'':' on')+'" data-s="">Tất cả mục</button>'+subs.map(c=>'<button class="chip'+(st.sub===c?' on':'')+'" data-s="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';
  let ds=E.docs.filter(d=>(!st.cat||d.cat===st.cat)&&(!st.sub||d.sub===st.sub));
  if(!q){
    ds.sort((a,b)=>(a.cat+a.sub+a.sup).localeCompare(b.cat+b.sub+b.sup)||b.date.localeCompare(a.date));
    h+='<div class="n">'+ds.length+' hồ sơ</div>';let last='';
    ds.slice(0,st.n).forEach(d=>{const g=d.cat+(d.sub?' › '+d.sub:'')+(d.sup?' › '+d.sup:'');if(g!==last){h+='<h4>'+esc(g)+'</h4>';last=g;}
      h+='<div class="row" data-k="'+d.key+'"><b>'+esc(d.title)+'</b><small>'+esc(fd(d.date))+(d.date?' · ':'')+d.np+' trang</small><div class="act"><button data-v="'+d.key+'">Xem</button><button data-p="'+d.key+'">Tải PDF</button></div></div>';});
    if(ds.length>st.n)h+='<button class="chip" id="eqm" style="margin:10px 0">Xem thêm</button>';
  }else{
    const ws=q.split(/\s+/).filter(Boolean);const ok=new Set(ds.map(d=>d.key));
    const res=E.pages.filter(p=>ok.has(p.k)).map(p=>{const d=E.byKey[p.k];const hay=fold([d.title,d.sub,d.sup,d.cat,fd(d.date),d.date,p.t].join(' '));let s=0;for(const w of ws){if(!hay.includes(w)){s=-1;break;}s+=fold(d.title+' '+d.sup+' '+d.sub).includes(w)?3:1;}return {p,d,s};}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s||b.d.date.localeCompare(a.d.date)||a.p.p-b.p.p);
    h+='<div class="n">'+res.length+' trang khớp</div>';
    res.slice(0,st.n).forEach((r,i)=>{h+='<button class="row" data-r="'+i+'"><b>'+esc(r.d.title)+' · tr.'+r.p.p+'</b><small>'+esc(r.d.cat+(r.d.sub?' › '+r.d.sub:'')+(r.d.sup?' › '+r.d.sup:'')+' · '+fd(r.d.date))+'</small></button>';});
    if(res.length>st.n)h+='<button class="chip" id="eqm" style="margin:10px 0">Xem thêm</button>';
    st._res=res;
  }
  el.innerHTML=h+'</div>';
  const inp=el.querySelector('#eqq');let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=inp.value;st.n=30;const pos=inp.selectionStart;draw(el);const i2=el.querySelector('#eqq');i2.focus();i2.setSelectionRange(pos,pos);},250);};
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.cat=b.dataset.c;st.sub='';st.n=30;draw(el);});
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{st.sub=b.dataset.s;st.n=30;draw(el);});
  const m=el.querySelector('#eqm');if(m)m.onclick=()=>{st.n+=40;draw(el);};
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=e=>{e.stopPropagation();window.openViewer(pagesOf(b.dataset.v),0,'');});
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=e=>{e.stopPropagation();window.dlDoc('e',b.dataset.p);});
  el.querySelectorAll('.row[data-k]').forEach(b=>b.onclick=()=>window.openViewer(pagesOf(b.dataset.k),0,''));
  el.querySelectorAll('.row[data-r]').forEach(b=>b.onclick=()=>{const r=st._res[+b.dataset.r];const l=pagesOf(r.d.key);window.openViewer(l,l.findIndex(x=>x.p===r.p.p),st.q);});
}
window.EQ_={open:async function(el){css();el.innerHTML='<div class="eqw"><div class="n">Đang tải…</div></div>';
  try{if(!E){const j=await fetch('data/thietbi.json?h='+((window.VER_&&window.VER_.h&&window.VER_.h.thietbi)||Date.now())).then(r=>r.json());j.byKey={};j.docs.forEach(d=>j.byKey[d.key]=d);E=j;window.EQ=E;}draw(el);}
  catch(e){el.innerHTML='<div class="eqw"><div class="n">Không tải được dữ liệu Thiết bị.</div></div>';}}};
})();
