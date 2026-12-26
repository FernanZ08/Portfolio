/* --- Rifiniture UI, Effetti Facciata & Carosello --- */
(function(){
const $=s=>document.querySelector(s),body=document.body,root=document.documentElement;
const mm=q=>window.matchMedia?matchMedia(q).matches:false;
const reduce=mm('(prefers-reduced-motion:reduce)');
const mk=(t,c,id)=>{const e=document.createElement(t);if(id)e.id=id;if(c)e.className=c;return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const pg=mk('div',null,'pg'),topb=mk('button',null,'top'),thm=mk('button',null,'thm'),stk=mk('div',null,'stk');
topb.textContent='↑';topb.type=thm.type='button';topb.setAttribute('aria-label','Torna su');stk.setAttribute('role','navigation');stk.setAttribute('aria-label','Filtri');
body.append(pg,topb,thm,stk);

function setTheme(t,save){
  if(t==='light')root.dataset.theme='light';else delete root.dataset.theme;
  /* Icona sole/luna: stesso set lineare del sito, SVG esplicito
     (mai glifo di testo). Mostra il tema ATTUALE: sole in chiaro,
     luna in scuro. */
  const ic=(d)=>'<svg class="thm-ic" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+d+'</svg>';
  thm.innerHTML=t==='light'
    ?ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M18.8 5.2l-1.7 1.7M6.9 17.1l-1.7 1.7"/>')
    :ic('<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/>');
  thm.setAttribute('aria-label',t==='light'?'Tema scuro':'Tema chiaro');thm.title=t==='light'?'Tema scuro':'Tema chiaro';
  $('meta[name=theme-color]')?.setAttribute('content',t==='light'?'#dcefe8':'#121110');
  if(save){try{localStorage.setItem('theme',t)}catch{}}
}
let saved=null;try{saved=localStorage.getItem('theme')}catch{}
setTheme(saved==='light'?'light':'dark',false);
thm.onclick=()=>setTheme(root.dataset.theme==='light'?'dark':'light',true);

let tick=false;
function onScroll(){
  if(tick)return;tick=true;
  requestAnimationFrame(()=>{
    tick=false;const max=root.scrollHeight-innerHeight,y=scrollY;
    pg.style.transform=`scaleX(${max>0?Math.min(1,y/max):0})`;
    const ref=$('#feat')||$('header');
    const thr=ref?(ref.offsetTop+ref.offsetHeight-40):200;
    stk.classList.toggle('show',y>thr);topb.classList.toggle('show',y>700);
    fillAbout();
  });
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
topb.onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* Rotella mouse (Chrome/iPad: delta piccoli, scroll nativo faticoso):
   amplifica e interpola verso il target. Solo pagina: lightbox, pannelli
   scrollabili, campi e Ctrl+rotella (zoom) restano nativi. */
if(!reduce){
  let wTarget=null,wRaf=0;
  const wStop=()=>{cancelAnimationFrame(wRaf);wRaf=0;wTarget=null};
  const wStep=()=>{
    const max=Math.max(0,root.scrollHeight-innerHeight);wTarget=clamp(wTarget,0,max);
    const d=wTarget-scrollY;
    if(Math.abs(d)<.6){scrollTo({top:wTarget,behavior:'instant'});wStop();return}
    scrollTo({top:scrollY+d*.22,behavior:'instant'});wRaf=requestAnimationFrame(wStep);
  };
  addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||body.classList.contains('ve'))return;
    if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    let el=e.target;
    while(el&&el!==body&&el!==root){
      if(el.id==='lb'||el.matches?.('input,textarea,select,[contenteditable]'))return;
      if(el.scrollHeight>el.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)){
        const can=e.deltaY>0?el.scrollTop<el.scrollHeight-el.clientHeight-1:el.scrollTop>0;
        if(can)return;
      }
      el=el.parentElement;
    }
    e.preventDefault();
    let px=e.deltaMode===1?e.deltaY*40:e.deltaMode===2?e.deltaY*innerHeight*.9:e.deltaY;
    if(Math.abs(px)<140)px*=1.7; /* notch mouse piccolo su iPad/Chrome */
    if(wTarget===null)wTarget=scrollY;
    wTarget=clamp(wTarget+px,0,Math.max(0,root.scrollHeight-innerHeight));
    if(!wRaf)wRaf=requestAnimationFrame(wStep);
  },{passive:false});
  addEventListener('pointerdown',wStop,{passive:true});
  addEventListener('keydown',wStop);
  addEventListener('touchstart',wStop,{passive:true});
}

