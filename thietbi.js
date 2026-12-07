/* Thiết bị – hồ sơ thiết bị (chi phí, kiểm tra, bàn giao, tần số, hồ sơ khác). Dữ liệu: data/thietbi.json, ảnh trang: data/c/e<key>_<n>.txt */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>!d?'':(d.endsWith('-00')?'tháng '+d.slice(5,7)+'/'+d.slice(0,4):d.split('-').reverse().join('/'));
let E=null,K=null,st={v:'kho',cat:'',sub:'',q:'',n:30,kl:'',kq:'',ks:1,kn:60,open:''};
const NH=['Cẩu tháp','Container','Ván khuôn','Chống sàn','Bao che','Nâng hạ (xuồng, phễu)','Bộ đàm & tần số','Vật tư phụ (VTP)','Bảo hộ lao động','Thuê thiết bị khác','Khác'];
const KL={TB:'Thiết bị',VT:'Vật tư phụ',AT:'Bảo hộ lao động'};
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

.kt{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}.kt th{text-align:right;color:var(--mute);font-weight:600;padding:5px 4px;border-bottom:1px solid var(--line)}.kt th:first-child{text-align:left}.kt td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:right;vertical-align:top}.kt td:first-child{text-align:left}.kt small{color:var(--mute)}.kt .ton{font-weight:700;color:var(--acc)}.kt .neg{font-weight:700;color:#d62828}.kt tr.kr{cursor:pointer}.kt .kd td{text-align:left;background:var(--card);font-size:12.5px}.kt .kd div{padding:2px 0}
`;document.head.appendChild(s);}
const pagesOf=k=>E.pages.filter(p=>p.k===k).map(p=>Object.assign({src:'e'},p)).sort((a,b)=>a.p-b.p);
function hl(t,q){t=esc(t);if(!q)return t;const w=fold(q).split(/\s+/).filter(Boolean);return t;}
function drawDocs(el){
  const q=fold(st.q.trim()),cats=NH.filter(n=>E.docs.some(d=>d.nh===n));
  const subs=[...new Set(E.docs.filter(d=>!st.cat||d.nh===st.cat).map(d=>d.lo))];
  let h='<div class="eqw">'+tab()+'<input type="search" id="eqq" placeholder="Tìm: nhà cung cấp, thiết bị, ngày, nội dung trong hồ sơ…" value="'+esc(st.q)+'">';
  h+='<div class="chips"><button class="chip'+(st.cat?'':' on')+'" data-c="">Tất cả</button>'+cats.map(c=>'<button class="chip'+(st.cat===c?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';
  if(subs.length)h+='<div class="chips"><button class="chip'+(st.sub?'':' on')+'" data-s="">Mọi loại hồ sơ</button>'+subs.map(c=>'<button class="chip'+(st.sub===c?' on':'')+'" data-s="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>';
  let ds=E.docs.filter(d=>(!st.cat||d.nh===st.cat)&&(!st.sub||d.lo===st.sub));
  if(!q){
    ds.sort((a,b)=>NH.indexOf(a.nh)-NH.indexOf(b.nh)||a.lo.localeCompare(b.lo)||(a.sp||'').localeCompare(b.sp||'')||b.date.localeCompare(a.date));
    h+='<div class="n">'+ds.length+' hồ sơ</div>';let last='';
    ds.slice(0,st.n).forEach(d=>{const g=d.nh+' › '+d.lo+(d.sp?' › '+d.sp:'');if(g!==last){h+='<h4>'+esc(g)+'</h4>';last=g;}
      h+='<div class="row" data-k="'+d.key+'"><b>'+esc(d.title)+'</b><small>'+esc(fd(d.date))+(d.date?' · ':'')+d.np+' trang</small><div class="act"><button data-v="'+d.key+'">Xem</button></div></div>';});
    if(ds.length>st.n)h+='<button class="chip" id="eqm" style="margin:10px 0">Xem thêm</button>';
  }else{
    const ws=q.split(/\s+/).filter(Boolean);const ok=new Set(ds.map(d=>d.key));
    const res=E.pages.filter(p=>ok.has(p.k)).map(p=>{const d=E.byKey[p.k];const hay=fold([d.title,d.nh,d.lo,d.sp,fd(d.date),d.date,p.t].join(' '));let s=0;for(const w of ws){if(!hay.includes(w)){s=-1;break;}s+=fold(d.title+' '+d.sp+' '+d.nh).includes(w)?3:1;}return {p,d,s};}).filter(r=>r.s>0).sort((a,b)=>b.s-a.s||b.d.date.localeCompare(a.d.date)||a.p.p-b.p.p);
    h+='<div class="n">'+res.length+' trang khớp</div>';
    res.slice(0,st.n).forEach((r,i)=>{h+='<button class="row" data-r="'+i+'"><b>'+esc(r.d.title)+' · tr.'+r.p.p+'</b><small>'+esc(r.d.nh+' › '+r.d.lo+(r.d.sp?' › '+r.d.sp:'')+' · '+fd(r.d.date))+'</small></button>';});
    if(res.length>st.n)h+='<button class="chip" id="eqm" style="margin:10px 0">Xem thêm</button>';
    st._res=res;
  }
  el.innerHTML=h+'</div>';
  el.querySelectorAll('[data-v2]').forEach(b=>b.onclick=()=>{st.v=b.dataset.v2;paint(el);});
  const inp=el.querySelector('#eqq');let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{st.q=inp.value;st.n=30;const pos=inp.selectionStart;paint(el);const i2=el.querySelector('#eqq');i2.focus();i2.setSelectionRange(pos,pos);},250);};
  el.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{st.cat=b.dataset.c;st.sub='';st.n=30;paint(el);});
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{st.sub=b.dataset.s;st.n=30;paint(el);});
  const m=el.querySelector('#eqm');if(m)m.onclick=()=>{st.n+=40;paint(el);};
  el.querySelectorAll('[data-v]').forEach(b=>b.onclick=e=>{e.stopPropagation();window.openViewer(pagesOf(b.dataset.v),0,'');});
  el.querySelectorAll('.row[data-k]').forEach(b=>b.onclick=()=>window.openViewer(pagesOf(b.dataset.k),0,''));
  el.querySelectorAll('.row[data-r]').forEach(b=>b.onclick=()=>{const r=st._res[+b.dataset.r];const l=pagesOf(r.d.key);window.openViewer(l,l.findIndex(x=>x.p===r.p.p),st.q);});
}

function tab(el){return '<div class="chips" style="margin-top:0"><button class="chip'+(st.v==='kho'?' on':'')+'" data-v2="kho">📦 Sổ kho</button><button class="chip'+(st.v==='hs'?' on':'')+'" data-v2="hs">📁 Hồ sơ thiết bị</button></div>';}
const fq=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.').replace('.',',').replace(/,(?=\d{3}\b)/g,'.');
const nf=n=>Number(n).toLocaleString('vi-VN');
function drawKho(el){
  const q=fold(st.kq.trim());
  let it=K.items.filter(i=>(!st.kl||i.l===st.kl)&&(!st.ks||i.t>0)&&(!q||fold(i.ten+' '+i.ma).includes(q)));
  const tot=K.items.filter(i=>i.t>0).length;
  let h='<div class="eqw">'+tab()+'<input type="search" id="kq" placeholder="Tìm hàng trong kho: tên, mã…" value="'+esc(st.kq)+'">';
  h+='<div class="chips"><button class="chip'+(st.kl?'':' on')+'" data-kl="">Tất cả</button>'+Object.keys(KL).map(k=>'<button class="chip'+(st.kl===k?' on':'')+'" data-kl="'+k+'">'+KL[k]+'</button>').join('')+'<button class="chip'+(st.ks?' on':'')+'" id="ks">Chỉ hàng còn tồn</button></div>';
  h+='<div class="n">'+it.length+' mặt hàng'+(st.ks?' còn tồn (trên '+tot+')':'')+' · số liệu đến '+fd(K.updated)+' · nguồn: '+esc(K.file)+'</div>';
  h+='<table class="kt"><thead><tr><th>Tên hàng</th><th>ĐVT</th><th>Nhập</th><th>Xuất</th><th>Tồn</th></tr></thead><tbody>';
  it.slice(0,st.kn).forEach(i=>{h+='<tr class="kr" data-m="'+esc(i.ma)+'"><td>'+esc(i.ten)+'<br><small>'+esc(KL[i.l]||i.l)+'</small></td><td>'+esc(i.dvt)+'</td><td>'+nf(i.n)+'</td><td>'+nf(i.x)+'</td><td class="'+(i.t<0?'neg':'ton')+'">'+nf(i.t)+'</td></tr>';
    if(st.open===i.ma){h+='<tr class="kd"><td colspan="5">'+(i.m.length?i.m.slice(0,40).map(m=>'<div><b>'+(m[1]==='N'?'+':'−')+nf(m[2])+'</b> · '+fd(m[0])+' · '+esc(m[3])+(m[4]?' · '+esc(m[4]):'')+'</div>').join(''):'Chưa có phát sinh')+(i.m.length>40?'<div>… còn '+(i.m.length-40)+' dòng</div>':'')+'</td></tr>';}});
  h+='</tbody></table>';
  if(it.length>st.kn)h+='<button class="chip" id="km" style="margin:10px 0">Xem thêm</button>';
  h+='<div class="n">Tồn = tổng nhập − tổng xuất theo sổ kho; số âm là hàng xuất nhiều hơn số đã nhập vào sổ (cần đối chiếu).</div></div>';
  el.innerHTML=h;
  el.querySelectorAll('[data-v2]').forEach(b=>b.onclick=()=>{st.v=b.dataset.v2;paint(el);});
  const inp=el.querySelector('#kq');let tm;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{st.kq=inp.value;st.kn=60;const p=inp.selectionStart;drawKho(el);const i2=el.querySelector('#kq');i2.focus();i2.setSelectionRange(p,p);},250);};
  el.querySelectorAll('[data-kl]').forEach(b=>b.onclick=()=>{st.kl=b.dataset.kl;st.kn=60;drawKho(el);});
  el.querySelector('#ks').onclick=()=>{st.ks=st.ks?0:1;st.kn=60;drawKho(el);};
  const m=el.querySelector('#km');if(m)m.onclick=()=>{st.kn+=80;drawKho(el);};
  el.querySelectorAll('tr.kr').forEach(r=>r.onclick=()=>{st.open=st.open===r.dataset.m?'':r.dataset.m;drawKho(el);});
}
function paint(el){if(st.v==='kho')drawKho(el);else drawDocs(el);}
window.EQ_={open:async function(el){css();el.innerHTML='<div class="eqw"><div class="n">Đang tải…</div></div>';
  try{if(!E){const j=await fetch('data/thietbi.json?h='+((window.VER_&&window.VER_.h&&window.VER_.h.thietbi)||Date.now())).then(r=>r.json());j.byKey={};j.docs.forEach(d=>j.byKey[d.key]=d);E=j;window.EQ=E;}
  if(!K){K=await fetch('data/sokho.json?h='+((window.VER_&&window.VER_.h&&window.VER_.h.sokho)||Date.now())).then(r=>r.json());}paint(el);}
  catch(e){el.innerHTML='<div class="eqw"><div class="n">Không tải được dữ liệu Thiết bị.</div></div>';}}};
})();
