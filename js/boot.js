(function(){
  const d=document.documentElement;
  d.classList.add('fz-load-t');
  window.fzReady=k=>d.classList.remove(k);
  setTimeout(()=>{window.fzReady('fz-load-t')},2500);
  try{
    const s=JSON.parse(localStorage.getItem('fz.site.v1')||'null');
    if(!s||typeof s!=='object')return;
    ['bg','panel','ink','muted','accent'].forEach(k=>{if(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]))d.style.setProperty('--'+k,s[k])});
    if([2,3,4].includes(+s.columns))d.style.setProperty('--gallery-columns',+s.columns);
    if([960,1120,1320].includes(+s.maxWidth))d.style.setProperty('--site-max-width',+s.maxWidth+'px');
  }catch{}
})();
/* Icona home screen iOS: genera PNG 180x180 dall'icona del sito */
(function(){
  try{
    var link=document.querySelector('link[rel="apple-touch-icon"]');if(!link)return;
    var img=new Image();
    img.onload=function(){
      try{
        var c=document.createElement('canvas');c.width=180;c.height=180;
        c.getContext('2d').drawImage(img,0,0,180,180);
        link.href=c.toDataURL('image/png');
      }catch(e){}
    };
    var go=function(){img.src='icon.svg'};
    if(window.requestIdleCallback)requestIdleCallback(go,{timeout:3000});else setTimeout(go,1500);
  }catch(e){}
})();
