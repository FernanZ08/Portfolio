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
  thm.textContent=t==='light'?'☾':'☀';thm.setAttribute('aria-label',t==='light'?'Tema scuro':'Tema chiaro');
  $('meta[name=theme-color]')?.setAttribute('content',t==='light'?'#f6f1e7':'#121110');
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

let fanSig='',featSig='';
const siteTitleEl=$('#siteTitle'),fan=mk('div','fan','fan');fan.hidden=true;siteTitleEl?.after(fan);
const DEF_WORDS=['IMMAGINI','Personaggi','STORIE','Nature morte','SKETCH','MOSTRI'];
const heroWordsList=()=>{const raw=typeof siteSettings!=='undefined'?siteSettings.heroWords:'';const list=String(raw||'').split(/[,\n]/).map(x=>x.trim()).filter(Boolean).slice(0,12);return list.length?list:DEF_WORDS};
const wl=mk('div','wl','wl');wl.innerHTML='<span class="wl-prefix"></span><span class="w"></span>';fan.after(wl);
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
function buildFan(list){
  fan.textContent='';fan.hidden=!list.length;
  list.forEach((w,i)=>{
    const b=mk('button','fan-card');b.type='button';b.setAttribute('aria-label',w.title||'Opera');b.dataset.workId=w.id;
    b.style.cssText=`--r:${ROT[i%5]}deg;--ty:${TY[i%5]}px;--d:${DEP[i%5]};--i:${i};z-index:${5-Math.abs(i-2)}`;
    const im=new Image();window.fzFadeImg?.(im);window.fzImgPrio?.(im,i===Math.floor(list.length/2)?'high':'low');im.src=(window.fzThumbFor?window.fzThumbFor(w):w.src);im.onerror=()=>{if(im.src!==w.src)im.src=w.src};im.alt=w.title||'';im.draggable=false;b.append(im);
    b.onclick=()=>{if(body.classList.contains('ve'))return;const ri=works.findIndex(x=>x.id===b.dataset.workId);if(ri>=0)openLb(ri)};
    fan.append(b);
  });
  window.applyDomOverrides?.();
}
setInterval(()=>{
  if(!document.hidden&&works.length>1&&!fan.classList.contains('fz-off')&&!body.classList.contains('ve')){fan.querySelectorAll('.fan-card').forEach(c=>c.classList.add('changing'));setTimeout(()=>{const p=pickFan();fanSig=p.map(w=>w.id+w.src).join('|');buildFan(p)},220)}
},60000);

const hd=$('header');
hd?.addEventListener('pointermove',e=>{const r=hd.getBoundingClientRect();fan.style.setProperty('--mx',(((e.clientX-r.left)/r.width-.5)*2).toFixed(2));fan.style.setProperty('--my',(((e.clientY-r.top)/r.height-.5)*2).toFixed(2))});
hd?.addEventListener('pointerleave',()=>{fan.style.setProperty('--mx',0);fan.style.setProperty('--my',0)});

