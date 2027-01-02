/* 需求總檢查 → A4 PDF 報告。全部在手機裡產生，不上傳。
   做法：排出 A4 頁面 → html2canvas 轉成圖 → 包成 PDF → 分享或下載 */
{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const W=794,H=1123;let file=null,run=0;
const CSS=`.pp{position:relative;width:${W}px;height:${H}px;background:#fff;color:#101826;font:17px/1.55 "Noto Sans TC","PingFang TC",sans-serif;overflow:hidden;text-align:left}
.pp *{box-sizing:border-box}.pp .hd{background:#0b2e5c;color:#fff;padding:34px 48px 28px;border-bottom:6px solid #e3a635}.pp .hd h1{margin:0;font-size:38px;line-height:1.25;color:#fff;font-weight:700}.pp .hd p{margin:8px 0 0;font-size:18px;color:#dbe7f7}
.pp .h2{height:54px;background:#0b2e5c;color:#fff;padding:0 48px;line-height:54px;font-size:17px;font-weight:600;border-bottom:4px solid #e3a635}
.pp .in{padding:22px 48px 0}.pp .ft{position:absolute;left:48px;right:48px;bottom:20px;border-top:1px solid #c8d5e7;padding-top:9px;font-size:14px;line-height:1.45;color:#4b5a70}.pp .ft b{float:right;font-weight:400}
.pp h2{font-size:25px;line-height:1.3;color:#0b2e5c;margin:0 0 12px;padding-left:14px;border-left:6px solid #e3a635}.pp h3{font-size:20px;line-height:1.35;color:#0b2e5c;margin:0 0 4px}.pp .bk{padding-bottom:22px}.pp .bk.c{padding-bottom:12px}
.pp table{width:100%;border-collapse:collapse;font-size:17px}.pp th{background:#134a8c!important;color:#fff;text-align:left;padding:8px 10px;font-size:16px;font-weight:600}.pp td{padding:9px 10px;border-bottom:1px solid #d9e3f0;vertical-align:top}.pp .n{text-align:right;white-space:nowrap}.pp td.n{font-weight:700}.pp small{display:block;font-size:14px;color:#4b5a70;font-weight:400;line-height:1.45}
.pp .sum td{background:#e7f0fb;border-bottom:0;font-weight:700;color:#0b2e5c;font-size:19px}.pp .sum .n{color:#8a5a05;font-size:23px}
.pp .two{display:flex}.pp .two>div{width:337px}.pp .two>div+div{margin-left:24px}.pp .gp{background:#134a8c;color:#fff;border-radius:12px;padding:16px 20px}.pp .gp p{margin:0;font-size:17px;color:#e1ebf9}.pp .gp strong{font-size:44px;line-height:1.2;color:#ffd27a}.pp .gp span{font-size:20px;color:#ffd27a;margin-left:5px}
.pp .pi2{display:flex;align-items:center;padding:4px 0 12px}.pp .pi2 img{display:block;width:190px;height:190px}.pp .pt{width:476px;margin-left:32px}.pp .pt p{margin:0 0 4px;font-size:16px;color:#4b5a70}.pp .pt h3{font-size:22px}
.pp .kx{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:7px;vertical-align:-1px}
.pp .bx{background:#e7f0fb;border-radius:10px;padding:12px 18px;font-size:17px}.pp .bx p{margin:0}.pp .rw{position:relative;padding:3px 0}.pp .rw b{position:absolute;right:0}.pp .cd{border:1.5px solid #c8d5e7;border-radius:12px;padding:14px 18px}.pp .cd p{margin:4px 0 0}.pp .cd .wr{color:#8a3d05}.pp ul{margin:0;padding-left:22px}.pp li{margin-bottom:5px}`;

// html2canvas 畫不了環形漸層，先用 canvas 畫好圓餅圖
function donut(d){const c=document.createElement('canvas'),z=570,x=c.getContext('2d');c.width=c.height=z;x.fillStyle='#fff';x.fillRect(0,0,z,z);let a=-Math.PI/2;x.lineWidth=z*.19;for(const s of d.S){if(s.w<=0)continue;const e=a+s.w*2*Math.PI;x.beginPath();x.strokeStyle=s.c;x.arc(z/2,z/2,z*.395,a,e);x.stroke();a=e}
  x.fillStyle='#0b2e5c';x.font=`700 ${Math.round(z*.17)}px "Noto Sans TC","PingFang TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(d.all+'%',z/2,z/2+z*.01);return c.toDataURL('image/png')}
function blocks(){
  const q=need(),A=S1,B=S2,age=AGE(),T=(r)=>`<table>${r.map(([a,b,t])=>`<tr${t?' class="sum"':''}><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</table>`;
  const pi=(t,n,h,S,u)=>{if(!n)return'';const d=slices(n,h,S.pick);return`<div class="pi2"><img src="${donut(d)}" alt="" width="190" height="190"><div class="pt"><h3>${t}</h3><p>需要 ${f(n)} ${u}${S.pick.length&&d.now<d.all?`，原本準備 ${d.now}%`:''}</p>${d.S.filter(x=>x.v>0||x.t==='已有').map(x=>`<div class="rw"><i class="kx" style="background:${x.c}"></i>${x.t}<b${x.t==='還缺'?' style="color:#8a3d05"':''}>${f(x.v)} ${u}</b></div>`).join('')}</div></div>`};
  const out=[];
  out.push(`<div class="two"><div class="gp"><p>重病一次金還缺</p><strong>${f(q.g1)}</strong><span>萬元</span></div><div class="gp"><p>長照每月還缺</p><strong>${f(q.g2/10000)}</strong><span>萬元</span></div></div>`);
  const key=[...A.pick,...B.pick];
  out.push(`<h2>保障準備了多少</h2>${pi('重病一次金',q.live+q.cure,q.have,A,'萬')}${pi('長照每月',q.lm/10000,q.lh/10000,B,'萬')}`);
  const sum=key.reduce((t,o)=>t+o.yr,0),inc=val('inc')*10000;
  out.push(`<h2>保費</h2>${T([...(val('prem')?[['現在一年已繳的保費',yen(val('prem'))+' 元']]:[]),['這次規劃，平均每月約',yen(sum/12)+' 元'],...(inc?[['全部保費占年收入',f((sum+val('prem'))/inc*100)+'%']]:[]),['這次規劃，每年保費',yen(sum)+' 元',1]])}`);
  const mo=[['liv','生活費'],['hou','房貸或房租'],['kid','孩子的費用'],['par','孝親費'],['oth','其他固定支出']].filter(([i])=>val(i)).map(([i,t])=>[t,yen(val(i))+' 元']);
  out.push(`<h2>重病：需要多少錢</h2><div class="two"><div><h3>停工後每月還要付的錢</h3>${T([...mo,['每月合計',yen(q.mon)+' 元',1]])}</div><div><h3>怎麼算出缺口</h3>${T([[`停工 ${N.y} 年的支出`,f(q.live)+' 萬'],['治療自費','＋ '+f(q.cure)+' 萬'],['已有準備','－ '+f(q.have)+' 萬'],['還缺',f(q.g1)+' 萬',1]])}</div></div>`);
  out.push(`<h2>長照：每月需要多少錢</h2>${T([[`照顧費<small>${CARE[N.care][3]}</small>`,yen(val('fee'))+' 元'],['被照顧者的伙食與生活費',yen(val('self'))+' 元'],['耗材、醫療、回診',yen(val('sup'))+' 元'],...(q.home?[['家裡的開銷',yen(q.home)+' 元']]:[]),['已有準備','－ '+yen(q.lh)+' 元'],['每月還缺',yen(q.g2)+' 元',1]])}`);
  const tb=(t,S)=>S.pick.length?`<h2>${t}</h2><table><tr><th>商品</th><th>繳費與保障期間</th><th class="n">保額</th><th class="n">${S.two?'長照每月約':'重病一次給付'}</th><th class="n">年繳保費</th></tr>${S.pick.map(o=>`<tr><td><b>${nm(o)}</b><small>${TAG[o.k]}</small></td><td>${o.sub.replace('，保障到','<br>保障到')}</td><td class="n">${o.buy} 萬</td><td class="n">${f(o.pay)} 萬</td><td class="n">${yen(o.yr)} 元</td></tr>`).join('')}${S.pick.length>1?`<tr class="sum"><td colspan="3">合計</td><td class="n">${f(S.sum)} 萬</td><td class="n">${yen(S.pick.reduce((t,o)=>t+o.yr,0))} 元</td></tr>`:''}</table>`:'';
  for(const[t,S]of[['重病規劃',A],['長照規劃',B]]){const h=tb(t,S);if(!h)continue;out.push(h);
    const P=S.pick,e=[...new Set(P.map(o=>o.end))].sort((a,b)=>a-b);
    if(e.length>1){let fr=age;out.push(`<div class="bx"><b>${S.two?'長照':'重病'}保障會隨年齡變化</b>${e.map(x=>{const h=`<div class="rw">${fr===x?x:`${fr}～${x}`} 歲<b>${S.two?'每月':'一次給'} ${f(P.filter(o=>o.end>=x).reduce((t,o)=>t+o.pay,0))} 萬</b></div>`;fr=x+1;return h}).join('')}</div>`)}
    const c=P.filter(o=>CAN.includes(o.k)),n=P.filter(o=>!CAN.includes(o.k));
    if(c.length)out.push(`<div class="bx"><p>${c.map(nm).join('、')}只保障癌症，得到其他重大疾病時${n.length?`，這次規劃只有 ${f(n.reduce((x,o)=>x+o.pay,0))} 萬`:'不給付'}。</p></div>`)}
  key.forEach((o,i)=>out.push(`${i?'':'<h2>每張保險的重點與提醒</h2>'}<div class="cd"><h3><i class="kx" style="background:${o.c}"></i>${code(o.k)} ${o.full}</h3><p>${o.desc(o.buy)}。</p><p class="wr">請留意：${o.w.join('；')}。</p></div>`));
  out.push(`<h2>閱讀這份報告前，請先了解</h2><ul><li>這是依您提供的資料所做的需求分析，不是保險契約，也不是保險公司的正式建議書。實際保費、給付條件與可否投保，以保單條款及核保結果為準。</li><li>生活費、治療費與照顧費為估計值，未計物價上漲。</li><li>保費以 ${age} 歲${N.sex==='male'?'男':'女'}性、標準體況、自動扣款折扣 1% 計算。定期險續保的保費會隨年齡調整。</li><li>健康險有等待期，等待期內發生的疾病不在保障範圍。投保前的既往症也可能不給付。</li>${A.pick.length>1?'<li>每張保險的疾病項目和認定標準不同，不一定會同時給付。重病給付以重度癌症計算。</li>':A.pick.length?'<li>重病給付以重度癌症計算，不同疾病的給付比例可能不同。</li>':''}</ul>`);
  return out}

function paint(box,cl,who,tel){
  const d=new Date(),day=`${d.getFullYear()} 年 ${d.getMonth()+1} 月 ${d.getDate()} 日`,ft=`${who?`規劃人：${esc(who)}${tel?`，${esc(tel)}`:''}。`:''}南山人壽 順可通訊處。以保單條款及核保結果為準。`;
  const pages=[];let cur;
  const add=()=>{const p=document.createElement('div');p.className='pp';p.innerHTML=(pages.length?`<div class="h2">保障需求分析報告${cl?`｜${esc(cl)}`:''}</div>`:`<div class="hd"><h1>保障需求分析報告</h1><p>${cl?`${esc(cl)}，`:''}${AGE()} 歲，${N.sex==='male'?'男':'女'}性。製作日期：${day}</p></div>`)+`<div class="in"></div><div class="ft"><b></b>${ft}</div>`;box.append(p);pages.push(p);cur=p.querySelector('.in')};
  add();
  for(const h of blocks()){const b=document.createElement('div');b.className=/<div class="cd">/.test(h)?'bk c':'bk';b.innerHTML=h;cur.append(b);
    const pg=pages[pages.length-1],lim=pg.querySelector('.ft').offsetTop-4;
    if(b.offsetTop+b.offsetHeight-22>lim&&cur.children.length>1){add();cur.append(b)}}
  // 標題不要孤零零留在頁尾，頁碼最後補
  pages.forEach((p,i)=>p.querySelector('.ft b').textContent=`第 ${i+1} 頁，共 ${pages.length} 頁`);return pages}

// 最小的 PDF 檔：每頁一張 JPEG
function pdf(imgs){const enc=new TextEncoder(),parts=[],off=[];let len=0;const w=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,x)=>{off[n]=len;w(`${n} 0 obj\n`);for(const y of[].concat(x))w(y);w('\nendobj\n')};
  w('%PDF-1.4\n');w(new Uint8Array([37,226,227,207,211,10]));const k=imgs.length;
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${k}/Kids[${imgs.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  imgs.forEach((m,i)=>{const n=3+i*3,c='q 595.28 0 0 841.89 0 0 cm /I Do Q';obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${n+1} 0 R>>>>/Contents ${n+2} 0 R>>`);
    obj(n+1,[`<</Type/XObject/Subtype/Image/Width ${m.w}/Height ${m.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${m.b.length}>>\nstream\n`,m.b,'\nendstream']);obj(n+2,`<</Length ${c.length}>>\nstream\n${c}\nendstream`)});
  const x=len,n=3+k*3;w(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)w(String(off[i]).padStart(10,'0')+' 00000 n \n');w(`trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}

const lib=()=>window.html2canvas?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='./assets/html2canvas.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('lib'))};document.head.append(s)});
async function make(){const me=++run,cl=$('rp-c').value.trim(),who=$('rp-n').value.trim(),tel=$('rp-p').value.trim(),say=t=>$('rp-s').textContent=t;
  try{localStorage.setItem('needAgent',JSON.stringify({who,tel}))}catch(e){}
  file=null;$('rp-f').hidden=true;$('rp-o').hidden=false;$('rp-go').hidden=$('rp-e').hidden=true;$('rp-i').innerHTML='';say('正在製作報告，約需幾秒鐘…');
  const box=document.createElement('div');box.style.cssText='position:absolute;left:-9999px;top:0;width:794px';box.setAttribute('aria-hidden','true');const st=document.createElement('style');st.textContent=CSS;box.append(st);document.body.append(box);
  try{await lib();let pages=paint(box,cl,who,tel);if(document.fonts){await document.fonts.ready;await new Promise(r=>setTimeout(r,150));await document.fonts.ready;pages.forEach(p=>p.remove());pages=paint(box,cl,who,tel)}
    const imgs=[];for(const p of pages){const c=await html2canvas(p,{scale:2,backgroundColor:'#fff',logging:false,windowWidth:1100,scrollX:0,scrollY:0});if(me!==run)return;const u=c.toDataURL('image/jpeg',.9),s=atob(u.split(',')[1]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);imgs.push({w:c.width,h:c.height,b});
      const im=new Image();im.src=u;im.alt=`報告第 ${imgs.length} 頁`;$('rp-i').append(im);say(`正在製作報告，已完成 ${imgs.length}／${pages.length} 頁…`);c.width=c.height=0}
    const d=new Date(),n=['保障需求分析報告',cl.replace(/[^\p{L}\p{N}]/gu,''),`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`].filter(Boolean).join('_')+'.pdf';
    file=new File([pdf(imgs)],n,{type:'application/pdf'});$('rp-go').hidden=$('rp-e').hidden=false;say(`報告做好了，共 ${imgs.length} 頁。先看過內容，再分享給客戶。`)}
  catch(e){console.error(e);if(me===run){say('報告沒有做出來。請確認網路正常，再試一次。');$('rp-e').hidden=false}}
  finally{box.remove()}}
function down(){const a=document.createElement('a'),u=URL.createObjectURL(file);a.href=u;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);$('rp-s').textContent='已開始下載。如果沒有反應，請改用 Safari 或 Chrome 開啟這一頁，或長按下面的圖片儲存。'}
async function give(){if(!file)return;let can=false;try{can=/iPhone|iPad|Android|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>0&&navigator.canShare&&navigator.canShare({files:[file]})}catch(e){}
  if(!can)return down();try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')down()}}
const close=()=>{run++;$('rp').hidden=true;document.body.style.overflow='';const b=$('n-pdf');if(b)b.focus()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='n-pdf'){try{const o=JSON.parse(localStorage.getItem('needAgent')||'{}');if(!$('rp-n').value)$('rp-n').value=o.who||'';if(!$('rp-p').value)$('rp-p').value=o.tel||''}catch(x){}$('rp').hidden=false;$('rp-f').hidden=false;$('rp-o').hidden=true;$('rp').scrollTop=0;document.body.style.overflow='hidden';$('rp-x').focus()}
  else if(b.id==='rp-x')close();
  else if(b.id==='rp-e'){$('rp-f').hidden=false;$('rp-o').hidden=true}
  else if(b.id==='rp-go')give();
  else if(b.id==='n-new'&&b.textContent==='換下一位客戶'){$('rp-c').value='';file=null}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('rp').hidden)close()});
$('rp-f').addEventListener('submit',e=>{e.preventDefault();make()});
}