function buildStk(){
  const f=$('#filters');if(!f)return;stk.textContent='';
  f.querySelectorAll('button').forEach(b=>{const c=mk('button',b.className);c.type='button';c.textContent=b.textContent;c.onclick=()=>b.click();stk.append(c)});
}
if($('#filters')){new MutationObserver(buildStk).observe($('#filters'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});buildStk()}

const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');setTimeout(()=>e.target.classList.add('live'),900);io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px',threshold:.05}):null;
function reveal(){if(!io)return;document.querySelectorAll('.card:not(.rv)').forEach(c=>{c.classList.add('rv');io.observe(c)});setTimeout(()=>document.querySelectorAll('.card.rv:not(.in)').forEach(c=>c.classList.add('in','live')),4000)}

function meta(){
  const sub=$('#siteSubtitle');if(!sub)return;
  let m=$('#metaLine');if(!m){m=mk('p','meta','metaLine');sub.after(m)}
  const n=works.length;m.textContent=n?`${n} opere`:'';m.hidden=!n;
}

const cta=mk('section','cta','cta');
cta.innerHTML='<div class="wrap"><a class="cta-giant" id="ctaMail" href="#">Contatto</a><p class="cta-links"><a id="ctaEmailTxt" href="#"></a><a id="ctaIg" target="_blank" rel="noopener noreferrer">Instagram</a></p></div>';
$('footer')?.before(cta);
const about=mk('section','about','about');
about.innerHTML='<div class="wrap"><h2 class="big" id="abT"></h2><p class="ab-text" id="abP"></p></div>';
cta.before(about);

const abT=$('#abT'),abP=$('#abP');let spans=[],last=[];
function fillAbout(){
  if(!about||about.hidden||!spans.length||!abP)return;
  const r=abP.getBoundingClientRect(),p=clamp((innerHeight*.75-r.top)/(r.height*.55+innerHeight*.15),0,1),n=spans.length;
  spans.forEach((s,i)=>{const v=clamp(p*(n+8)-i,0,1).toFixed(2);if(last[i]!==v){last[i]=v;s.style.opacity=(.3+.7*v).toFixed(2)}});
}
function syncAbout(){
  if(!abT||!abP)return;
  const t=(siteSettings.aboutText||'').trim();abT.textContent=(siteSettings.aboutTitle||'Informazioni').trim();about.hidden=!t||t===defaultSiteSettings.aboutText;
  if(abP.dataset.t!==t){
    abP.dataset.t=t;abP.textContent='';const sp=/\s/.test(t);
    (sp?t.split(/\s+/):Array.from(t)).forEach(p=>{const s=document.createElement('span');s.textContent=sp?p+' ':p;abP.append(s)});
    spans=[...abP.children];last=[];
  }
  fillAbout();
}

function syncCta(){
  const m=siteSettings.contactEmail||'',ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m);
  cta.hidden=!ok;
  const mail=$('#ctaMail'),txt=$('#ctaEmailTxt');
  if(ok){if(mail)mail.href='mailto:'+m;if(txt){txt.textContent=m;txt.href='mailto:'+m}}
  const ig=safeExternalUrl(siteSettings.instagramUrl),igEl=$('#ctaIg');
  if(igEl){igEl.hidden=!ig;if(ig)igEl.href=ig}
}

let fanIds=[],featSig='';
const siteTitleEl=$('#siteTitle'),fan=$('#fan')||mk('div','fan','fan');if(!fan.isConnected){fan.hidden=true;siteTitleEl?.after(fan)}

/* Titolo: niente salto lettere; hover oro stabile (CSS).
   Testo esatto preservato (spazi/newline come nodi di testo): l'editor
   legge/scrive textContent come prima; aria-label sul titolo intero. */