const feat=mk('section','feat','feat');feat.hidden=true;
feat.innerHTML='<h2 class="big">Opere in evidenza</h2><p class="feat-sub" role="img" aria-label="Una selezione di lavori"><svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 3 3 3-3 5 5"/></svg></p><div class="feat-track" id="featTrack" tabindex="0"></div><button type="button" class="feat-label" id="featLabel"></button><div class="feat-dots" id="featDots" aria-hidden="true"></div>';
$('main .wrap')?.prepend(feat);
if($('#filters')&&feat.parentNode)feat.after($('#filters'));
const track=$('#featTrack'),label=$('#featLabel'),dots=$('#featDots');let active=null,moved=0,labelTimer=0;
function featFx(){
  if(!track||!label)return;const r=track.getBoundingClientRect(),cx=r.left+r.width/2;let best=null,bd=1e9;
  track.querySelectorAll('.fi').forEach(it=>{
    const b=it.getBoundingClientRect(),d=(b.left+b.width/2-cx)/b.width,ad=Math.abs(d);
    const ve=body.classList.contains('ve');
    it.firstChild.style.transform=ve?'':`translateY(${Math.min(ad,2)*10}px) rotateY(${clamp(d,-2,2)*-34}deg) translateZ(${-Math.min(ad,3)*90}px) scale(${1-Math.min(.16,ad*.07)})`;
    it.style.opacity=ve?'':Math.max(.32,1-ad*.26);
    it.style.visibility=(!ve&&ad>3.4)?'hidden':'';
    it.style.zIndex=String(20-Math.min(19,Math.round(ad*4)));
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
let sx=0,sl=0,down=false,velX=0,lastMx=0,lastMt=0;
track?.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=track.scrollLeft;moved=0;velX=0;lastMx=e.clientX;lastMt=performance.now()});
addEventListener('pointermove',e=>{if(!down||!track)return;const now=performance.now();if(now>lastMt)velX=(e.clientX-lastMx)/(now-lastMt);lastMx=e.clientX;lastMt=now;const dx=e.clientX-sx;if(Math.abs(dx)>4){moved=Math.abs(dx);track.classList.add('drag')}if(track.classList.contains('drag'))track.scrollLeft=sl-dx});
addEventListener('pointerup',()=>{if(!down)return;down=false;
  if(track&&Math.abs(velX)>.25&&!reduce){const target=track.scrollLeft-velX*260;track.classList.remove('drag');track.scrollTo({left:target,behavior:'smooth'})}
  else track?.classList.remove('drag');
  setTimeout(()=>{moved=0},60)});

function buildFeat(list){
  if(!track)return;track.textContent='';feat.hidden=!list.length;active=null;
  list.forEach((w,fi)=>{
    const idx=works.indexOf(w),b=mk('button','fi');b.type='button';b.dataset.i=idx;b.setAttribute('aria-label',w.title||'Opera');
    const inr=mk('span','fi-in'),im=new Image();window.fzFadeImg?.(im);window.fzImgPrio?.(im,fi===Math.floor(list.length/2)?'high':(Math.abs(fi-Math.floor(list.length/2))===1?'auto':'low'));im.src=(window.fzThumbFor?window.fzThumbFor(w):w.src);im.onerror=()=>{if(im.src!==w.src)im.src=w.src};im.alt=w.title||'';inr.append(im);b.append(inr);
    b.onclick=()=>{if(!moved&&!body.classList.contains('ve'))openLb(idx)};track.append(b);
  });
  if(dots){dots.textContent='';dots.hidden=list.length<2;list.forEach(()=>dots.append(mk('span','feat-dot')))}
  requestAnimationFrame(()=>{if(track.children.length){const m=track.children[Math.floor(track.children.length/2)];track.scrollLeft=Math.max(0,m.offsetLeft+m.offsetWidth/2-track.clientWidth/2)}featFx()});
}

let cur=mk('div',null,'cur');cur.setAttribute('aria-hidden','true');cur.textContent='Apri';body.append(cur);
const hasCur=matchMedia('(hover:hover) and (pointer:fine)').matches&&!reduce;
if(hasCur){
  body.classList.add('has-cur');let cx=0,cy=0,tx=0,ty=0,on=false;
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;const t=e.target.closest?.('.card,.fan-card,.fi,.float-card');const show=Boolean(t)&&!body.classList.contains('ve')&&!t.closest?.('#manager');if(show!==on){on=show;cur.classList.toggle('on',on)}},{passive:true});
  (function loop(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;cur.style.transform=`translate3d(${cx}px,${cy}px,0)`;requestAnimationFrame(loop)})();
}
document.addEventListener('pointermove',e=>{if(reduce)return;const c=e.target.closest?.('.card');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*3).toFixed(2)+'deg');c.style.setProperty('--rx',((.5-(e.clientY-r.top)/r.height)*3).toFixed(2)+'deg')},{passive:true});
document.addEventListener('pointerleave',e=>{const c=e.target.closest?.('.card');if(!c)return;c.style.removeProperty('--rx');c.style.removeProperty('--ry')},true);

const motionIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('fz-off',!e.isIntersecting)),{rootMargin:'80px'}):null;
function watchMotion(){if(!motionIO)return;document.querySelectorAll('.fan,.showcase,.category-preview').forEach(el=>{if(!el.dataset.fzWatched){el.dataset.fzWatched='1';motionIO.observe(el)}})}
function markScrollable(){[track,$('#filters'),$('#pageNav'),stk].forEach(el=>{if(el)el.classList.toggle('fz-scrollable',el.scrollWidth>el.clientWidth+8)})}
addEventListener('resize',markScrollable);
function sync(){
  meta();syncAbout();syncCta();reveal();onScroll();watchMotion();markScrollable();window.makeChipsDraggable?.(stk,{select:true});
  if(body.classList.contains('cat-view')&&!body.classList.contains('ve')){fanSig='';featSig='';return}
  const sig=works.map(w=>w.id+w.src).join('|');
  if(sig!==fanSig){fanSig=sig;buildFan(pickFan())}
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
