/* QA/QC – Báo cáo ngày / tuần / tháng (dữ liệu data/qaqc.json) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>d.split('-').reverse().join('/');
const link=i=>'https://drive.google.com/file/d/'+i+'/view';
let D=null,st={k:'d',q:'',n:40};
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
.qrc a.o{display:inline-block;margin-top:10px;background:var(--acc);color:#fff;border-radius:var(--r);padding:8px 12px;text-decoration:none;font-weight:600}
.qrc mark{background:var(--hl);color:inherit}
.qrn{color:var(--mute);font-size:13px;margin:6px 2px}
.qrm{display:block;width:100%;margin:10px 0;padding:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r)}
`;document.head.appendChild(s);}
function hl(t,q){t=esc(t);if(!q)return t;try{const re=new RegExp('('+q.split(/\s+/).filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return t.replace(re,'<mark>$1</mark>');}catch(e){return t;}}
function dayCard(r,q){
  const sec=(h,a)=>a&&a.length?`<h4>${h}</h4><ul>${a.map(x=>`<li>${hl(x,q)}</li>`).join('')}</ul>`:'';
  const nm=(r.w||[]).length+(r.n||[]).length+(r.x||[]).length+(r.p||[]).length;
  const m=r.mp||{},mt=[m.cf!=null?'Cốp pha '+m.cf:'',m.ct!=null?'Cốt thép '+m.ct:'',m.ren!=null?'Tiện ren '+m.ren:''].filter(Boolean).join(' · ');
  const body=(mt?`<h4>Nhân lực (cao nhất trong báo cáo)</h4><p style="margin:0">${mt}</p>`:'')+sec('Công việc trong ngày',r.w)+sec('Nghiệm thu',r.n)+sec('Thí nghiệm / quan trắc',r.x)+sec('Kế hoạch ngày tiếp theo',r.p)
    +(nm?'':'<p class="qrn">Chưa đọc được nội dung chi tiết, mở file gốc để xem. Nội dung do máy đọc từ bản scan nên có thể sai chữ, hãy đối chiếu file gốc.</p>');
  return `<details class="qrc"><summary><span class="t"><b>Báo cáo ngày ${fd(r.d)}</b><small>Số ${esc(r.c)}${r.n&&r.n.length?` · ${r.n.length} nghiệm thu`:''}</small></span><span>›</span></summary><div class="bd">${body}<a class="o" href="${link(r.i)}" target="_blank" rel="noopener">Mở file gốc ↗</a></div></details>`;
}
function otherCard(r){
  const nm=r.k==='w'?'Báo cáo tuần':'Báo cáo tháng';
  return `<a class="qrc" style="display:block;text-decoration:none;color:inherit" href="${link(r.i)}" target="_blank" rel="noopener"><div style="padding:10px 12px;display:flex;justify-content:space-between;align-items:center"><span class="t"><b>${nm} số ${esc(r.c)}</b><small>Ngày phát hành ${fd(r.d)}</small></span><span>↗</span></div></a>`;
}
function view(box){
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
  i.oninput=()=>{st.q=i.value;st.n=40;clearTimeout(view.t);view.t=setTimeout(()=>{const p=i.selectionStart;view(box);const j=box.querySelector('#qrq');j.focus();try{j.setSelectionRange(p,p)}catch(e){}},250);};
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;st.n=40;view(box);});
  const m=box.querySelector('#qrmore');if(m)m.onclick=()=>{st.n+=40;const y=scrollY;view(box);scrollTo(0,y);};
}
window.QR_={open(box){css();box.innerHTML='<div class="qrw"><p class="qrn">Đang tải báo cáo…</p></div>';
  if(D)return view(box);
  fetch('data/qaqc.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{D=j;view(box)}).catch(()=>{box.innerHTML='<div class="qrw"><p class="qrn">Không tải được báo cáo. Kiểm tra mạng rồi thử lại.</p></div>'});}};
})();