let ltState=[],ltRaw=null,ltRaf=0,ltLastT=0,ltPtr=null;
function cacheLt(){ltState.forEach(o=>{const b=o.el.getBoundingClientRect();o.cx=b.left+b.width/2+scrollX;o.cy=b.top+b.height/2+scrollY;o.w=b.width})}
function splitTitle(){
  if(!siteTitleEl||reduce)return;
  const raw=siteTitleEl.textContent;
  if(raw===ltRaw&&siteTitleEl.querySelector('.fz-lt'))return;
  ltRaw=raw;ltState=[];
  siteTitleEl.setAttribute('aria-label',raw.replace(/\s+/g,' ').trim());
  const frag=document.createDocumentFragment();
  raw.split(/(\s+)/).forEach(tok=>{
    if(!tok)return;
    if(/^\s+$/.test(tok)){frag.append(document.createTextNode(tok));return}
    const word=mk('span','fz-word');word.setAttribute('aria-hidden','true');
    Array.from(tok).forEach(ch=>{const sp=mk('span','fz-lt');sp.textContent=ch;word.append(sp);ltState.push({el:sp,y:0,vy:0,r:0,vr:0,cx:0,cy:0,w:0,cool:0})});
    frag.append(word);
  });
  siteTitleEl.textContent='';siteTitleEl.append(frag);cacheLt();
}
function ltLoop(){
  if(ltRaf)return;ltLastT=performance.now();
  const step=t=>{
    const dt=Math.min(.033,(t-ltLastT)/1000||.016);ltLastT=t;let active=false;
    ltState.forEach(o=>{
      if(!o.y&&!o.vy&&!o.r&&!o.vr)return;
      o.vy+=(-210*o.y-9*o.vy)*dt;o.y+=o.vy*dt;
      o.vr+=(-210*o.r-9*o.vr)*dt;o.r+=o.vr*dt;
      if(Math.abs(o.y)<.05&&Math.abs(o.vy)<2&&Math.abs(o.r)<.05&&Math.abs(o.vr)<2){o.y=o.vy=o.r=o.vr=0;o.el.style.transform='';o.el.style.removeProperty('--g')}
      else{active=true;const sc=1+Math.min(.16,Math.abs(o.y)/260);o.el.style.transform=`translateY(${o.y.toFixed(2)}px) rotate(${o.r.toFixed(2)}deg) scale(${sc.toFixed(3)})`;o.el.style.setProperty('--g',Math.min(1,Math.abs(o.y)/22).toFixed(2))}
    });
    ltRaf=active?requestAnimationFrame(step):0;
  };
  ltRaf=requestAnimationFrame(step);
}
if(siteTitleEl&&!reduce){
  splitTitle();
  /* Hover titolo: lettere vicine al mouse ingrandiscono e diventano gialle, niente salto. */
  let ltHoverRaf=0,ltHoverPt=null;
  siteTitleEl.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||body.classList.contains('ve'))return;
    body.classList.add('has-mouse');siteTitleEl.classList.add('fz-hot');
    ltHoverPt=[e.clientX+scrollX,e.clientY+scrollY];if(ltHoverRaf)return;
    ltHoverRaf=requestAnimationFrame(()=>{ltHoverRaf=0;if(!ltHoverPt)return;const[px,py]=ltHoverPt;
    ltState.forEach(o=>{const d=Math.hypot(px-o.cx,py-o.cy),f=Math.pow(Math.max(0,1-d/150),1.4);
      o.el.style.setProperty('--g',f.toFixed(2));
      o.el.style.transform=f?`translateY(${(-3*f).toFixed(1)}px) scale(${(1+.18*f).toFixed(3)})`:'';
    })});
  },{passive:true});
  siteTitleEl.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')cacheLt()});
  const clearLt=()=>{siteTitleEl.classList.remove('fz-hot');ltState.forEach(o=>{o.el.style.transform='';o.el.style.removeProperty('--g')})};
  siteTitleEl.addEventListener('pointerleave',clearLt);
  /* bug: chiudendo un overlay il titolo restava giallo (hover/--g residui su iPad+mouse) */
  addEventListener('pointerdown',e=>{if(!siteTitleEl.contains(e.target))clearLt()},{passive:true,capture:true});
  addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&siteTitleEl.classList.contains('fz-hot')&&!siteTitleEl.contains(e.target))clearLt()},{passive:true});
  addEventListener('scroll',clearLt,{passive:true});

  new MutationObserver(()=>{if(siteTitleEl.textContent!==ltRaw||!siteTitleEl.querySelector('.fz-lt'))splitTitle()}).observe(siteTitleEl,{childList:true,characterData:true,subtree:true});
  addEventListener('resize',cacheLt);
  document.fonts?.ready?.then(cacheLt);
}

const DEF_WORDS=['IMMAGINI','Personaggi','STORIE','Nature morte','SKETCH','MOSTRI'];
const heroWordsList=()=>{const raw=typeof siteSettings!=='undefined'?siteSettings.heroWords:'';const list=String(raw||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean).slice(0,12);return list.length?list:DEF_WORDS};
const wl=$('#wl')||mk('div','wl','wl');if(!wl.querySelector('.w'))wl.innerHTML='<span class="wl-prefix">Disegno</span><span class="w">IMMAGINI</span>';if(!wl.isConnected)fan.after(wl);
let wi=0;const ws=wl.querySelector('.w'),wlPrefix=wl.querySelector('.wl-prefix');
window.fzSyncHeroWords=()=>{
  const words=heroWordsList();
  if(wlPrefix)wlPrefix.textContent=(typeof siteSettings!=='undefined'&&siteSettings.heroPrefix)||'Disegno';
  if(ws&&!words.includes(ws.textContent))ws.textContent=words[0];
};
window.fzSyncHeroWords();
if(!reduce&&ws)setInterval(()=>{
  if(!ws.animate||document.hidden||body.classList.contains('ve'))return;
  const words=heroWordsList();wi=(wi+1)%words.length;
  const o={duration:420,easing:'cubic-bezier(.7,0,.3,1)'};
  ws.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-90%)',opacity:0}],o).onfinish=()=>{ws.textContent=words[wi];ws.animate([{transform:'translateY(90%)',opacity:0},{transform:'translateY(0)',opacity:1}],o)};
},2400);

