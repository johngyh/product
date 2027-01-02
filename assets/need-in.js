/* 接收「需求總檢查」的答案：只有從 needs-check.html 點進來（網址結尾 #from-check）才帶入 */
(function(){
  if(location.hash!=='#from-check')return;
  let o;try{o=JSON.parse(localStorage.getItem('needAll')||'null')}catch(e){}
  if(!o||!o.v||o.d!==new Date().toDateString())return;
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  const q=s=>document.querySelector(s),N=o.N,v=o.v,num=k=>Math.max(0,+v[k]||0);
  const tap=s=>{const e=q(s);if(e&&!e.classList.contains('on'))e.click()};
  const put=(id,x)=>{const e=document.getElementById(id);if(!e)return;e.value=x;for(const t of ['input','change'])e.dispatchEvent(new Event(t,{bubbles:true}))};
  const ltc=!!q('#n-care'),slot=ltc?'s2':'s1',k=N[slot],term=String((o.T&&o.T[slot])||N.per);
  tap('.nm [data-m=need]');
  tap(`.pl [data-k="${k==='TED'?'T':'35'}"]`);
  // 商品、性別、年期要先設，年齡的可投保範圍才正確
  const radio=(n,x)=>{const e=q(`input[name=${n}][value="${x}"]`);if(e){e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))}};
  tap(`#gender [data-v=${N.sex}]`);tap(`#term [data-v="${term}"]`);radio('gender',N.sex);radio('period',term);
  put('age',o.age);
  if(ltc){
    tap(`[data-g=care][data-v=${N.care}]`);
    const split=(a,b,t)=>{const e=document.getElementById('n-'+a),x=Math.min(+e.value||0,t);put('n-'+a,x);put('n-'+b,t-x)};
    put('n-care',num('fee'));split('meal','live',num('self'));split('pad','med',num('sup'));
    put('n-oth',N.fam==='y'?['hou','kid','par','oth'].reduce((a,i)=>a+num(i),0):0);
    put('n-ins',num('ltc'));put('n-gov',0);put('n-pen',num('pen'));tap(`[data-g=ref][data-v=${N.ref}]`);
  }else{
    for(const i of ['liv','hou','kid','par','oth','cure','ins','med','sav'])put('n-'+i,num(i));
    tap(`#n-yr [data-y="${N.y}"]`);tap(`[data-g=y][data-v="${N.y}"]`);
    tap(`[data-g=t][data-v=${['HRC','HC','SC'].includes(k)?'c':'w'}]`);
  }
  tap(`.np [data-p="${ltc?N.p2:N.p1}"]`);
  const nm=q('.nm'),b=document.createElement('div');
  b.style.cssText='background:#dcf1e6;color:#17603c;border-radius:12px;padding:12px 14px;margin:4px 0 12px;font-size:15px;line-height:1.6';
  b.innerHTML='<b>已帶入需求總檢查的答案</b>，可以直接看結果。'+(q('#n-yr')?'這頁的保費還沒扣 1% 自動轉帳折扣，會比總檢查多一點。':'')+' <a href="./needs-check.html" style="color:#0b4a8f;font-weight:700;white-space:nowrap">回總檢查</a>';
  nm.before(b);
  const r=document.getElementById('n-r');if(r)setTimeout(()=>r.scrollIntoView(),60);
})();
