(function(){
  const d=document.documentElement;
  /* Anti-flash testi: i testi di default in index.html restano nascosti
     (fz-load-t/fz-load-g in CSS) finche' non sono applicati quelli veri:
     subito dalla cache locale, oppure dal DB alla prima visita. */
  d.classList.add('fz-load-t','fz-load-g');
  /* Jelly reveal sezioni: stato iniziale da CSS fin dal primo frame
     (niente flash), ui-effects osserva e rivela scorrendo. Se
     ui-effects non parte entro 4s, rimuovi e mostra tutto. */
  try{if(!matchMedia('(prefers-reduced-motion:reduce)').matches){d.classList.add('fz-jelly');setTimeout(()=>{if(!window.__fzJelly)d.classList.remove('fz-jelly')},4000)}}catch(e){}
  window.fzReady=k=>d.classList.remove(k);
  setTimeout(()=>{window.fzReady('fz-load-t');window.fzReady('fz-load-g')},4000);
  let s=null;
  try{s=JSON.parse(localStorage.getItem('fz.site.v1')||'null')}catch{}
  if(!s||typeof s!=='object')s=null;
  window.__fzCachedSettings=s;
  if(s){
    ['bg','panel','ink','muted','accent'].forEach(k=>{if(typeof s[k]==='string'&&/^#[0-9a-f]{6}$/i.test(s[k]))d.style.setProperty('--'+k,s[k])});
    if([2,3,4].includes(+s.columns))d.style.setProperty('--gallery-columns',+s.columns);
    if([960,1120,1320].includes(+s.maxWidth))d.style.setProperty('--site-max-width',+s.maxWidth+'px');
  }
  /* Chiamata da uno script inline a fine body, prima del CDN Supabase:
     applica in sincrono i testi salvati e solo allora li mostra. */
  window.fzApplyCachedTexts=function(){
    if(!s)return false;
    const ov=(s.domOverrides&&typeof s.domOverrides==='object')?s.domOverrides:{};
    const map=[['siteKicker','kicker'],['siteTitle','title'],['siteSubtitle','subtitle'],
      ['showcaseHint','showcaseHint'],['footerAboutTitle','aboutTitle'],
      ['footerAboutText','aboutText'],['copyrightText','copyright']];
    let applied=false;
    map.forEach(([id,k])=>{
      const el=document.getElementById(id);if(!el)return;
      const o=ov[id];
      if(o&&o.hidden){el.style.display='none';return}
      const t=(o&&typeof o.text==='string')?o.text:(typeof s[k]==='string'?s[k]:null);
      if(t===null)return;
      el.textContent=(k==='showcaseHint')?t.replace(/\b30\s*(secondi|seconds)\b/i,'60 $1'):t;
      if(k==='title'||k==='kicker')applied=true;
    });
    const emailOk=typeof s.contactEmail==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.contactEmail);
    const email=document.getElementById('contactEmail');
    if(email&&emailOk){email.textContent=s.contactEmail;email.href='mailto:'+s.contactEmail}
    const ew=document.getElementById('emailWrap');if(ew)ew.hidden=!emailOk;
    const igOk=typeof s.instagramUrl==='string'&&/^https?:\/\//i.test(s.instagramUrl);
    const ig=document.getElementById('instagramLink');
    if(ig&&igOk)ig.href=s.instagramUrl;
    const iw=document.getElementById('instagramWrap');if(iw)iw.hidden=!igOk;
    const about=document.getElementById('footerAbout');
    if(about)about.hidden=!(typeof s.aboutText==='string'&&s.aboutText.trim()&&
      !s.aboutText.startsWith('Scrivi qui una breve presentazione'));
    const hc=document.getElementById('heroContactBtn');
    if(hc&&hc.parentElement)hc.parentElement.hidden=!emailOk&&!igOk;
    const wp=document.querySelector('.wl-prefix'),ww=document.querySelector('.wl .w');
    if(wp&&typeof s.heroPrefix==='string'&&s.heroPrefix)wp.textContent=s.heroPrefix;
    if(ww&&typeof s.heroWords==='string'){const w0=s.heroWords.split(/[,\n]/).map(x=>x.trim()).filter(Boolean)[0];if(w0)ww.textContent=w0}
    if(applied)window.fzReady('fz-load-t');
    return applied;
  };
  /* Preload miniature anteprima dalla cache opere: prime immagini subito */
  try{
    const c=JSON.parse(localStorage.getItem('fz.works.v1')||'null');
    const thumbs=(s&&s.thumbs&&typeof s.thumbs==='object')?s.thumbs:{};
    (c&&Array.isArray(c.w)?c.w:[]).filter(w=>w&&typeof w.src==='string'&&!/\.(mp4|webm|mov|m4v)(\?|$)/i.test(w.src)).slice(0,8).forEach(w=>{
      const href=thumbs[w.id]||('https://images.weserv.nl/?url='+encodeURIComponent(w.src)+'&w=512&output=webp&q=80');
      const l=document.createElement('link');l.rel='preload';l.as='image';l.href=href;l.fetchPriority='high';document.head.appendChild(l);
    });
  }catch(e){}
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