const ROT=[-9,-4,1,6,-6],TY=[16,-4,8,-2,12],DEP=[.7,1.1,1.5,1.1,.7];
function pickFan(){const pool=[...works];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,Math.min(5,pool.length))}
/* Fan: orientamento dalla misura reale della NUOVA anteprima.
   rotateFan precarica/decodifica fuori dal DOM: l'evento load
   globale (app.js) non scatta, la carta terrebbe is-land/--ar
   dell'opera precedente (verticale mostrata orizzontale). */
function fanApplyAr(card,im){
  const apply=()=>{const w=im.naturalWidth||im.videoWidth,h=im.naturalHeight||im.videoHeight;if(!w||!h)return false;
    card.classList.toggle('is-land',w>h*1.08);
    card.style.setProperty('--ar',Math.min(1.9,Math.max(.55,w/h)).toFixed(3));return true};
  if(!apply())im.addEventListener(im.tagName==='VIDEO'?'loadedmetadata':'load',apply,{once:true});
}
function buildFan(list){
  fanIds=list.map(w=>w.id);
  fan.textContent='';fan.hidden=!list.length;
  list.forEach((w,i)=>{
    const b=mk('button','fan-card');b.type='button';b.setAttribute('aria-label',w.title||'Opera');b.dataset.workId=w.id;
    b.style.cssText=`--r:${ROT[i%5]}deg;--ty:${TY[i%5]}px;--d:${DEP[i%5]};--i:${i};z-index:${5-Math.abs(i-2)}`;
    const im=window.fzMediaEl?window.fzMediaEl(w):new Image();if(im.tagName==='IMG'){window.fzImgPrio?.(im,i===Math.floor(list.length/2)?'high':'low');im.draggable=false}b.append(im);fanApplyAr(b,im);window.fzVideoBadge?.(b,w);window.fzDomWatch?.(b,w);
    b.onclick=()=>{if(body.classList.contains('ve')||Date.now()<fanSuppressClick)return;const ri=works.findIndex(x=>x.id===b.dataset.workId);if(ri>=0)openLb(ri)};
    fan.append(b);
  });
  window.applyDomOverrides?.();
}

/* Ventaglio trascinabile: presa orizzontale = drag con inerzia e molla di
   ritorno alla posizione fan; gesto verticale = scroll pagina (pan-y);
   tap breve = click/apri come prima. Float in pausa sulla carta presa. */
