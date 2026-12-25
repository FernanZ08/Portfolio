(function(){
  const d=document.documentElement;
  d.classList.add('fz-load-t','fz-load-g');
  window.fzReady=k=>d.classList.remove(k);
  setTimeout(()=>{window.fzReady('fz-load-t');window.fzReady('fz-load-g')},4500);
  try{
    const s=JSON.parse(localStorage.getItem('fz.site.v1')||'null');
    if(!s||typeof s!=='object')return;
    ['bg','panel','ink','muted','accent'].forEach(k=>{if(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]))d.style.setProperty('--'+k,s[k])});
    if([2,3,4].includes(+s.columns))d.style.setProperty('--gallery-columns',+s.columns);
    if([960,1120,1320].includes(+s.maxWidth))d.style.setProperty('--site-max-width',+s.maxWidth+'px');
  }catch{}
})();
