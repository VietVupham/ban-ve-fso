/* QA/QC – Dashboard · Sản lượng thi công · Mặt bằng workdone · Báo cáo ngày/tuần/tháng
   Dữ liệu: data/qaqc.json (báo cáo), data/workdone.json (mặt bằng + sự kiện đổ BT), data/kehoach.json (kế hoạch) */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s).toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[̀-ͯ]/g,'');
const fd=d=>d.split('-').reverse().join('/');
const dm=d=>d.slice(8)+'/'+d.slice(5,7);
const link=i=>'https://drive.google.com/file/d/'+i+'/view';
const CAT={c:['Cột','#d62828'],v:['Vách','#7b2cbf'],d:['Dầm','#1d4ed8'],s:['Sàn','#0a8f6f']};
const ACT={bt:['Đổ bê tông','#d62828',5],nt:['Nghiệm thu','#0a8f6f',4],th:['Lắp thép','#1d4ed8',3],cf:['Cốp pha','#e36414',2],bd:['Bảo dưỡng','#7a8b99',1]};
let D=null,W=null,K=null,TAB=(function(){try{return sessionStorage.getItem('qa_tab')||'dash'}catch(e){return'dash'}})();
let st={k:'d',q:'',n:40},wd={fl:'B1',cat:'c'};
function css(){if(document.getElementById('qrcss'))return;const s=document.createElement('style');s.id='qrcss';s.textContent=`
.qrw{--s1:#257de0;--s2:#f47230;--s3:#00a888;--g:#d9dedb;--tx:var(--ink);--tm:var(--mute);padding:10px 12px 40px;max-width:760px;margin:0 auto}
@media(prefers-color-scheme:dark){.qrw{--s1:#338ced;--s2:#e76624;--s3:#00a888;--g:#2f3b40}}
.qrw .bar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.qrw input[type=search]{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:var(--r);padding:10px 12px;font-size:15px}
.qrc{background:var(--card);border:1px solid var(--line);border-radius:var(--r);margin:8px 0;overflow:hidden}
.qrc>summary{list-style:none;cursor:pointer;padding:10px 12px;display:flex;gap:8px;align-items:center;justify-content:space-between}
.qrc>summary::-webkit-details-marker{display:none}
.qrc .t b{display:block;font-size:15px}.qrc .t small{color:var(--mute)}
.qrc .bd{padding:0 12px 12px;font-size:14px}
.qrc h4,.qrw h4{margin:10px 0 4px;font-size:13px;color:var(--acc)}
.qrc ul{margin:0;padding-left:18px}.qrc li{margin:2px 0}
.qrb{display:inline-block;margin:10px 8px 0 0;background:var(--acc);color:#fff;border:0;border-radius:var(--r);padding:9px 14px;text-decoration:none;font-weight:600;font-size:14px}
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
.qrt td.z{font-weight:700}
.qrk{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:8px 0}
.qrk div{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:10px 12px}
.qrk b{display:block;font-size:24px;line-height:1.1}.qrk span{font-size:12px;color:var(--mute)}
.qch{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:10px 8px 6px;margin:10px 0}
.qch h3{margin:0 4px 2px;font-size:14px}.qch p{margin:0 4px 6px;font-size:12px;color:var(--mute)}
.qch svg{width:100%;height:auto;display:block}
.qch text{font-family:inherit;fill:var(--ink)}.qch .m{fill:var(--mute)}
.qrv{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.65);display:flex;flex-direction:column}
.qrv .h{background:var(--acc);color:#fff;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.qrv .h b{flex:1;font-size:14px;min-width:120px}
.qrv .h button{color:#fff;background:rgba(255,255,255,.2);border:0;border-radius:8px;padding:8px 12px;font-size:14px;font-weight:600}
.qrv .bx{flex:1;overflow:auto;padding:10px;text-align:center}.qrv .bx img{max-width:100%;height:auto;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.4)}
`;document.head.appendChild(s);}
/* ---------- mặt bằng SVG ---------- */
function cen(p){let x=0,y=0;p.forEach(a=>{x+=a[0];y+=a[1]});return[x/p.length,y/p.length];}
function planSvg(fl,fill){
  const M=W.maps[fl],A=M.w,B=M.h;
  let s=`<svg class="qrp" viewBox="0 0 ${A} ${B}" xmlns="http://www.w3.org/2000/svg"><image href="${M.img}" width="${A}" height="${B}"/><rect width="${A}" height="${B}" fill="#fff" opacity=".35"/>`;
  Object.entries(M.z).forEach(([z,p])=>{
    const f=fill(z);if(!f)return;
    const pts=p.map(a=>(a[0]*A).toFixed(0)+','+(a[1]*B).toFixed(0)).join(' ');
    s+=`<polygon points="${pts}" fill="${f.c}" fill-opacity="${f.o==null?.55:f.o}" stroke="${f.c}" stroke-width="4"/>`;
  });
  Object.entries(M.z).forEach(([z,p])=>{
    const f=fill(z);if(!f)return;const c=cen(p),x=c[0]*A,y=c[1]*B;
    const lab=f.t||['Z'+z.slice(1)];
    const w=Math.max(...lab.map(t=>t.length))*16+22,h=lab.length*32+10;
    s+=`<g><rect x="${(x-w/2).toFixed(0)}" y="${(y-h/2).toFixed(0)}" width="${w}" height="${h}" rx="8" fill="#fff" fill-opacity=".93" stroke="#333" stroke-width="2"/>`+
      lab.map((t,i)=>`<text x="${x.toFixed(0)}" y="${(y-h/2+30+i*32).toFixed(0)}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${i?27:25}" font-weight="700" fill="#111">${esc(t)}</text>`).join('')+`</g>`;
  });
  return s+'</svg>';
}
/* ---------- Mặt bằng workdone ---------- */
function pct(fl,z,c){let best=0;
  W.ev.forEach(e=>{if(e.fl!==fl||e.z!==z)return;if(!(e.c===c||(e.c==='ds'&&(c==='d'||c==='s'))))return;
    const v=e.st==='full'?100:(e.p||50);if(v>best)best=v;});
  return best;
}
function lastDate(fl,z,c){let d=null;W.ev.forEach(e=>{if(e.fl!==fl||e.z!==z)return;if(!(e.c===c||(e.c==='ds'&&(c==='d'||c==='s'))))return;if(!d||e.d>d)d=e.d});return d;}
function wdFill(fl,cat){return z=>{const p=pct(fl,z,cat);return{c:p?CAT[cat][1]:'#8a8f90',o:p?.15+.5*p/100:.08,t:['Z'+z.slice(1),p+'%']}}}
function wdView(box){
  const fl=wd.fl,cat=wd.cat,fill=wdFill(fl,cat),zs=Object.keys(W.maps[fl].z),last=D&&D.d[0]?D.d[0].d:W.upd;
  const rows=zs.map(z=>`<tr><td class="z">${z}</td>${['c','v','d','s'].map(c=>{const p=pct(fl,z,c);return `<td${c===cat?' style="background:'+CAT[c][1]+'22;font-weight:700"':''}>${p}%</td>`}).join('')}</tr>`).join('');
  const est=W.ev.some(e=>e.fl===fl&&e.est&&e.st==='part');
  box.innerHTML=`<div class="qrw">
  <div class="bar">${['B1','T1'].map(f=>`<button class="chip" data-fl="${f}" aria-pressed="${fl===f}">${f==='B1'?'Hầm B1':'Tầng 1'}</button>`).join('')}</div>
  <div class="bar">${['c','v','d','s'].map(k=>`<button class="chip" data-cat="${k}" aria-pressed="${cat===k}">${CAT[k][0]}</button>`).join('')}</div>
  ${planSvg(fl,fill)}
  <div class="qrl"><span>Mỗi ô ghi % ${CAT[cat][0].toLowerCase()} đã đổ bê tông của zone. Màu càng đậm càng nhiều, xám là chưa đổ.</span></div>
  <button class="qrb" id="qpdf">Xuất PDF</button>
  <table class="qrt"><tr><th>${fl==='B1'?'Hầm B1':'Tầng 1'}</th>${['c','v','d','s'].map(c=>`<th>${CAT[c][0]}</th>`).join('')}</tr>${rows}</table>
  <p class="qrn">Số liệu lấy từ báo cáo ngày tới ${fd(last)}. Dầm và sàn đổ cùng đợt nên chung số. Báo cáo chỉ ghi theo zone nên mặt bằng tô cả zone; ranh zone vẽ gần đúng.${est?' % của zone đang đổ theo đợt là ước tính theo số đợt đã đổ, sẽ cập nhật khi có báo cáo mới.':''}</p></div>`;
  box.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{wd.fl=b.dataset.fl;wdView(box)});
  box.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{wd.cat=b.dataset.cat;wdView(box)});
  box.querySelector('#qpdf').onclick=()=>exportPdf(last);
}
/* ---------- Xuất PDF (tạo ảnh bằng canvas -> PDF thật, có nút Tải / Đóng) ---------- */
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});}
function loadScript(src){return new Promise((ok,no)=>{if(window.jspdf)return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s);});}
async function renderCanvas(last){
  const fl=wd.fl,cat=wd.cat,M=W.maps[fl],Wd=1240,Ht=1754,cv=document.createElement('canvas');cv.width=Wd;cv.height=Ht;
  const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,Wd,Ht);x.fillStyle='#111';
  x.font='bold 36px Arial';x.fillText(`Sản lượng thi công – ${fl==='B1'?'Hầm B1':'Tầng 1'} – ${CAT[cat][0]}`,50,62);
  x.font='22px Arial';x.fillStyle='#555';x.fillText(`Dự án Five Star Odyssey · % ${CAT[cat][0].toLowerCase()} đã đổ bê tông theo zone · tính đến ${fd(last)}`,50,98);
  const img=await loadImg(M.img),maxH=1150,maxW=1140,sc=Math.min(maxW/M.w,maxH/M.h),pw=M.w*sc,ph=M.h*sc,ox=(Wd-pw)/2,oy=120;
  x.drawImage(img,ox,oy,pw,ph);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(ox,oy,pw,ph);
  const f=wdFill(fl,cat);
  Object.entries(M.z).forEach(([z,p])=>{const q=f(z);x.beginPath();p.forEach((a,i)=>{const px=ox+a[0]*pw,py=oy+a[1]*ph;i?x.lineTo(px,py):x.moveTo(px,py)});x.closePath();x.globalAlpha=q.o;x.fillStyle=q.c;x.fill();x.globalAlpha=1;x.strokeStyle=q.c;x.lineWidth=3;x.stroke();});
  Object.entries(M.z).forEach(([z,p])=>{const q=f(z),c=cen(p),cx=ox+c[0]*pw,cy=oy+c[1]*ph;x.font='bold 24px Arial';const w=Math.max(...q.t.map(t=>x.measureText(t).width))+24,h=q.t.length*30+12;
    x.fillStyle='rgba(255,255,255,.94)';x.strokeStyle='#333';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(cx-w/2,cy-h/2,w,h,8):x.rect(cx-w/2,cy-h/2,w,h);x.fill();x.stroke();
    x.fillStyle='#111';x.textAlign='center';q.t.forEach((t,i)=>x.fillText(t,cx,cy-h/2+30+i*30));x.textAlign='left';});
  let ty=oy+ph+40;const cols=[50,330,560,790,1020];x.font='bold 22px Arial';x.fillStyle='#111';
  ['Zone','Cột','Vách','Dầm','Sàn'].forEach((t,i)=>x.fillText(t,cols[i],ty));
  x.strokeStyle='#999';x.lineWidth=1;x.beginPath();x.moveTo(50,ty+8);x.lineTo(1190,ty+8);x.stroke();
  x.font='21px Arial';Object.keys(M.z).forEach((z,r)=>{const y=ty+38+r*31;x.fillStyle='#111';x.fillText(z,cols[0],y);['c','v','d','s'].forEach((c,i)=>{x.fillStyle=pct(fl,z,c)?'#111':'#888';x.fillText(pct(fl,z,c)+'%',cols[i+1],y)});});
  return cv;
}
async function exportPdf(last){
  const v=document.createElement('div');v.className='qrv';
  v.innerHTML=`<div class="h"><button id="qvx">← Quay lại</button><b>Xuất PDF mặt bằng workdone</b><button id="qvd" disabled>Tải PDF</button><button id="qvp" disabled>Tải ảnh</button></div><div class="bx"><p style="color:#fff">Đang tạo…</p></div>`;
  document.body.appendChild(v);v.querySelector('#qvx').onclick=()=>v.remove();
  try{
    const cv=await renderCanvas(last),url=cv.toDataURL('image/jpeg',.92),nm=`San-luong-${wd.fl}-${CAT[wd.cat][0]}-${new Date().toISOString().slice(0,10)}`;
    v.querySelector('.bx').innerHTML=`<img src="${url}" alt="Xem trước PDF">`;
    const bd=v.querySelector('#qvd'),bp=v.querySelector('#qvp');bd.disabled=bp.disabled=false;
    bp.onclick=()=>{const a=document.createElement('a');a.href=url;a.download=nm+'.jpg';document.body.appendChild(a);a.click();a.remove();};
    bd.onclick=async()=>{bd.textContent='Đang tạo…';try{await loadScript('lib/jspdf.min.js');const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});pdf.addImage(url,'JPEG',0,0,210,297);pdf.save(nm+'.pdf');}catch(e){alert('Không tạo được PDF, hãy dùng "Tải ảnh"');}bd.textContent='Tải PDF';};
  }catch(e){v.querySelector('.bx').innerHTML='<p style="color:#fff">Không tạo được bản xem trước. Thử lại sau.</p>';}
}
/* ---------- Sản lượng thi công (bản gốc: tiendo.js chế độ sl) ---------- */
function slView(box){
  box.innerHTML='<div id="tdh"></div>';
  const go=()=>window.TD.open(box.querySelector('#tdh'),'sl');
  if(window.TD)go();else{const sc=document.createElement('script');sc.src='tiendo.js?v=13';sc.onload=go;document.head.appendChild(sc);}
}
/* ---------- Dashboard ---------- */
const AX=(w,h,l,t,r,b)=>({x0:l,x1:w-r,y0:t,y1:h-b});
function niceMax(v){const p=Math.pow(10,Math.floor(Math.log10(v||1))),f=v/p;return(f<=1?1:f<=2?2:f<=5?5:10)*p;}
function lineChart(labels,series,unit){
  const w=360,h=200,a=AX(w,h,34,10,10,34),n=labels.length;
  const mx=niceMax(Math.max(1,...series.flatMap(s=>s.v.filter(x=>x!=null))));
  const X=i=>a.x0+(a.x1-a.x0)*(n<2?0:i/(n-1)),Y=v=>a.y1-(a.y1-a.y0)*v/mx;
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img">`;
  for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);s+=`<line x1="${a.x0}" x2="${a.x1}" y1="${y}" y2="${y}" stroke="var(--g)" stroke-width="1"/><text class="m" x="${a.x0-4}" y="${y+3}" text-anchor="end" font-size="10">${Math.round(v)}</text>`;}
  const step=Math.ceil(n/6);labels.forEach((l,i)=>{if(i%step===0)s+=`<text class="m" x="${X(i)}" y="${h-18}" text-anchor="middle" font-size="10">${l}</text>`});
  series.forEach(se=>{let d='',pen=false;se.v.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1);pen=true});
    s+=`<path d="${d}" fill="none" stroke="${se.c}" stroke-width="2" stroke-linejoin="round"${se.dash?' stroke-dasharray="5 4"':''}/>`;
    se.v.forEach((v,i)=>{if(v!=null)s+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${se.dots?3.5:8}" fill="${se.dots?se.c:'transparent'}" stroke="${se.dots?'var(--card)':'none'}" stroke-width="1.5"><title>${esc(se.n)} ${labels[i]}: ${v}${unit||''}</title></circle>`});});
  return s+'</svg>'+legend(series);
}
function legend(series){return `<div class="qrl" style="padding:0 4px">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`}
function barChart(labels,vals,color,unit){
  const w=360,h=170,a=AX(w,h,30,10,8,30),n=labels.length,mx=niceMax(Math.max(1,...vals)),bw=Math.max(3,(a.x1-a.x0)/n-2);
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img">`;
  for(let k=0;k<=3;k++){const v=mx*k/3,y=a.y1-(a.y1-a.y0)*v/mx;s+=`<line x1="${a.x0}" x2="${a.x1}" y1="${y}" y2="${y}" stroke="var(--g)"/><text class="m" x="${a.x0-4}" y="${y+3}" text-anchor="end" font-size="10">${Math.round(v)}</text>`;}
  const step=Math.ceil(n/6);
  vals.forEach((v,i)=>{const x=a.x0+(a.x1-a.x0)*i/n+1,hh=(a.y1-a.y0)*v/mx;s+=`<rect x="${x.toFixed(1)}" y="${(a.y1-hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="2" fill="${color}"><title>${labels[i]}: ${v}${unit||''}</title></rect>`;if(i%step===0)s+=`<text class="m" x="${(x+bw/2).toFixed(1)}" y="${h-14}" text-anchor="middle" font-size="10">${labels[i]}</text>`});
  return s+'</svg>';
}
function hbar(rows,max){ // rows [{n,series:[{v,c,n}]}]
  const w=360,rh=rows[0].series.length*13+12,h=rows.length*rh+20,l=58,r=40;
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img">`;
  for(let k=0;k<=4;k++){const x=l+(w-l-r)*k/4;s+=`<line x1="${x}" x2="${x}" y1="0" y2="${h-16}" stroke="var(--g)"/><text class="m" x="${x}" y="${h-4}" text-anchor="middle" font-size="10">${max*k/4}%</text>`}
  rows.forEach((r0,i)=>{const y=i*rh+4;s+=`<text x="${l-6}" y="${y+rh/2}" text-anchor="end" font-size="12">${esc(r0.n)}</text>`;
    r0.series.forEach((se,j)=>{const bw=(w-l-r)*se.v/max,yy=y+j*13;s+=`<rect x="${l}" y="${yy}" width="${Math.max(bw,0)}" height="10" rx="3" fill="${se.c}"><title>${esc(se.n)} ${esc(r0.n)}: ${se.v}%</title></rect><text class="m" x="${l+bw+4}" y="${yy+9}" font-size="10">${se.v}%</text>`})});
  return s+'</svg>';
}
function dotPlot(rows,d0,d1){ // rows [{n,plan,act}] dates iso
  const t=s=>Date.parse(s)/864e5,w=360,rh=22,h=rows.length*rh+28,l=62,r=12,a0=t(d0),a1=t(d1);
  const X=s=>l+(w-l-r)*(t(s)-a0)/(a1-a0);
  let s=`<svg viewBox="0 0 ${w} ${h}" role="img">`;
  for(let k=0;k<=4;k++){const dt=new Date((a0+(a1-a0)*k/4)*864e5),x=l+(w-l-r)*k/4,lb=String(dt.getUTCDate()).padStart(2,'0')+'/'+String(dt.getUTCMonth()+1).padStart(2,'0');s+=`<line x1="${x}" x2="${x}" y1="0" y2="${h-18}" stroke="var(--g)"/><text class="m" x="${x}" y="${h-4}" text-anchor="middle" font-size="10">${lb}</text>`}
  rows.forEach((r0,i)=>{const y=i*rh+rh/2+2;s+=`<text x="${l-6}" y="${y+4}" text-anchor="end" font-size="11">${esc(r0.n)}</text>`;
    if(r0.plan&&r0.act)s+=`<line x1="${X(r0.plan)}" x2="${X(r0.act)}" y1="${y}" y2="${y}" stroke="var(--tm)" stroke-width="2"/>`;
    if(r0.plan)s+=`<circle cx="${X(r0.plan)}" cy="${y}" r="6" fill="var(--card)" stroke="var(--s1)" stroke-width="2.5"><title>${esc(r0.n)} kế hoạch ${dm(r0.plan)}</title></circle>`;
    if(r0.act)s+=`<circle cx="${X(r0.act)}" cy="${y}" r="6" fill="var(--s2)" stroke="var(--card)" stroke-width="1.5"><title>${esc(r0.n)} thực tế ${dm(r0.act)}${r0.part?' (đang đổ)':''}</title></circle>`;});
  return s+'</svg>'+legend([{n:'Kế hoạch',c:'var(--s1)'},{n:'Thực tế (ngày đổ dầm sàn)',c:'var(--s2)'}]);
}
function dash(box){
  const D0=D.d,fls=['B1','T1'];
  const avg=(fl,c)=>{const z=Object.keys(W.maps[fl].z);return Math.round(z.reduce((s,k)=>s+pct(fl,k,c),0)/z.length)};
  const cats=['c','v','d','s'];
  const zB=Object.keys(W.maps.B1.z);
  const doneDs=zB.filter(z=>pct('B1',z,'d')>=100).length,doneC=zB.filter(z=>pct('B1',z,'c')>=100).length;
  const last=D0[0],m=last.mp||{},mp=(m.cf||0)+(m.ct||0)+(m.ren||0);
  const wk=D0.slice(0,7).reduce((s,r)=>s+(r.n||[]).length,0);
  // kế hoạch vs thực tế đổ BT
  const seen={},prow=[];K.items.forEach(it=>{const k=it.floor+' '+it.zone;if(seen[k])return;seen[k]=1;
    const e=W.ev.filter(e=>e.fl===it.floor&&e.z===it.zone&&e.c==='ds').sort((a,b)=>a.d.localeCompare(b.d))[0];
    prow.push({n:it.floor+' '+it.zone,plan:it.pour,act:e?e.d:null,part:e&&e.st==='part'})});
  prow.sort((a,b)=>a.plan.localeCompare(b.plan));
  const ds=prow.flatMap(r=>[r.plan,r.act]).filter(Boolean).sort();
  // quân số
  const dates=K.dates,lab=dates.map(dm),plan=dates.map((d,i)=>K.items.reduce((s,it)=>s+(it.plan_ppl[i]||0),0));
  const act=dates.map((d,i)=>(K.act_total&&K.act_total[i]!=null)?K.act_total[i]:null);
  const rp=dates.map(d=>{const r=D0.find(x=>x.d===d);if(!r||!r.mp)return null;const v=(r.mp.cf||0)+(r.mp.ct||0)+(r.mp.ren||0);return v||null});
  const n30=D0.slice(0,30).reverse();
  const rep=D0.slice(0,14).length;
  box.innerHTML=`<div class="qrw">
  <div class="qrk"><div><b>${doneDs}/${zB.length}</b><span>zone hầm B1 đã đổ xong dầm sàn</span></div><div><b>${doneC}/${zB.length}</b><span>zone hầm B1 đã đổ xong cột</span></div>
  <div><b>${wk}</b><span>lượt nghiệm thu trong 7 báo cáo gần nhất</span></div><div><b>${mp||'–'}</b><span>nhân lực báo cáo ${dm(last.d)} (cốp pha + thép + tiện ren)</span></div></div>
  <div class="qch"><h3>% đổ bê tông theo hạng mục</h3><p>Trung bình các zone, theo báo cáo ngày tới ${fd(last.d)}</p>${hbar(cats.map(c=>({n:CAT[c][0],series:fls.map((f,j)=>({n:f==='B1'?'Hầm B1':'Tầng 1',v:avg(f,c),c:j?'var(--s2)':'var(--s1)'}))})),100)}${legend([{n:'Hầm B1',c:'var(--s1)'},{n:'Tầng 1',c:'var(--s2)'}])}</div>
  <div class="qch"><h3>Ngày đổ bê tông dầm sàn: kế hoạch và thực tế</h3><p>Mỗi hàng là một zone</p>${dotPlot(prow,ds[0],ds[ds.length-1]>'2026-12-15'?ds[ds.length-1]:'2026-12-15')}</div>
  <div class="qch"><h3>Quân số theo ngày</h3><p>Kế hoạch bố trí quân và quân số thực tế</p>${lineChart(lab,[{n:'Kế hoạch',c:'var(--s1)',v:plan},{n:'Thực tế (ghi tay)',c:'var(--s2)',v:act,dots:1},{n:'Theo báo cáo ngày',c:'var(--s3)',v:rp,dots:1,dash:1}],' người')}</div>
  <div class="qch"><h3>Số lượt nghiệm thu mỗi ngày</h3><p>30 báo cáo ngày gần nhất</p>${barChart(n30.map(r=>dm(r.d)),n30.map(r=>(r.n||[]).length),'var(--s3)',' lượt')}</div>
  <p class="qrn">Số liệu tổng hợp từ báo cáo ngày (đọc từ bản scan nên có thể sai lệch nhỏ) và bảng kế hoạch tiến độ.</p></div>`;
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
  return [...new Set(it.map(a=>a.fl))].map(fl=>{
    const by={};it.filter(a=>a.fl===fl&&W.maps[fl].z[a.z]).forEach(a=>{(by[a.z]=by[a.z]||new Set()).add(a.act)});
    if(!Object.keys(by).length)return'';
    const ord=s=>[...s].sort((a,b)=>ACT[b][2]-ACT[a][2]);
    const fill=z=>{const s=by[z];if(!s)return null;const o=ord(s);return{c:ACT[o[0]][1],o:.5,t:['Z'+z.slice(1),...o.slice(0,3).map(k=>ACT[k][0])]}};
    const used=ord(new Set(Object.values(by).flatMap(s=>[...s])));
    return `<h4>Vị trí thi công trên mặt bằng ${fl==='B1'?'hầm B1':'tầng 1'}</h4>${planSvg(fl,fill)}<div class="qrl">${used.map(k=>`<span><i style="background:${ACT[k][1]}"></i>${ACT[k][0]}</span>`).join('')}</div>`;
  }).join('');
}
function hl(t,q){t=esc(t);if(!q)return t;try{const re=new RegExp('('+q.split(/\s+/).filter(Boolean).map(x=>esc(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','ig');return t.replace(re,'<mark>$1</mark>');}catch(e){return t;}}
const sec=(h,a,q)=>a&&a.length?`<h4>${h}</h4><ul>${a.map(x=>`<li>${hl(x,q)}</li>`).join('')}</ul>`:'';
const src=r=>`<a class="qrb g" href="${link(r.i)}" target="_blank" rel="noopener">Mở file gốc ↗</a>`;
function dayCard(r,q){
  const nm=(r.w||[]).length+(r.n||[]).length+(r.x||[]).length+(r.p||[]).length;
  const m=r.mp||{},mt=[m.cf!=null?'Cốp pha '+m.cf:'',m.ct!=null?'Cốt thép '+m.ct:'',m.ren!=null?'Tiện ren '+m.ren:''].filter(Boolean).join(' · ');
  const body=(mt?`<h4>Nhân lực (cao nhất trong báo cáo)</h4><p style="margin:0">${mt}</p>`:'')+sec('Công việc trong ngày',r.w,q)+sec('Nghiệm thu',r.n,q)+sec('Thí nghiệm / quan trắc',r.x,q)+sec('Kế hoạch ngày tiếp theo',r.p,q)
    +(nm?'':'<p class="qrn">Chưa đọc được nội dung chi tiết của báo cáo scan này.</p>');
  return `<details class="qrc" data-id="${r.c}"><summary><span class="t"><b>Báo cáo ngày ${fd(r.d)}</b><small>Số ${esc(r.c)}${r.n&&r.n.length?` · ${r.n.length} nghiệm thu`:''}</small></span><span>›</span></summary><div class="bd">${body}<div class="plan"></div>${src(r)}</div></details>`;
}
function otherCard(r,q){
  const nm=r.k==='w'?'Báo cáo tuần':'Báo cáo tháng',has=(r.sm||[]).length+(r.w||[]).length+(r.p||[]).length;
  const body=sec('Tóm tắt',r.sm,q)+sec(r.k==='w'?'Công việc thi công trong tuần':'Công việc thi công trong tháng',r.w,q)+sec(r.k==='w'?'Kế hoạch tuần tiếp theo':'Kế hoạch tháng tiếp theo',r.p,q)+(has?'':'<p class="qrn">Chưa đọc được nội dung chi tiết của báo cáo scan này.</p>');
  return `<details class="qrc"><summary><span class="t"><b>${nm} số ${esc(r.c)}</b><small>${r.pr?esc(r.pr):'Ngày phát hành '+fd(r.d)}</small></span><span>›</span></summary><div class="bd">${body}${src(r)}</div></details>`;
}
function repView(box){
  const q=fold(st.q.trim()),qs=st.q.trim();
  let list;
  if(st.k==='d'){list=D.d.filter(r=>!q||(r.s||'').includes(q)||fd(r.d).includes(q)||r.c===q);}
  else list=D.o.filter(r=>r.k===st.k&&(!q||(r.s||'').includes(q)||fd(r.d).includes(q)||r.c===q));
  const shown=st.k==='d'?list.slice(0,st.n):list;
  const cnt={d:D.d.length,w:D.o.filter(r=>r.k==='w').length,m:D.o.filter(r=>r.k==='m').length};
  box.innerHTML=`<div class="qrw"><input id="qrq" type="search" placeholder="Tìm trong báo cáo: nghiệm thu thép cột zone 2.1, đổ bê tông…" value="${esc(st.q)}" autocomplete="off">
  <div class="bar">${[['d','Ngày'],['w','Tuần'],['m','Tháng']].map(([k,l])=>`<button class="chip" data-k="${k}" aria-pressed="${st.k===k}">${l} (${cnt[k]})</button>`).join('')}</div>
  <div class="qrn">${list.length} báo cáo${q?' khớp từ khoá':''} · cập nhật ${fd(D.upd)}</div>
  ${shown.map(r=>st.k==='d'?dayCard(r,qs):otherCard(r,qs)).join('')||'<p class="qrn">Không có kết quả.</p>'}
  ${st.k==='d'&&list.length>shown.length?`<button class="qrm" id="qrmore">Xem thêm (${list.length-shown.length})</button>`:''}</div>`;
  const i=box.querySelector('#qrq');
  i.oninput=()=>{st.q=i.value;st.n=40;clearTimeout(repView.t);repView.t=setTimeout(()=>{const p=i.selectionStart;repView(box);const j=box.querySelector('#qrq');j.focus();try{j.setSelectionRange(p,p)}catch(e){}},250);};
  box.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{st.k=b.dataset.k;st.n=40;repView(box);});
  const byc=new Map(D.d.map(r=>[r.c,r]));
  box.querySelectorAll('details.qrc[data-id]').forEach(d=>d.addEventListener('toggle',()=>{if(!d.open)return;const p=d.querySelector('.plan');if(p&&!p.dataset.done){p.dataset.done=1;p.innerHTML=dayPlan(byc.get(d.dataset.id))}}));
  const m=box.querySelector('#qrmore');if(m)m.onclick=()=>{st.n+=40;const y=scrollY;repView(box);scrollTo(0,y);};
}
const TABS=[['dash','Dashboard'],['sl','Sản lượng thi công'],['wd','Mặt bằng workdone'],['rep','Báo cáo']];
function main(box){
  box.innerHTML=`<div class="qrw" style="padding-bottom:0"><div class="bar">${TABS.map(([k,l])=>`<button class="chip" data-tab="${k}" aria-pressed="${TAB===k}">${l}</button>`).join('')}</div></div><div id="qrbody"></div>`;
  box.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;try{sessionStorage.setItem('qa_tab',TAB)}catch(e){}main(box)});
  const bd=box.querySelector('#qrbody');({dash,sl:slView,wd:wdView,rep:repView}[TAB]||dash)(bd);
}
window.QR_={open(box){css();box.innerHTML='<div class="qrw"><p class="qrn">Đang tải…</p></div>';
  const g=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()});
  Promise.all([D?D:g('data/qaqc.json'),W?W:g('data/workdone.json'),K?K:g('data/kehoach.json')]).then(a=>{D=a[0];W=a[1];K=a[2];main(box)}).catch(()=>{box.innerHTML='<div class="qrw"><p class="qrn">Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.</p></div>'});}};
})();