let fanDrag=null,fanSuppressClick=0;
const fanSprings=new WeakMap();
function fanSetDrag(card,x,y){
  card._fzDrag={x,y};
  card.style.setProperty('--drag-x',x.toFixed(1)+'px');
  card.style.setProperty('--drag-y',y.toFixed(1)+'px');
  card.style.setProperty('--drag-rot',clamp(x*.04,-11,11).toFixed(2)+'deg');
  card.style.setProperty('--drag-s',(1+Math.min(.06,Math.hypot(x,y)/2400)).toFixed(3));
}
function fanClearDrag(card){
  card._fzDrag=null;
  ['--drag-x','--drag-y','--drag-rot','--drag-s'].forEach(p=>card.style.removeProperty(p));
}
function springFan(card,x,y,vx,vy){
  fanSprings.get(card)?.();
  card.classList.add('fz-springing','fz-no-in');
  let raf=0,last=performance.now(),cancelled=false;
  fanSprings.set(card,()=>{cancelled=true;cancelAnimationFrame(raf);card.classList.remove('fz-springing')});
  const step=t=>{
    if(cancelled)return;
    const dt=Math.min(.033,(t-last)/1000||.016);last=t;
    vx+=(-100*x-9.5*vx)*dt;x+=vx*dt;
    vy+=(-100*y-9.5*vy)*dt;y+=vy*dt;
    if(Math.abs(x)<.4&&Math.abs(y)<.4&&Math.abs(vx)<8&&Math.abs(vy)<8){
      fanClearDrag(card);card.classList.remove('fz-springing');fanSprings.delete(card);return;
    }
    fanSetDrag(card,x,y);raf=requestAnimationFrame(step);
  };
  raf=requestAnimationFrame(step);
}
if(!reduce){
  fan.addEventListener('pointerdown',e=>{
    if(body.classList.contains('ve')||e.button>0)return;
    const card=e.target.closest?.('.fan-card');if(!card)return;
    card.classList.add('fz-no-in'); /* prima di fermare la molla: fanIn non deve ripartire (opacity 0) */
    fanSprings.get(card)?.();fanSprings.delete(card);
    const cur=card._fzDrag||{x:0,y:0};
    fanDrag={card,id:e.pointerId,mouse:e.pointerType!=='touch',sx:e.clientX-cur.x,sy:e.clientY-cur.y,x:cur.x,y:cur.y,active:false,samples:[{x:e.clientX,y:e.clientY,t:performance.now()}]};
    if(fanDrag.mouse){try{card.setPointerCapture(e.pointerId)}catch{}}
  });
  fan.addEventListener('pointermove',e=>{
    const d=fanDrag;if(!d||e.pointerId!==d.id)return;
    const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1]; /* ultimo punto: zero ritardo */
    const dx=e.clientX-d.sx,dy=e.clientY-d.sy,now=performance.now();
    d.samples.push({x:e.clientX,y:e.clientY,t:now});
    while(d.samples.length>2&&now-d.samples[0].t>120)d.samples.shift();
    if(!d.active){
      /* Mouse: trascina in OGNI direzione (anche verticale/fuori dal
         ventaglio, carta centrale compresa): niente scroll da cedere.
         Touch: verticale = scroll pagina, come prima. */
      if(!d.mouse&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.2){fanDrag=null;return}
      if(d.mouse?Math.hypot(dx,dy)>3:(Math.abs(dx)>8&&Math.abs(dx)>=Math.abs(dy)*.8)){
        d.active=true;d.card.classList.add('fz-dragging','fz-no-in'); /* mai riavviare fanIn (opacity 0) dopo drag/molla */
        try{d.card.setPointerCapture(e.pointerId)}catch{}
      }else return;
    }
    e.preventDefault();
    d.x=dx;d.y=d.mouse?dy:dy*.55;fanSetDrag(d.card,d.x,d.y);
  });
  const fanRelease=e=>{
    const d=fanDrag;if(!d||e.pointerId!==d.id)return;fanDrag=null;
    if(!d.active)return; /* tap: il click apre la lightbox come prima */
    d.card.classList.remove('fz-dragging');
    fanSuppressClick=Date.now()+400;
    const s=d.samples,a=s[0],b=s[s.length-1],dt=Math.max(16,b.t-a.t)/1000;
    const vx=clamp((b.x-a.x)/dt,-1700,1700),vy=clamp((b.y-a.y)/dt,-1700,1700)*(d.mouse?1:.55);
    springFan(d.card,d.x,d.y,vx,vy);
  };
  fan.addEventListener('pointerup',fanRelease);
  fan.addEventListener('pointercancel',fanRelease);
}

/* Ventaglio: ogni 15s cinque nuove anteprime, dissolvenza incrociata sfalsata
   carta per carta (niente rebuild: fanIn/fanFloat non ripartono, nessun salto).
   In pausa se pagina nascosta, lightbox aperto, editor visuale o vista categoria. */
let fanRotating=false;
const fanBusy=()=>!!fanDrag||!!fan.querySelector('.fz-dragging,.fz-springing');
async function rotateFan(){
  if(fanRotating||reduce||document.hidden||fan.hidden||fanBusy()||body.classList.contains('ve')||body.classList.contains('cat-view')||document.getElementById('lb')?.classList.contains('open'))return;
  const cards=[...fan.querySelectorAll('.fan-card')];if(!cards.length||works.length<=cards.length)return;
  fanRotating=true;let started=false;
  try{
    const fresh=works.filter(w=>!fanIds.includes(w.id));
    const pool=fresh.length>=cards.length?fresh:works.filter(w=>w.id!==fanIds[0]);
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    const next=pool.slice(0,cards.length);
    /* Precarica/decodifica prima: la dissolvenza parte solo a immagini pronte. */
    const medias=next.map(w=>{const im=window.fzMediaEl?window.fzMediaEl(w):new Image();if(im.tagName==='IMG')im.draggable=false;return im});
    await Promise.all(medias.map(im=>im.tagName==='IMG'&&im.decode?im.decode().catch(()=>{}):Promise.resolve()));
    /* Il drag puo' iniziare durante la precarica: niente cambio sotto il dito. */
    if(document.hidden||fanBusy()||body.classList.contains('ve')||body.classList.contains('cat-view')||document.getElementById('lb')?.classList.contains('open'))return;
    fanIds=next.map(w=>w.id);
    cards.forEach((card,i)=>{
      const w=next[i],im=medias[i];if(!w||!im)return;
      const swap=()=>{
        if(!card.isConnected)return;
        if(fanBusy()){setTimeout(swap,400);return} /* rimanda finche' drag/molla non finiscono */
        fanApplyAr(card,im);im.classList.add('fz-fan-new','loaded');card.append(im);
        card.dataset.workId=w.id;card.setAttribute('aria-label',w.title||'Opera');
        card.querySelector('.fz-vbadge')?.remove();window.fzVideoBadge?.(card,w);window.fzDomWatch?.(card,w);
        requestAnimationFrame(()=>requestAnimationFrame(()=>im.classList.add('on')));
        setTimeout(()=>{card.querySelectorAll('img,video').forEach(old=>{if(old!==im)old.remove()});im.classList.remove('fz-fan-new','on')},1000);
      };
      setTimeout(swap,i*140);
    });
  }finally{setTimeout(()=>{fanRotating=false},cards.length*140+1000)}
}
if(!reduce)setInterval(rotateFan,15000);

