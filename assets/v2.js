/* 吳約翰工具箱 v2：自動產生固定分段導覽 */
(function(){
  const hero=document.querySelector('.v2-hero');
  const heads=[...document.querySelectorAll('[data-nav],.card>h2,.section-label,.card-title')].filter(h=>!h.closest('.v2-hero'));
  const seen=new Set(),items=[];
  heads.forEach((h,i)=>{
    let t=(h.getAttribute('data-nav')||h.textContent).replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'').replace(/[（(].*$/,'').replace(/\s+/g,'').trim();
    if(t.length>8)t=t.slice(0,8);
    if(!t||seen.has(t))return;seen.add(t);
    if(!h.id)h.id='v2s-'+i;
    items.push([h.id,t]);
  });
  const nav=document.createElement('nav');nav.className='v2-nav';
  const home=document.body.classList.contains('home')?'':'<a class="home" href="./'+(location.pathname.includes('/app-guide/')?'../':'')+'" aria-label="回工具箱首頁">⌂ 工具箱</a>';
  nav.innerHTML='<div>'+home+items.slice(0,9).map(([id,t])=>'<a href="#'+id+'">'+t+'</a>').join('')+'</div>';
  if(hero)hero.after(nav);else document.body.prepend(nav);
  const links=[...nav.querySelectorAll('a:not(.home)')];
  if(!links.length)return;
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))},{rootMargin:'-40% 0px -55% 0px'});
  links.forEach(a=>{const t=document.getElementById(a.getAttribute('href').slice(1));if(t)io.observe(t)});
})();