const hd=$('header');let hdRect=null,hdRaf=0,hdPt=null;
hd?.addEventListener('pointerenter',()=>{hdRect=hd.getBoundingClientRect()});
addEventListener('resize',()=>{hdRect=null});
hd?.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||fanDrag)return;hdPt=[e.clientX,e.clientY];
  if(hdRaf)return;hdRaf=requestAnimationFrame(()=>{hdRaf=0;if(!hdPt||fanDrag)return;
    if(!hdRect)hdRect=hd.getBoundingClientRect();const r=hdRect;
    fan.style.setProperty('--mx',(((hdPt[0]-r.left)/r.width-.5)*2).toFixed(2));
    fan.style.setProperty('--my',(((hdPt[1]-r.top)/r.height-.5)*2).toFixed(2))})});
hd?.addEventListener('pointerleave',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;fan.style.setProperty('--mx',0);fan.style.setProperty('--my',0)});

const feat=mk('section','feat','feat');feat.hidden=true;
feat.innerHTML='<h2 class="big">Opere in evidenza</h2><div class="feat-track" id="featTrack" tabindex="0"></div><button type="button" class="feat-label" id="featLabel"></button><div class="feat-dots" id="featDots" aria-hidden="true"></div>';
$('main .wrap')?.prepend(feat);
if($('#filters')&&feat.parentNode)feat.after($('#filters'));
const track=$('#featTrack'),label=$('#featLabel'),dots=$('#featDots');let active=null,moved=0,labelTimer=0;
let featGeo=null;
function featFx(){
  if(!track||!label)return;
  if(!featGeo||featGeo.n!==track.children.length||featGeo.cw!==track.clientWidth){
    featGeo={n:track.children.length,cw:track.clientWidth,
      items:[...track.children].map(it=>({it,c:it.offsetLeft+it.offsetWidth/2,w:it.offsetWidth||1}))};
  }
  const cx=track.scrollLeft+track.clientWidth/2;let best=null,bd=1e9;
  featGeo.items.forEach(({it,c,w})=>{
    const d=(c-cx)/w,ad=Math.abs(d);
    it.firstChild.style.transform=`translateY(${Math.min(ad,2)*14}px) rotate(${clamp(d,-2,2)*6}deg) scale(${1-Math.min(.2,ad*.09)})`;
    it.style.opacity=Math.max(.45,1-ad*.22);
    if(ad<bd){bd=ad;best=it}
  });
  if(best&&best!==active){active=best;const w=works[+best.dataset.i],txt=w?w.title:'';
    if(label.textContent&&label.textContent!==txt&&!reduce){label.classList.add('fz-swap');clearTimeout(labelTimer);labelTimer=setTimeout(()=>{label.textContent=txt;label.classList.remove('fz-swap')},120)}
    else label.textContent=txt;
    if(dots){const idx=[...track.children].indexOf(best);[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===idx))}}
}
let fr=0;track?.addEventListener('scroll',()=>{cancelAnimationFrame(fr);fr=requestAnimationFrame(featFx)},{passive:true});
addEventListener('resize',featFx);
label?.addEventListener('click',()=>{if(active)openLb(+active.dataset.i)});
let sx=0,sl=0,down=false,featSamples=[],featRaf=0;
track?.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;cancelAnimationFrame(featRaf);down=true;sx=e.clientX;sl=track.scrollLeft;moved=0;featSamples=[{x:e.clientX,t:performance.now()}]});
addEventListener('pointermove',e=>{if(!down||!track)return;const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1];const dx=e.clientX-sx,now=performance.now();featSamples.push({x:e.clientX,t:now});while(featSamples.length>2&&now-featSamples[0].t>110)featSamples.shift();if(Math.abs(dx)>4){moved=Math.abs(dx);track.classList.add('drag')}if(track.classList.contains('drag'))track.scrollLeft=sl-dx});
addEventListener('pointerup',()=>{if(!down)return;down=false;track?.classList.remove('drag');setTimeout(()=>{moved=0},60);
  if(reduce||!track||moved<=4)return;
  const a=featSamples[0],b=featSamples[featSamples.length-1];if(!a||!b||b.t<=a.t)return;
  let v=-(b.x-a.x)/(b.t-a.t)*16; /* px/frame, scroll opposto al drag */
  if(Math.abs(v)<1.2)return;
  let last=performance.now();
  const step=t=>{const dt=Math.min(32,t-last)/16.7;last=t;track.scrollLeft+=v*dt;v*=Math.pow(.94,dt);
    if(Math.abs(v)>.35&&(track.scrollLeft>0&&track.scrollLeft<track.scrollWidth-track.clientWidth))featRaf=requestAnimationFrame(step)};
  featRaf=requestAnimationFrame(step)});

function buildFeat(list){
  if(!track)return;featGeo=null;track.textContent='';feat.hidden=!list.length;active=null;
  list.forEach((w,fi)=>{
    const idx=works.indexOf(w),b=mk('button','fi');b.type='button';b.dataset.i=idx;b.setAttribute('aria-label',w.title||'Opera');
    const inr=mk('span','fi-in'),im=window.fzMediaEl?window.fzMediaEl(w):new Image();if(im.tagName==='IMG'){window.fzImgPrio?.(im,fi===Math.floor(list.length/2)?'high':(Math.abs(fi-Math.floor(list.length/2))===1?'auto':'low'));im.draggable=false}inr.append(im);b.append(inr);window.fzVideoBadge?.(b,w);window.fzDomWatch?.(b,w);
    b.onclick=()=>{if(!moved&&!body.classList.contains('ve'))openLb(idx)};track.append(b);
  });
  if(dots){dots.textContent='';dots.hidden=list.length<2;list.forEach(()=>dots.append(mk('span','feat-dot')))}
  requestAnimationFrame(()=>{if(track.children.length){const m=track.children[Math.floor(track.children.length/2)];track.scrollLeft=Math.max(0,m.offsetLeft+m.offsetWidth/2-track.clientWidth/2)}featFx()});
}

let tiltCard=null,tiltRect=null,tiltRaf=0,tiltPt=null;
document.addEventListener('pointermove',e=>{if(reduce||e.pointerType==='touch')return;
  const c=e.target.closest?.('.card');if(!c)return;
  if(c!==tiltCard){tiltCard=c;tiltRect=c.getBoundingClientRect()}
  tiltPt=[e.clientX,e.clientY];if(tiltRaf)return;
  tiltRaf=requestAnimationFrame(()=>{tiltRaf=0;if(!tiltCard||!tiltRect||!tiltPt)return;const r=tiltRect;
    tiltCard.style.setProperty('--ry',(((tiltPt[0]-r.left)/r.width-.5)*3).toFixed(2)+'deg');
    tiltCard.style.setProperty('--rx',((.5-(tiltPt[1]-r.top)/r.height)*3).toFixed(2)+'deg')});
},{passive:true});
document.addEventListener('pointerleave',e=>{const c=e.target.closest?.('.card');if(!c)return;if(c===tiltCard){tiltCard=null;tiltRect=null}c.style.removeProperty('--rx');c.style.removeProperty('--ry')},true);

const motionIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('fz-off',!e.isIntersecting)),{rootMargin:'80px'}):null;
function watchMotion(){if(!motionIO)return;document.querySelectorAll('.fan,.showcase,.category-preview').forEach(el=>{if(!el.dataset.fzWatched){el.dataset.fzWatched='1';motionIO.observe(el)}})}
function markScrollable(){[track,$('#filters'),$('#pageNav'),stk].forEach(el=>{if(el)el.classList.toggle('fz-scrollable',el.scrollWidth>el.clientWidth+8)})}
addEventListener('resize',markScrollable);

function sync(){
  meta();syncAbout();syncCta();reveal();onScroll();watchMotion();markScrollable();window.makeChipsDraggable?.(stk,{select:true});
  if(body.classList.contains('cat-view')&&!body.classList.contains('ve'))return
  const fanCur=fanIds.map(id=>works.find(w=>w.id===id)).filter(Boolean);
  if(fanCur.length<Math.min(5,works.length)&&!fanBusy()){
    buildFan(fanCur.length?fanCur.concat(works.filter(w=>!fanIds.includes(w.id))).slice(0,5):pickFan());
  }else if(!fanBusy()&&!fanRotating){ /* niente rebuild/src nuovo durante drag, molla o rotazione */
    fan.querySelectorAll('.fan-card').forEach((c,i)=>{const w=fanCur[i],im=c.querySelector('img,video');if(!w||!im)return;const src=window.fzIsVideo?.(w.src)&&!window.fzPosterFor?.(w)?w.src+'#t=0.1':(window.fzThumbFor?window.fzThumbFor(w):w.src);if(im.getAttribute('src')!==src)im.src=src;c.setAttribute('aria-label',w.title||'Opera')});
  }
  const fIds=typeof cleanFeaturedIds==='function'?cleanFeaturedIds(siteSettings.featuredIds):null;
  const fList=fIds&&fIds.length?fIds.map(id=>works.find(w=>w.id===id)).filter(Boolean):works.slice(0,9);
  const fSig=fList.map(w=>w.id+w.src).join('|');
  if(fSig!==featSig){featSig=fSig;buildFeat(fList)}
  window.applyDomOverrides?.();
}
const g=$('#grid');if(g)new MutationObserver(sync).observe(g,{childList:true});
addEventListener('hashchange',()=>setTimeout(sync,0));
const _ap=window.applySiteSettings;if(typeof _ap==='function')window.applySiteSettings=function(){_ap.apply(this,arguments);syncAbout();syncCta();sync()};
sync();
})();

/* --- Unsaved dot + autodraft + aria sweep --- */
(function(){
  const KEY='fz.draft.v1';
  let saved=null,asked=false;
  const snap=()=>{try{return JSON.stringify(siteSettings)}catch{return null}};
  const dot=document.createElement('span');dot.className='fz-unsaved-dot';dot.hidden=true;dot.title='Modifiche non salvate';
  document.getElementById('manageToggle')?.appendChild(dot);
  function setDirty(d){dot.hidden=!d;document.querySelectorAll('.ve-b.pri').forEach(b=>b.classList.toggle('fz-dirty',d))}
  setTimeout(()=>{saved=snap()},2500);
  setInterval(()=>{
    if(typeof canEdit!=='function'||!canEdit()||saved===null)return;
    const cur=snap();if(!cur)return;
    if(cur!==saved){setDirty(true);try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),s:JSON.parse(cur)}))}catch{}}
  },1200);
  const clear=()=>{saved=snap();setDirty(false);try{localStorage.removeItem(KEY)}catch{}};
  const obs=new MutationObserver(()=>{
    const t=[document.getElementById('editorStatus')?.textContent||'',document.getElementById('ve-msg')?.textContent||''].join(' ');
    if(/salvat|aggiornat/i.test(t)&&!/non riuscit|ricordati/i.test(t))clear();
  });
  ['editorStatus','ve-msg'].forEach(id=>{const el=document.getElementById(id);if(el)obs.observe(el,{childList:true,characterData:true,subtree:true})});
  setInterval(()=>{
    if(asked||typeof canEdit!=='function'||!canEdit())return;
    let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch{}
    if(!d||!d.s)return;
    asked=true;
    if(JSON.stringify(d.s)===snap()){localStorage.removeItem(KEY);return}
    if(confirm('È stata trovata una bozza non salvata. Vuoi ripristinarla?')){
      window.fzHydrateSettings?.(d.s);saved=null;setTimeout(()=>{saved='__draft__';setDirty(true)},300);
    }else localStorage.removeItem(KEY);
  },2000);
  document.querySelectorAll('button:not([aria-label])').forEach(b=>{
    const t=(b.textContent||'').trim();if(!t&&b.title)b.setAttribute('aria-label',b.title);
  });
})();

/* --- Retino manga: parallasse lenta + traccia d'inchiostro --- */
(function(){
  const body=document.body;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* Parallasse: --ht scorre col modulo del passo retino (18px), niente salti */
  if(!reduce){
    let tick=false;
    const upd=()=>{tick=false;body.style.setProperty('--ht',(-((scrollY*.35)%18)).toFixed(2)+'px')};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
    upd();
  }
  if(reduce)return;
  /* Niente effetto cursore: solo rilevamento mouse vero per gli hover
     (iPad+mouse puo' non dichiarare pointer:fine). Touch: niente. */
  addEventListener('pointermove',e=>{if(e.pointerType!=='touch')body.classList.add('has-mouse')},{passive:true});
})();
