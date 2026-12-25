const CONTENT_KEYS=['kicker','title','subtitle','showcaseHint','aboutTitle','aboutText','contactEmail','instagramUrl','copyright'];
const APPEARANCE_KEYS=['columns','maxWidth','bg','panel','ink','muted','accent'];
const COLOR_KEYS=['bg','panel','ink','muted','accent'];
const defaultCategories=[
  {id:'num',name:'Serie numerata',position:0,is_system:true},
  {id:'study',name:'Studio',position:1,is_system:true}
];
const defaultSiteSettings={
  kicker:'Portfolio · 2026',
  title:'Schizzi e illustrazioni\nSketch Works',
  subtitle:'Una raccolta di esercizi e creazioni basate su schizzi digitali: figure, animali, nature morte e immaginazione. In costante aggiornamento.',
  showcaseHint:'Anteprima fluttuante · Nuove opere ogni 60 secondi · Clicca un’immagine per aprirla',
  aboutTitle:'Chi sono',
  aboutText:'Scrivi qui una breve presentazione: chi sei, su cosa lavori e quali strumenti usi (ad esempio iPad + Procreate).',
  contactEmail:'Fernandozhiyu.zhu@gmail.com',
  instagramUrl:'',
  copyright:'© 2026 FernanZ · Tutti i diritti sulle opere appartengono all’autore; uso commerciale vietato.',
  heroPrefix:'Disegno',heroWords:'IMMAGINI, Personaggi, STORIE, Nature morte, SKETCH, MOSTRI',
  blocks:[],canvas:[],domOverrides:{},featuredIds:null,thumbs:{},catIntros:{},trash:[],workMeta:{},anni:{},student:{scuola:'',indirizzo:'',classe:'',pcto:''},
  carte:{size:100,glow:100,particles:true,particleCount:8,flipMs:600,pileMs:360,rarity:true,tilt:100,legendMax:0,rareMax:0},
  pageBg:{mode:'none',color:'#121110',color2:'#2a2118',angle:160,imageUrl:'',overlay:.35,size:'cover',fixed:false},
  columns:3,maxWidth:1120,bg:'#121110',panel:'#1c1a18',ink:'#e8e2d8',muted:'#9a917f',accent:'#c8a24a'
};
const COLOR_PRESETS={
  gold:{bg:'#121110',panel:'#1c1a18',ink:'#e8e2d8',muted:'#9a917f',accent:'#c8a24a'},
  editorial:{bg:'#f6f1e7',panel:'#fffdf8',ink:'#1c1a18',muted:'#6f6657',accent:'#9a7518'},
  cobalt:{bg:'#0e1318',panel:'#172029',ink:'#e6edf3',muted:'#8b9bb0',accent:'#d4a359'}
};

let siteSettings={...defaultSiteSettings};
let categories=defaultCategories.map(c=>({...c}));
let works=[];
let currentUser=null,currentRole=null;
const collapsedCatBlocks=new Set();
const selectedWorkIds=new Set();
const openWorkSettingsIds=new Set();

const SUPABASE_URL='https://zfccnysnuneccdxgonvh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_sU1t0SZggj2YNABAz28pnQ_RUNZN2qy';
const isConfigured=Boolean(SUPABASE_URL&&SUPABASE_PUBLISHABLE_KEY&&!SUPABASE_URL.includes('YOUR_PROJECT_ID'));
const supabaseClient=isConfigured&&window.supabase?window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;

const canEdit=()=>['admin','editor'].includes(currentRole);
window.canEdit=canEdit;
const isHex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const safeExternalUrl=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch{return ''}};
const cleanPageBg=v=>{
  const d=defaultSiteSettings.pageBg;if(!v||typeof v!=='object')return {...d};
  const num=(x,fb,a,b)=>{x=Number(x);return Number.isFinite(x)?Math.min(b,Math.max(a,x)):fb};
  return {mode:['none','color','gradient','image'].includes(v.mode)?v.mode:'none',
    color:isHex(v.color)?v.color:d.color,color2:isHex(v.color2)?v.color2:d.color2,
    angle:num(v.angle,d.angle,0,360),imageUrl:safeExternalUrl(v.imageUrl||''),
    overlay:num(v.overlay,d.overlay,0,.92),size:v.size==='contain'?'contain':'cover',fixed:Boolean(v.fixed)};
};
window.cleanPageBg=cleanPageBg;
const cleanFeaturedIds=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'&&x))].slice(0,24):null;
window.cleanFeaturedIds=cleanFeaturedIds;
/* Anni: raccolta indipendente e manuale
   {etichettaAnno:{scuola:[workId],fuori:[workId]}} (校内/校外).
   Vecchio formato array -> migrato in scuola. Mai riempita in automatico. */
const cleanAnniIds=ids=>Array.isArray(ids)?[...new Set(ids.filter(x=>typeof x==='string'&&x))].slice(0,300):[];
const cleanAnni=v=>{if(!v||typeof v!=='object'||Array.isArray(v))return{};const out={};
  Object.entries(v).slice(0,60).forEach(([k,val])=>{const y=String(k).trim().slice(0,40);if(!y)return;
    if(Array.isArray(val))out[y]={scuola:cleanAnniIds(val),fuori:[]};
    else if(val&&typeof val==='object'){const sc=cleanAnniIds(val.scuola);
      out[y]={scuola:sc,fuori:cleanAnniIds(val.fuori).filter(id=>!sc.includes(id))}}});
  return out};
window.cleanAnni=cleanAnni;
/* Carte (pesca): dettagli regolabili da Modifica sito > Carte.
   Valori clampati; soglie rarita' 0 = automatica (comportamento attuale). */
const cleanCarte=v=>{const d=defaultSiteSettings.carte;if(!v||typeof v!=='object'||Array.isArray(v))return {...d};
  const num=(x,fb,a,b)=>{x=Number(x);return Number.isFinite(x)?Math.min(b,Math.max(a,Math.round(x))):fb};
  const out={size:num(v.size,d.size,70,130),glow:num(v.glow,d.glow,0,200),
    particles:v.particles!==false,particleCount:num(v.particleCount,d.particleCount,0,30),
    flipMs:num(v.flipMs,d.flipMs,300,1400),pileMs:num(v.pileMs,d.pileMs,0,900),
    rarity:v.rarity!==false,tilt:num(v.tilt,d.tilt,0,200),
    legendMax:num(v.legendMax,d.legendMax,0,50),rareMax:num(v.rareMax,d.rareMax,0,50)};
  if(out.legendMax>0&&out.rareMax>0&&out.rareMax<out.legendMax)out.rareMax=out.legendMax;
  return out};
window.cleanCarte=cleanCarte;
const carteCfg=()=>cleanCarte(siteSettings.carte);
function applyPageBg(){
  const b=cleanPageBg(siteSettings.pageBg);siteSettings.pageBg=b;
  const body=document.body;if(!body)return;
  const shade=`linear-gradient(rgba(8,7,6,${b.overlay}),rgba(8,7,6,${b.overlay}))`;
  body.style.backgroundRepeat='no-repeat';
  body.style.backgroundPosition='center top';
  body.style.backgroundAttachment=b.fixed?'fixed':'scroll';
  if(b.mode==='color'){body.style.backgroundImage='none';body.style.backgroundColor=b.color}
  else if(b.mode==='gradient'){body.style.backgroundColor=b.color;body.style.backgroundImage=`linear-gradient(${b.angle}deg,${b.color},${b.color2})`;body.style.backgroundSize='cover'}
  else if(b.mode==='image'&&b.imageUrl){body.style.backgroundColor=b.color;body.style.backgroundImage=`${shade},url("${b.imageUrl.replace(/"/g,'%22')}")`;body.style.backgroundSize=b.size==='contain'?'contain':'cover'}
  else{body.style.backgroundImage='';body.style.backgroundColor='';body.style.backgroundSize='';body.style.backgroundAttachment=''}
}
const workCategoryId=w=>w.category||(w.tag==='Study'?'study':'num');
/* Miniature: thumb salvata se c'è, altrimenti proxy weserv 512w WebP (stesso URL ovunque = cache condivisa). Originale solo in lightbox/PDF. */
const fzWeserv=(src,w=512)=>typeof src==='string'&&/^https?:\/\//i.test(src)&&!src.includes('images.weserv.nl')?`https://images.weserv.nl/?url=${encodeURIComponent(src)}&w=${w}&output=webp&q=80`:src;
/* Video: mai weserv, mai in un <img>. Poster = miniatura salvata all'upload
   (primo fotogramma); senza poster si usa un <video preload=metadata>. */
const FZ_VIDEO_RE=/\.(mp4|webm|mov|m4v|ogg|3gp)(\?|#|$)/i;
const isVideoSrc=src=>typeof src==='string'&&FZ_VIDEO_RE.test(src);
const FZ_VIDEO_ACCEPT='image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif,video/*,.mov,.m4v,.mp4,.webm,.3gp';
const isVideoFile=f=>Boolean(f)&&((f.type||'').startsWith('video/')||/\.(mp4|webm|mov|m4v|ogg|3gp)$/i.test(f.name||''));
const isMediaFile=f=>Boolean(f)&&(['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif'].includes(f.type)||/\.(heic|heif)$/i.test(f.name||'')||isVideoFile(f));
const FZ_VIDEO_PLACEHOLDER='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640"><rect width="100%" height="100%" fill="#1c1a18"/><circle cx="256" cy="320" r="54" fill="none" stroke="#c8a24a" stroke-width="4"/><path d="M238 288 L292 320 L238 352 Z" fill="#c8a24a"/></svg>');
const thumbSrc=src=>(siteSettings.thumbs&&siteSettings.thumbs[src])||(isVideoSrc(src)?FZ_VIDEO_PLACEHOLDER:fzWeserv(src));
const thumbFor=w=>thumbSrc(w.src);
const posterFor=w=>(siteSettings.thumbs&&siteSettings.thumbs[w.src])||'';
const largeFor=w=>isVideoSrc(w.src)?w.src:fzWeserv(w.src,1600);
window.fzThumbFor=thumbFor;window.fzThumbSrc=thumbSrc;window.fzLargeFor=largeFor;
window.fzIsVideo=isVideoSrc;window.fzPosterFor=posterFor;

/* --- Colore dominante per opera: campiona la miniatura su canvas (peso alla
   saturazione, cosi' il rosso di Apple vince sul bianco/nero), cache in
   localStorage. Guida alone lightbox, accento titolo e glow hover card. --- */
const FZ_DOM_KEY='fz-dom-colors-v1';
let fzDomCache={};try{fzDomCache=JSON.parse(localStorage.getItem(FZ_DOM_KEY)||'{}')||{}}catch(e){fzDomCache={}}
const fzDomPending=new Map();
function fzDomSave(){try{const k=Object.keys(fzDomCache);if(k.length>240)k.slice(0,k.length-240).forEach(x=>delete fzDomCache[x]);localStorage.setItem(FZ_DOM_KEY,JSON.stringify(fzDomCache))}catch(e){}}
function fzDomNormalize(r,g,b){
  r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
  let h=0;if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}
  let l=(mx+mn)/2,sat=d?d/(1-Math.abs(2*l-1)||1):0;
  sat=Math.min(.85,Math.max(.45,sat));l=Math.min(.62,Math.max(.42,l));
  const c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return rgb.map(v=>Math.round((v+m)*255));
}
function fzDomColor(w,cb,prio){
  if(!w||!w.src){cb(null);return}
  const hit=fzDomCache[w.src];
  if(hit){cb(hit);return}
  if(fzDomPending.has(w.src)){fzDomPending.get(w.src).push(cb);return}
  const src=isVideoSrc(w.src)?posterFor(w):thumbSrc(w.src);
  if(!src||src.startsWith('data:')){cb(null);return}
  fzDomPending.set(w.src,[cb]);
  const done=col=>{
    const cbs=fzDomPending.get(w.src)||[];fzDomPending.delete(w.src);
    if(col){fzDomCache[w.src]=col;fzDomSave()}
    cbs.forEach(f=>{try{f(col)}catch(e){}});
  };
  const im=new Image();im.crossOrigin='anonymous';im.decoding='async';im.fetchPriority=prio||'low';
  im.onload=()=>{
    try{
      const N=40,cv=document.createElement('canvas');cv.width=N;cv.height=N;
      const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,N,N);
      const px=cx.getImageData(0,0,N,N).data,buckets=new Map();
      for(let i=0;i<px.length;i+=4){
        const r=px[i],g=px[i+1],b=px[i+2];if(px[i+3]<128)continue;
        const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
        const lum=(r+g+b)/765;
        /* neutri (carta bianca, fondi neri) pesano poco: vince il colore firma */
        const weight=.12+Math.pow(sat,1.6)*2.2*(lum<.06||lum>.96?.25:1);
        const key=(r>>5)+'-'+(g>>5)+'-'+(b>>5);
        const bk=buckets.get(key)||{r:0,g:0,b:0,w:0};
        bk.r+=r*weight;bk.g+=g*weight;bk.b+=b*weight;bk.w+=weight;buckets.set(key,bk);
      }
      let best=null;buckets.forEach(bk=>{if(!best||bk.w>best.w)best=bk});
      done(best?fzDomNormalize(best.r/best.w,best.g/best.w,best.b/best.w):null);
    }catch(e){done(null)} /* CORS negato: resta l'oro di default */
  };
  im.onerror=()=>done(null);
  im.src=src;
}
function fzDomApply(el,w){
  if(!el||!w)return;
  fzDomColor(w,col=>{
    if(!col||!el.isConnected)return;
    el.style.setProperty('--wr',col[0]);el.style.setProperty('--wg',col[1]);el.style.setProperty('--wb',col[2]);
    el.classList.add('dom-on');
  });
}
/* Card: campiona solo quando entra in viewport (niente raffica al load) */
const fzDomIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){fzDomIO.unobserve(e.target);fzDomApply(e.target,e.target.__fzWork)}
}),{rootMargin:'120px'}):null;
function fzDomWatch(el,w){
  if(!el||!w)return;el.__fzWork=w;
  if(fzDomCache[w.src])fzDomApply(el,w);
  else if(fzDomIO)fzDomIO.observe(el);
  else fzDomApply(el,w);
}
window.fzDomWatch=fzDomWatch;window.fzDomColor=fzDomColor;
/* Colore gia' noto (cache localStorage/memoria): sincrono, per alone
   lightbox presente dal primo fotogramma. */
const fzDomCached=w=>(w&&fzDomCache[w.src])||null;
window.fzDomCached=fzDomCached;
/* Precalcola i colori mancanti in idle, uno alla volta (miniature di
   solito gia' in cache browser): aprire un'opera non deve aspettare
   download+canvas. Data-saver: niente precalcolo. */
let fzDomPreBusy=false;
function fzDomPrecompute(list){
  if(fzDomPreBusy||!Array.isArray(list))return;
  if(navigator.connection&&navigator.connection.saveData)return;
  const queue=list.filter(w=>w&&w.src&&!fzDomCache[w.src]&&!fzDomPending.has(w.src));
  if(!queue.length)return;fzDomPreBusy=true;
  const idle=fn=>{if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:900});else setTimeout(fn,80)};
  const step=()=>{const w=queue.shift();if(!w){fzDomPreBusy=false;return}
    if(fzDomCache[w.src]){idle(step);return}
    fzDomColor(w,()=>idle(step));};
  idle(step);
}
window.fzDomPrecompute=fzDomPrecompute;
/* Orizzontali: marca la card appena note le dimensioni reali */
document.addEventListener('load',e=>{const t=e.target;if(t.tagName!=='IMG'||!t.naturalWidth)return;const host=t.closest?.('.card,.fan-card,.fi,.float-card,.percorso-card');if(host){const land=t.naturalWidth>t.naturalHeight*1.08;host.classList.toggle('is-land',land);if(land){host.style.setProperty('--ar',(t.naturalWidth/t.naturalHeight).toFixed(3))}}},true);
document.addEventListener('loadedmetadata',e=>{const t=e.target;if(t.tagName!=='VIDEO'||!t.videoWidth)return;const host=t.closest?.('.card,.fan-card,.fi,.float-card,.percorso-card');if(host){const land=t.videoWidth>t.videoHeight*1.08;host.classList.toggle('is-land',land);if(land){host.style.setProperty('--ar',(t.videoWidth/t.videoHeight).toFixed(3))}}},true);
/* Elemento anteprima opera: poster img, oppure <video> muto col primo frame */
function fzMediaEl(w){
  if(isVideoSrc(w.src)&&!posterFor(w)){
    const v=document.createElement('video');v.src=w.src+'#t=0.1';v.muted=true;v.playsInline=true;v.preload='metadata';
    v.setAttribute('aria-label',w.title||'Video');v.classList.add('fz-img','loaded');return v;
  }
  const img=fzImgPrio(fzFadeImg(document.createElement('img')),'low');img.decoding='async';img.src=thumbFor(w);img.alt=w.title||'';if(img.decode)img.decode().catch(()=>{});
  img.onerror=()=>{if(!isVideoSrc(w.src)&&img.src!==w.src)img.src=w.src};
  return img;
}
window.fzMediaEl=fzMediaEl;
function fzVideoBadge(host,w){
  if(!isVideoSrc(w.src)||host.querySelector?.('.fz-vbadge'))return;
  const b=document.createElement('span');b.className='fz-vbadge';b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span class="fz-vdur"></span>';
  host.appendChild(b);
  const probe=document.createElement('video');probe.preload='metadata';probe.muted=true;probe.src=w.src;
  probe.addEventListener('loadedmetadata',()=>{const d=probe.duration;if(Number.isFinite(d)&&d>0){const m=Math.floor(d/60),s=Math.round(d%60);b.querySelector('.fz-vdur').textContent=m+':'+String(s).padStart(2,'0')}probe.removeAttribute('src');probe.load()},{once:true});
}
window.fzVideoBadge=fzVideoBadge;
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.src.includes('images.weserv.nl')&&!t.dataset.fzFb){t.dataset.fzFb='1';try{const o=new URL(t.src).searchParams.get('url');if(o)t.src=o}catch{}}},true);
const fzFadeImg=img=>{img.classList.add('fz-img');const done=()=>img.classList.add('loaded');img.addEventListener('load',done);if(img.complete&&img.naturalWidth)done();return img};
window.fzFadeImg=fzFadeImg;
const fzImgPrio=(img,mode)=>{img.decoding='async';if(mode==='high'){img.loading='eager';img.fetchPriority='high'}else if(mode==='eager'){img.loading='eager';img.fetchPriority='auto'}else{img.loading='lazy';img.fetchPriority=mode==='auto'?'auto':'low'}return img};
window.fzImgPrio=fzImgPrio;
const numberFromTag=tag=>{const m=String(tag||'').match(/^#(\d+)$/);return m?Number(m[1]):null};
const blockId=()=>crypto.randomUUID();
const fzCacheSettings=v=>{try{localStorage.setItem('fz.site.v1',JSON.stringify(v))}catch{}};
const fzCacheWorks=()=>{if(window.fzLive)try{localStorage.setItem('fz.works.v1',JSON.stringify({c:categories,w:works}))}catch{}};
/* --- Rendering visitatore (canvas libero + override DOM) ---
   Estratto dall'editor visuale: così visual-editor.js si carica solo
   dopo il login con permessi, ma i visitatori vedono comunque
   elementi liberi, spostamenti, stili e nascondimenti salvati. */
const fzNum=(v,d,a,b)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const fzStr=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const fzSafe=v=>typeof v==='string'&&/^https?:\/\//i.test(v)?v.slice(0,1000):'';
window.cleanCanvas=arr=>(Array.isArray(arr)?arr:[]).slice(0,200).map(o=>{
  if(!o||typeof o!=='object'||!['text','img','video','shape','btn'].includes(o.t))return null;
  return {id:fzStr(o.id,40)||('c'+crypto.randomUUID().slice(0,8)),t:o.t,x:fzNum(o.x,40,-2000,4000),y:fzNum(o.y,40,0,20000),w:fzNum(o.w,320,16,4000),h:fzNum(o.h,180,16,4000),r:fzNum(o.r,0,-180,180),o:fzNum(o.o,1,.05,1),text:fzStr(o.text,2000),fs:fzNum(o.fs,28,8,200),c:isHex(o.c)?o.c:'#e8e2d8',bg:isHex(o.bg)?o.bg:'#c8a24a',src:fzSafe(o.src),url:fzSafe(o.url),shape:o.shape==='circle'?'circle':'rect',rad:fzNum(o.rad,0,0,200),locked:Boolean(o.locked),hidden:Boolean(o.hidden)};
}).filter(Boolean);
window.cleanDomOverrides=map=>{
  if(!map||typeof map!=='object')return {};
  const out={};
  Object.entries(map).slice(0,260).forEach(([k,v])=>{
    if(!v||typeof v!=='object')return;
    out[fzStr(k,100)]={
      text:typeof v.text==='string'?v.text.slice(0,2000):undefined,
      href:typeof v.href==='string'?v.href.slice(0,1000):undefined,
      fs:v.fs!==undefined&&v.fs!==''?fzNum(v.fs,0,8,240):undefined,
      c:isHex(v.c)?v.c:'',dx:fzNum(v.dx,0,-1200,1200),dy:fzNum(v.dy,0,-1200,1200),
      zIndex:v.zIndex!==undefined&&v.zIndex!==''?fzNum(v.zIndex,0,-50,200):undefined,
      order:v.order!==undefined&&v.order!==''?fzNum(v.order,0,-50,200):undefined,
      hidden:Boolean(v.hidden),locked:Boolean(v.locked),
      bg:isHex(v.bg)?v.bg:'',bgAlpha:v.bgAlpha!==undefined&&v.bgAlpha!==''?fzNum(v.bgAlpha,1,0,1):undefined,
      rad:v.rad!==undefined&&v.rad!==''?fzNum(v.rad,0,0,120):undefined,
      pad:v.pad!==undefined&&v.pad!==''?fzNum(v.pad,0,0,160):undefined,
      op:v.op!==undefined&&v.op!==''?fzNum(v.op,1,.05,1):undefined,
      scale:v.scale!==undefined&&v.scale!==''?fzNum(v.scale,1,.3,3):undefined,
      borderC:isHex(v.borderC)?v.borderC:'',
      borderW:v.borderW!==undefined&&v.borderW!==''?fzNum(v.borderW,0,0,24):undefined
    };
  });
  return out;
};
const cleanTrash=v=>(Array.isArray(v)?v:[]).filter(e=>e&&typeof e==='object'&&e.work&&typeof e.work.id==='string'&&typeof e.work.src==='string')
  .slice(0,100).map(e=>({work:{...e.work},deletedAt:typeof e.deletedAt==='string'?e.deletedAt:''}));

/* --- Maturità: processo, riflessione, anno, studente (settings JSON) --- */
const cleanWorkMeta=v=>{
  const out={};if(!v||typeof v!=='object')return out;
  Object.entries(v).slice(0,300).forEach(([id,m])=>{
    if(!m||typeof m!=='object'||typeof id!=='string')return;
    const proc=(Array.isArray(m.process)?m.process:[]).filter(p=>p&&typeof p.src==='string'&&/^https?:\/\//i.test(p.src))
      .slice(0,24).map(p=>({src:p.src.slice(0,1000),caption:typeof p.caption==='string'?p.caption.slice(0,200):''}));
    const r=(m.riflessione&&typeof m.riflessione==='object')?m.riflessione:{};
    const hot=(Array.isArray(m.hotspots)?m.hotspots:[]).filter(h=>h&&isFinite(h.x)&&isFinite(h.y)).slice(0,12)
      .map(h=>({x:Math.min(1,Math.max(0,+h.x)),y:Math.min(1,Math.max(0,+h.y)),note:String(h.note||'').slice(0,240)}));
    const meta={process:proc,hotspots:hot,anno:typeof m.anno==='string'?m.anno.slice(0,30):'',
      riflessione:{ispirazione:String(r.ispirazione||'').slice(0,1500),tecnica:String(r.tecnica||'').slice(0,1500),imparato:String(r.imparato||'').slice(0,1500)}};
    if(proc.length||hot.length||meta.anno||meta.riflessione.ispirazione||meta.riflessione.tecnica||meta.riflessione.imparato)out[id]=meta;
  });
  return out;
};
const cleanStudent=v=>{const s=(v&&typeof v==='object')?v:{};
  return {scuola:String(s.scuola||'').slice(0,160),indirizzo:String(s.indirizzo||'').slice(0,160),
    classe:String(s.classe||'').slice(0,60),pcto:String(s.pcto||'').slice(0,3000)}};
const metaFor=w=>{const m=(siteSettings.workMeta||{})[w.id];return m?{hotspots:[],...m}:{process:[],hotspots:[],anno:'',riflessione:{ispirazione:'',tecnica:'',imparato:''}}};
const riflessioneParts=w=>{const r=metaFor(w).riflessione||{};
  return [['Ispirazione',r.ispirazione],['Tecnica',r.tecnica],['Cosa ho imparato',r.imparato]].filter(([,t])=>t&&t.trim())};
async function saveWorkMeta(workId,meta,msg){
  const all={...(siteSettings.workMeta||{})};
  if(meta)all[workId]=meta;else delete all[workId];
  siteSettings.workMeta=cleanWorkMeta(all);
  return persistSitePayload({...siteSettings,workMeta:siteSettings.workMeta},msg||'Processo e riflessione salvati.');
}
const FZ_DOM_TARGETS=[
  ['siteKicker','#siteKicker'],['siteTitle','#siteTitle'],['siteSubtitle','#siteSubtitle'],
  ['heroFan','#fan'],['heroWords','#wl'],['showcaseHint','#showcaseHint'],
  ['footerAboutTitle','#footerAboutTitle'],['footerAboutText','#footerAboutText'],
  ['contactEmail','#contactEmail',1],['instagramLink','#instagramLink',1],
  ['copyrightText','#copyrightText'],['ctaMail','#ctaMail',1],
  ['ctaEmailTxt','#ctaEmailTxt',1],['ctaIg','#ctaIg',1],['featTitle','#feat .big']
];
function fzDomRegistry(){
  const list=[],seen=new Set();
  const push=(key,el,isLink)=>{if(el&&!seen.has(key)){seen.add(key);list.push({key,el,isLink:Boolean(isLink)})}};
  FZ_DOM_TARGETS.forEach(([k,sel,l])=>push(k,document.querySelector(sel),l));
  push('panelHero',document.querySelector('header .wrap'));
  push('panelShowcase',document.querySelector('.showcase'));
  push('panelFeatured',document.getElementById('feat'));
  push('panelFilters',document.getElementById('filters'));
  push('panelToolbar',document.querySelector('.gallery-toolbar'));
  push('panelAbout',document.querySelector('.about'));
  push('panelCta',document.querySelector('.cta'));
  push('panelFooter',document.querySelector('footer'));
  document.querySelectorAll('.category-preview,.category-gallery').forEach((sec,i)=>push('catSection_'+i,sec));
  document.querySelectorAll('.custom-block').forEach((sec,i)=>push('blockSection_'+i,sec));
  document.querySelectorAll('.category-preview h2,.category-gallery h2').forEach((h,i)=>push('catHeading_'+i,h));
  document.querySelectorAll('.float-card').forEach((fc,i)=>push('floatCard_'+i,fc));
  document.querySelectorAll('.fan-card').forEach((fn,i)=>push('fanCard_'+i,fn));
  document.querySelectorAll('.fi').forEach((fi,i)=>push('featItem_'+i,fi));
  document.querySelectorAll('.card').forEach((c,i)=>push('workCard_'+i,c));
  document.querySelectorAll('.custom-block,.custom-block h2,.custom-block p,.custom-block .block-button').forEach((n,i)=>push('blockNode_'+i,n,n.tagName==='A'));
  return list;
}
function fzApplySingleOverride(el,key,isLink){
  if(!el)return;
  el.dataset.veItem=key;
  const ov=(siteSettings.domOverrides||{})[key];
  el.classList.toggle('ve-dom-hidden',Boolean(ov?.hidden));
  el.style.display=ov?.hidden?'none':'';
  if(ov){
    if(typeof ov.text==='string'&&!key.startsWith('hero')&&!key.startsWith('workCard_')&&!key.startsWith('floatCard_')&&!key.startsWith('fanCard_')&&!key.startsWith('featItem_'))el.textContent=ov.text;
    if(isLink&&typeof ov.href==='string'&&ov.href.trim()&&(/^mailto:/i.test(ov.href.trim())||fzSafe(ov.href.trim())))el.setAttribute('href',ov.href.trim());
    el.style.fontSize=ov.fs?ov.fs+'px':'';
    el.style.color=ov.c||'';
    if(ov.bg){const a=ov.bgAlpha===undefined?1:ov.bgAlpha;const n=parseInt(ov.bg.slice(1),16);
      el.style.backgroundColor=`rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`}
    else el.style.backgroundColor='';
    el.style.borderRadius=ov.rad!==undefined?ov.rad+'px':'';
    el.style.padding=ov.pad!==undefined?ov.pad+'px':'';
    el.style.opacity=ov.op!==undefined?String(ov.op):'';
    el.style.border=ov.borderW?`${ov.borderW}px solid ${ov.borderC||'#c8a24a'}`:'';
    el.classList.toggle('ve-locked',Boolean(ov.locked));
    const sc=ov.scale&&ov.scale!==1?` scale(${ov.scale})`:'';
    const tr=((ov.dx||ov.dy)?`translate(${ov.dx||0}px,${ov.dy||0}px)`:'')+sc;
    if(key.startsWith('floatCard_')||key.startsWith('fanCard_')){el.style.translate=(ov.dx||ov.dy)?`${ov.dx||0}px ${ov.dy||0}px`:'';el.style.scale=ov.scale&&ov.scale!==1?String(ov.scale):''}
    else el.style.transform=tr;
    el.style.zIndex=ov.zIndex!==undefined&&ov.zIndex!==''?String(ov.zIndex):'';
    el.style.order=ov.order!==undefined&&ov.order!==''?String(ov.order):'';
  }else{
    el.style.fontSize='';el.style.color='';el.style.transform='';el.style.zIndex='';el.style.order='';
    el.style.backgroundColor='';el.style.borderRadius='';el.style.padding='';el.style.opacity='';el.style.border='';
    el.classList.remove('ve-locked');
    if(key.startsWith('floatCard_')||key.startsWith('fanCard_')){el.style.translate='';el.style.scale=''}
  }
}
let fzCvLayer=null,fzCvSig='';
function fzRenderVisitorCanvas(){
  if(window.__fzVeLoaded)return; /* l'editor, una volta caricato, renderizza lui */
  if(!fzCvLayer){fzCvLayer=document.getElementById('cv')||document.createElement('div');fzCvLayer.id='cv';if(!fzCvLayer.isConnected)document.body.append(fzCvLayer)}
  const items=siteSettings.canvas||[];
  const sig=JSON.stringify(items)+'|'+document.documentElement.clientWidth;
  if(sig===fzCvSig)return;fzCvSig=sig;
  const k=document.documentElement.clientWidth/1200;
  fzCvLayer.textContent='';
  items.forEach((o,i)=>{
    if(o.hidden)return;
    const linked=o.t==='btn'&&fzSafe(o.url);
    const e=document.createElement(linked?'a':'div');
    e.className='ci ci-'+o.t;e.dataset.id=o.id;
    if(linked){e.href=fzSafe(o.url);e.target='_blank';e.rel='noopener noreferrer'}
    if(o.t==='text'||o.t==='btn'){const tx=document.createElement('span');tx.className='tx';tx.textContent=o.text;e.append(tx)}
    if(o.t==='img'&&fzSafe(o.src)){const im=new Image();im.src=o.src;im.alt=o.text||'';im.draggable=false;im.decoding='async';im.loading='lazy';e.append(im)}
    if(o.t==='video'&&fzSafe(o.src)){const v=document.createElement('video');v.src=o.src;v.controls=true;v.playsInline=true;v.preload='metadata';if(o.text)v.setAttribute('aria-label',o.text);e.append(v)}
    const st=e.style;
    st.left=o.x*k+'px';st.top=o.y*k+'px';st.width=o.w*k+'px';st.height=o.t==='text'?'auto':o.h*k+'px';
    st.zIndex=i+300;st.opacity=o.o;st.transform=`rotate(${o.r}deg)`;st.fontSize=o.fs*k+'px';st.color=o.c;
    st.background=(o.t==='shape'||o.t==='btn')?o.bg:'';
    st.borderRadius=(o.t==='shape'&&o.shape==='circle')?'50%':o.rad*k+'px';
    fzCvLayer.append(e);
  });
  const b=[...fzCvLayer.children].reduce((m,e)=>Math.max(m,e.offsetTop+e.offsetHeight),0);
  fzCvLayer.style.height=(b?b:0)+'px';
  document.body.style.minHeight=b?b+40+'px':'';
}
window.applyDomOverrides=()=>{fzRenderVisitorCanvas();if(!window.__fzVeLoaded)fzDomRegistry().forEach(d=>fzApplySingleOverride(d.el,d.key,d.isLink))};
let fzVePromise=null;
function ensureVisualEditor(){
  if(window.__fzVeLoaded)return Promise.resolve(true);
  if(!fzVePromise)fzVePromise=new Promise(res=>{
    const sc=document.createElement('script');
    sc.src='js/visual-editor.js?v=20261225o';
    sc.onload=()=>res(true);
    sc.onerror=()=>{fzVePromise=null;res(false)};
    document.body.appendChild(sc);
  });
  return fzVePromise;
}
window.fzEnsureVisualEditor=ensureVisualEditor;
let fzResizeT=null;
addEventListener('resize',()=>{clearTimeout(fzResizeT);fzResizeT=setTimeout(()=>{fzCvSig='';fzRenderVisitorCanvas()},160)});


function cleanBlock(b){
  return {
    id:typeof b.id==='string'?b.id:blockId(),
    type:['text','image','video','button','link'].includes(b.type)?b.type:'text',
    title:typeof b.title==='string'?b.title:'',
    body:typeof b.body==='string'?b.body:'',
    imageUrl:typeof b.imageUrl==='string'?b.imageUrl:'',
    videoUrl:typeof b.videoUrl==='string'?b.videoUrl:'',
    embedUrl:typeof b.embedUrl==='string'?b.embedUrl:'',
    buttonLabel:typeof b.buttonLabel==='string'?b.buttonLabel:'',
    buttonUrl:typeof b.buttonUrl==='string'?b.buttonUrl:'',
    layout:['right','left','reverse'].includes(b.layout)?b.layout:'right',
    visible:b.visible!==false,
    page:Boolean(b.page)
  };
}

function safeVideoUrl(v){
  try{
    const u=new URL(v);
    if(u.hostname==='youtu.be')return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
    if(u.hostname.includes('youtube.com')){const id=u.searchParams.get('v');return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`:''}
    if(u.hostname.includes('vimeo.com')){const id=u.pathname.split('/').filter(Boolean).pop();return id&&/^\d+$/.test(id)?`https://player.vimeo.com/video/${encodeURIComponent(id)}`:''}
  }catch{}
  return '';
}

/* --- Galleria, Ricerca & Filtri --- */
const grid=document.getElementById('grid');
const floatStage=document.getElementById('floatStage');
const floatCards=[];
const floatPositions=[
  {left:'15%',top:'16%',x:'-22px',y:'24px',rotation:'-13deg',endRotation:'-3deg',duration:'5.8s',delay:'-1.2s'},
  {left:'33%',top:'43%',x:'18px',y:'-28px',rotation:'8deg',endRotation:'-4deg',duration:'6.7s',delay:'-3s'},
  {left:'53%',top:'20%',x:'-16px',y:'32px',rotation:'-7deg',endRotation:'5deg',duration:'7.2s',delay:'-2.1s'},
  {left:'66%',top:'40%',x:'20px',y:'-20px',rotation:'11deg',endRotation:'-1deg',duration:'6.2s',delay:'-4.4s'}
];

setInterval(()=>{
  if(document.hidden||!works.length||document.body.classList.contains('ve'))return;
  floatCards.forEach((card,slot)=>{
    if(card.closest('.fz-off'))return;
    const catWorks=works.filter(w=>workCategoryId(w)===card.dataset.category);
    if(!catWorks.length)return;
    const i=catWorks.findIndex(w=>w.id===card.dataset.workId);
    const w=catWorks[(i<0?slot:i+1)%catWorks.length];
    card.classList.add('changing');
    setTimeout(()=>{
      const img=card.querySelector('img');
      img.src=thumbFor(w);img.alt=w.title;
      card.dataset.workId=w.id;card.dataset.workIndex=works.indexOf(w);
      card.setAttribute('aria-label',`Open ${w.title}`);
      card.classList.remove('changing');
    },0);
  });
},60000);

function syncGalleryTagFilter(){
  const sel=document.getElementById('galleryTagFilter');
  if(!sel)return;
  const curVal=sel.value;
  const tags=[...new Set(works.map(w=>(w.note_tag||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b));
  sel.replaceChildren();
  sel.add(new Option('Tutti i tag / strumenti',''));
  tags.forEach(t=>sel.add(new Option(t,t)));
  if(tags.includes(curVal))sel.value=curVal;
}

let currentCatView=null,currentPageView=null,currentAnniView=false;
function catFromHash(){const m=location.hash.match(/^#categoria\/(.+)$/);if(!m)return null;const id=decodeURIComponent(m[1]);return categories.some(c=>c.id===id)?id:null}
function operaFromHash(){const m=location.hash.match(/^#opera\/(.+)$/);return m?decodeURIComponent(m[1]):null}
function pageFromHash(){const m=location.hash.match(/^#pagina\/(.+)$/);if(!m)return null;const id=decodeURIComponent(m[1]);return (siteSettings.blocks||[]).some(b=>b.page&&b.id===id&&b.visible!==false)?id:null}
function anniFromHash(){const m=location.hash.match(/^#anni(?:\/(.+))?$/);if(!m)return false;if(m[1]){try{anniSelYear=decodeURIComponent(m[1])}catch(e){}}return true}
function applyCatView(){
  document.body.classList.toggle('cat-view',Boolean(currentCatView));
  document.body.classList.toggle('page-view',Boolean(currentPageView));
  document.body.classList.toggle('anni-view',Boolean(currentAnniView));
  const abar=document.getElementById('anniViewBar');if(abar)abar.hidden=!currentAnniView;
  const aview=document.getElementById('anniView');if(aview)aview.hidden=!currentAnniView;
  const atg=document.getElementById('anniToggle');
  if(atg){atg.setAttribute('aria-label',currentAnniView?'Torna alla home':'Apri anni');atg.title=currentAnniView?'Home':'Anni';atg.setAttribute('aria-expanded',String(Boolean(currentAnniView)))}
  const st=document.getElementById('siteTitle'),inSub=Boolean(currentCatView||currentPageView||currentAnniView);
  if(st){st.classList.toggle('is-home-link',inSub);if(inSub){st.setAttribute('role','button');st.tabIndex=0;st.title='Home'}else{st.removeAttribute('role');st.removeAttribute('tabindex');st.removeAttribute('title')}}
  const bar=document.getElementById('catViewBar');
  if(bar){bar.hidden=!currentCatView;const c=categories.find(x=>x.id===currentCatView);document.getElementById('catViewTitle').textContent=c?c.name:''}
  const pbar=document.getElementById('pageViewBar');
  if(pbar){pbar.hidden=!currentPageView;const b=(siteSettings.blocks||[]).find(x=>x.id===currentPageView);document.getElementById('pageViewTitle').textContent=b?(b.title||'Pagina'):''}
  const pv=document.getElementById('pageView');if(pv)pv.hidden=!currentPageView&&!document.body.classList.contains('ve');
  document.querySelectorAll('#filters button').forEach(x=>x.classList.toggle('on',x.dataset.f===(currentCatView||'all')));
  document.querySelectorAll('#pageNav button').forEach(x=>x.classList.toggle('on',x.dataset.page===currentPageView));
  applyCategoryFilter();
  const chipKey=(currentCatView||currentPageView||(currentAnniView?'anni':null)||'all');
  if(applyCatView._chip&&chipKey!==applyCatView._chip){applyCatView._chip=chipKey;
    if(!document.body.classList.contains('ve'))document.querySelector('#filters button.on,#pageNav button.on')?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});}
  if(!applyCatView._chip)applyCatView._chip=chipKey;
}
let homeScrollY=0,catDeepLinkScrolled=false;
function scrollToCatView(){const bar=document.getElementById(currentAnniView?'anniViewBar':currentPageView?'pageViewBar':'catViewBar');if(bar&&!document.body.classList.contains('ve'))requestAnimationFrame(()=>bar.scrollIntoView({block:'start',behavior:'instant'}))}
let fzCatSwapGen=0,fzCatSwapPending=null;
function syncCatViewFromHash(){
  if(operaFromHash()){
    /* Cambio categoria in attesa sotto il sipario: applicalo subito,
       la lightbox copre tutto e non deve restare un timer pendente. */
    if(fzCatSwapPending){fzCatSwapGen++;const apply=fzCatSwapPending;fzCatSwapPending=null;document.querySelector('.fz-curtain')?.remove();apply()}
    syncOperaFromHash();return;
  }
  const prev=currentCatView||currentPageView||(currentAnniView?'anni':null);
  const nextCat=catFromHash(),nextPage=nextCat?null:pageFromHash(),nextAnni=!nextCat&&!nextPage&&anniFromHash();
  const now=nextCat||nextPage||(nextAnni?'anni':null);
  if(now&&!prev)homeScrollY=window.scrollY;
  const apply=withCurtain=>{
    fzCatSwapPending=null;
    currentCatView=nextCat;currentPageView=nextPage;currentAnniView=nextAnni;
    renderBlockPreview();applyCatView();if(nextAnni)renderAnni();
    if(!withCurtain&&prev!==now&&!document.body.classList.contains('ve')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      const pi=categories.findIndex(c=>c.id===prev),ni=categories.findIndex(c=>c.id===now);
      const dir=!now?-1:!prev?1:(ni>=0&&pi>=0?(ni>pi?1:-1):1);
      const w=document.querySelector('main .wrap');
      if(w){w.classList.remove('view-in-next','view-in-prev');void w.offsetWidth;w.classList.add(dir>0?'view-in-next':'view-in-prev');setTimeout(()=>w.classList.remove('view-in-next','view-in-prev'),260);}
    }
    if(now)scrollToCatView();else if(prev)requestAnimationFrame(()=>window.scrollTo({top:homeScrollY,behavior:'instant'}));
  };
  /* Prima il sipario, poi la pagina: verso una categoria la vista
     resta quella vecchia finche' il sipario non copre tutto lo
     schermo; solo allora si scambia il contenuto sotto, e il
     sipario si apre gia' sulla pagina nuova. Mai il contrario. */
  if(now&&nextCat&&prev!==now&&!document.body.classList.contains('ve')&&!fzReduceMotion()&&window.fzCurtain){
    const gen=++fzCatSwapGen;
    fzCatSwapPending=()=>apply(true);
    window.fzCurtain(categories.find(c=>c.id===nextCat)?.name||'',nextCat,()=>{
      if(gen===fzCatSwapGen&&fzCatSwapPending)fzCatSwapPending();
    });
    return;
  }
  /* Home/pagina/editor/reduced-motion: immediato, e annulla un
     eventuale scambio in attesa sotto il sipario. */
  fzCatSwapGen++;fzCatSwapPending=null;
  if(prev!==now)document.querySelector('.fz-curtain')?.remove();
  apply(false);
}
addEventListener('hashchange',()=>{syncCatViewFromHash();if(!operaFromHash())syncOperaFromHash()});
function goHome(){history.pushState(null,'',location.pathname+location.search);syncCatViewFromHash()}
/* Swipe orizzontale tra categorie (touch/penna): sinistra = successiva, destra = precedente */
(function(){
  let sx=0,sy=0,st=0,tracking=false,locked=false;
  const wrap=()=>document.querySelector('main .wrap');
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'||!currentCatView||document.body.classList.contains('ve'))return;
    if(document.getElementById('lb')?.classList.contains('open'))return;
    if(e.target.closest('input,select,textarea,button,a,[contenteditable=true],#manager,#ve-dock,#ve-ins,#ve-layers,#filters,#pageNav,.gallery-toolbar'))return;
    sx=e.clientX;sy=e.clientY;st=performance.now();tracking=true;locked=false;
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(!tracking)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!locked&&Math.abs(dx)>24&&Math.abs(dx)>Math.abs(dy)*1.6)locked=true;
    if(!locked)return;
    const idx=categories.findIndex(c=>c.id===currentCatView);
    const atEnd=(dx<0&&idx>=categories.length-1)||(dx>0&&idx<=0);
    const w=wrap();if(w){w.style.transition='none';w.style.transform=`translateX(${dx*(atEnd?.16:.42)}px)`}
  },{passive:true});
  const end=e=>{
    if(!tracking)return;tracking=false;
    const w=wrap();if(w){w.style.transition='transform .28s cubic-bezier(.2,.8,.2,1)';w.style.transform='';setTimeout(()=>{w.style.transition=''},300)}
    if(!locked)return;locked=false;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(performance.now()-st>900||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.6)return;
    const idx=categories.findIndex(c=>c.id===currentCatView),next=idx+(dx<0?1:-1);
    if(next>=0&&next<categories.length)location.hash='#categoria/'+encodeURIComponent(categories[next].id);
  };
  document.addEventListener('pointerup',end,{passive:true});
  document.addEventListener('pointercancel',end,{passive:true});
})();
/* Capsule: goccia "liquid glass" trascinabile (stk/filtri) o semplice scroll (altre righe) */
const fzReduceMotion=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function fzLiquid(el,onClass){
  if(el._fzDrop)return el._fzDrop;
  const drop=document.createElement('span');drop.className='fz-drop';drop.setAttribute('aria-hidden','true');
  el.classList.add('fz-liquid');el.prepend(drop);
  const st={drop,x:0,w:0,vx:0,vw:0,tx:null,tw:0,drag:false,px:0,raf:0,init:false};
  el._fzDrop=st;
  const target=()=>{
    if(st.drag&&st.tx!=null)return[st.tx,st.tw];
    const on=el.querySelector('button.'+(onClass||'on'));
    if(on)return[on.offsetLeft,on.offsetWidth];
    const first=el.querySelector('button');
    return first?[first.offsetLeft,first.offsetWidth]:[0,0];
  };
  const frame=()=>{
    if(!el.isConnected){st.off=(st.off||0)+1;if(st.off>180){st.raf=0;return}}else st.off=0;
    st.raf=requestAnimationFrame(frame);
    if(!el.contains(drop))el.prepend(drop);
    const[tx,tw]=target();if(!tw){drop.style.opacity='0';return}
    if(!st.init||fzReduceMotion()){st.x=tx;st.w=tw;st.vx=st.vw=0;st.init=true}
    else{ /* molla con leggero overshoot */
      st.vx+=(tx-st.x)*.16;st.vx*=.72;st.x+=st.vx;
      st.vw+=(tw-st.w)*.16;st.vw*=.72;st.w+=st.vw;
    }
    const stretch=st.drag?Math.min(.38,Math.abs(st.vx)*.012):Math.min(.18,Math.abs(st.vx)*.006);
    const mag=st.drag?1.07:1;
    drop.style.opacity='1';
    drop.style.width=st.w+'px';
    drop.style.transform=`translate(${st.x}px,-50%) scale(${mag*(1+stretch)},${mag*(1-stretch*.45)})`;
  };
  frame();
  return st;
}
window.fzLiquid=fzLiquid;
function makeChipsDraggable(el,opts){
  if(!el||el.dataset.fzDrag)return;el.dataset.fzDrag='1';
  const select=Boolean(opts&&opts.select);
  const onClass=(opts&&opts.onClass)||'on';
  const st=select?fzLiquid(el,onClass):null;
  let down=false,locked=false,sx=0,sy=0,sl=0,moved=false,pid=null,committed=null,preview=null,edgeDir=0,edgeRaf=0,suppressClick=false,downT=0;
  const chips=()=>[...el.querySelectorAll('button')];
  const nearest=x=>{let best=null,bd=1e9;chips().forEach(c=>{const cx=c.offsetLeft+c.offsetWidth/2,d=Math.abs(cx-x);if(d<bd){bd=d;best=c}});return best};
  const setPreview=c=>{if(c===preview)return;preview=c;chips().forEach(x=>{x.classList.toggle(onClass,x===c);if(x.hasAttribute('aria-selected'))x.setAttribute('aria-selected',String(x===c))})};
  const restore=()=>{if(committed)chips().forEach(x=>{x.classList.toggle(onClass,x===committed);if(x.hasAttribute('aria-selected'))x.setAttribute('aria-selected',String(x===committed))});preview=null};
  const edgeLoop=()=>{edgeRaf=0;if(!locked||!edgeDir)return;el.scrollLeft+=edgeDir*7;moveDrop();edgeRaf=requestAnimationFrame(edgeLoop)};
  function moveDrop(){
    if(!st)return;
    const r=el.getBoundingClientRect();
    const cx=Math.max(0,Math.min(el.scrollWidth,st.px-r.left+el.scrollLeft));
    const c=nearest(cx);if(!c)return;
    st.tx=Math.max(c.offsetLeft-14,Math.min(c.offsetLeft+c.offsetWidth+14-st.tw,cx-st.tw/2));
    st.tw=c.offsetWidth;setPreview(c);
  }
  el.addEventListener('pointerdown',e=>{
    if(e.button!==undefined&&e.button!==0)return;
    down=true;locked=false;moved=false;pid=e.pointerId;sx=e.clientX;sy=e.clientY;sl=el.scrollLeft;downT=performance.now();
    committed=el.querySelector('button.'+onClass);preview=null;
    if(st){st.px=e.clientX;const c=e.target.closest('button');if(c)st.tw=c.offsetWidth}
    /* Tablet: cattura subito, altrimenti iOS puo' rubare il gesto
       come scroll nativo e mandare pointercancel prima della soglia. */
    if(opts&&opts.immediateCapture){try{el.setPointerCapture(pid)}catch{}}
  });
  el.addEventListener('pointermove',e=>{
    if(!down||e.pointerId!==pid)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!locked){
      if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)*1.2)return;
      locked=true;moved=true;el.classList.add('fz-dragging');
      try{el.setPointerCapture(pid)}catch{}
      if(st)st.drag=true;
    }
    e.preventDefault();
    if(select){
      st.px=e.clientX;moveDrop();
      const r=el.getBoundingClientRect();
      edgeDir=e.clientX<r.left+38?-1:e.clientX>r.right-38?1:0;
      if(edgeDir&&!edgeRaf)edgeRaf=requestAnimationFrame(edgeLoop);
    }else el.scrollLeft=sl-dx;
  });
  const end=(e,cancel)=>{
    if(e.pointerId!==pid)return;
    const wasLocked=locked;down=false;locked=false;pid=null;edgeDir=0;
    el.classList.remove('fz-dragging');
    if(st){st.drag=false;st.tx=null}
    /* Tap (poco movimento, breve): click esplicito al pointerup.
       Il click sintetico su #stk (riga fissa, scroll orizzontale,
       touch-action pan-y) su tablet spesso non arriva al bottone:
       si poteva solo trascinare la goccia. Qui il tap seleziona
       subito e il click sintetico successivo viene soppresso,
       cosi' entrambe le righe si comportano uguale. */
    if(!cancel&&!wasLocked&&Math.hypot(e.clientX-sx,e.clientY-sy)<12&&performance.now()-downT<700){
      let c=e.target&&e.target.closest?e.target.closest('button'):null;
      if(!c||!el.contains(c)){const hit=document.elementFromPoint(e.clientX,e.clientY);c=hit&&hit.closest?hit.closest('button'):null}
      if(!c||!el.contains(c)){const r=el.getBoundingClientRect();c=nearest(e.clientX-r.left+el.scrollLeft)} /* cattura immediata: target=contenitore */
      if(c&&el.contains(c)){moved=false;c.click();suppressClick=true;setTimeout(()=>suppressClick=false,400);return}
    }
    if(select&&wasLocked){
      if(cancel||!preview)restore();
      else{
        /* Commit al rilascio: il click sintetico NON deve essere bloccato
           dal soppressore anti-drag (era il bug: moved=true lo intercettava
           e la selezione cambiava solo con un tap successivo). */
        const c=preview;preview=null;moved=false;
        c.click();
        /* Blocca solo il click "vero" generato dal pointerup appena dopo. */
        suppressClick=true;setTimeout(()=>suppressClick=false,350);
      }
    }
    if(moved)setTimeout(()=>moved=false,90);
  };
  el.addEventListener('pointerup',e=>end(e,false));
  el.addEventListener('pointercancel',e=>end(e,true));
  el.addEventListener('click',e=>{if(moved||suppressClick){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}},true);
}
window.makeChipsDraggable=makeChipsDraggable;
function applyCategoryFilter(){
  const f=document.body.classList.contains('ve')?'all':(currentCatView||document.querySelector('#filters button.on')?.dataset.f||'all');
  const q=(document.getElementById('gallerySearch')?.value||'').trim().toLocaleLowerCase();
  const tagF=document.getElementById('galleryTagFilter')?.value||'';
  const hasSearchOrTag=Boolean(q||tagF);

  let visibleCards=0;
  document.querySelectorAll('.card').forEach(c=>{
    const idx=+c.dataset.i;
    const w=works[idx];
    const catMatch=f==='all'||c.dataset.f===f;
    const tagMatch=!tagF||(w&&(w.note_tag||'').trim()===tagF);
    const txtMatch=!q||(w&&`${w.title||''} ${w.tag||''} ${w.note_tag||''} ${w.description||''} ${metaFor(w).anno} ${riflessioneParts(w).map(p=>p[1]).join(' ')}`.toLocaleLowerCase().includes(q));
    const show=catMatch&&tagMatch&&txtMatch;
    c.classList.toggle('hide',!show);
    if(show)visibleCards++;
  });

  const scEl=document.querySelector('.showcase');
  if(scEl)scEl.hidden=hasSearchOrTag&&!document.body.classList.contains('ve');
  const featEl=document.getElementById('feat');
  if(featEl)featEl.hidden=hasSearchOrTag||!featEl.querySelector('.fi');
  document.querySelectorAll('.category-preview').forEach(s=>{
    const catMatch=f==='all'||s.dataset.category===f;
    s.hidden=Boolean(currentCatView)||!catMatch||hasSearchOrTag;
  });

  document.querySelectorAll('.category-gallery').forEach(sec=>{
    const anyVisible=[...sec.querySelectorAll('.card')].some(c=>!c.classList.contains('hide'));
    sec.hidden=!anyVisible;
  });

  const percEl=document.getElementById('percorso');if(percEl)percEl.hidden=hasSearchOrTag||Boolean(currentCatView)||Boolean(currentPageView)||Boolean(currentAnniView)||!percEl.dataset.hasYears;
  let emptyEl=document.getElementById('emptyFilterMsg');
  if(!visibleCards&&works.length){
    if(!emptyEl){
      emptyEl=document.createElement('p');
      emptyEl.id='emptyFilterMsg';
      emptyEl.className='empty-filter-msg';
      emptyEl.textContent='Nessuna opera corrisponde alla ricerca o ai filtri selezionati.';
      grid.appendChild(emptyEl);
    }
  }else if(emptyEl){
    emptyEl.remove();
  }
}

function renderFilters(){
  const filters=document.getElementById('filters');
  const active=filters.querySelector('button.on')?.dataset.f||'all';
  filters.replaceChildren();
  const allBtn=document.createElement('button');
  allBtn.type='button';allBtn.dataset.f='all';allBtn.textContent='Tutte';
  filters.appendChild(allBtn);
  categories.forEach(c=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.f=c.id;b.textContent=c.name;
    filters.appendChild(b);
  });
  (Array.from(filters.querySelectorAll('button')).find(b=>b.dataset.f===active)||allBtn).classList.add('on');
  syncGalleryTagFilter();
  applyCategoryFilter();
}

function renderGallery(){
  fzCacheWorks();
  floatStage.replaceChildren();
  floatCards.length=0;
  grid.replaceChildren();
  renderFilters();
  const drifts=[{x:'-12px',y:'-24px',r:'-1deg'},{x:'10px',y:'-18px',r:'.8deg'},{x:'-8px',y:'-28px',r:'.9deg'},{x:'13px',y:'-20px',r:'-.7deg'},{x:'-10px',y:'-16px',r:'1deg'}];
  categories.forEach((cat,catIdx)=>{
    const catWorks=works.filter(w=>workCategoryId(w)===cat.id);
    if(!catWorks.length)return;

    const preview=document.createElement('section');
    preview.className='category-preview';preview.dataset.category=cat.id;
    const pTitle=document.createElement('h2');pTitle.textContent=cat.name;
    pTitle.tabIndex=0;pTitle.setAttribute('role','link');
    pTitle.setAttribute('aria-label',`Vai alla categoria ${cat.name}`);
    const goToCategory=()=>{
      if(document.body.classList.contains('ve'))return;
      location.hash='#categoria/'+encodeURIComponent(cat.id);
    };
    pTitle.onclick=goToCategory;
    pTitle.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goToCategory()}};
    const stage=document.createElement('div');stage.className='float-stage';
    preview.append(pTitle,stage);floatStage.appendChild(preview);

    floatPositions.slice(0,Math.min(4,catWorks.length)).forEach((pos,i)=>{
      const w=catWorks[i],btn=document.createElement('button');
      btn.type='button';btn.className='float-card';
      btn.dataset.category=cat.id;btn.dataset.workId=w.id;btn.dataset.workIndex=works.indexOf(w);
      btn.setAttribute('aria-label',`Open ${w.title}`);
      btn.style.cssText=`--left:${pos.left};--top:${pos.top};--drift-x:${pos.x};--drift-y:${pos.y};--rotation:${pos.rotation};--end-rotation:${pos.endRotation};--duration:${pos.duration};--delay:${pos.delay};z-index:${floatPositions.length-i}`;
      const img=fzMediaEl(w);if(img.tagName==='IMG')fzImgPrio(img,catIdx===0&&i<2?'eager':'low');
      btn.appendChild(img);fzVideoBadge(btn,w);fzDomWatch(btn,w);
      btn.onclick=()=>openLb(+btn.dataset.workIndex);
      stage.appendChild(btn);floatCards.push(btn);
    });

    const gallery=document.createElement('section');
    gallery.className='category-gallery';gallery.dataset.category=cat.id;
    const gTitle=document.createElement('h2');gTitle.textContent=cat.name;
    const cGrid=document.createElement('div');cGrid.className='category-grid';
    gallery.append(gTitle);
    const intro=(siteSettings.catIntros&&siteSettings.catIntros[cat.id])||cat.description||'';
    if(intro){const ip=document.createElement('p');ip.className='cat-intro';ip.textContent=intro;gallery.appendChild(ip)}
    gallery.appendChild(cGrid);

    catWorks.forEach((w,wi)=>{
      const i=works.indexOf(w),d=drifts[i%5];
      const fig=document.createElement('figure');
      fig.className='card';fig.dataset.i=i;fig.dataset.f=cat.id;fig.dataset.workId=w.id;
      fig.style.cssText=`--gallery-x:${d.x};--gallery-y:${d.y};--gallery-rotation:${d.r};--gallery-duration:${5.5+(i%5)*.6}s;--gallery-delay:-${(i%7)*.7}s`;
      const img=fzMediaEl(w);if(img.tagName==='IMG')fzImgPrio(img,(currentCatView===cat.id&&wi<2)?'eager':(catIdx===0&&wi<3?'auto':'low'));
      const cap=document.createElement('figcaption');cap.className='cap';
      const capText=document.createElement('div');capText.className='work-caption';
      const b=document.createElement('b');b.textContent=w.title;capText.appendChild(b);
      const yr=((w.description||'')+' '+(w.title||'')).match(/\b(19|20)\d{2}\b/)?.[0];
      const meta=[metaFor(w).anno||yr,w.note_tag,metaFor(w).process.length?'Processo':''].filter(Boolean).join(' · ');
      if(meta){const m=document.createElement('p');m.className='work-meta';m.textContent=meta;capText.appendChild(m)}
      if(w.description){
        const p=document.createElement('p');p.className='description';
        p.textContent=w.description;
        capText.appendChild(p);
      }
      const tag=document.createElement('span');tag.textContent=w.tag;
      cap.append(capText,tag);fig.append(img,cap);fzVideoBadge(fig,w);fzDomWatch(fig,w);
      fig.onclick=()=>{if(!document.body.classList.contains('ve'))openLb(i)};
      cGrid.appendChild(fig);
    });
    grid.appendChild(gallery);
  });
  if(!operaFromHash()){currentCatView=catFromHash();currentPageView=currentCatView?null:pageFromHash();currentAnniView=!currentCatView&&!currentPageView&&anniFromHash()}
  applyCatView();
  if((currentCatView||currentPageView||currentAnniView)&&!catDeepLinkScrolled){catDeepLinkScrolled=true;scrollToCatView()}
  renderPercorso();renderAnni();
  if(canEdit())renderFeaturedEditor();
  window.applyDomOverrides?.();
}

document.getElementById('filters').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(document.body.classList.contains('ve')){document.querySelectorAll('#filters button').forEach(x=>x.classList.remove('on'));b.classList.add('on');applyCategoryFilter();return}
  if(b.dataset.f==='all'){if(currentCatView||currentPageView||currentAnniView){goHome()}else{document.querySelectorAll('#filters button').forEach(x=>x.classList.remove('on'));b.classList.add('on');applyCategoryFilter()}}
  else location.hash='#categoria/'+encodeURIComponent(b.dataset.f);
};
document.getElementById('catBackBtn').onclick=goHome;
document.getElementById('pageBackBtn').onclick=goHome;
document.getElementById('anniBackBtn').onclick=goHome;
/* Titolo FernanZ's Portfolio: da categoria/Anni (e pagina) torna home.
   In editor visuale il click resta per selezionare/modificare. */
const fzTitleHome=()=>{if((currentCatView||currentPageView||currentAnniView)&&!document.body.classList.contains('ve'))goHome()};
document.getElementById('siteTitle')?.addEventListener('click',fzTitleHome);
document.getElementById('siteTitle')?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fzTitleHome()}});
makeChipsDraggable(document.getElementById('filters'),{select:true});
makeChipsDraggable(document.getElementById('pageNav'));
document.getElementById('gallerySearch')?.addEventListener('input',applyCategoryFilter);
document.getElementById('galleryTagFilter')?.addEventListener('change',applyCategoryFilter);
document.getElementById('galleryClearBtn')?.addEventListener('click',()=>{
  const s=document.getElementById('gallerySearch'),t=document.getElementById('galleryTagFilter');
  if(s)s.value='';if(t)t.value='';
  const allBtn=document.querySelector('#filters button[data-f="all"]');
  if(allBtn&&!currentCatView){
    document.querySelectorAll('#filters button').forEach(x=>x.classList.remove('on'));
    allBtn.classList.add('on');
  }
  applyCategoryFilter();
});

/* --- Pannello Gestione, Pulsante "+" e Impostazioni Sito --- */
const manager=document.getElementById('manager');
const workList=document.getElementById('workList');
const editorTools=document.getElementById('editorTools');
const loginForm=document.getElementById('loginForm');
const logoutButton=document.getElementById('logoutButton');
const editorStatus=document.getElementById('editorStatus');
const managerTitle=document.getElementById('managerTitle');
const managerNote=document.getElementById('managerNote');
const fabCluster=document.getElementById('fabCluster');const fabToggle=document.getElementById('fabToggle');
const setEditorStatus=m=>{editorStatus.textContent=m};
/* --- Progresso visibile: barra in alto, upload %, toast --- */
let fzToastT=0;
function fzToast(msg,err){const t=document.getElementById('fzToast');if(!t)return;t.textContent=msg;t.className=err?'err':'';t.hidden=false;clearTimeout(fzToastT);fzToastT=setTimeout(()=>t.hidden=true,err?6000:3500)}
function fzProgress(pct,label){const w=document.getElementById('fzProgress'),b=document.getElementById('fzProgressBar'),l=document.getElementById('fzProgressLabel');if(!w)return;
  if(pct==null&&!label){w.hidden=true;w.classList.remove('indet');return}
  w.hidden=false;w.classList.toggle('indet',pct==null);if(pct!=null)b.style.width=Math.max(0,Math.min(100,pct))+'%';l.textContent=label||''}
const fzUp={total:0,loaded:0,files:0,done:0,
  start(size){this.total+=size;this.files++;this.paint()},
  add(n){this.loaded+=n;this.paint()},
  end(size){this.loaded+=Math.max(0,size);this.done++;this.paint();
    if(this.done>=this.files){setTimeout(()=>{if(this.done>=this.files){this.total=this.loaded=this.files=this.done=0;fzProgress(null);const u=document.getElementById('uploadProgress');if(u)u.hidden=true}},600)}},
  paint(){const pct=this.total?Math.round(this.loaded/this.total*100):0;
    fzProgress(pct,`Caricamento ${pct}% · ${this.done} di ${this.files} file`);
    const u=document.getElementById('uploadProgress'),b=document.getElementById('uploadProgressBar'),l=document.getElementById('uploadProgressLabel');
    if(u){u.hidden=false;b.style.width=pct+'%';l.textContent=`${pct}% · ${this.done}/${this.files}`}}};

let fabPanelOpen=false;

function syncStudioCounters(){
  const wc=document.getElementById('studioWorksCount');
  const cc=document.getElementById('studioCatsCount');
  if(wc)wc.textContent=`${works.length} ${works.length===1?'opera':'opere'}`;
  if(cc)cc.textContent=`${categories.length} ${categories.length===1?'categoria':'categorie'}`;
}

function syncFabState(){
  const open=fabPanelOpen&&!manager.hidden&&canEdit();
  fabPanelOpen=open;
  manager.classList.toggle('fab-mode',open);
  fabCluster.classList.toggle('is-open',open);
  fabToggle.classList.toggle('is-open',open);
  fabToggle.setAttribute('aria-expanded',String(open));
  fabToggle.title=open?'Chiudi schermata opere':'Opere';
  fabToggle.setAttribute('aria-label',open?'Chiudi schermata opere':'Apri schermata opere');
}

function syncManageToggle(label){
  const t=document.getElementById('manageToggle');
  t.setAttribute('aria-label',label);t.title=label;
  t.classList.toggle('is-logged',Boolean(currentUser));
}
function closeManagerPanel(){
  const toggle=document.getElementById('manageToggle');
  fabPanelOpen=false;
  manager.hidden=true;
  manager.classList.remove('fab-mode');
  toggle.setAttribute('aria-expanded','false');
  syncManageToggle(currentRole==='viewer'?'Account':currentUser?'Modifica sito':'Accedi');
  syncFabState();
}

const ADMIN_TITLES={images:'Opere e categorie',users:'Utenti e permessi',site:'Modifica sito'};
let currentAdminKey='';
function syncAdminRail(){
  document.querySelectorAll('#adminHome .admin-tile').forEach(t=>{
    const key=t.dataset.adminGo?(t.dataset.adminGo+'|'+(t.dataset.adminSub||'')+'|'+(t.dataset.adminScroll||'')):'';
    t.classList.toggle('rail-on',Boolean(key)&&key===currentAdminKey);
  });
}
function showAdminHome(){
  if(!canEdit())return;
  fabPanelOpen=false;manager.classList.remove('fab-mode');currentAdminKey='';
  document.getElementById('editorTools').classList.remove('admin-in-pane');
  document.getElementById('adminHome').hidden=false;syncAdminRail();
  document.getElementById('adminBackBar').hidden=true;
  document.querySelectorAll('[data-admin-pane]').forEach(p=>{p.hidden=true});
  syncFabState();
}
function switchAdminTab(tab){
  if(!canEdit())return;
  document.getElementById('editorTools').classList.add('admin-in-pane');
  document.getElementById('adminHome').hidden=false;syncAdminRail();
  document.getElementById('adminBackBar').hidden=false;
  document.getElementById('adminSectionTitle').textContent=ADMIN_TITLES[tab]||'';
  if(tab==='users'&&currentRole!=='admin')return;
  document.querySelectorAll('[data-admin-tab]').forEach(t=>t.classList.toggle('active',t.dataset.adminTab===tab));
  document.querySelectorAll('[data-admin-pane]').forEach(p=>{p.hidden=p.dataset.adminPane!==tab});
}

function openManagerOnTab(tab='site',fromFab=false){
  const toggle=document.getElementById('manageToggle');
  fabPanelOpen=fromFab&&canEdit();
  manager.hidden=false;
  toggle.setAttribute('aria-expanded','true');
  syncManageToggle('Chiudi');
  syncFabState();
  window.fzSyncPanelPos?.('manager');
  if(canEdit()){if(tab==='home')showAdminHome();else switchAdminTab(tab)}
  else{editorTools.hidden=true;document.getElementById('adminHome').hidden=true}
}

document.getElementById('manageToggle').onclick=e=>{
  const exp=e.currentTarget.getAttribute('aria-expanded')==='true';
  if(exp){closeManagerPanel();return}
  openManagerOnTab('home',false);
};

/* + apre direttamente la schermata Opere (con Aggiungi nuove opere dentro);
   da aperto ruota a x e chiude. Nessun menu intermedio. */
fabToggle.onclick=()=>{
  if(!canEdit())return;
  if(fabPanelOpen&&!manager.hidden){closeManagerPanel();return}
  openManagerOnTab('images',true);
};

function setEditorAccess(user,role=null){
  currentUser=user;
  currentRole=user?role:'';
  loginForm.hidden=Boolean(user)||!isConfigured;
  logoutButton.hidden=!user;
  const editOk=canEdit();
  const wasEdit=document.body.classList.contains('can-edit');
  document.body.classList.toggle('can-edit',editOk);
  editorTools.hidden=!editOk;
  fabCluster.hidden=!editOk;
  if(!editOk){
    fabPanelOpen=false;manager.classList.remove('fab-mode');editorTools.classList.remove('admin-in-pane');
    document.getElementById('editOpenedWork').hidden=true;selectedWorkIds.clear();openWorkSettingsIds.clear();
    document.body.classList.remove('ve');
    ['ve-tg','ve-dock','ve-ins','ve-layers','ve-handles'].forEach(id=>{const el=document.getElementById(id);if(el)el.hidden=true});
    document.getElementById('adminHome').hidden=true;
    document.querySelectorAll('[data-admin-pane]').forEach(pn=>{pn.hidden=true});
    if(wasEdit)closeManagerPanel();
  }
  managerTitle.textContent=user?(editOk?(fabPanelOpen?'Opere e categorie':'Modifica sito'):'Sola visualizzazione'):'Accedi';
  managerNote.hidden=true;
  managerNote.textContent=user?(editOk?`Accesso con ruolo ${currentRole}. Puoi modificare i contenuti del sito.`:'Il tuo ruolo consente solo di visualizzare il sito.'):'';
  document.getElementById('siteSettings').hidden=!editOk;
  document.getElementById('roleNote').textContent=currentRole==='admin'
    ?'Amministratore: puoi modificare il sito e gestire i ruoli degli utenti.'
    :'Editor: puoi modificare testi, aspetto e finestre del sito.';
  const isAdmin=currentRole==='admin';
  document.getElementById('userManager').hidden=!isAdmin;
  document.getElementById('usersTab').hidden=!isAdmin;document.getElementById('adminUsersTile').hidden=!isAdmin;
  const toggle=document.getElementById('manageToggle');
  syncManageToggle(toggle.getAttribute('aria-expanded')==='true'?'Chiudi':editOk?'Modifica sito':user?'Account':'Accedi');
  if(editOk){
    if(fabPanelOpen)switchAdminTab('images');else showAdminHome();
    renderCategoryEditor();renderEditor();renderFeaturedEditor();renderSiteSettingsForm();renderTrash();ensureVisualEditor();
  }else workList.replaceChildren();
  renderAnni();
  syncFabState();
}

document.querySelectorAll('[data-admin-tab]').forEach(b=>{b.onclick=()=>switchAdminTab(b.dataset.adminTab)});
document.querySelectorAll('[data-admin-go]').forEach(b=>{b.onclick=()=>{
  currentAdminKey=b.dataset.adminGo+'|'+(b.dataset.adminSub||'')+'|'+(b.dataset.adminScroll||'');
  switchAdminTab(b.dataset.adminGo);
  if(b.dataset.adminSub)document.querySelector(`[data-site-subtab="${b.dataset.adminSub}"]`)?.click();
  if(b.dataset.adminScroll)setTimeout(()=>document.querySelector(b.dataset.adminScroll)?.scrollIntoView({behavior:'smooth',block:'start'}),60);
  else manager.scrollTop=0;
}});
document.getElementById('adminBackBtn').onclick=showAdminHome;
document.getElementById('adminHomeTile')?.addEventListener('click',showAdminHome);
document.getElementById('adminLogoutTile').onclick=()=>logoutButton.click();
document.getElementById('adminVeTile').onclick=async()=>{await ensureVisualEditor();document.getElementById('ve-tg')?.click()};
document.getElementById('adminBgTile').onclick=async()=>{await ensureVisualEditor();document.getElementById('ve-tg')?.click();setTimeout(()=>document.querySelector('#ve-dock [data-a="pagebg"]')?.click(),80)};
document.querySelectorAll('[data-site-subtab]').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('[data-site-subtab]').forEach(t=>t.classList.toggle('active',t===b));
    document.querySelectorAll('[data-site-subpane]').forEach(p=>{p.hidden=p.dataset.siteSubpane!==b.dataset.siteSubtab});
  };
});

function applySiteSettings(){
  [['siteKicker','kicker'],['siteTitle','title'],['siteSubtitle','subtitle'],['showcaseHint','showcaseHint'],['footerAboutTitle','aboutTitle'],['footerAboutText','aboutText'],['copyrightText','copyright']].forEach(([id,k])=>{
    const el=document.getElementById(id);
    if(el&&typeof siteSettings[k]==='string')el.textContent=siteSettings[k];
  });
  const hintEl=document.getElementById('showcaseHint');
  if(hintEl&&typeof siteSettings.showcaseHint==='string')
    hintEl.textContent=siteSettings.showcaseHint.replace(/\b30\s*(secondi|seconds)\b/i,'60 $1');
  const emailOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siteSettings.contactEmail||'');
  const email=document.getElementById('contactEmail');
  if(email){
    email.textContent=siteSettings.contactEmail;
    email.href=emailOk?`mailto:${siteSettings.contactEmail}`:'#';
  }
  const emailWrap=document.getElementById('emailWrap');if(emailWrap)emailWrap.hidden=!emailOk;
  const igUrl=safeExternalUrl(siteSettings.instagramUrl);
  const ig=document.getElementById('instagramLink');
  if(ig){
    ig.href=igUrl||'#';
    ig.rel='noopener noreferrer';
  }
  const igWrap=document.getElementById('instagramWrap');if(igWrap)igWrap.hidden=!igUrl;
  const aboutTxt=(siteSettings.aboutText||'').trim();
  const aboutFilled=Boolean(aboutTxt)&&aboutTxt!==defaultSiteSettings.aboutText;
  const footerAbout=document.getElementById('footerAbout');if(footerAbout)footerAbout.hidden=!aboutFilled;
  renderStudent();
  const heroContact=document.getElementById('heroContactBtn');
  if(heroContact)heroContact.parentElement.hidden=!emailOk&&!igUrl;
  document.documentElement.style.setProperty('--site-max-width',`${siteSettings.maxWidth}px`);
  document.documentElement.style.setProperty('--gallery-columns',siteSettings.columns);
  COLOR_KEYS.forEach(k=>{document.documentElement.style.setProperty(`--${k}`,siteSettings[k])});
  applyPageBg();
  siteSettings.carte=cleanCarte(siteSettings.carte);window.fzApplyCarte?.();
  window.fzSyncHeroWords?.();
  renderBlockPreview();
  window.applyDomOverrides?.();
}

document.getElementById('heroContactBtn')?.addEventListener('click',()=>{
  (document.querySelector('.cta')||document.querySelector('footer'))?.scrollIntoView({behavior:'smooth',block:'center'});
});
function renderPageNav(){
  const nav=document.getElementById('pageNav');if(!nav)return;
  nav.replaceChildren();
  (Array.isArray(siteSettings.blocks)?siteSettings.blocks:[]).filter(b=>b.page&&b.visible!==false).forEach(b=>{
    const btn=document.createElement('button');btn.type='button';btn.dataset.page=b.id;
    btn.textContent=b.title||'Pagina';btn.classList.toggle('on',b.id===currentPageView);
    btn.onclick=()=>{if(document.body.classList.contains('ve'))return;location.hash='#pagina/'+encodeURIComponent(b.id)};
    nav.appendChild(btn);
  });
  nav.hidden=!nav.children.length;
}
function renderBlockPreview(){
  const list=document.getElementById('blockPreviewList');
  const pageList=document.getElementById('pageView');
  list.replaceChildren();if(pageList)pageList.replaceChildren();
  renderPageNav();
  (Array.isArray(siteSettings.blocks)?siteSettings.blocks:[]).filter(b=>b.visible!==false).forEach(b=>{
    if(b.page&&b.id!==currentPageView&&!document.body.classList.contains('ve'))return;
    const embedUrl=safeVideoUrl(b.videoUrl||b.embedUrl||'');
    const extUrl=safeExternalUrl(b.buttonUrl||b.embedUrl||'');
    if(!b.page&&!b.title&&!b.body&&!b.imageUrl&&!b.videoUrl&&!b.embedUrl&&!b.buttonLabel)return;
    const sec=document.createElement('section');
    sec.className=`custom-block ${b.type==='text'||(!b.imageUrl&&!b.videoUrl&&!embedUrl)?'text-only':''} ${b.layout==='left'||b.layout==='reverse'?'reverse':''}`;
    const copy=document.createElement('div');copy.className='block-copy';
    if(b.title){const h=document.createElement('h2');h.textContent=b.title;copy.appendChild(h)}
    if(b.body){const p=document.createElement('p');p.textContent=b.body;copy.appendChild(p)}
    const ctaLbl=b.buttonLabel||(b.type==='link'&&extUrl?'Apri link esterno':'');
    if(ctaLbl&&extUrl){
      const a=document.createElement('a');a.className='block-button';a.textContent=ctaLbl;a.href=extUrl;a.target='_blank';a.rel='noopener noreferrer';copy.appendChild(a);
    }
    if(b.type==='link'&&b.embedUrl&&!embedUrl&&extUrl){
      const note=document.createElement('p');note.className='block-embed-note';note.textContent=b.embedUrl;copy.appendChild(note);
    }
    sec.appendChild(copy);
    if(b.imageUrl){
      const u=safeExternalUrl(b.imageUrl);
      if(u){const m=document.createElement('div');m.className='block-media';const im=document.createElement('img');im.src=u;im.alt=b.title||'';m.appendChild(im);sec.appendChild(m)}
    }else if(b.videoUrl||embedUrl){
      const direct=safeExternalUrl(b.videoUrl);
      if(embedUrl){const m=document.createElement('div');m.className='block-media';const fr=document.createElement('iframe');fr.src=embedUrl;fr.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';fr.allowFullscreen=true;m.appendChild(fr);sec.appendChild(m)}
      else if(direct&&/\.(mp4|webm|ogg)(\?|$)/i.test(direct)){const m=document.createElement('div');m.className='block-media';const v=document.createElement('video');v.src=direct;v.controls=true;v.playsInline=true;v.preload='metadata';m.appendChild(v);sec.appendChild(m)}
    }
    (b.page&&pageList?pageList:list).appendChild(sec);
  });
  window.applyDomOverrides?.();
}

function renderSiteSettingsForm(){
  const form=document.getElementById('siteSettingsForm');
  Object.entries(siteSettings).forEach(([k,v])=>{
    const f=form.elements.namedItem(k);
    if(f&&!['blocks','canvas','domOverrides','pageBg','featuredIds','anni','thumbs','catIntros','trash','workMeta','student','carte'].includes(k))f.value=String(v);
  });
  const st=cleanStudent(siteSettings.student);
  [['studentScuola',st.scuola],['studentIndirizzo',st.indirizzo],['studentClasse',st.classe],['studentPcto',st.pcto]]
    .forEach(([n,val])=>{const f=form.elements.namedItem(n);if(f)f.value=val});
  renderCarteSettings();
  renderBlockEditor();
}

/* --- Carte: pannello Modifica sito > Carte. Anteprima dal vivo,
   salvataggio automatico con debounce, merge-safe via persistSitePayload
   (solo la chiave carte cambia rispetto alla base). Solo canEdit. --- */
let carteSaveTimer=0,carteLastSaved=null;
const carteFmt={size:v=>v+'%',glow:v=>v+'%',tilt:v=>v+'%',
  flipMs:v=>(v/1000).toFixed(2).replace('.',',')+' s',pileMs:v=>v+' ms',
  particleCount:v=>String(v),
  legendMax:v=>v>0?'≤ '+v+' opere':'Automatica',rareMax:v=>v>0?'≤ '+v+' opere':'Automatica'};
function renderCartePreview(cfg){
  const card=document.getElementById('cartePreviewCard');if(!card)return;
  card.style.transform=`scale(${cfg.size/100}) rotate(-4deg)`;
  const g=cfg.glow/100;
  card.style.boxShadow=`0 18px 44px rgba(0,0,0,.55),0 0 ${Math.round(38*g)}px rgba(216,178,90,${(.55*g).toFixed(2)})`;
  const badge=document.getElementById('cartePreviewRarity');
  if(badge)badge.style.display=cfg.rarity?'':'none';
  const dust=document.getElementById('cartePreviewDust');
  if(dust){const n=cfg.particles?cfg.particleCount:0;
    if(dust.childElementCount!==n){dust.replaceChildren();
      for(let i=0;i<n;i++){const p=document.createElement('i');
        p.style.left=(6+Math.random()*88)+'%';p.style.top=(8+Math.random()*84)+'%';
        const s=3+Math.random()*4;p.style.width=s+'px';p.style.height=s+'px';dust.appendChild(p)}}}
}
function renderCarteSettings(){
  const cfg=carteCfg();siteSettings.carte=cfg;
  document.querySelectorAll('[data-carte]').forEach(inp=>{
    const k=inp.dataset.carte;
    if(inp.type==='checkbox')inp.checked=Boolean(cfg[k]);else inp.value=cfg[k];
  });
  document.querySelectorAll('[data-carte-out]').forEach(o=>{
    const k=o.dataset.carteOut;o.textContent=carteFmt[k]?carteFmt[k](cfg[k]):String(cfg[k]);
  });
  renderCartePreview(cfg);
}
function scheduleCarteSave(){
  clearTimeout(carteSaveTimer);
  const st=document.getElementById('carteStatus');if(st)st.textContent='Salvataggio…';
  carteSaveTimer=setTimeout(async()=>{
    const cfg=cleanCarte(siteSettings.carte);
    const ok=await persistSitePayload({...siteSettings,carte:cfg},'Impostazioni carte salvate.');
    if(ok){carteLastSaved=cfg;if(st)st.textContent='Salvato.'}
    else if(carteLastSaved){siteSettings.carte=carteLastSaved;window.fzApplyCarte?.();renderCarteSettings();
      if(st)st.textContent='Salvataggio non riuscito: valori precedenti ripristinati.'}
  },700);
}
document.querySelectorAll('[data-carte]').forEach(inp=>{
  inp.addEventListener('input',()=>{
    if(!canEdit())return;
    if(!carteLastSaved)carteLastSaved=carteCfg();
    const cfg=carteCfg(),k=inp.dataset.carte;
    cfg[k]=inp.type==='checkbox'?inp.checked:Number(inp.value);
    siteSettings.carte=cleanCarte(cfg);
    window.fzApplyCarte?.();renderCarteSettings();scheduleCarteSave();
  });
});
document.getElementById('carteReset')?.addEventListener('click',()=>{
  if(!canEdit())return;
  if(!carteLastSaved)carteLastSaved=carteCfg();
  siteSettings.carte={...defaultSiteSettings.carte};
  window.fzApplyCarte?.();renderCarteSettings();scheduleCarteSave();
});
document.getElementById('carteTry')?.addEventListener('click',()=>{
  if(!canEdit())return;
  closeManagerPanel();document.getElementById('drawBtn')?.click();
});

function syncFormToSiteSettings(form){
  const v=Object.fromEntries(new FormData(form));
  CONTENT_KEYS.forEach(k=>{if(v[k]!==undefined)siteSettings[k]=String(v[k])});
  if([2,3,4].includes(+v.columns))siteSettings.columns=+v.columns;
  if([960,1120,1320].includes(+v.maxWidth))siteSettings.maxWidth=+v.maxWidth;
  COLOR_KEYS.forEach(k=>{if(isHex(v[k]))siteSettings[k]=v[k]});
}

function previewActiveSiteForm(){
  syncFormToSiteSettings(document.getElementById('siteSettingsForm'));
  fzCacheSettings(siteSettings);
  applySiteSettings();
  setEditorStatus('Anteprima aggiornata dal vivo. Clicca “Salva tutto il sito” per renderla permanente.');
}

function exportSiteSettingsJson(){
  syncFormToSiteSettings(document.getElementById('siteSettingsForm'));
  const backup={exportedAt:new Date().toISOString(),settings:siteSettings,works,categories};
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='fernanz-portfolio-backup.json';a.click();
  URL.revokeObjectURL(url);
  setEditorStatus('Backup completo esportato (impostazioni, opere e categorie).');
}

const importFileInput=document.getElementById('importSettingsFile');
document.querySelectorAll('[data-site-action]').forEach(btn=>{
  btn.onclick=()=>{
    const act=btn.dataset.siteAction;
    if(act==='preview')previewActiveSiteForm();
    else if(act==='export')exportSiteSettingsJson();
    else if(act==='import')importFileInput?.click();
    else if(act==='save')document.getElementById('siteSettingsForm')?.requestSubmit();
  };
});

document.getElementById('resetContentDefaults')?.addEventListener('click',()=>{
  const form=document.getElementById('siteSettingsForm');
  CONTENT_KEYS.forEach(k=>{siteSettings[k]=defaultSiteSettings[k];if(form.elements.namedItem(k))form.elements.namedItem(k).value=defaultSiteSettings[k]});
  applySiteSettings();
  setEditorStatus('Testi e contatti riportati ai valori predefiniti (non ancora salvati).');
});

document.querySelectorAll('[data-palette]').forEach(btn=>{
  btn.onclick=()=>{
    const p=COLOR_PRESETS[btn.dataset.palette];if(!p)return;
    const form=document.getElementById('siteSettingsForm');
    Object.entries(p).forEach(([k,v])=>{siteSettings[k]=v;if(form.elements.namedItem(k))form.elements.namedItem(k).value=v});
    applySiteSettings();
    setEditorStatus(`Palette “${btn.textContent}” applicata in anteprima.`);
  };
});

document.getElementById('resetAppearanceDefaults')?.addEventListener('click',()=>{
  const form=document.getElementById('siteSettingsForm');
  APPEARANCE_KEYS.forEach(k=>{siteSettings[k]=defaultSiteSettings[k];if(form.elements.namedItem(k))form.elements.namedItem(k).value=String(defaultSiteSettings[k])});
  siteSettings.pageBg={...defaultSiteSettings.pageBg};
  applySiteSettings();
  setEditorStatus('Griglia e colori ripristinati ai valori predefiniti (non ancora salvati).');
});

importFileInput?.addEventListener('change',async()=>{
  const f=importFileInput.files?.[0];importFileInput.value='';if(!f)return;
  try{
    const parsed=JSON.parse(await f.text());
    if(!parsed||typeof parsed!=='object')throw new Error('File JSON non valido.');
    hydrateSiteSettings(parsed.settings&&typeof parsed.settings==='object'?parsed.settings:parsed);
    renderSiteSettingsForm();
    setEditorStatus('Backup JSON importato. Clicca “Salva tutto il sito” per salvarlo su Supabase.');
  }catch(err){setEditorStatus(`Importazione JSON non riuscita: ${err.message}`)}
});

document.querySelectorAll('[data-block-vis]').forEach(btn=>{
  btn.onclick=()=>{
    const show=btn.dataset.blockVis==='show';
    (siteSettings.blocks||[]).forEach(b=>{b.visible=show});
    renderBlockEditor();renderBlockPreview();
    setEditorStatus(show?'Tutte le finestre impostate su visibili.':'Tutte le finestre impostate su nascoste.');
  };
});

document.getElementById('clearAllBlocks')?.addEventListener('click',()=>{
  if(!(siteSettings.blocks||[]).length||!confirm('Rimuovere tutte le finestre personalizzate?'))return;
  siteSettings.blocks=[];renderBlockEditor();renderBlockPreview();
  setEditorStatus('Finestre svuotate (ricordati di salvare).');
});

function renderBlockEditor(){
  const list=document.getElementById('blockList');
  list.replaceChildren();
  const blocks=Array.isArray(siteSettings.blocks)?siteSettings.blocks:[];
  const makeField=(labelTxt,type,key,val,wide=false)=>{
    const l=document.createElement('label');l.className=`editor-field${wide?' block-wide':''}`;l.textContent=labelTxt;
    const inp=document.createElement(type==='textarea'?'textarea':'input');
    if(type==='text'||type==='url')inp.type=type;
    inp.value=val||'';inp.maxLength=key==='body'?2000:500;
    if(type==='textarea')inp.rows=3;
    inp.dataset.blockField=key;l.appendChild(inp);return l;
  };
  blocks.forEach((b,i)=>{
    const card=document.createElement('div');card.className=`block-card${b.visible===false?' is-hidden':''}`;
    const fields=document.createElement('div');fields.className='block-fields';
    const typeLbl=document.createElement('label');typeLbl.className='editor-field';typeLbl.textContent='Tipo finestra';
    const typeSel=document.createElement('select');typeSel.dataset.blockField='type';
    [['text','Testo'],['image','Immagine'],['video','Video'],['button','Pulsante'],['link','Link / Embed']].forEach(([v,t])=>typeSel.add(new Option(t,v)));
    typeSel.value=['text','image','video','button','link'].includes(b.type)?b.type:'text';typeLbl.appendChild(typeSel);

    const makeUpload=(lblTxt,accept,onFile)=>{
      const l=document.createElement('label');l.className='editor-field block-wide';l.textContent=lblTxt;
      const inp=document.createElement('input');inp.type='file';inp.accept=accept;
      inp.onchange=async()=>{
        if(!inp.files[0])return;
        try{inp.disabled=true;await onFile(inp.files[0]);renderBlockEditor();renderBlockPreview()}
        catch(err){setEditorStatus(`Caricamento non riuscito: ${err.message}`)}
        finally{inp.disabled=false}
      };
      l.appendChild(inp);return l;
    };

    const layLbl=document.createElement('label');layLbl.className='editor-field';layLbl.textContent='Posizione immagine/video';
    const laySel=document.createElement('select');laySel.dataset.blockField='layout';
    [['right','Destra'],['left','Sinistra'],['reverse','In alto/sinistra invertita']].forEach(([v,t])=>laySel.add(new Option(t,v)));
    laySel.value=b.layout||'right';layLbl.appendChild(laySel);

    fields.append(
      typeLbl,
      makeField('Titolo','text','title',b.title),
      makeField('Testo','textarea','body',b.body,true),
      makeField('URL immagine','url','imageUrl',b.imageUrl,true),
      makeField('URL video YouTube, Vimeo o MP4','url','videoUrl',b.videoUrl,true),
      makeField('URL esterno o Embed (YouTube, Vimeo, link)','url','embedUrl',b.embedUrl,true),
      makeField('Etichetta pulsante','text','buttonLabel',b.buttonLabel),
      makeField('Link pulsante','url','buttonUrl',b.buttonUrl),
      makeUpload('Oppure carica un’immagine','image/jpeg,image/png,image/webp,image/gif',async f=>{const u=await uploadImage(f);b.imageUrl=u.src;setEditorStatus('Immagine della finestra caricata. Ricordati di salvare il sito.')}),
      makeUpload('Oppure carica un file video (MP4, WebM, MOV · max 50 MB)','video/*,.mov,.m4v,.mp4,.webm',async f=>{const u=await uploadMediaFile(f);b.type='video';b.videoUrl=u.src;setEditorStatus('File video caricato. Ricordati di salvare il sito.')}),
      layLbl
    );

    const actions=document.createElement('div');actions.className='block-actions';
    const mkAct=(txt,fn,dis=false,danger=false)=>{const btn=document.createElement('button');btn.type='button';btn.className=`editor-button${danger?' danger':''}`;btn.textContent=txt;btn.disabled=dis;btn.onclick=fn;return btn};
    actions.append(
      mkAct(b.visible!==false?'Visibile':'Nascosta',()=>{b.visible=b.visible===false;renderBlockEditor();renderBlockPreview()}),
      mkAct(b.page?'Pagina ✓':'Rendi pagina',()=>{b.page=!b.page;renderBlockEditor();renderBlockPreview();syncCatViewFromHash()}),
      ...(b.page?[mkAct('Apri pagina',()=>{location.hash='#pagina/'+encodeURIComponent(b.id)})]:[]),
      mkAct('Duplica',()=>{blocks.splice(i+1,0,{...b,id:blockId()});renderBlockEditor();renderBlockPreview()}),
      mkAct('Su',()=>{[blocks[i-1],blocks[i]]=[blocks[i],blocks[i-1]];renderBlockEditor();renderBlockPreview()},i===0),
      mkAct('Giù',()=>{[blocks[i],blocks[i+1]]=[blocks[i+1],blocks[i]];renderBlockEditor();renderBlockPreview()},i===blocks.length-1),
      mkAct('Elimina',()=>{if(confirm('Eliminare questa finestra dal sito?')){blocks.splice(i,1);renderBlockEditor();renderBlockPreview()}},false,true)
    );

    const onEdit=ev=>{const k=ev.target.dataset.blockField;if(!k)return;b[k]=ev.target.value;if(k==='visible')card.classList.toggle('is-hidden',b.visible===false);renderBlockPreview()};
    card.oninput=onEdit;card.onchange=onEdit;
    card.append(fields,actions);list.appendChild(card);
  });
}

/* Ultima versione nota dal database: al salvataggio si rilegge la
   versione corrente e si applicano solo le chiavi davvero cambiate
   in locale, così un salvataggio non sovrascrive modifiche recenti
   (evidenza, sfondo, miniature, cestino…) fatte altrove. */
let fzSettingsBase=null;
const fzClone=v=>{try{return JSON.parse(JSON.stringify(v))}catch{return null}};
async function persistSitePayload(updated,successMsg){
  if(!canEdit())return false;
  if(!supabaseClient){siteSettings={...siteSettings,...updated};fzCacheSettings(siteSettings);applySiteSettings();setEditorStatus(`${successMsg} (Supabase non configurato).`);return true}
  let merged={...updated};
  try{
    const {data}=await supabaseClient.from('site_settings').select('settings').eq('id','site').maybeSingle();
    const latest=(data&&data.settings&&typeof data.settings==='object')?data.settings:null;
    if(latest){
      merged={...latest};
      Object.keys(updated).forEach(k=>{
        if(!fzSettingsBase||JSON.stringify(updated[k])!==JSON.stringify(fzSettingsBase[k]))merged[k]=updated[k];
      });
    }
  }catch{}
  if(Array.isArray(merged.canvas))merged.canvas=window.cleanCanvas(merged.canvas);
  if(merged.domOverrides&&typeof merged.domOverrides==='object')merged.domOverrides=window.cleanDomOverrides(merged.domOverrides);
  if(merged.pageBg)merged.pageBg=cleanPageBg(merged.pageBg);
  merged.trash=cleanTrash(merged.trash);
  merged.workMeta=cleanWorkMeta(merged.workMeta);
  merged.student=cleanStudent(merged.student);
  merged.anni=cleanAnni(merged.anni);
  merged.carte=cleanCarte(merged.carte);
  const {error}=await supabaseClient.from('site_settings').upsert({id:'site',settings:merged}).select().single();
  if(error){setEditorStatus(`Salvataggio non riuscito: ${error.message}`);return false}
  fzSettingsBase=fzClone(merged);
  siteSettings={...siteSettings,...merged};
  fzCacheSettings(merged);applySiteSettings();setEditorStatus(successMsg);return true;
}
window.fzPersistSettings=persistSitePayload;

const persistBlocksOnly=()=>persistSitePayload({...siteSettings,blocks:(siteSettings.blocks||[]).map(b=>({...b})),canvas:siteSettings.canvas||[],domOverrides:siteSettings.domOverrides||{}},'Finestre salvate sul sito.');
document.getElementById('saveBlocksNow')?.addEventListener('click',persistBlocksOnly);

document.querySelectorAll('[data-add-block]').forEach(btn=>{
  btn.onclick=()=>{
    const n=(siteSettings.blocks||[]).filter(b=>b.page).length+1;
    const nb={id:blockId(),type:btn.dataset.addBlock,title:'Nuova pagina '+n,body:'',imageUrl:'',videoUrl:'',embedUrl:'',buttonLabel:'',buttonUrl:'',layout:'right',visible:true,page:true};
    (siteSettings.blocks=siteSettings.blocks||[]).push(nb);
    renderBlockEditor();renderBlockPreview();
    location.hash='#pagina/'+encodeURIComponent(nb.id);
    closeManagerPanel();
    ensureVisualEditor().then(()=>setTimeout(()=>document.getElementById('ve-tg')?.click(),80));
    setEditorStatus('Nuova pagina creata: modificala con l’editor visuale e premi Salva.');
  };
});

function hydrateSiteSettings(stored,fromDb=false){
  if(!stored||typeof stored!=='object')return;
  const next={...defaultSiteSettings,...siteSettings};
  if(Array.isArray(stored.blocks))next.blocks=stored.blocks.filter(b=>b&&typeof b==='object').map(cleanBlock);
  CONTENT_KEYS.forEach(k=>{if(typeof stored[k]==='string')next[k]=stored[k]});
  if([2,3,4].includes(+stored.columns))next.columns=+stored.columns;
  if([960,1120,1320].includes(+stored.maxWidth))next.maxWidth=+stored.maxWidth;
  COLOR_KEYS.forEach(k=>{if(isHex(stored[k]))next[k]=stored[k]});
  if(Array.isArray(stored.canvas))next.canvas=window.cleanCanvas?window.cleanCanvas(stored.canvas):[];
  if(stored.domOverrides&&typeof stored.domOverrides==='object')next.domOverrides=window.cleanDomOverrides?window.cleanDomOverrides(stored.domOverrides):{};
  if(stored.pageBg&&typeof stored.pageBg==='object')next.pageBg=cleanPageBg(stored.pageBg);
  next.featuredIds=cleanFeaturedIds(stored.featuredIds);
  if(stored.thumbs&&typeof stored.thumbs==='object')next.thumbs=Object.fromEntries(Object.entries(stored.thumbs).filter(([k,v])=>typeof k==='string'&&typeof v==='string').slice(0,500));
  if(stored.catIntros&&typeof stored.catIntros==='object')next.catIntros=Object.fromEntries(Object.entries(stored.catIntros).filter(([k,v])=>typeof v==='string').map(([k,v])=>[k,v.slice(0,240)]));
  if(typeof stored.heroPrefix==='string')next.heroPrefix=stored.heroPrefix.slice(0,60);
  if(typeof stored.heroWords==='string')next.heroWords=stored.heroWords.slice(0,400);
  if(Array.isArray(stored.trash))next.trash=cleanTrash(stored.trash);
  next.workMeta=cleanWorkMeta(stored.workMeta);
  next.student=cleanStudent(stored.student);
  next.anni=cleanAnni(stored.anni);
  next.carte=cleanCarte(stored.carte);
  siteSettings=next;
  if(fromDb)fzSettingsBase=fzClone(stored);
  const trashIds=new Set((next.trash||[]).map(e=>e.work.id));
  if(trashIds.size&&works.some(w=>trashIds.has(w.id))){
    works=works.filter(w=>!trashIds.has(w.id));
    renderGallery();if(canEdit())renderEditor();
  }
  applySiteSettings();
  if(canEdit()){renderSiteSettingsForm();renderTrash()}
}
window.fzHydrateSettings=hydrateSiteSettings;

try{
  const cachedSite=JSON.parse(localStorage.getItem('fz.site.v1')||'null');
  if(cachedSite&&typeof cachedSite==='object')hydrateSiteSettings(cachedSite);
}catch{}

async function loadSiteSettings(){
  if(!supabaseClient)return;
  const {data,error}=await supabaseClient.from('site_settings').select('settings').eq('id','site').maybeSingle();
  if(error){setEditorStatus(`Impossibile caricare le impostazioni del sito. Esegui lo script SQL aggiornato: ${error.message}`);return}
  if(data?.settings&&typeof data.settings==='object'){
    fzCacheSettings(data.settings);
    hydrateSiteSettings(data.settings,true);renderAnni();
  }
}

document.getElementById('siteSettingsForm').onsubmit=async e=>{
  e.preventDefault();if(!canEdit())return;
  const form=e.currentTarget,v=Object.fromEntries(new FormData(form));
  const updated={
    canvas:siteSettings.canvas||[],
    domOverrides:siteSettings.domOverrides||{},
    blocks:(siteSettings.blocks||[]).map(b=>({...b})),
    pageBg:cleanPageBg(siteSettings.pageBg),featuredIds:cleanFeaturedIds(siteSettings.featuredIds),thumbs:siteSettings.thumbs||{},catIntros:siteSettings.catIntros||{},
    heroPrefix:siteSettings.heroPrefix||defaultSiteSettings.heroPrefix,heroWords:siteSettings.heroWords||defaultSiteSettings.heroWords,trash:cleanTrash(siteSettings.trash),
    workMeta:cleanWorkMeta(siteSettings.workMeta),anni:cleanAnni(siteSettings.anni),carte:cleanCarte(siteSettings.carte),
    student:cleanStudent({scuola:v.studentScuola,indirizzo:v.studentIndirizzo,classe:v.studentClasse,pcto:v.studentPcto}),
    columns:+v.columns,
    maxWidth:+v.maxWidth
  };
  CONTENT_KEYS.forEach(k=>{updated[k]=String(v[k]||'').trim()});
  for(const k of COLOR_KEYS){
    updated[k]=String(v[k]||'');
    if(!isHex(updated[k])){setEditorStatus('Usa un colore valido per ogni elemento grafico.');return}
  }
  if(!updated.title){setEditorStatus('Il titolo del sito non può essere vuoto.');return}
  if(updated.contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updated.contactEmail)){setEditorStatus('Inserisci un indirizzo email valido.');return}
  if(updated.instagramUrl&&!safeExternalUrl(updated.instagramUrl)){setEditorStatus('Il link Instagram deve iniziare con http:// o https://.');return}
  if(![2,3,4].includes(updated.columns)||![960,1120,1320].includes(updated.maxWidth)){setEditorStatus('Scegli un valore valido.');return}
  const btns=[...form.querySelectorAll('button[type="submit"]')];
  btns.forEach(b=>b.disabled=true);
  await persistSitePayload(updated,'Testi e aspetto aggiornati.');
  btns.forEach(b=>b.disabled=false);
};

document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!manager.hidden&&!(typeof lb!=='undefined'&&lb.classList.contains('open'))){
    closeManagerPanel();
    return;
  }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'&&canEdit()&&!manager.hidden){
    if(document.querySelector('[data-admin-tab="site"]')?.classList.contains('active')){
      e.preventDefault();
      if(document.querySelector('[data-site-subtab="blocks"]')?.classList.contains('active'))persistBlocksOnly();
      else document.getElementById('siteSettingsForm')?.requestSubmit();
    }
  }
});

async function loadUsers(){
  if(currentRole!=='admin')return;
  const list=document.getElementById('userList');
  const {data,error}=await supabaseClient.from('site_users').select('id,email,role').order('email');
  if(error){setEditorStatus(`Impossibile caricare gli utenti: ${error.message}`);return}
  list.replaceChildren();
  data.forEach(p=>{
    const row=document.createElement('div');row.className='user-row';
    const idn=document.createElement('span');idn.textContent=p.email||'Email non disponibile';
    if(p.id===currentUser.id){const s=document.createElement('small');s.textContent='Il tuo account';idn.appendChild(s)}
    const sel=document.createElement('select');sel.setAttribute('aria-label',`Ruolo per ${p.email}`);
    [['viewer','Solo visualizzazione'],['editor','Può modificare'],['admin','Amministratore']].forEach(([r,l])=>sel.add(new Option(l,r)));
    sel.value=p.role;sel.disabled=p.id===currentUser.id;
    sel.onchange=async()=>{
      const nr=sel.value;sel.disabled=true;
      const {error:re}=await supabaseClient.rpc('set_site_user_role',{target_user_id:p.id,new_role:nr});
      sel.disabled=p.id===currentUser.id;
      if(re){sel.value=p.role;setEditorStatus(`Modifica ruolo non riuscita: ${re.message}`);return}
      p.role=nr;setEditorStatus(`Ruolo aggiornato per ${p.email}.`);
    };
    row.append(idn,sel);list.appendChild(row);
  });
}

/* --- Categorie & Opere --- */
const nextNumberedTag=(catId,exceptId=null)=>{
  const nums=works.filter(w=>w.id!==exceptId&&workCategoryId(w)===catId).map(w=>numberFromTag(w.tag)||0);
  return '#'+String(Math.max(0,...nums)+1).padStart(2,'0');
};
const numberedTag=(catId,val,exceptId=null)=>{
  const n=val.trim()?Number(val.trim()):Number(nextNumberedTag(catId,exceptId).slice(1));
  if(!Number.isInteger(n)||n<1||n>9999)throw new Error('Il numero deve essere tra 1 e 9999.');
  if(works.some(w=>w.id!==exceptId&&workCategoryId(w)===catId&&numberFromTag(w.tag)===n)){
    throw new Error(`Il numero #${String(n).padStart(2,'0')} è già utilizzato nella categoria selezionata.`);
  }
  return '#'+String(n).padStart(2,'0');
};
const tagForWork=(catId,numVal,exceptId=null)=>catId==='study'&&!numVal.trim()?'Study':numberedTag(catId,numVal,exceptId);

function populateCategorySelect(select,selected,includeAll=false){
  select.replaceChildren();
  if(includeAll){const a=document.createElement('option');a.value='all';a.textContent='Tutte le categorie';select.appendChild(a)}
  categories.forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=c.name;select.appendChild(o)});
  select.value=categories.some(c=>c.id===selected)?selected:(includeAll?'all':categories[0]?.id||'');
}

function renderCategorySelect(){
  const s=document.getElementById('newCategory'),f=document.getElementById('workFilterCategory'),b=document.getElementById('bulkTargetCategory');
  populateCategorySelect(s,s.value||categories[0]?.id||'');
  if(f)populateCategorySelect(f,f.value||'all',true);
  if(b)populateCategorySelect(b,b.value||categories[0]?.id||'');
}

async function createCategoryByName(rawName){
  const name=String(rawName||'').trim();
  if(!name){setEditorStatus('Il nome della categoria non può essere vuoto.');return false}
  if(categories.some(c=>c.name.toLocaleLowerCase()===name.toLocaleLowerCase())){setEditorStatus('Esiste già una categoria con questo nome.');return false}
  const cat={id:crypto.randomUUID(),name,position:Math.max(-1,...categories.map(c=>c.position))+1,is_system:false};
  if(supabaseClient){
    const res=await supabaseClient.from('categories').insert(cat).select().single();
    if(res.error){setEditorStatus(`Aggiunta categoria non riuscita: ${res.error.message}`);return false}
    categories.push({...res.data});
  }else{categories.push(cat)}
  categories.sort((a,b)=>a.position-b.position);
  renderCategoryEditor();renderEditor();renderGallery();
  setEditorStatus(`Categoria “${name}” aggiunta.`);return true;
}

document.querySelectorAll('[data-quick-cat]').forEach(b=>{b.onclick=()=>createCategoryByName(b.dataset.quickCat)});

function renderCategoryEditor(){
  renderCategorySelect();
  syncStudioCounters();
  const list=document.getElementById('categoryList');list.replaceChildren();
  categories.forEach(c=>{
    const cnt=works.filter(w=>workCategoryId(w)===c.id).length;
    const row=document.createElement('div');row.className='category-row';
    const nameIn=document.createElement('input');nameIn.type='text';nameIn.maxLength=40;nameIn.value=c.name;nameIn.setAttribute('aria-label',`Nome categoria ${c.name}`);
    const badge=document.createElement('span');badge.className='category-count';badge.textContent=`${cnt} ${cnt===1?'opera':'opere'}`;
    const save=document.createElement('button');save.type='button';save.className='editor-button';save.textContent='Salva';
    save.onclick=async()=>{
      const name=nameIn.value.trim();
      if(!name){setEditorStatus('Il nome della categoria non può essere vuoto.');return}
      if(categories.some(x=>x.id!==c.id&&x.name.toLocaleLowerCase()===name.toLocaleLowerCase())){setEditorStatus('Esiste già una categoria con questo nome.');return}
      if(supabaseClient){
        const res=await supabaseClient.from('categories').update({name}).eq('id',c.id).select().single();
        if(res.error){setEditorStatus(`Modifica categoria non riuscita: ${res.error.message}`);return}
      }
      categories=categories.map(x=>x.id===c.id?{...x,name}:x);
      renderCategoryEditor();renderEditor();renderGallery();setEditorStatus('Categoria aggiornata.');
    };
    const del=document.createElement('button');del.type='button';del.className='editor-button danger';del.textContent='Elimina';
    del.disabled=c.is_system;del.title=c.is_system?'Le categorie predefinite non si possono eliminare':'';
    del.onclick=async()=>{
      if(c.is_system)return;
      if(works.some(w=>w.category===c.id)){setEditorStatus('Sposta prima le immagini in un’altra categoria, poi potrai eliminarla.');return}
      if(!confirm(`Eliminare la categoria “${c.name}”?`))return;
      if(supabaseClient){const {error}=await supabaseClient.from('categories').delete().eq('id',c.id);if(error){setEditorStatus(`Eliminazione categoria non riuscita: ${error.message}`);return}}
      categories=categories.filter(x=>x.id!==c.id);
      renderCategoryEditor();renderEditor();renderGallery();setEditorStatus('Categoria eliminata.');
    };
    const introIn=document.createElement('input');introIn.type='text';introIn.maxLength=240;introIn.placeholder='Introduzione (una riga)';introIn.value=(siteSettings.catIntros&&siteSettings.catIntros[c.id])||'';introIn.setAttribute('aria-label',`Introduzione categoria ${c.name}`);
    introIn.onchange=async()=>{siteSettings.catIntros={...(siteSettings.catIntros||{}),[c.id]:introIn.value.trim()};await persistSitePayload({...siteSettings},'Introduzione categoria salvata.');renderGallery()};
    row.append(nameIn,introIn,badge,save,del);list.appendChild(row);
  });
}

document.getElementById('categoryForm').onsubmit=async e=>{
  e.preventDefault();
  const nameIn=document.getElementById('categoryName');
  if(await createCategoryByName(nameIn.value))e.currentTarget.reset();
};

document.getElementById('suggestNumberBtn')?.addEventListener('click',()=>{
  const nextTag=nextNumberedTag(document.getElementById('newCategory')?.value||'num');
  const numIn=document.getElementById('newNumber');
  if(numIn)numIn.value=String(Number(nextTag.slice(1)));
});

function syncUploadPreview(){
  const imgIn=document.getElementById('newImage'),titleIn=document.getElementById('newTitle'),prev=document.getElementById('uploadPreview'),hint=document.getElementById('uploadTitlePreview');
  const files=[...(imgIn?.files||[])];
  if(prev){
    prev.replaceChildren();
    files.slice(0,8).forEach(f=>{const u=URL.createObjectURL(f);
      if(isVideoFile(f)){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.title=f.name;v.addEventListener('loadedmetadata',()=>{try{v.currentTime=Math.min(.1,(v.duration||1)/2)}catch{}},{once:true});v.src=u;prev.appendChild(v)}
      else{const im=new Image();im.alt=f.name;im.src=u;im.onload=()=>URL.revokeObjectURL(u);prev.appendChild(im)}});
  }
  if(hint){
    if(!files.length){hint.textContent='';return}
    hint.textContent=files.length===1?`Titolo: ${titleIn?.value.trim()||(files[0].name.replace(/\.[^.]+$/,'').trim()||'Immagine')}`:`${files.length} file selezionati: useranno i rispettivi nomi file`;
  }
}
document.getElementById('newImage')?.addEventListener('change',syncUploadPreview);
document.getElementById('newTitle')?.addEventListener('input',syncUploadPreview);

document.querySelectorAll('[data-pick-file]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.pickFile)?.click()));
const dropzone=document.getElementById('nwDropzone');
dropzone?.addEventListener('dragover',e=>{e.preventDefault();dropzone.classList.add('is-over')});
dropzone?.addEventListener('dragleave',()=>dropzone.classList.remove('is-over'));
dropzone?.addEventListener('drop',e=>{
  e.preventDefault();dropzone.classList.remove('is-over');
  const imgIn=document.getElementById('newImage');
  if(!imgIn||!e.dataTransfer?.files?.length)return;
  const dt=new DataTransfer();
  for(const f of e.dataTransfer.files)dt.items.add(f);
  imgIn.files=dt.files;
  syncUploadPreview();
});

function updateBulkUi(){
  const lbl=document.getElementById('bulkSelectedCount');
  if(lbl)lbl.textContent=`${selectedWorkIds.size} ${selectedWorkIds.size===1?'selezionata':'selezionate'}`;
}

async function quickMoveWorkCategory(workId,targetCatId){
  const i=works.findIndex(w=>w.id===workId);if(i<0)return;
  const cur=works[i];if(workCategoryId(cur)===targetCatId)return;
  const tag=tagForWork(targetCatId,'',cur.id);
  const tCat=categories.find(c=>c.id===targetCatId);
  if(supabaseClient){
    const {data,error}=await supabaseClient.from('works').update({category:targetCatId,tag}).eq('id',cur.id).select('*').single();
    if(error){setEditorStatus(`Spostamento categoria non riuscito: ${error.message}`);renderEditor();return}
    works[i]={...cur,...data,note_tag:data.note_tag??cur.note_tag??''};
  }else{works[i]={...cur,category:targetCatId,tag}}
  renderGallery();renderCategoryEditor();renderEditor();
  setEditorStatus(`“${cur.title}” spostata in “${tCat?.name||targetCatId}”.`);
}

async function reorderWorkToTarget(sourceId,targetId){
  if(!sourceId||!targetId||sourceId===targetId)return;
  const fromIdx=works.findIndex(w=>w.id===sourceId);
  const toIdx=works.findIndex(w=>w.id===targetId);
  if(fromIdx<0||toIdx<0)return;
  const reordered=[...works];
  const [moved]=reordered.splice(fromIdx,1);
  reordered.splice(toIdx,0,moved);
  const updatedList=reordered.map((w,pos)=>({...w,position:pos}));

  if(supabaseClient){
    const changed=updatedList.filter(w=>{
      const orig=works.find(x=>x.id===w.id);
      return !orig||orig.position!==w.position;
    });
    for(const item of changed){
      const {error}=await supabaseClient.from('works').update({position:item.position}).eq('id',item.id);
      if(error){setEditorStatus(`Riordino non riuscito: ${error.message}`);return}
    }
  }
  works=updatedList;
  renderGallery();renderEditor();
  setEditorStatus(`Posizione aggiornata per “${moved.title}” (nuovo ordine #${toIdx+1}).`);
}

function attachWorkRowDrag(grip,row,itemsBox){
  grip.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    e.stopPropagation();
    const sourceId=row.dataset.workId;
    const rows=[...itemsBox.querySelectorAll('.nw-item')];
    const sx=e.clientX,sy=e.clientY;
    let active=false,dropTarget=null;

    const clearMarkers=()=>rows.forEach(r=>r.classList.remove('dragging-row','drop-target-above','drop-target-below'));
    const onMove=m=>{
      if(!active&&Math.hypot(m.clientX-sx,m.clientY-sy)<4)return;
      if(!active){active=true;row.classList.add('dragging-row')}
      rows.forEach(r=>r.classList.remove('drop-target-above','drop-target-below'));
      dropTarget=null;
      for(const r of rows){
        if(r===row)continue;
        const rect=r.getBoundingClientRect();
        if(m.clientY>=rect.top-6&&m.clientY<=rect.bottom+6){
          dropTarget=r;
          const after=m.clientY>rect.top+rect.height/2;
          r.classList.add(after?'drop-target-below':'drop-target-above');
          break;
        }
      }
    };
    const onUp=()=>{
      window.removeEventListener('pointermove',onMove);
      window.removeEventListener('pointerup',onUp);
      window.removeEventListener('pointercancel',onUp);
      clearMarkers();
      if(active&&dropTarget){
        reorderWorkToTarget(sourceId,dropTarget.dataset.workId);
      }
    };
    window.addEventListener('pointermove',onMove);
    window.addEventListener('pointerup',onUp);
    window.addEventListener('pointercancel',onUp);
  };
}

function buildWorkRow(work,index,itemsBox){
  const wCat=workCategoryId(work);
  const isOpen=openWorkSettingsIds.has(work.id);
  const card=document.createElement('div');
  card.className=`nw-item${isOpen?' is-settings-open':''}`;
  card.dataset.workId=work.id;

  /* Riga livello compatta stile Procreate: anteprima + info + azioni rapide + pulsante ⚙ */
  const layerRow=document.createElement('div');layerRow.className='nw-layer-row';

  const dragGrip=document.createElement('span');dragGrip.className='row-drag-grip';dragGrip.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/></svg>';dragGrip.title='Trascina per riordinare';
  attachWorkRowDrag(dragGrip,card,itemsBox);

  const selChk=document.createElement('input');selChk.type='checkbox';selChk.className='work-select-chk';
  selChk.checked=selectedWorkIds.has(work.id);
  selChk.setAttribute('aria-label',`Seleziona ${work.title}`);
  selChk.onchange=()=>{if(selChk.checked)selectedWorkIds.add(work.id);else selectedWorkIds.delete(work.id);updateBulkUi()};

  const img=document.createElement('img');img.className='nw-layer-thumb';img.src=thumbFor(work);img.alt=work.title;img.loading='lazy';

  const info=document.createElement('div');info.className='nw-layer-info';
  const titleEl=document.createElement('div');titleEl.className='nw-layer-title';titleEl.textContent=work.title;
  const subEl=document.createElement('div');subEl.className='nw-layer-sub';
  const badge=document.createElement('span');badge.className='layer-badge';badge.textContent=`#${index+1} · ${work.tag||''}`;
  subEl.appendChild(badge);
  if(work.note_tag){
    const tagSpan=document.createElement('span');tagSpan.textContent=`[${work.note_tag}]`;subEl.appendChild(tagSpan);
  }
  info.append(titleEl,subEl);

  const actions=document.createElement('div');actions.className='nw-layer-actions';
  const upBtn=document.createElement('button');upBtn.type='button';upBtn.className='editor-button';upBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>';upBtn.title='Sposta su';upBtn.disabled=index===0;upBtn.onclick=()=>moveWork(index,-1);
  const dnBtn=document.createElement('button');dnBtn.type='button';dnBtn.className='editor-button';dnBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';dnBtn.title='Sposta giù';dnBtn.disabled=index===works.length-1;dnBtn.onclick=()=>moveWork(index,1);

  const gearBtn=document.createElement('button');
  gearBtn.type='button';
  gearBtn.className=`editor-button nw-gear-btn${isOpen?' is-active':''}`;
  gearBtn.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></svg>';
  gearBtn.title='Impostazioni e modifica opera';
  gearBtn.setAttribute('aria-label',`Impostazioni per ${work.title}`);
  gearBtn.setAttribute('aria-expanded',String(isOpen));
  gearBtn.onclick=()=>{
    const nowOpen=!openWorkSettingsIds.has(work.id);
    if(nowOpen)openWorkSettingsIds.add(work.id);else openWorkSettingsIds.delete(work.id);
    card.classList.toggle('is-settings-open',nowOpen);
    gearBtn.classList.toggle('is-active',nowOpen);
    gearBtn.setAttribute('aria-expanded',String(nowOpen));
  };

  const delBtn=document.createElement('button');delBtn.type='button';delBtn.className='editor-button danger';delBtn.textContent='Elimina';
  delBtn.onclick=async()=>{
    if(works.length===1){setEditorStatus('Deve rimanere almeno un’immagine.');return}
    if(!confirm(`Spostare “${work.title}” nel cestino? Potrai ripristinarla.`))return;
    await softDeleteWorks([work]);
  };

  actions.append(upBtn,dnBtn,gearBtn,delBtn);
  layerRow.append(dragGrip,selChk,img,info,actions);

  /* Cassetto impostazioni dettagliate (aperto tramite il pulsante ⚙) */
  const drawer=document.createElement('div');drawer.className='nw-item-drawer';
  const mkLbl=(txt,ctrl,span2=false)=>{const l=document.createElement('label');l.className=`editor-field${span2?' nw-span2':''}`;l.textContent=txt;l.appendChild(ctrl);return l};
  const titleIn=document.createElement('input');titleIn.type='text';titleIn.maxLength=120;titleIn.value=work.title;
  const catSel=document.createElement('select');populateCategorySelect(catSel,wCat);
  const numIn=document.createElement('input');numIn.type='number';numIn.min='1';numIn.max='9999';numIn.step='1';numIn.inputmode='numeric';numIn.value=numberFromTag(work.tag)||'';
  const saveNumBtn=document.createElement('button');saveNumBtn.type='button';saveNumBtn.className='editor-button';saveNumBtn.textContent='Num';saveNumBtn.title='Salva solo il numero';
  const numBox=document.createElement('span');numBox.className='inline-input-btn';numBox.append(numIn,saveNumBtn);
  const noteIn=document.createElement('input');noteIn.type='text';noteIn.maxLength=80;noteIn.value=work.note_tag||'';
  const descIn=document.createElement('textarea');descIn.maxLength=1000;descIn.rows=2;descIn.value=work.description||'';
  const fileIn=document.createElement('input');fileIn.type='file';fileIn.accept=FZ_VIDEO_ACCEPT;

  const saveBtn=document.createElement('button');saveBtn.type='button';saveBtn.className='editor-button primary';saveBtn.textContent='Salva modifiche';
  const closeDrawerBtn=document.createElement('button');closeDrawerBtn.type='button';closeDrawerBtn.className='editor-button';closeDrawerBtn.textContent='Chiudi';
  closeDrawerBtn.onclick=()=>{openWorkSettingsIds.delete(work.id);card.classList.remove('is-settings-open');gearBtn.classList.remove('is-active');gearBtn.setAttribute('aria-expanded','false')};

  /* Maturità: anno, riflessione, processo */
  const wm=metaFor(work);
  const annoIn=document.createElement('input');annoIn.type='text';annoIn.maxLength=30;annoIn.placeholder='es. 2024/25 · 4ª';annoIn.value=wm.anno||'';
  const rifIsp=document.createElement('textarea');rifIsp.maxLength=1500;rifIsp.rows=2;rifIsp.value=wm.riflessione.ispirazione||'';
  const rifTec=document.createElement('textarea');rifTec.maxLength=1500;rifTec.rows=2;rifTec.value=wm.riflessione.tecnica||'';
  const rifImp=document.createElement('textarea');rifImp.maxLength=1500;rifImp.rows=2;rifImp.value=wm.riflessione.imparato||'';
  const procBox=document.createElement('div');procBox.className='proc-editor nw-span2';
  const procTitle=document.createElement('div');procTitle.className='proc-editor-title';procTitle.textContent='Processo — foto delle fasi (bozza → opera finita)';
  const procList=document.createElement('div');procList.className='proc-editor-list';
  const renderProcList=()=>{
    procList.replaceChildren();
    const steps=metaFor(work).process;
    if(!steps.length){const p=document.createElement('p');p.className='editor-status';p.textContent='Nessuna foto di processo. Aggiungile qui sotto: si vedranno aprendo l’opera.';procList.appendChild(p)}
    steps.forEach((step,si)=>{
      const row=document.createElement('div');row.className='proc-editor-row';
      const im=document.createElement('img');im.src=thumbSrc(step.src);im.alt='';im.loading='lazy';
      const cap=document.createElement('input');cap.type='text';cap.maxLength=200;cap.placeholder=`Fase ${si+1} — didascalia (facoltativa)`;cap.value=step.caption||'';
      cap.onchange=async()=>{const m=metaFor(work);m.process[si].caption=cap.value.trim();await saveWorkMeta(work.id,m,'Didascalia processo salvata.')};
      const mkB=(txt,title,fn)=>{const b=document.createElement('button');b.type='button';b.className='editor-button';b.textContent=txt;b.title=title;b.onclick=fn;return b};
      const move=async d=>{const m=metaFor(work);const j=si+d;if(j<0||j>=m.process.length)return;[m.process[si],m.process[j]]=[m.process[j],m.process[si]];await saveWorkMeta(work.id,m,'Ordine processo salvato.');renderEditor()};
      row.append(im,cap,mkB('↑','Sposta prima',()=>move(-1)),mkB('↓','Sposta dopo',()=>move(1)),
        mkB('✕','Elimina foto processo',async()=>{if(!confirm('Eliminare questa foto del processo?'))return;
          const m=metaFor(work);const [gone]=m.process.splice(si,1);await saveWorkMeta(work.id,m,'Foto processo eliminata.');
          const p=storagePath(gone.src);if(p&&supabaseClient)supabaseClient.storage.from('gallery').remove([p]).catch(()=>{});
          renderEditor()}));
      procList.appendChild(row);
    });
  };
  renderProcList();
  const procFile=document.createElement('input');procFile.type='file';procFile.accept=FZ_VIDEO_ACCEPT;procFile.multiple=true;
  const procAdd=document.createElement('button');procAdd.type='button';procAdd.className='editor-button primary';procAdd.textContent='Aggiungi foto / video processo';
  procAdd.onclick=async()=>{
    const files=[...procFile.files];
    if(!files.length){rowStatus.textContent='Scegli prima le foto o i video del processo.';procFile.focus();return}
    procAdd.disabled=true;
    try{
      const m=metaFor(work);
      const res=await fzPool(files,3,f=>uploadImage(f),(d,t)=>{rowStatus.textContent=`Caricamento processo ${d} di ${t}…`});
      const bad=res.find(r=>!r.ok);if(bad)throw bad.error;
      res.forEach(r=>m.process.push({src:r.value.src,caption:''}));
      await saveWorkMeta(work.id,m,'Foto del processo aggiunte.');
      procFile.value='';renderGallery();renderEditor();
      const st2=workList.querySelector(`[data-work-id="${CSS.escape(work.id)}"] .row-status`);
      if(st2)st2.textContent='Foto del processo aggiunte.';
    }catch(err){rowStatus.textContent=`Processo non caricato: ${err.message}`}
    finally{procAdd.disabled=false}
  };
  const procAddRow=document.createElement('div');procAddRow.className='proc-add-row';procAddRow.append(procFile,procAdd);
  procBox.append(procTitle,procList,procAddRow);

  /* Punti di annotazione: tocca l'immagine per aggiungere una nota */
  const hotBox=document.createElement('div');hotBox.className='proc-editor nw-span2';
  const hotTitle=document.createElement('div');hotTitle.className='proc-editor-title';hotTitle.textContent='Annotazioni — tocca un punto dell’opera per aggiungere una nota (tecnica, luce, composizione)';
  const hotStage=document.createElement('div');hotStage.className='hot-editor-stage';
  const hotImg=document.createElement('img');hotImg.src=thumbFor(work);hotImg.alt=work.title||'';hotImg.loading='lazy';hotImg.draggable=false;
  hotStage.appendChild(hotImg);
  const hotList=document.createElement('div');hotList.className='proc-editor-list';
  const renderHot=()=>{
    hotStage.querySelectorAll('.hot-dot').forEach(d=>d.remove());
    hotList.replaceChildren();
    (metaFor(work).hotspots||[]).forEach((h,hi)=>{
      const d=document.createElement('span');d.className='hot-dot';d.style.left=(h.x*100)+'%';d.style.top=(h.y*100)+'%';d.textContent=hi+1;hotStage.appendChild(d);
      const row=document.createElement('div');row.className='proc-editor-row';
      const t=document.createElement('span');t.className='hot-editor-note';t.textContent=(hi+1)+'. '+h.note;
      const del=document.createElement('button');del.type='button';del.className='editor-button';del.textContent='✕';del.title='Elimina annotazione';
      del.onclick=async()=>{const m=metaFor(work);m.hotspots.splice(hi,1);await saveWorkMeta(work.id,m,'Annotazione eliminata.');renderHot()};
      row.append(t,del);hotList.appendChild(row);
    });
  };
  hotStage.onclick=async e=>{
    const r=hotImg.getBoundingClientRect();if(!r.width)return;
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(x<0||x>1||y<0||y>1)return;
    const note=prompt('Nota per questo punto (es. tratteggio, luce, composizione):','');
    if(note===null||!note.trim())return;
    const m=metaFor(work);m.hotspots=[...(m.hotspots||[]),{x,y,note:note.trim().slice(0,240)}].slice(0,12);
    await saveWorkMeta(work.id,m,'Annotazione aggiunta.');renderHot();
  };
  renderHot();
  hotBox.append(hotTitle,hotStage,hotList);

  const drawerBtns=document.createElement('div');drawerBtns.className='nw-item-btns nw-span2';drawerBtns.append(saveBtn,closeDrawerBtn);

  const gridBox=document.createElement('div');gridBox.className='nw-item-grid';
  const rowStatus=document.createElement('p');rowStatus.className='row-status nw-span2';rowStatus.setAttribute('role','status');
  gridBox.append(
    mkLbl('Titolo',titleIn),
    mkLbl('Categoria',catSel),
    mkLbl('Numero',numBox),
    mkLbl('Strumenti / Tag',noteIn),
    mkLbl('Descrizione',descIn,true),
    mkLbl('Anno scolastico / classe',annoIn),
    mkLbl('Riflessione — ispirazione',rifIsp,true),
    mkLbl('Riflessione — tecnica',rifTec,true),
    mkLbl('Riflessione — cosa ho imparato',rifImp,true),
    procBox,
    hotBox,
    mkLbl('Sostituisci file (immagine o video)',fileIn,true),
    drawerBtns,
    rowStatus
  );

  saveNumBtn.onclick=async()=>{
    const prev=works.find(x=>x.id===work.id);if(!prev)return;
    const wi=works.indexOf(prev);
    rowStatus.textContent='Salvataggio numero…';saveNumBtn.disabled=true;
    try{
      const tag=tagForWork(catSel.value,numIn.value,prev.id);
      if(supabaseClient){
        const {data,error}=await supabaseClient.from('works').update({tag,category:catSel.value}).eq('id',prev.id).select('*').single();
        if(error)throw error;
        if(data.tag!==tag)throw new Error('Il database non ha confermato il numero richiesto.');
        works[wi]={...prev,...data};
      }else{
        works[wi]={...prev,tag,category:catSel.value};
      }
      renderGallery();
      numIn.value=numberFromTag(works[wi].tag)||'';
      badge.textContent=`#${wi+1} · ${works[wi].tag||''}`;
      rowStatus.textContent=works[wi].tag==='Study'?'Salvato · Senza numero':`Numero salvato: ${works[wi].tag}`;
      setEditorStatus(`Numero aggiornato per “${works[wi].title}”.`);
    }catch(err){rowStatus.textContent=`Numero non salvato: ${err.message}`;setEditorStatus(`Numero non salvato: ${err.message}`)}
    finally{saveNumBtn.disabled=false}
  };

  saveBtn.onclick=async()=>{
    const newTitle=titleIn.value.trim();
    if(!newTitle){setEditorStatus('Il titolo non può essere vuoto.');return}
    const prev=works.find(x=>x.id===work.id);if(!prev)return;
    const wi=works.indexOf(prev);
    let repPath;
    rowStatus.textContent='Salvataggio modifiche…';
    try{
      const tag=tagForWork(catSel.value,numIn.value,prev.id);
      let src=prev.src;
      if(fileIn.files[0]){const up=await uploadImage(fileIn.files[0]);src=up.src;repPath=up.path}
      const noteTag=noteIn.value.trim();
      const updated={src,title:newTitle,tag,category:catSel.value,description:descIn.value.trim()};
      if(supabaseClient){
        let res=await supabaseClient.from('works').update({...updated,note_tag:noteTag}).eq('id',prev.id).select().single();
        if(res.error&&/note_tag/i.test(res.error.message||''))res=await supabaseClient.from('works').update(updated).eq('id',prev.id).select().single();
        if(res.error)throw res.error;
        works[wi]={...prev,...res.data,note_tag:res.data.note_tag??noteTag};
      }else{
        works[wi]={...prev,...updated,note_tag:noteTag};
      }
      fileIn.value='';
      const mNow=metaFor(prev);
      await saveWorkMeta(prev.id,{process:mNow.process,hotspots:mNow.hotspots||[],anno:annoIn.value.trim(),
        riflessione:{ispirazione:rifIsp.value.trim(),tecnica:rifTec.value.trim(),imparato:rifImp.value.trim()}},
        'Modifiche, riflessione e anno salvati.');
      renderGallery();renderEditor();
      const statusEl=workList.querySelector(`[data-work-id="${CSS.escape(prev.id)}"] .row-status`);
      if(statusEl)statusEl.textContent='Modifiche salvate.';
      setEditorStatus('Modifiche salvate.');
    }catch(err){
      if(repPath&&supabaseClient)await supabaseClient.storage.from('gallery').remove([repPath]);
      rowStatus.textContent=`Non salvato: ${err.message}`;setEditorStatus(`Salvataggio non riuscito: ${err.message}`);return;
    }
    if(repPath&&supabaseClient){
      const oldPath=storagePath(prev.src);
      if(oldPath){const {error}=await supabaseClient.storage.from('gallery').remove([oldPath]);if(error)setEditorStatus(`Modifica salvata; non è stato possibile rimuovere il vecchio file: ${error.message}`)}
    }
  };

  drawer.appendChild(gridBox);
  card.append(layerRow,drawer);
  return card;
}

function getFilteredWorksEntries(){
  const q=(document.getElementById('workSearchInput')?.value||'').trim().toLocaleLowerCase();
  const catF=document.getElementById('workFilterCategory')?.value||'all';
  return works.map((work,index)=>({work,index})).filter(({work})=>{
    if(catF!=='all'&&workCategoryId(work)!==catF)return false;
    return !q||`${work.title||''} ${work.tag||''} ${work.note_tag||''} ${work.description||''}`.toLocaleLowerCase().includes(q);
  });
}


function featuredWorks(){
  const ids=cleanFeaturedIds(siteSettings.featuredIds);
  if(!ids||!ids.length)return works.slice(0,9);
  return ids.map(id=>works.find(w=>w.id===id)).filter(Boolean);
}
async function saveFeatured(ids){
  siteSettings.featuredIds=cleanFeaturedIds(ids);
  renderFeaturedEditor();renderGallery();
  await persistSitePayload({...siteSettings,featuredIds:siteSettings.featuredIds},'Opere in evidenza aggiornate.');
}
function renderFeaturedEditor(){
  const list=document.getElementById('featuredList'),sel=document.getElementById('featuredAddSelect');
  if(!list||!sel)return;
  const cur=featuredWorks(),curIds=cur.map(w=>w.id);
  list.replaceChildren();
  cur.forEach((w,i)=>{
    const row=document.createElement('div');row.className='featured-row';
    const im=document.createElement('img');im.src=thumbFor(w);im.alt='';im.loading='lazy';
    const t=document.createElement('span');t.textContent=w.title||'Opera';
    const mk=(label,title,fn,dis)=>{const b=document.createElement('button');b.type='button';b.className='editor-button';b.innerHTML=label;b.title=title;b.disabled=Boolean(dis);b.onclick=fn;return b};
    row.append(im,t,
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>','Sposta su',()=>{const ids=[...curIds];[ids[i-1],ids[i]]=[ids[i],ids[i-1]];saveFeatured(ids)},i===0),
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>','Sposta giù',()=>{const ids=[...curIds];[ids[i+1],ids[i]]=[ids[i],ids[i+1]];saveFeatured(ids)},i===cur.length-1),
      mk('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>','Togli dall\'evidenza',()=>saveFeatured(curIds.filter(id=>id!==w.id))));
    list.appendChild(row);
  });
  sel.replaceChildren();
  works.filter(w=>!curIds.includes(w.id)).forEach(w=>sel.add(new Option(w.title||'Opera',w.id)));
  document.getElementById('featuredAddBtn').disabled=!sel.options.length;
}
document.getElementById('featuredAddBtn')?.addEventListener('click',()=>{
  const id=document.getElementById('featuredAddSelect').value;if(!id)return;
  saveFeatured([...featuredWorks().map(w=>w.id),id]);
});
document.getElementById('featuredUploadBtn')?.addEventListener('click',async()=>{
  const inp=document.getElementById('featuredUploadInput'),st=document.getElementById('featuredStatus');
  const files=[...inp.files];
  if(!files.length){st.textContent='Scegli almeno un\'immagine o un video da caricare.';inp.focus();return}
  const cat=document.getElementById('newCategory').value||categories[0]?.id||'study';
  const newIds=[];const pos0=Math.max(-1,...works.map(x=>x.position))+1;
  const num0=Math.max(0,...works.filter(w=>workCategoryId(w)===cat).map(w=>numberFromTag(w.tag)).filter(Boolean))+1;
  const res=await fzPool(files,3,async(f,i)=>{
    const up=await uploadImage(f);
    const base={id:crypto.randomUUID(),position:pos0+i,src:up.src,
      title:f.name.replace(/\.[^.]+$/,'').trim().slice(0,120)||'Immagine',
      tag:cat==='study'?'Study':numberedTag(cat,String(num0+i)),
      category:cat,description:''};
    let r=await supabaseClient.from('works').insert({...base,note_tag:''}).select().single();
    if(r.error&&/note_tag/i.test(r.error.message||''))r=await supabaseClient.from('works').insert(base).select().single();
    if(r.error)throw r.error;return r.data;
  },(d,t,f)=>{st.textContent=`Caricamento ${d} di ${t}: ${f.name}…`});
  const badF=res.find(r=>!r.ok);
  res.forEach(r=>{if(r.ok){works.push({...r.value,note_tag:r.value.note_tag??''});newIds.push(r.value.id)}});
  if(badF){st.textContent=`Errore: ${badF.error.message}`;if(!newIds.length)return}
  works.sort((x,y)=>x.position-y.position);inp.value='';
  await saveFeatured([...featuredWorks().map(w=>w.id),...newIds]);
  renderEditor();st.textContent='Caricate in evidenza.';
});


/* --- Cestino: eliminazione morbida (originale conservato) --- */
async function softDeleteWorks(list){
  const ids=new Set(list.map(w=>w.id));
  const entries=list.map(w=>({work:{...w},deletedAt:new Date().toISOString()}));
  siteSettings.trash=[...entries,...cleanTrash(siteSettings.trash).filter(e=>!ids.has(e.work.id))].slice(0,100);
  works=works.filter(w=>!ids.has(w.id));
  ids.forEach(id=>{selectedWorkIds.delete(id);openWorkSettingsIds.delete(id)});
  renderGallery();renderCategoryEditor();renderEditor();renderTrash();updateBulkUi();
  const ok=await persistSitePayload({...siteSettings},list.length===1?'Opera spostata nel cestino.':'Opere spostate nel cestino.');
  if(!ok)setEditorStatus('Spostamento nel cestino non salvato sul server: ricarica la pagina per verificare.');
  return ok;
}
function renderTrash(){
  const list=document.getElementById('trashList');if(!list)return;
  const trash=cleanTrash(siteSettings.trash);
  list.replaceChildren();
  if(!trash.length){
    const p=document.createElement('p');p.className='editor-status';
    p.textContent='Il cestino è vuoto. Le opere eliminate finiscono qui e si possono ripristinare.';
    list.appendChild(p);return;
  }
  trash.forEach(entry=>{
    const w=entry.work;
    const row=document.createElement('div');row.className='featured-row';
    const im=document.createElement('img');im.src=thumbFor(w);im.alt='';
    const t=document.createElement('span');t.textContent=w.title||'Opera';
    const restore=document.createElement('button');restore.type='button';restore.className='editor-button';restore.textContent='Ripristina';
    restore.onclick=async()=>{
      siteSettings.trash=cleanTrash(siteSettings.trash).filter(e=>e.work.id!==w.id);
      if(!works.some(x=>x.id===w.id)){works.push({...w});works.sort((a,b)=>(a.position||0)-(b.position||0))}
      renderGallery();renderCategoryEditor();renderEditor();renderTrash();
      await persistSitePayload({...siteSettings},'Opera ripristinata dal cestino.');
    };
    const purge=document.createElement('button');purge.type='button';purge.className='editor-button danger';purge.textContent='Elimina per sempre';
    purge.onclick=async()=>{
      if(!confirm(`Eliminare per sempre “${w.title||'Opera'}”? Il file originale verrà cancellato.`))return;
      try{
        if(supabaseClient){
          const {error}=await supabaseClient.from('works').delete().eq('id',w.id);
          if(error)throw error;
          const paths=[storagePath(w.src),storagePath((siteSettings.thumbs||{})[w.src]||'')].filter(Boolean);
          if(paths.length)await supabaseClient.storage.from('gallery').remove(paths);
          if(siteSettings.thumbs)delete siteSettings.thumbs[w.src];
        }
        siteSettings.trash=cleanTrash(siteSettings.trash).filter(e=>e.work.id!==w.id);
        renderTrash();
        await persistSitePayload({...siteSettings},'Opera eliminata definitivamente.');
      }catch(err){setEditorStatus(`Eliminazione definitiva non riuscita: ${err.message}`)}
    };
    row.append(im,t,restore,purge);list.appendChild(row);
  });
}

/* --- Genera miniature mancanti per le opere vecchie --- */
let fzGenThumbsRunning=false;
async function generateMissingThumbs(){
  const btn=document.getElementById('genThumbsBtn'),st=document.getElementById('genThumbsStatus');
  if(fzGenThumbsRunning)return;
  if(!supabaseClient){if(st)st.textContent='Supabase non configurato.';return}
  const thumbs=siteSettings.thumbs||{};
  const missing=works.filter(w=>w.src&&!thumbs[w.src]&&!/\.gif(\?|$)/i.test(w.src)&&!isVideoSrc(w.src));
  if(!missing.length){if(st)st.textContent='Tutte le opere hanno già una miniatura.';return}
  fzGenThumbsRunning=true;if(btn)btn.disabled=true;
  let done=0,failed=0;
  for(const w of missing){
    if(st)st.textContent=`Miniature: ${done+failed+1} di ${missing.length} — ${w.title||'Opera'}…`;
    try{
      const resp=await fetch(w.src);
      if(!resp.ok)throw new Error('HTTP '+resp.status);
      const blob=await resp.blob();
      const tb=await makeThumb(new File([blob],'thumb',{type:blob.type||'image/jpeg'}));
      if(!tb){siteSettings.thumbs={...(siteSettings.thumbs||{}),[w.src]:w.src};done++;continue}
      const base=storagePath(w.src);
      const tpath=base?base.replace(/\.[^.]+$/,'')+'-thumb.webp':crypto.randomUUID()+'-thumb.webp';
      const {error}=await supabaseClient.storage.from('gallery').upload(tpath,tb,{cacheControl:'3600',contentType:'image/webp',upsert:true});
      if(error)throw error;
      const {data}=supabaseClient.storage.from('gallery').getPublicUrl(tpath);
      siteSettings.thumbs={...(siteSettings.thumbs||{}),[w.src]:data.publicUrl};
      done++;if(done%8===0)await persistSitePayload({...siteSettings},'Miniature in corso…');
    }catch{failed++}
  }
  await persistSitePayload({...siteSettings},'Miniature generate.');
  renderGallery();
  if(st)st.textContent=`Fatto: ${done} miniature create${failed?`, ${failed} non riuscite`:''}.`;
  if(btn)btn.disabled=false;fzGenThumbsRunning=false;
}
document.getElementById('genThumbsBtn')?.addEventListener('click',()=>generateMissingThumbs());
let fzAutoThumbsScheduled=false;
function scheduleAutoThumbs(){
  if(fzAutoThumbsScheduled||!canEdit())return;
  if(navigator.connection&&navigator.connection.saveData)return;
  const thumbs=siteSettings.thumbs||{};
  if(!works.some(w=>w.src&&!thumbs[w.src]&&!/\.gif(\?|$)/i.test(w.src)&&!isVideoSrc(w.src)))return;
  fzAutoThumbsScheduled=true;
  setTimeout(()=>{if(canEdit())generateMissingThumbs()},6000);
}

function renderEditor(){
  workList.replaceChildren();
  syncStudioCounters();
  if(editorTools.hidden)return;
  renderCategorySelect();
  updateBulkUi();
  const filtered=getFilteredWorksEntries();
  if(!filtered.length){
    const p=document.createElement('p');p.className='editor-status';p.textContent='Nessuna opera corrisponde ai filtri selezionati.';workList.appendChild(p);return;
  }
  const wrap=document.createElement('div');wrap.className='nw-catalog';
  const known=new Set(categories.map(c=>c.id));
  const groups=categories.map(c=>({id:c.id,name:c.name,entries:filtered.filter(({work})=>workCategoryId(work)===c.id)})).filter(g=>g.entries.length);
  const orphans=filtered.filter(({work})=>!known.has(workCategoryId(work)));
  if(orphans.length)groups.push({id:'other',name:'Altre opere',entries:orphans});

  groups.forEach(g=>{
    const block=document.createElement('section');
    const col=collapsedCatBlocks.has(g.id);
    block.className=`nw-group${col?' is-collapsed':''}`;
    const head=document.createElement('div');head.className='nw-group-head';
    const title=document.createElement('div');title.style.cssText='display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;min-width:0';
    const nm=document.createElement('span');nm.textContent=g.name;nm.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    const badge=document.createElement('span');badge.className='nw-chip';badge.textContent=`${g.entries.length} ${g.entries.length===1?'opera':'opere'}`;
    title.append(nm,badge);
    const tBtn=document.createElement('button');tBtn.type='button';tBtn.className='editor-button';tBtn.textContent=col?'Espandi':'Comprimi';
    tBtn.onclick=()=>{if(collapsedCatBlocks.has(g.id))collapsedCatBlocks.delete(g.id);else collapsedCatBlocks.add(g.id);renderEditor()};
    head.append(title,tBtn);
    const itemsBox=document.createElement('div');itemsBox.className='nw-group-body';
    g.entries.forEach(({work,index})=>itemsBox.appendChild(buildWorkRow(work,index,itemsBox)));
    block.append(head,itemsBox);wrap.appendChild(block);
  });
  workList.appendChild(wrap);
}

document.getElementById('bulkSelectVisible')?.addEventListener('click',()=>{
  getFilteredWorksEntries().forEach(({work})=>selectedWorkIds.add(work.id));
  renderEditor();
});
document.getElementById('bulkClearSelection')?.addEventListener('click',()=>{
  selectedWorkIds.clear();
  renderEditor();
});
document.getElementById('bulkMoveBtn')?.addEventListener('click',async()=>{
  const targetCatId=document.getElementById('bulkTargetCategory')?.value;
  if(!selectedWorkIds.size||!targetCatId)return;
  const ids=[...selectedWorkIds];
  for(const id of ids){
    await quickMoveWorkCategory(id,targetCatId);
  }
  selectedWorkIds.clear();
  updateBulkUi();
});
document.getElementById('bulkDeleteBtn')?.addEventListener('click',async()=>{
  if(!selectedWorkIds.size)return;
  const count=selectedWorkIds.size;
  if(works.length-count<1){setEditorStatus('Deve rimanere almeno un’immagine nella galleria.');return}
  if(!confirm(`Spostare ${count} ${count===1?'opera selezionata':'opere selezionate'} nel cestino? Potrai ripristinarle.`))return;
  const list=works.filter(w=>selectedWorkIds.has(w.id));
  await softDeleteWorks(list);
});

document.getElementById('toggleAllCatBlocks')?.addEventListener('click',e=>{
  const ids=categories.map(c=>c.id);
  const allCol=ids.length>0&&ids.every(id=>collapsedCatBlocks.has(id));
  if(allCol){collapsedCatBlocks.clear();e.currentTarget.textContent='Comprimi gruppi'}
  else{ids.forEach(id=>collapsedCatBlocks.add(id));e.currentTarget.textContent='Espandi gruppi'}
  renderEditor();
});
document.getElementById('workSearchInput')?.addEventListener('input',renderEditor);
document.getElementById('workFilterCategory')?.addEventListener('change',renderEditor);
document.getElementById('workFilterReset')?.addEventListener('click',()=>{
  const s=document.getElementById('workSearchInput'),c=document.getElementById('workFilterCategory');
  if(s)s.value='';if(c)c.value='all';collapsedCatBlocks.clear();renderEditor();
});

const storagePath=src=>{const m='/storage/v1/object/public/gallery/',i=src.indexOf(m);return i<0?null:decodeURIComponent(src.slice(i+m.length))};

async function moveWork(index,dir){
  const targetIdx=index+dir;
  if(targetIdx<0||targetIdx>=works.length)return;
  const cur=works[index],tgt=works[targetIdx],posA=cur.position,posB=tgt.position;
  try{
    if(supabaseClient){
      const [u1,u2]=await Promise.all([
        supabaseClient.from('works').update({position:posB}).eq('id',cur.id).select('id').single(),
        supabaseClient.from('works').update({position:posA}).eq('id',tgt.id).select('id').single()
      ]);
      if(u1.error||u2.error)throw u1.error||u2.error;
    }
    works[index]={...cur,position:posB};works[targetIdx]={...tgt,position:posA};
    works.sort((a,b)=>a.position-b.position);
    renderGallery();renderEditor();
    setEditorStatus(`Livello aggiornato: “${cur.title}” spostato ${dir<0?'su':'giù'}.`);
  }catch(err){setEditorStatus(`Livello non modificato: ${err.message}`)}
}

async function uploadMediaFile(file,presetPath){
  const mimes={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','video/ogg':'ogg','video/quicktime':'mov','video/x-m4v':'m4v'};
  const nameExt=(file?.name||'').split('.').pop().toLowerCase();
  const ext=mimes[file?.type]||(['mp4','webm','mov','m4v','ogg','3gp'].includes(nameExt)?nameExt:((file?.type||'').startsWith('video/')?'mp4':null));
  if(!file||!ext)throw new Error('Usa un file immagine (JPG, PNG, WebP, GIF) o video (MP4, WebM, MOV).');
  if(file.size>50*1024*1024)throw new Error('Ogni file può pesare al massimo 50 MB.');
  if(!supabaseClient)throw new Error('Supabase non configurato.');
  const path=presetPath||`${crypto.randomUUID()}.${ext}`;
  const ctype=({mov:'video/quicktime',m4v:'video/x-m4v',mp4:'video/mp4',webm:'video/webm',ogg:'video/ogg','3gp':'video/3gpp'})[ext]||file.type||'application/octet-stream';
  await new Promise(async(resolve,reject)=>{
    let token=null;
    try{let{data}=await supabaseClient.auth.getSession();if(!data?.session){const r=await supabaseClient.auth.refreshSession();data=r.data}token=data?.session?.access_token||null}catch{}
    if(!token)return reject(new Error('Sessione scaduta: esci e accedi di nuovo, poi riprova il caricamento.'));
    const xhr=new XMLHttpRequest();let sent=0;fzUp.start(file.size);
    xhr.open('POST',`${SUPABASE_URL}/storage/v1/object/gallery/${encodeURIComponent(path)}`);
    xhr.setRequestHeader('apikey',SUPABASE_PUBLISHABLE_KEY);
    xhr.setRequestHeader('Authorization','Bearer '+token);
    xhr.setRequestHeader('Content-Type',ctype);
    xhr.setRequestHeader('x-upsert','false');
    xhr.setRequestHeader('cache-control','max-age=31536000');
    xhr.upload.onprogress=e=>{if(e.lengthComputable){fzUp.add(e.loaded-sent);sent=e.loaded}};
    xhr.onload=()=>{fzUp.end(file.size-sent);
      if(xhr.status>=200&&xhr.status<300)return resolve();
      let msg='',needRender=false;try{msg=JSON.parse(xhr.responseText)?.message||''}catch{}
      reject(new Error(/mime|content.?type|not allowed/i.test(msg)?`Formato non accettato dal server (${ctype}). Prova MP4 o MOV.`:/size|too large|exceeded/i.test(msg)?'File troppo grande: massimo 50 MB.':`Caricamento non riuscito: ${msg||('HTTP '+xhr.status)}`))};
    xhr.onerror=()=>{fzUp.end(file.size-sent);reject(new Error('Caricamento non riuscito: connessione interrotta. Riprova.'))};
    xhr.send(file);
  });
  const {data}=supabaseClient.storage.from('gallery').getPublicUrl(path);
  return {path,src:data.publicUrl};
}

/* Upload veloce senza perdere qualità: ridimensiona solo oltre 2400px
   (o PNG molto pesanti) in WebP q0.9 visivamente lossless; miniatura
   dalla stessa decodifica, caricata in parallelo; salvataggio
   impostazioni raggruppato una sola volta. Video: mai ricodificati. */
const fzPool=async(items,limit,fn,onDone)=>{let i=0,done=0;const out=new Array(items.length);
  await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{
    while(i<items.length){const k=i++;try{out[k]={ok:true,value:await fn(items[k],k)}}catch(err){out[k]={ok:false,error:err}}
      done++;onDone&&onDone(done,items.length,items[k])}}));return out};
let fzThumbSaveT=0;
const fzScheduleThumbSave=()=>{clearTimeout(fzThumbSaveT);fzThumbSaveT=setTimeout(()=>persistSitePayload({...siteSettings},'Miniature salvate.').catch(()=>{}),1500)};
const fzCanvasBlob=(bmp,w,h,type,q)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const cx=cv.getContext('2d');cx.imageSmoothingQuality='high';cx.drawImage(bmp,0,0,w,h);
  return new Promise(r=>cv.toBlob(r,type,q))};
async function makeThumb(file,bmp){
  if(file.type==='image/gif')return null;
  try{
    bmp=bmp||await createImageBitmap(file);
    const scale=Math.min(1,512/Math.max(bmp.width,bmp.height));
    if(scale>=1&&file.type==='image/webp')return null;
    return await fzCanvasBlob(bmp,Math.max(1,Math.round(bmp.width*scale)),Math.max(1,Math.round(bmp.height*scale)),'image/webp',.72);
  }catch{return null}
}
async function prepareImage(file){
  if(file.type==='image/gif')return{file,thumb:null};
  let bmp;try{bmp=await createImageBitmap(file)}catch{return{file,thumb:await makeThumb(file)}}
  const maxDim=Math.max(bmp.width,bmp.height);
  const thumbP=makeThumb(file,bmp);
  let out=file;
  if(maxDim>2400||file.size>2.5*1024*1024){
    const sc=Math.min(1,2400/maxDim);
    let blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/webp',.9);
    if(!blob||blob.type!=='image/webp')blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/jpeg',.92);
    if(blob&&blob.size<file.size)out=new File([blob],file.name.replace(/\.[^.]+$/,'')+(blob.type==='image/webp'?'.webp':'.jpg'),{type:blob.type});
  }
  return{file:out,thumb:await thumbP};
}
/* Poster video: primo fotogramma (o a 0,1s) -> WebP 512, come le miniature */
function captureVideoPoster(file){
  return new Promise(resolve=>{
    const url=URL.createObjectURL(file),v=document.createElement('video');
    let done=false;const fin=b=>{if(done)return;done=true;URL.revokeObjectURL(url);resolve(b)};
    v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
    v.addEventListener('loadeddata',()=>{try{v.currentTime=Math.min(.1,(v.duration||1)/2)}catch{fin(null)}},{once:true});
    v.addEventListener('seeked',async()=>{
      try{const sc=Math.min(1,512/Math.max(v.videoWidth,v.videoHeight));
        fin(await fzCanvasBlob(v,Math.max(1,Math.round(v.videoWidth*sc)),Math.max(1,Math.round(v.videoHeight*sc)),'image/webp',.72));
      }catch{fin(null)}
    },{once:true});
    v.addEventListener('error',()=>fin(null),{once:true});
    setTimeout(()=>fin(null),4000);
  });
}
async function uploadImage(file){
  if(isVideoFile(file)){
    /* Video: originale intatto (mai ricodificato) + poster in parallelo */
    const base=crypto.randomUUID();
    const ext=({ 'video/quicktime':'mov','video/x-m4v':'m4v','video/webm':'webm','video/ogg':'ogg'}[file.type])||((file.name.split('.').pop()||'').toLowerCase().match(/^(mp4|webm|mov|m4v|ogg)$/)?.[1])||'mp4';
    const posterP=captureVideoPoster(file).catch(()=>null);
    const up=await uploadMediaFile(file,base+'.'+ext);
    const poster=await posterP;
    let posterUrl=null;
    if(poster&&supabaseClient){const {error}=await supabaseClient.storage.from('gallery').upload(base+'-thumb.webp',poster,{cacheControl:'31536000',contentType:poster.type||'image/webp',upsert:true});if(!error)posterUrl=supabaseClient.storage.from('gallery').getPublicUrl(base+'-thumb.webp').data.publicUrl}
    if(posterUrl){up.thumb=posterUrl;siteSettings.thumbs={...(siteSettings.thumbs||{}),[up.src]:posterUrl};fzScheduleThumbSave()}
    return up;
  }
  if(!file||!isMediaFile(file))throw new Error('Usa un’immagine JPG, PNG, WebP, GIF, HEIC o un video MP4, WebM, MOV.');
  let prep=await prepareImage(file);
  if(['image/heic','image/heif'].includes(prep.file.type)||/\.(heic|heif)$/i.test(prep.file.name||'')){
    /* HEIC iPad: decodifica e converti in WebP/JPEG alta qualita' */
    let bmp;try{bmp=await createImageBitmap(file)}catch{throw new Error('Foto HEIC non leggibile da questo browser: esportala come JPG e riprova.')}
    const sc=Math.min(1,2400/Math.max(bmp.width,bmp.height));
    let blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/webp',.92);
    if(!blob||blob.type!=='image/webp')blob=await fzCanvasBlob(bmp,Math.round(bmp.width*sc),Math.round(bmp.height*sc),'image/jpeg',.94);
    if(!blob)throw new Error('Conversione HEIC non riuscita: esporta la foto come JPG.');
    prep={file:new File([blob],file.name.replace(/\.[^.]+$/,'')+(blob.type==='image/webp'?'.webp':'.jpg'),{type:blob.type}),thumb:prep.thumb||await makeThumb(file,bmp)};
  }
  const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[prep.file.type];
  const base=crypto.randomUUID();
  const up=await uploadMediaFile(prep.file,base+'.'+ext);
  let thumbUrl=null;
  if(prep.thumb&&supabaseClient){const {error}=await supabaseClient.storage.from('gallery').upload(base+'-thumb.webp',prep.thumb,{cacheControl:'31536000',contentType:prep.thumb.type||'image/webp',upsert:true});if(!error)thumbUrl=supabaseClient.storage.from('gallery').getPublicUrl(base+'-thumb.webp').data.publicUrl}
  if(thumbUrl){up.thumb=thumbUrl;siteSettings.thumbs={...(siteSettings.thumbs||{}),[up.src]:thumbUrl};fzScheduleThumbSave()}
  return up;
}


/* --- Caricamento fallito: cache locale + avviso con Riprova --- */
function showLoadNotice(text){
  const n=document.getElementById('loadNotice'),t=document.getElementById('loadNoticeText');
  if(n&&t){t.textContent=text;n.hidden=false}
}
function hideLoadNotice(){const n=document.getElementById('loadNotice');if(n)n.hidden=true}
function renderFromWorksCache(){
  try{
    const c=JSON.parse(localStorage.getItem('fz.works.v1')||'null');
    if(!c||!Array.isArray(c.w)||!c.w.length)return false;
    if(Array.isArray(c.c)&&c.c.length)categories=c.c;
    const trashIds=new Set(cleanTrash(siteSettings.trash).map(e=>e.work.id));
    works=c.w.filter(w=>w&&typeof w.id==='string'&&typeof w.src==='string'&&!trashIds.has(w.id));
    if(!works.length)return false;
    renderGallery();renderEditor();fzDomPrecompute(works);
    return true;
  }catch{return false}
}
function handleLoadFailure(){
  const hadCache=works.length>0||renderFromWorksCache();
  if(!works.length)renderGallery(); /* rimuove lo skeleton */
  showLoadNotice(hadCache
    ?'Connessione non riuscita: stai vedendo l’ultima versione salvata su questo dispositivo.'
    :'Connessione non riuscita: impossibile caricare le opere.');
}
document.getElementById('loadRetryBtn')?.addEventListener('click',async()=>{
  hideLoadNotice();
  await Promise.all([loadSiteSettings(),loadWorks(false)]);
});

async function loadWorks(seedIfEmpty=false){
  fzProgress(null,'Caricamento delle opere…');
  try{return await loadWorksInner(seedIfEmpty)}finally{if(!fzUp.files)fzProgress(null)}
}
async function loadWorksInner(seedIfEmpty=false){
  if(!supabaseClient){handleLoadFailure();return}
  const worksReq=Promise.resolve(supabaseClient.from('works').select('*').order('position'));
  const {data:loadedCats,error:catErr}=await supabaseClient.from('categories').select('*').order('position');
  if(catErr){categories=defaultCategories.map(c=>({...c}));setEditorStatus(`Impossibile caricare le categorie. Esegui lo script SQL aggiornato in Supabase: ${catErr.message}`)}
  else categories=loadedCats.length?loadedCats.map(c=>{const {symbol:_ignored,...rest}=c;return rest}):defaultCategories.map(c=>({...c}));
  renderFilters();renderCategoryEditor();
  const {data,error}=await worksReq;
  if(error){setEditorStatus(`Impossibile caricare le immagini condivise. Verifica di aver eseguito lo script SQL aggiornato: ${error.message}`);handleLoadFailure();return}
  window.fzLive=true;hideLoadNotice();
  if(data.length){
    const trashIds=new Set(cleanTrash(siteSettings.trash).map(e=>e.work.id));
    const fresh=data.sort((a,b)=>a.position-b.position).map(w=>({...w,note_tag:w.note_tag||''})).filter(w=>!trashIds.has(w.id));
    const sig=a=>a.map(w=>[w.id,w.src,w.position,workCategoryId(w),w.title].join(':')).join('|');
    const same=sig(fresh)===sig(works);
    works=fresh;
    if(!same){renderGallery();renderEditor()}else fzCacheWorks();
    fzDomPrecompute(works);syncOperaFromHash();return;
  }
  if(seedIfEmpty&&'indexedDB' in window){
    const legacy=await new Promise(res=>{
      const req=indexedDB.open('sketch-portfolio',1);
      req.onupgradeneeded=()=>req.transaction.abort();req.onerror=()=>res(null);
      req.onsuccess=()=>{const db=req.result;if(!db.objectStoreNames.contains('gallery')){db.close();res(null);return}
        const tx=db.transaction('gallery','readonly'),g=tx.objectStore('gallery').get('works');
        g.onsuccess=()=>res(g.result);g.onerror=()=>res(null);tx.oncomplete=()=>db.close()};
    });
    if(legacy?.length&&confirm('Sono state trovate modifiche salvate solo in questo browser. Vuoi importarle nella galleria condivisa?')){
      const seed=[],paths=[];
      try{
        for(const [pos,w] of legacy.entries()){
          let src=w.src;
          if(src.startsWith('data:')){const blob=await fetch(src).then(r=>r.blob());const up=await uploadImage(new File([blob],`import.${blob.type.split('/')[1]||'img'}`,{type:blob.type}));src=up.src;paths.push(up.path)}
          seed.push({...w,id:crypto.randomUUID(),position:pos,src,description:w.description||'',note_tag:w.note_tag||'',category:w.tag==='Study'?'study':'num'});
        }
        const {data:created,error:ie}=await supabaseClient.from('works').insert(seed).select();
        if(ie)throw ie;
        works=created.sort((a,b)=>a.position-b.position).map(w=>({...w,note_tag:w.note_tag||''}));
        setEditorStatus('Modifiche locali importate nella galleria condivisa.');
      }catch(err){if(paths.length)await supabaseClient.storage.from('gallery').remove(paths);setEditorStatus(`Inizializzazione non riuscita: ${err.message}`);return}
    }
  }
  if(!works.length)works=[];
  renderGallery();renderEditor();fzDomPrecompute(works);syncOperaFromHash();
}

loginForm.onsubmit=async e=>{e.preventDefault();if(!supabaseClient)return;const {error}=await supabaseClient.auth.signInWithPassword({email:document.getElementById('loginEmail').value.trim(),password:document.getElementById('loginPassword').value});if(error)setEditorStatus(`Accesso non riuscito: ${error.message}`)};
let fzAuthGen=0;
logoutButton.onclick=async()=>{
  /* Uscita immediata in UI: non aspettare l'evento auth (puo' tardare o
     non arrivare); invalida anche eventuali verifiche ruolo in corso. */
  fzAuthGen++;
  setEditorAccess(null);
  closeManagerPanel();
  if(!supabaseClient)return;
  const {error}=await supabaseClient.auth.signOut();
  if(error)setEditorStatus(`Uscita non riuscita: ${error.message}`);
  setEditorAccess(null);closeManagerPanel();
};

async function loadUserSession(user){
  const gen=++fzAuthGen;
  let role=null;
  if(user){
    const {data,error}=await supabaseClient.from('site_users').select('role').eq('id',user.id).maybeSingle();
    if(gen!==fzAuthGen)return; /* logout/login piu' recente: non resuscitare l'admin */
    if(error){role='viewer';setEditorStatus(`Impossibile verificare il tuo ruolo; accesso limitato alla sola lettura: ${error.message}`)}
    else role=data?.role||'viewer';
  }
  if(gen!==fzAuthGen)return;
  setEditorAccess(user,role);
  await Promise.all([
    loadSiteSettings().finally(()=>fzReady('fz-load-t')),
    loadWorks(Boolean(user&&canEdit())).finally(()=>fzReady('fz-load-g'))
  ]);
  if(role==='admin')await loadUsers();
  scheduleAutoThumbs();
}

document.getElementById('uploadForm').onsubmit=async e=>{
  e.preventDefault();
  const form=e.currentTarget,imgIn=document.getElementById('newImage'),titleIn=document.getElementById('newTitle'),numIn=document.getElementById('newNumber'),noteIn=document.getElementById('newNoteTag'),descIn=document.getElementById('newDescription'),st=document.getElementById('uploadStatus'),subBtn=form.querySelector('button[type="submit"]');
  const files=[...imgIn.files];
  if(!files.length){st.textContent='Scegli almeno un’immagine o un video da caricare.';fzToast(st.textContent,true);imgIn.focus();return}
  for(const f of files){
    if(!isMediaFile(f)){st.textContent=`“${f.name}” (${f.type||'formato sconosciuto'}) non è un’immagine JPG, PNG, WebP, GIF, HEIC o un video MP4, WebM, MOV.`;fzToast(st.textContent,true);return}
    if(f.size>50*1024*1024){st.textContent=`“${f.name}” pesa ${(f.size/1048576).toFixed(1)} MB: supera il limite di 50 MB.`;fzToast(st.textContent,true);return}
  }
  const cat=document.getElementById('newCategory').value;if(!categories.some(c=>c.id===cat)){st.textContent='Categoria non valida: ricarica la pagina e riprova.';fzToast(st.textContent,true);return}const customTitle=titleIn.value.trim(),noteTag=noteIn.value.trim(),description=descIn.value.trim();
  const used=new Set(works.filter(w=>workCategoryId(w)===cat).map(w=>numberFromTag(w.tag)).filter(Boolean));
  const firstNum=numIn.value.trim()?+numIn.value.trim():Math.max(0,...used)+1;
  if(cat!=='study'||numIn.value.trim()){
    if(!Number.isInteger(firstNum)||firstNum<1||firstNum+files.length-1>9999){st.textContent='La numerazione deve rimanere tra 1 e 9999.';return}
    for(let i=0;i<files.length;i++)if(used.has(firstNum+i)){st.textContent=`Il numero #${String(firstNum+i).padStart(2,'0')} è già utilizzato.`;return}
  }
  subBtn.disabled=true;st.textContent=`Caricamento di ${files.length} ${files.length===1?'file':'file'}…`;fzProgress(0,`Caricamento 0% · 0 di ${files.length} file`);let ok=0;const errs=[];const pos0=Math.max(-1,...works.map(x=>x.position))+1;
  const res=await fzPool(files,3,async(f,i)=>{
    let up;
    try{
      const tag=cat==='study'&&!numIn.value.trim()?'Study':numberedTag(cat,String(firstNum+i));
      up=await uploadImage(f);
      const finalTitle=files.length===1&&customTitle?customTitle:(f.name.replace(/\.[^.]+$/,'').trim().slice(0,120)||'Immagine');
      const base={id:crypto.randomUUID(),position:pos0+i,src:up.src,title:finalTitle,tag,category:cat,description};
      let r=await supabaseClient.from('works').insert({...base,note_tag:noteTag}).select().single();
      if(r.error&&/note_tag/i.test(r.error.message||''))r=await supabaseClient.from('works').insert(base).select().single();
      if(r.error)throw new Error(`File caricato ma opera non salvata: ${r.error.message}`);
      return{...r.data,note_tag:r.data.note_tag??noteTag};
    }catch(err){
      if(up)await supabaseClient.storage.from('gallery').remove([up.path]).catch(()=>{});
      throw err;
    }
  },(d,t,f)=>{st.textContent=`Caricamento ${d} di ${t}: ${f.name}…`});
  res.forEach((r,i)=>{if(r.ok){works.push(r.value);ok++}else errs.push(`${files[i].name}: ${r.error.message}`)});
  works.sort((a,b)=>a.position-b.position);
  subBtn.disabled=false;renderGallery();renderEditor();
  if(!errs.length){form.reset();syncUploadPreview();st.textContent=`${ok} ${ok===1?'opera aggiunta':'opere aggiunte'}.`;fzToast(`Caricamento completato: ${st.textContent}`)}
  else{st.textContent=`Caricate ${ok} di ${files.length} opere. Errori: ${errs.join(' · ')}`;fzToast(st.textContent,true)}
  setEditorStatus(st.textContent);
};


/* --- Maturità: percorso, presentazione, PDF, chi sono studente --- */
function renderStudent(){
  const box=document.getElementById('studentInfo');if(!box)return;
  const st=cleanStudent(siteSettings.student);
  const rows=[['Scuola',st.scuola],['Indirizzo',st.indirizzo],['Classe',st.classe]].filter(([,v])=>v);
  box.replaceChildren();
  box.hidden=!rows.length&&!st.pcto;
  rows.forEach(([k,v])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=k+': ';p.append(b,document.createTextNode(v));box.appendChild(p)});
  if(st.pcto){const h=document.createElement('p');const b=document.createElement('b');b.textContent='PCTO / esperienze';h.appendChild(b);box.appendChild(h);
    st.pcto.split(/\n+/).filter(Boolean).forEach(line=>{const p=document.createElement('p');p.className='student-pcto';p.textContent=line;box.appendChild(p)})}
}
function renderPercorso(){
  const sec=document.getElementById('percorso');if(!sec)return;
  const byYear=new Map();
  works.forEach(w=>{const y=metaFor(w).anno.trim();if(y){if(!byYear.has(y))byYear.set(y,[]);byYear.get(y).push(w)}});
  sec.dataset.hasYears=byYear.size?'1':'';
  sec.replaceChildren();
  if(!byYear.size){sec.hidden=true;return}
  const h=document.createElement('h2');h.className='percorso-title';h.textContent='Il mio percorso';sec.appendChild(h);
  [...byYear.keys()].sort((a,b)=>a.localeCompare(b,'it',{numeric:true})).forEach(year=>{
    const g=document.createElement('div');g.className='percorso-year';
    const gh=document.createElement('h3');gh.textContent=year;g.appendChild(gh);
    const row=document.createElement('div');row.className='percorso-row';
    byYear.get(year).forEach(w=>{
      const b=document.createElement('button');b.type='button';b.className='percorso-card';b.dataset.workId=w.id;
      const im=fzMediaEl(w);
      const s=document.createElement('span');s.textContent=w.title;
      b.append(im,s);fzVideoBadge(b,w);fzDomWatch(b,w);b.onclick=()=>openLb(works.indexOf(w));row.appendChild(b);
    });
    g.appendChild(row);sec.appendChild(g);
  });
  sec.hidden=Boolean(currentCatView)||Boolean(currentPageView)||Boolean(currentAnniView);
}

/* --- Anni: raccolta INDIPENDENTE e manuale (pulsante calendario vicino ad Accedi).
   settings.anni = {anno:{scuola:[id],fuori:[id]}}: si riempie solo a mano
   (scegliendo opere gia' caricate o caricando file dentro l'anno).
   Nessun raggruppamento automatico per anno/data. --- */
let anniPickYear=null;const anniPickSel=new Set();let anniBusy=false;let anniSelYear=null;
let anniSelSection='tutte';const anniDest={}; /* anno -> 'scuola'|'fuori' (destinazione admin) */
const ANNI_SECTIONS=[['scuola','Scuola'],['fuori','Fuori scuola']];
const anniIdsOf=(data,year,sec)=>data[year]?.[sec]||[];
const anniAllIds=(data,year)=>[...anniIdsOf(data,year,'scuola'),...anniIdsOf(data,year,'fuori')];
const anniData=()=>cleanAnni(siteSettings.anni);
const anniYears=data=>Object.keys(data).sort((a,b)=>b.localeCompare(a,'it',{numeric:true}));
const anniYearsAsc=data=>Object.keys(data).sort((a,b)=>a.localeCompare(b,'it',{numeric:true}));
const anniWorksOf=ids=>{const by=new Map(works.map(w=>[w.id,w]));return ids.map(id=>by.get(id)).filter(Boolean)};
const fzYearId=y=>'anni-'+y.toLowerCase().replace(/[^a-z0-9]+/g,'-');
/* Salvataggio anni: ottimistico + debounce/coalescing.
   Prima: ogni ⇄ bloccava TUTTI i pulsanti (anniBusy) per l'intero giro
   Supabase (select+upsert) e ridisegnava tutto 2 volte -> tap ignorati.
   Ora: UI aggiornata subito, i tap rapidi si fondono in UNA scrittura. */
let anniSaveTimer=null,anniSavePending=null,anniSaveInFlight=false,anniLastSaved=null,anniLatest=null;
function saveAnni(next,msg,opts){
  if(!canEdit())return Promise.resolve(false);
  if(!anniSavePending&&!anniSaveInFlight)anniLastSaved=anniData();
  siteSettings.anni=cleanAnni(next);anniLatest=siteSettings.anni;
  if(!(opts&&opts.light))renderAnni(); /* strutturale: 1 solo render ottimistico */
  return new Promise(resolve=>{
    if(!anniSavePending)anniSavePending={msg,resolvers:[]};
    anniSavePending.msg=msg;anniSavePending.resolvers.push(resolve);
    clearTimeout(anniSaveTimer);anniSaveTimer=setTimeout(anniFlushSave,450);
  });
}
async function anniFlushSave(){
  if(anniSaveInFlight||!anniSavePending)return;
  const job=anniSavePending;anniSavePending=null;anniSaveInFlight=true;anniBusy=true;
  const payload=anniLatest;
  let ok=false;
  try{ok=await persistSitePayload({...siteSettings,anni:payload},job.msg)}catch(e){ok=false}
  anniSaveInFlight=false;anniBusy=false;
  if(ok){anniLastSaved=payload;
    /* persist puo' aver rimesso in siteSettings un anni piu' vecchio:
       se nel frattempo ci sono stati altri tap, vince l'ultimo stato */
    if(anniLatest&&anniLatest!==payload)siteSettings.anni=anniLatest;
    if(!anniSavePending)fzToast(job.msg);
  }else if(anniSavePending){
    /* stato cumulativo: il prossimo flush include anche questa modifica */
    siteSettings.anni=anniLatest;
  }else{
    if(anniLastSaved)siteSettings.anni=anniLastSaved;
    anniLatest=siteSettings.anni;renderAnni();
    fzToast('Salvataggio anni non riuscito: riprova.',true);
  }
  job.resolvers.forEach(r=>r(ok));
  if(anniSavePending){clearTimeout(anniSaveTimer);anniSaveTimer=setTimeout(anniFlushSave,120)}
}
function anniBtn(label,title,fn,cls){const b=document.createElement('button');b.type='button';b.className='anni-btn '+(cls||'');b.textContent=label;b.title=title;b.setAttribute('aria-label',title||label);if(fn)b.onclick=fn;return b}
/* Aggiorna solo contatori (niente rebuild di card/immagini) */
function anniRefreshCounts(year){
  const data=anniData(),total=anniAllIds(data,year).length;
  const sec=document.getElementById(fzYearId(year));
  const gc=sec&&sec.querySelector('.anni-count');if(gc)gc.textContent=total+(total===1?' opera':' opere');
  ANNI_SECTIONS.forEach(([k,label])=>{
    const sh=sec&&sec.querySelector(`.anni-subhead[data-section="${k}"]`);
    if(sh)sh.textContent=label+' \u00b7 '+anniIdsOf(data,year,k).length;});
  const lc=document.querySelector(`[data-anni-count="${CSS.escape(year)}"]`);
  if(lc)lc.textContent=total+(total===1?' opera':' opere')+' \u00b7 Scuola '+anniIdsOf(data,year,'scuola').length+' / Fuori '+anniIdsOf(data,year,'fuori').length;
}
function anniSyncRowCtl(row){
  const wraps=[...row.querySelectorAll(':scope > .anni-card-wrap')];
  wraps.forEach((w,i)=>{const up=w.querySelector('[data-anni-act="up"]'),dn=w.querySelector('[data-anni-act="down"]');
    if(up)up.disabled=i===0;if(dn)dn.disabled=i===wraps.length-1;});
}
/* Delegazione: 1 listener sul pane, indici letti dallo stato corrente
   (niente closure con wi/ws vecchi, niente rebuild a ogni tap) */
function anniCardCtlClick(e){
  const btn=e.target.closest('[data-anni-act]');if(!btn||btn.disabled||!canEdit())return;
  const{anniAct:act,anniYear:year,anniSection:key,anniId:id}=btn.dataset;
  const data=anniData();if(!data[year])return;
  const ids=data[year][key],wi=ids.indexOf(id);if(wi<0)return;
  const wrap=btn.closest('.anni-card-wrap'),row=wrap&&wrap.parentElement;
  const other=key==='scuola'?'fuori':'scuola',otherLabel=key==='scuola'?'Fuori scuola':'Scuola';
  let msg='',needRender=false;
  if(act==='swap'){
    data[year][key]=ids.filter(x=>x!==id);
    data[year][other]=[...new Set([...data[year][other],id])];
    msg=`Opera spostata in ${otherLabel} (${year}).`;
    const pane=document.getElementById('anniWorksPane');
    const target=pane&&pane.querySelector(`.anni-works-row[data-section="${other}"]`);
    if(wrap&&target){target.appendChild(wrap);
      btn.dataset.anniSection=other;btn.title='Sposta in '+(other==='scuola'?'Fuori scuola':'Scuola');
      btn.setAttribute('aria-label',btn.title);
      const rm=wrap.querySelector('[data-anni-act="remove"]');
      if(rm){rm.dataset.anniSection=other}
      const up=wrap.querySelector('[data-anni-act="up"]'),dn=wrap.querySelector('[data-anni-act="down"]');
      if(up)up.dataset.anniSection=other;if(dn)dn.dataset.anniSection=other;
      if(row)anniSyncRowCtl(row);anniSyncRowCtl(target);
    }else if(wrap){wrap.remove();
      if(anniSelSection==='tutte')needRender=true;} /* sezione vuota: niente riga target */
  }else if(act==='up'||act==='down'){
    const j=wi+(act==='up'?-1:1);if(j<0||j>=ids.length)return;
    [ids[wi],ids[j]]=[ids[j],ids[wi]];data[year][key]=ids;
    msg=`Ordine ${key==='scuola'?'Scuola':'Fuori scuola'} ${year} aggiornato.`;
    if(wrap&&row){const sib=act==='up'?wrap.previousElementSibling:wrap.nextElementSibling;
      if(sib)row.insertBefore(wrap,act==='up'?sib:sib.nextElementSibling);
      anniSyncRowCtl(row);}
  }else if(act==='remove'){
    data[year][key]=ids.filter(x=>x!==id);
    msg=`Opera tolta da ${year} (${key==='scuola'?'Scuola':'Fuori scuola'}).`;
    if(wrap)wrap.remove();
  }else return;
  saveAnni(data,msg,{light:true});
  anniRefreshCounts(year);
  /* riga svuotata: serve la nota "nessuna opera" -> unico caso di rebuild pane */
  if(needRender||(row&&!row.querySelector('.anni-card-wrap')))renderAnniWorks(year);
}
async function fzAnniUpload(year,files,statusEl,section='scuola'){
  if(!canEdit()||!files.length)return;
  for(const f of files){
    if(!isMediaFile(f)){fzToast(`“${f.name}” non è un’immagine o un video valido.`,true);return}
    if(f.size>50*1024*1024){fzToast(`“${f.name}” supera il limite di 50 MB.`,true);return}
  }
  const catSel=document.getElementById('newCategory')?.value;
  const cat=categories.some(c=>c.id===catSel)?catSel:(categories[0]?.id||'study');
  const pos0=Math.max(-1,...works.map(x=>x.position))+1;
  const num0=Math.max(0,...works.filter(w=>workCategoryId(w)===cat).map(w=>numberFromTag(w.tag)).filter(Boolean))+1;
  if(statusEl)statusEl.textContent=`Caricamento di ${files.length} file in ${year}…`;
  fzProgress(0,`Caricamento 0% · 0 di ${files.length} file`);
  const res=await fzPool(files,3,async(f,i)=>{
    let up;
    try{
      up=await uploadImage(f);
      const base={id:crypto.randomUUID(),position:pos0+i,src:up.src,
        title:f.name.replace(/\.[^.]+$/,'').trim().slice(0,120)||'Immagine',
        tag:cat==='study'?'Study':numberedTag(cat,String(num0+i)),category:cat,description:''};
      let r=await supabaseClient.from('works').insert({...base,note_tag:''}).select().single();
      if(r.error&&/note_tag/i.test(r.error.message||''))r=await supabaseClient.from('works').insert(base).select().single();
      if(r.error)throw new Error(`File caricato ma opera non salvata: ${r.error.message}`);
      return{...r.data,note_tag:r.data.note_tag??''};
    }catch(err){if(up)await supabaseClient.storage.from('gallery').remove([up.path]).catch(()=>{});throw err}
  },(d,t,f)=>{if(statusEl)statusEl.textContent=`Caricamento ${d} di ${t}: ${f.name}…`});
  const added=[],errs=[];
  res.forEach((r,i)=>{if(r.ok){works.push(r.value);added.push(r.value.id)}else errs.push(`${files[i].name}: ${r.error.message}`)});
  works.sort((a,b)=>a.position-b.position);
  renderGallery();renderEditor();
  if(added.length&&!(year in anniData())){fzToast(`Anno ${year} eliminato durante il caricamento: opere caricate in galleria, non aggiunte a un anno.`,true)}
  else if(added.length){
    const data=anniData();data[year][section]=[...new Set([...data[year][section],...added])];
    const ok=await saveAnni(data,added.length===1?`Opera caricata in ${year}.`:`${added.length} opere caricate in ${year}.`);
    if(!ok)fzToast('Opere caricate, ma non aggiunte all’anno: aggiungile con “Aggiungi opere”.',true);
  }
  if(errs.length)fzToast(`Caricate ${added.length} di ${files.length}. Errori: ${errs.join(' · ')}`,true);
}

function anniSelectYear(year,updateWorks=true){
  const changed=anniSelYear!==year;anniSelYear=year;
  const big=document.getElementById('anniBigYear');
  if(big&&big.textContent!==String(year)){big.textContent=year;if(changed&&!fzReduceMotion()){big.classList.remove('pop');void big.offsetWidth;big.classList.add('pop')}}
  const view=document.getElementById('anniView');if(!view)return;
  const years=anniYearsAsc(anniData()),i=Math.max(0,years.indexOf(year));
  const frac=years.length>1?i/(years.length-1):0;
  const handle=view.querySelector('.anni-tl-handle'),fill=view.querySelector('.anni-tl-fill'),track=view.querySelector('.anni-tl-track');
  if(handle){handle.setAttribute('aria-valuenow',String(i));handle.setAttribute('aria-valuetext',year)}
  if(track&&track._anniDropTo)track._anniDropTo(frac);
  else{if(handle)handle.style.left=`calc(30px + (100% - 60px) * ${frac})`;if(fill)fill.style.width=`calc((100% - 60px) * ${frac})`}
  view.querySelectorAll('.anni-tl-node').forEach(n=>{const on=n.dataset.year===year;n.classList.toggle('is-sel',on);n.setAttribute('aria-pressed',String(on))});
  if(updateWorks)renderAnniWorks(year);
}
function renderAnniWorks(year){
  const pane=document.getElementById('anniWorksPane');if(!pane)return;
  const data=anniData(),admin=canEdit(),total=anniAllIds(data,year).length;
  pane.replaceChildren();
  const sec=document.createElement('div');sec.className='anni-sec is-target';sec.id=fzYearId(year);
  const gh=document.createElement('h3');gh.textContent=year;sec.appendChild(gh);
  const gc=document.createElement('span');gc.className='anni-count';gc.textContent=total+(total===1?' opera':' opere');sec.appendChild(gc);
  /* toggle 校内/校外: Tutte | Scuola | Fuori scuola */
  const seg=document.createElement('div');seg.className='anni-seg';seg.setAttribute('role','tablist');seg.setAttribute('aria-label','Scuola o fuori scuola');
  [['tutte','Tutte'],...ANNI_SECTIONS].forEach(([key,label])=>{
    const b=document.createElement('button');b.type='button';b.className='anni-seg-btn'+(anniSelSection===key?' is-sel':'');
    b.textContent=label;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(anniSelSection===key));
    b.onclick=()=>{anniSelSection=key;renderAnniWorks(year)};seg.appendChild(b);});
  sec.appendChild(seg);
  const shown=anniSelSection==='tutte'?ANNI_SECTIONS:ANNI_SECTIONS.filter(([k])=>k===anniSelSection);
  let any=false;
  shown.forEach(([key,label])=>{
    const ws=anniWorksOf(anniIdsOf(data,year,key));
    if(anniSelSection==='tutte'||ws.length||admin){
      const sh=document.createElement('h4');sh.className='anni-subhead';sh.dataset.section=key;
      sh.textContent=label+' · '+ws.length;sec.appendChild(sh);}
    if(!ws.length){
      if(anniSelSection!=='tutte'||admin){const p=document.createElement('p');p.className='anni-note';
        p.textContent=key==='scuola'?'Nessuna opera di scuola in questo anno.':'Nessuna opera fuori scuola in questo anno.';sec.appendChild(p)}
      return;}
    any=true;
    const row=document.createElement('div');row.className='percorso-row anni-works-row';row.dataset.section=key;
    ws.forEach((w,wi)=>{
      const cardWrap=document.createElement('div');cardWrap.className='anni-card-wrap';
      const card=document.createElement('button');card.type='button';card.className='percorso-card';card.dataset.workId=w.id;
      const im=fzMediaEl(w);const t=document.createElement('span');t.textContent=w.title||'';
      card.append(im,t);fzVideoBadge(card,w);fzDomWatch(card,w);
      card.onclick=()=>{const d=anniData();const ids=shown.flatMap(([k])=>anniIdsOf(d,year,k));
        openLb(works.indexOf(w),{scope:ids.map(id=>works.findIndex(x=>x.id===id)).filter(i=>i>=0)})};
      cardWrap.appendChild(card);
      if(admin){
        const otherLabel=key==='scuola'?'Fuori scuola':'Scuola';
        const mc=document.createElement('div');mc.className='anni-card-ctl';
        const mk=(glyph,title,act,cls)=>{const b=anniBtn(glyph,title,null,cls);
          b.dataset.anniAct=act;b.dataset.anniYear=year;b.dataset.anniSection=key;b.dataset.anniId=w.id;return b};
        const up=mk('↑','Sposta prima','up');up.disabled=wi===0;
        const dn=mk('↓','Sposta dopo','down');dn.disabled=wi===ws.length-1;
        const mv=mk('⇄','Sposta in '+otherLabel,'swap');
        const rm=mk('✕','Togli da '+year+' '+label+' (l’opera resta in galleria)','remove','anni-danger');
        mc.append(up,dn,mv,rm);cardWrap.appendChild(mc);
      }
      row.appendChild(cardWrap);
    });
    sec.appendChild(row);
  });
  if(!any&&anniSelSection==='tutte'&&!admin){const p=document.createElement('p');p.className='anni-note';p.textContent='Nessuna opera in questo anno.';sec.appendChild(p)}
  pane.appendChild(sec);
  makeChipsDraggable(seg,{select:true,onClass:'is-sel',immediateCapture:true}); /* goccia trascinabile come capsule categoria, commit al rilascio */
}
function buildAnniTimeline(view,data){
  const years=anniYearsAsc(data);
  if(!years.includes(anniSelYear))anniSelYear=years[years.length-1];
  const tl=document.createElement('div');tl.className='anni-tl';tl.setAttribute('aria-label','Linea del tempo: trascina per cambiare anno');
  const track=document.createElement('div');track.className='anni-tl-track';
  const fill=document.createElement('div');fill.className='anni-tl-fill';track.appendChild(fill);
  years.forEach((year,i)=>{
    const frac=years.length>1?i/(years.length-1):0;
    const node=document.createElement('button');node.type='button';node.className='anni-tl-node';node.dataset.year=year;
    node.style.left=`calc(30px + (100% - 60px) * ${frac})`;
    node.innerHTML='<span class="anni-tl-dot"></span><span class="anni-tl-label"></span>';
    node.querySelector('.anni-tl-label').textContent=year;
    node.setAttribute('aria-label','Anno '+year);
    node.onclick=()=>anniSelectYear(year);
    track.appendChild(node);
  });
  const handle=document.createElement('div');handle.className='anni-tl-handle';handle.tabIndex=0;
  handle.setAttribute('role','slider');handle.setAttribute('aria-label','Anno selezionato');
  handle.setAttribute('aria-valuemin','0');handle.setAttribute('aria-valuemax',String(years.length-1));
  track.appendChild(handle);tl.appendChild(track);
  const hint=document.createElement('p');hint.className='anni-note anni-tl-hint';hint.textContent='Trascina lungo la linea per cambiare anno.';tl.appendChild(hint);
  view.appendChild(tl);
  const pane=document.createElement('div');pane.id='anniWorksPane';pane.addEventListener('click',anniCardCtlClick);view.appendChild(pane);
  /* Goccia come le capsule categoria (fzLiquid): molla con overshoot,
     stretch in base alla velocita', ingrandimento 1.07 in drag,
     segue il dito con ritardo elastico e si aggancia (snap) al nodo
     al rilascio. Stile piatto: carbone scuro + sottile bordo oro. */
  let drag=null;
  const drop={x:null,vx:0,tx:null,drag:false,raf:0};
  const innerW=()=>Math.max(1,track.clientWidth-60);
  const nodeX=frac=>30+innerW()*frac;
  const fracAt=x=>{const r=track.getBoundingClientRect();return Math.min(1,Math.max(0,(x-r.left-30)/innerW()))};
  const paintDrop=(stretch,mag)=>{
    handle.style.left=drop.x+'px';
    fill.style.width=Math.max(0,drop.x-30)+'px';
    handle.style.transform=`translate(-50%,-50%) scale(${mag*(1+stretch)},${mag*(1-stretch*.45)})`;
  };
  const settleDrop=()=>{
    const i=Math.max(0,years.indexOf(anniSelYear)),frac=years.length>1?i/(years.length-1):0;
    drop.x=nodeX(frac);drop.tx=drop.x;drop.vx=0;
    handle.style.left=`calc(30px + (100% - 60px) * ${frac})`;
    fill.style.width=`calc((100% - 60px) * ${frac})`;
    handle.style.transform='translate(-50%,-50%)';
  };
  const dropFrame=()=>{
    drop.raf=0;
    if(!track.isConnected)return;
    if(fzReduceMotion()){drop.x=drop.tx;drop.vx=0;paintDrop(0,1);if(!drop.drag)settleDrop();return}
    /* stessa molla delle capsule */
    drop.vx+=(drop.tx-drop.x)*.16;drop.vx*=.72;drop.x+=drop.vx;
    const stretch=drop.drag?Math.min(.38,Math.abs(drop.vx)*.012):Math.min(.18,Math.abs(drop.vx)*.006);
    paintDrop(stretch,drop.drag?1.07:1);
    if(drop.drag||Math.abs(drop.tx-drop.x)>.15||Math.abs(drop.vx)>.15)drop.raf=requestAnimationFrame(dropFrame);
    else settleDrop();
  };
  const dropStart=()=>{if(!drop.raf)drop.raf=requestAnimationFrame(dropFrame)};
  track._anniDropTo=frac=>{
    if(drop.drag)return; /* in drag comanda il dito */
    drop.tx=nodeX(frac);
    if(drop.x===null||fzReduceMotion()){drop.x=drop.tx;settleDrop();return}
    dropStart();
  };
  const dragTo=clientX=>{
    const f=fracAt(clientX);drop.tx=nodeX(f);dropStart();
    const idx=Math.round(f*(years.length-1));
    if(years[idx]!==anniSelYear)anniSelectYear(years[idx]);
  };
  track.addEventListener('pointerdown',e=>{
    if(e.button!==undefined&&e.button!==0)return;
    drag={id:e.pointerId};track.setPointerCapture?.(e.pointerId);track.classList.add('is-drag');
    if(drop.x===null)drop.x=nodeX(years.length>1?Math.max(0,years.indexOf(anniSelYear))/(years.length-1):0);
    drop.drag=true;dragTo(e.clientX);
    e.preventDefault();
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    dragTo(e.clientX);
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;drag=null;track.classList.remove('is-drag');
    drop.drag=false;
    const i=Math.max(0,years.indexOf(anniSelYear));
    drop.tx=nodeX(years.length>1?i/(years.length-1):0); /* snap al nodo */
    dropStart();
  };
  track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);
  handle.addEventListener('keydown',e=>{
    const i=years.indexOf(anniSelYear);let j=null;
    if(e.key==='ArrowRight'||e.key==='ArrowUp')j=Math.min(years.length-1,i+1);
    if(e.key==='ArrowLeft'||e.key==='ArrowDown')j=Math.max(0,i-1);
    if(e.key==='Home')j=0;if(e.key==='End')j=years.length-1;
    if(j!==null){e.preventDefault();anniSelectYear(years[j])}
  });
  /* swipe orizzontale nell'area opere: cambia anno, sincronizzato con lo scrubber */
  let sw=null;
  pane.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(e.target.closest('.anni-card-ctl,.anni-seg'))return;
    sw={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,locked:false};
  });
  pane.addEventListener('pointermove',e=>{
    if(!sw||e.pointerId!==sw.id)return;
    const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
    if(!sw.locked){
      if(Math.abs(dx)<14||Math.abs(dx)<Math.abs(dy)*1.4)return;
      sw.locked=true;pane.setPointerCapture?.(e.pointerId);pane.classList.remove('is-swipe-back');
    }
    sw.dx=dx;
    pane.style.transform=`translate3d(${dx*.45}px,0,0)`;
    pane.style.opacity=String(1-Math.min(.35,Math.abs(dx)/700));
  });
  const swEnd=e=>{
    if(!sw||e.pointerId!==sw.id)return;
    const{dx,locked}=sw;sw=null;
    pane.classList.add('is-swipe-back');
    pane.style.transform='';pane.style.opacity='';
    if(!locked||Math.abs(dx)<56)return;
    const i=years.indexOf(anniSelYear);
    const j=dx<0?Math.min(years.length-1,i+1):Math.max(0,i-1);
    if(j!==i){anniSelectYear(years[j]);
      /* sopprimi il click sulla card dopo uno swipe */
      pane.addEventListener('click',ev=>{ev.preventDefault();ev.stopPropagation()},{capture:true,once:true});
    }
  };
  pane.addEventListener('pointerup',swEnd);pane.addEventListener('pointercancel',swEnd);
  anniSelectYear(anniSelYear);
}
function renderAnni(){
  const list=document.getElementById('anniList'),view=document.getElementById('anniTimeline'),adminBox=document.getElementById('anniAdmin');
  if(!list||!view)return;
  const data=anniData(),years=anniYears(data),admin=canEdit();
  const keepInput=document.getElementById('anniNewYear')?.value||'';
  list.replaceChildren();view.replaceChildren();
  /* --- area admin: crea anno (solo canEdit, mai nel DOM pubblico) --- */
  if(adminBox){
    adminBox.replaceChildren();adminBox.hidden=!admin;
    if(admin){
      const form=document.createElement('form');form.className='anni-create';
      const inp=document.createElement('input');inp.id='anniNewYear';inp.type='text';inp.maxLength=40;
      inp.placeholder='Nuovo anno, es. 2026 o 2025/26';inp.value=keepInput;inp.setAttribute('aria-label','Nuovo anno');
      const add=anniBtn('Crea anno','Crea un nuovo anno vuoto');add.type='submit';
      form.append(inp,add);
      form.onsubmit=async e=>{e.preventDefault();const y=inp.value.trim();if(!y){inp.focus();return}
        if(Object.keys(anniData()).some(k=>k.toLocaleLowerCase()===y.toLocaleLowerCase())){fzToast(`L’anno ${y} esiste già.`,true);return}
        const next=anniData();next[y]={scuola:[],fuori:[]};anniPickYear=y;anniPickSel.clear();
        if(await saveAnni(next,`Anno ${y} creato: ora aggiungi le opere.`))inp.value='';};
      const hint=document.createElement('p');hint.className='anni-note';
      hint.textContent='Gli anni sono una raccolta indipendente, divisa in Scuola e Fuori scuola: aggiungi a mano le opere già caricate, oppure carica nuovi file dentro un anno.';
      adminBox.append(form,hint);
    }
  }
  if(!years.length){
    const p=document.createElement('p');p.className='anni-note';
    p.textContent=admin?'Nessun anno ancora. Crea il primo anno qui sopra, poi aggiungi le opere.':'Nessun anno ancora.';
    list.appendChild(p);return;
  }
  buildAnniTimeline(view,data);
  years.forEach(year=>{
    const ids=anniAllIds(data,year),ws=anniWorksOf(ids);
    const wrap=document.createElement('div');wrap.className='anni-item-wrap';
    const b=document.createElement('button');b.type='button';b.className='anni-item';
    const y=document.createElement('span');y.className='anni-year';y.textContent=year;
    const c=document.createElement('span');c.className='anni-count';c.dataset.anniCount=year;c.textContent=ws.length+(ws.length===1?' opera':' opere')+' · Scuola '+anniIdsOf(data,year,'scuola').length+' / Fuori '+anniIdsOf(data,year,'fuori').length;
    const th=document.createElement('span');th.className='anni-thumbs';
    ws.slice(0,4).forEach(w=>{const im=fzMediaEl(w);im.removeAttribute('id');th.appendChild(im)});
    b.append(y,c,th);b.onclick=()=>fzGoYear(year);wrap.appendChild(b);
    if(admin){
      const ctl=document.createElement('div');ctl.className='anni-ctl';
      const dest=document.createElement('select');dest.className='anni-dest';dest.setAttribute('aria-label','Destinazione per '+year);
      ANNI_SECTIONS.forEach(([k,label])=>{const o=document.createElement('option');o.value=k;o.textContent=label;dest.appendChild(o)});
      dest.value=anniDest[year]||'scuola';anniDest[year]=dest.value;
      dest.onchange=()=>{anniDest[year]=dest.value;renderAnni()};
      ctl.appendChild(dest);
      ctl.appendChild(anniBtn(anniPickYear===year?'Chiudi scelta':'Aggiungi opere','Scegli opere già caricate da mettere in '+year,()=>{
        anniPickYear=anniPickYear===year?null:year;anniPickSel.clear();renderAnni();
      }));
      const upLbl=document.createElement('label');upLbl.className='anni-btn anni-upload';
      upLbl.textContent='Carica file';upLbl.title='Carica immagini o video nuovi in '+year+' ('+(anniDest[year]==='fuori'?'Fuori scuola':'Scuola')+')';
      const upIn=document.createElement('input');upIn.type='file';upIn.multiple=true;upIn.accept=FZ_VIDEO_ACCEPT;upIn.hidden=true;
      const upSt=document.createElement('span');upSt.className='anni-up-status';upSt.setAttribute('role','status');
      upIn.onchange=()=>{const files=[...upIn.files];upIn.value='';fzAnniUpload(year,files,upSt,anniDest[year]||'scuola')};
      upLbl.appendChild(upIn);ctl.append(upLbl,upSt);
      ctl.appendChild(anniBtn('Elimina anno','Elimina l’anno '+year+' (le opere restano)',async()=>{
        if(!confirm(`Eliminare l’anno ${year}? Le opere restano nella galleria.`))return;
        const next=anniData();delete next[year];if(anniPickYear===year)anniPickYear=null;
        await saveAnni(next,`Anno ${year} eliminato.`);
      },'anni-danger'));
      wrap.appendChild(ctl);
      if(anniPickYear===year){
        const pick=document.createElement('div');pick.className='anni-picker';
        const avail=works.filter(w=>!anniIdsOf(data,year,anniDest[year]||'scuola').includes(w.id));
        if(!avail.length){const p=document.createElement('p');p.className='anni-note';p.textContent='Tutte le opere sono già in questa sezione.';pick.appendChild(p)}
        else{
          const grid=document.createElement('div');grid.className='anni-pick-grid';
          avail.forEach(w=>{
            const cell=document.createElement('button');cell.type='button';cell.className='anni-pick-cell';
            cell.classList.toggle('is-sel',anniPickSel.has(w.id));cell.setAttribute('aria-pressed',String(anniPickSel.has(w.id)));
            const im=fzMediaEl(w);im.removeAttribute('id');
            const t=document.createElement('span');t.textContent=w.title||'Opera';
            cell.append(im,t);
            cell.onclick=()=>{anniPickSel.has(w.id)?anniPickSel.delete(w.id):anniPickSel.add(w.id);renderAnni()};
            grid.appendChild(cell);
          });
          pick.appendChild(grid);
          const foot=document.createElement('div');foot.className='anni-ctl';
          const addBtn=anniBtn(`Aggiungi selezionate (${anniPickSel.size})`,'Aggiungi le opere selezionate a '+year,async()=>{
            if(!anniPickSel.size)return;
            const next=anniData(),dk=anniDest[year]||'scuola';
            next[year][dk]=[...new Set([...next[year][dk],...anniPickSel])];
            const ok2=dk==='scuola'?'fuori':'scuola';next[year][ok2]=next[year][ok2].filter(id=>!anniPickSel.has(id));
            const n=anniPickSel.size;anniPickSel.clear();
            await saveAnni(next,n===1?`Opera aggiunta a ${year}.`:`${n} opere aggiunte a ${year}.`);
          });
          addBtn.disabled=!anniPickSel.size;
          foot.append(addBtn,anniBtn('Annulla','Chiudi la scelta',()=>{anniPickYear=null;anniPickSel.clear();renderAnni()}));
          pick.appendChild(foot);
        }
        wrap.appendChild(pick);
      }
    }
    list.appendChild(wrap);
  });
}
function fzGoYear(year){
  anniSelYear=year;
  if(!currentAnniView){location.hash='#anni/'+encodeURIComponent(year);return}
  renderAnni();anniSelectYear(year);
}
document.getElementById('anniToggle')?.addEventListener('click',()=>{if(currentAnniView)goHome();else location.hash='#anni'});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&currentAnniView&&!document.getElementById('lb')?.classList.contains('open'))goHome()});

/* Lightbox: riflessione + processo */
let lbProcessIdx=-1;
function renderLbMeta(w){
  lbProcessIdx=-1;
  const box=document.getElementById('lbMetaExtra');if(!box)return;
  box.replaceChildren();
  const parts=riflessioneParts(w),steps=metaFor(w).process;
  box.hidden=!parts.length&&!steps.length;
  if(parts.length){
    const d=document.createElement('div');d.className='lb-riflessione';
    parts.forEach(([k,t])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=k+': ';p.append(b,document.createTextNode(t));d.appendChild(p)});
    box.appendChild(d);
  }
  if(steps.length){
    const cap=document.createElement('p');cap.className='lb-processo-cap';cap.hidden=true;
    const rail=document.getElementById('lbProcessRail');
    const all=[...steps.map((s,i)=>({src:s.src,label:s.caption||('Fase '+(i+1))})),{src:w.src,label:'Opera finita'}];
    if(rail){
      rail.replaceChildren();rail.hidden=false;
      const h=document.createElement('p');h.className='lb-processo-title';h.textContent='Processo';rail.appendChild(h);
      all.forEach((s,i)=>{
        const b=document.createElement('button');b.type='button';b.className='lb-processo-thumb'+(i===all.length-1?' on':'');
        b.setAttribute('aria-label',s.label);
        const im=fzMediaEl({src:s.src,title:s.label});im.alt='';if(im.tagName==='IMG'){im.loading='lazy';im.draggable=false}
        const sp=document.createElement('span');sp.textContent=s.label;
        b.append(im,sp);fzVideoBadge(b,{src:s.src});
        b.onclick=e=>{e.stopPropagation();
          rail.querySelectorAll('.lb-processo-thumb').forEach(x=>x.classList.remove('on'));b.classList.add('on');
          lbProcessIdx=i===all.length-1?-1:i;
          lbPageAbort();window.fzFlipCancel?.();resetLbImageScale();showLbMedia(s.src);
          cap.hidden=!s.label;cap.textContent=s.label;
          b.scrollIntoView({block:'nearest',behavior:'smooth'});
        };
        rail.appendChild(b);
      });
      /* Scorrimento verticale della colonna: mai swipe/chiusura lightbox */
      if(!rail.dataset.fzGuard){rail.dataset.fzGuard='1';
        ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','wheel','dblclick'].forEach(ev=>
          rail.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));}
    }
    box.appendChild(cap);
  }else{
    const rail=document.getElementById('lbProcessRail');
    if(rail){rail.replaceChildren();rail.hidden=true}
  }
}
/* Presentazione (esame orale) */
let presList=[],presIdx=0,presCaption=true;
function presShow(){
  const w=presList[presIdx];if(!w)return;
  const img=document.getElementById('presImg'),vid=document.getElementById('presVideo');
  if(isVideoSrc(w.src)){
    img.hidden=true;
    if(vid){vid.hidden=false;vid.poster=posterFor(w)||'';if(vid.getAttribute('src')!==w.src)vid.src=w.src;vid.muted=true;vid.play?.().catch(()=>{})}
  }else{
    if(vid){vid.pause?.();vid.hidden=true;vid.removeAttribute('src');vid.load?.()}
    img.hidden=false;img.src=largeFor(w);img.alt=w.title||'';
  }
  document.getElementById('presCount').textContent=`${presIdx+1} / ${presList.length}`;
  const cap=document.getElementById('presCaption');
  cap.hidden=!presCaption;cap.replaceChildren();
  const h=document.createElement('h2');h.textContent=w.title||'';cap.appendChild(h);
  const meta=[metaFor(w).anno,w.note_tag].filter(Boolean).join(' · ');
  if(meta){const p=document.createElement('p');p.className='pres-meta';p.textContent=meta;cap.appendChild(p)}
  riflessioneParts(w).forEach(([k,t])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=k+': ';p.append(b,document.createTextNode(t));cap.appendChild(p)});
  const steps=metaFor(w).process.length;
  if(steps){const p=document.createElement('p');p.className='pres-meta';p.textContent=`Processo: ${steps} ${steps===1?'fase':'fasi'} (apri l’opera per vederle)`;cap.appendChild(p)}
  [presIdx-1,presIdx+1].forEach(i=>{const n=presList[i];if(n&&!isVideoSrc(n.src)){const p=new Image();p.fetchPriority='low';p.src=largeFor(n)}});
}
function presStep(d){if(!presList.length)return;presIdx=(presIdx+d+presList.length)%presList.length;presShow()}
function startPresentazione(){
  presList=currentCatView?works.filter(w=>workCategoryId(w)===currentCatView):featuredWorks();
  if(!presList.length)presList=works;
  if(!presList.length)return;
  presIdx=0;
  const el=document.getElementById('pres');el.hidden=false;document.body.style.overflow='hidden';
  presShow();
  el.requestFullscreen?.().catch(()=>{});
}
function stopPresentazione(){
  const vid=document.getElementById('presVideo');if(vid)vid.pause?.();
  const el=document.getElementById('pres');el.hidden=true;document.body.style.overflow='';
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
}
document.getElementById('presBtn')?.addEventListener('click',startPresentazione);
document.getElementById('presClose')?.addEventListener('click',stopPresentazione);
document.getElementById('presPrev')?.addEventListener('click',()=>presStep(-1));
document.getElementById('presNext')?.addEventListener('click',()=>presStep(1));
document.getElementById('presCapBtn')?.addEventListener('click',()=>{presCaption=!presCaption;presShow()});
document.addEventListener('keydown',e=>{
  const el=document.getElementById('pres');if(!el||el.hidden)return;
  if(e.key==='Escape')stopPresentazione();
  else if(e.key==='ArrowRight'||e.key===' '){e.preventDefault();presStep(1)}
  else if(e.key==='ArrowLeft'){e.preventDefault();presStep(-1)}
  else if(e.key.toLowerCase()==='c'){presCaption=!presCaption;presShow()}
});
(function(){let sx=null;
  const el=document.getElementById('pres');if(!el)return;
  el.addEventListener('pointerdown',e=>{sx=e.clientX},{passive:true});
  el.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;
    if(Math.abs(dx)>60)presStep(dx<0?1:-1)},{passive:true});
})();
/* Esporta PDF (stampa A4) */
function buildPrintRoot(){
  let root=document.getElementById('printRoot');
  if(!root){root=document.createElement('div');root.id='printRoot';document.body.appendChild(root)}
  root.replaceChildren();
  const st=cleanStudent(siteSettings.student);
  const cover=document.createElement('section');cover.className='print-cover';
  const k=document.createElement('p');k.className='print-kicker';k.textContent=siteSettings.kicker||'Portfolio';
  const t=document.createElement('h1');t.textContent=(siteSettings.title||'Portfolio').replace(/\n/g,' ');
  cover.append(k,t);
  [st.scuola,st.indirizzo,st.classe].filter(Boolean).forEach(v=>{const p=document.createElement('p');p.textContent=v;cover.appendChild(p)});
  if(siteSettings.contactEmail){const p=document.createElement('p');p.textContent=siteSettings.contactEmail;cover.appendChild(p)}
  root.appendChild(cover);
  const aboutTxt=(siteSettings.aboutText||'').trim();
  if((aboutTxt&&aboutTxt!==defaultSiteSettings.aboutText)||st.pcto){
    const sec=document.createElement('section');sec.className='print-about';
    const h=document.createElement('h2');h.textContent=siteSettings.aboutTitle||'Chi sono';sec.appendChild(h);
    if(aboutTxt&&aboutTxt!==defaultSiteSettings.aboutText){const p=document.createElement('p');p.textContent=aboutTxt;sec.appendChild(p)}
    if(st.pcto){const h2=document.createElement('h3');h2.textContent='PCTO / esperienze';sec.appendChild(h2);
      st.pcto.split(/\n+/).filter(Boolean).forEach(line=>{const p=document.createElement('p');p.textContent=line;sec.appendChild(p)})}
    root.appendChild(sec);
  }
  works.forEach(w=>{
    const sec=document.createElement('section');sec.className='print-work';
    const im=new Image();im.src=isVideoSrc(w.src)?(posterFor(w)||FZ_VIDEO_PLACEHOLDER):w.src;im.alt=w.title||'';im.loading='eager';sec.appendChild(im);if(isVideoSrc(w.src)){const vp=document.createElement('p');vp.className='print-meta';vp.textContent='Video — vedi la versione online';sec.appendChild(vp)}
    const h=document.createElement('h2');h.textContent=w.title||'';sec.appendChild(h);
    const cat=categories.find(c=>c.id===workCategoryId(w));
    const meta=[cat?cat.name:'',metaFor(w).anno,w.note_tag].filter(Boolean).join(' · ');
    if(meta){const p=document.createElement('p');p.className='print-meta';p.textContent=meta;sec.appendChild(p)}
    if(w.description){const p=document.createElement('p');p.textContent=w.description;sec.appendChild(p)}
    riflessioneParts(w).forEach(([kk,tt])=>{const p=document.createElement('p');const b=document.createElement('b');b.textContent=kk+': ';p.append(b,document.createTextNode(tt));sec.appendChild(p)});
    const steps=metaFor(w).process;
    if(steps.length){
      const h3=document.createElement('h3');h3.textContent='Processo';sec.appendChild(h3);
      const row=document.createElement('div');row.className='print-processo';
      steps.forEach((s,i)=>{const f=document.createElement('figure');const pim=new Image();
        pim.src=isVideoSrc(s.src)?(thumbSrc(s.src)):s.src;pim.alt='';pim.loading='eager';f.appendChild(pim);
        const fc=document.createElement('figcaption');fc.textContent=s.caption||('Fase '+(i+1));f.appendChild(fc);row.appendChild(f)});
      sec.appendChild(row);
    }
    root.appendChild(sec);
  });
  return root;
}
document.getElementById('printBtn')?.addEventListener('click',()=>{
  buildPrintRoot();
  setTimeout(()=>window.print(),350);
});

/* --- Lightbox: zoom con transform (pinch, rotella, doppio tocco/clic,
   trascinamento quando ingrandita, swipe per cambiare opera a zoom 100%) --- */
const lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg'),lbTitle=document.getElementById('lbTitle'),lbCategory=document.getElementById('lbCategory'),lbTagMeta=document.getElementById('lbTagMeta'),countEl=document.getElementById('count'),lbDescription=document.getElementById('lbDescription'),editOpenedWork=document.getElementById('editOpenedWork'),lbZoomBtn=document.getElementById('lbZoomBtn'),lbZoomIn=document.getElementById('lbZoomIn'),lbZoomOut=document.getElementById('lbZoomOut'),lbZoomReset=document.getElementById('lbZoomReset');
const lbStage=lb.querySelector('.lb-stage');
const lbVideo=document.getElementById('lbVideo');
let lbMediaSrc='';
/* Token di generazione: ogni cambio media (navigazione, fase processo,
   chiusura) lo incrementa; ogni callback asincrono (swap originale in
   idle, decode, crossfade, preload, colore dominante) lo ricontrolla
   prima di scrivere nel DOM. Cosi' un lavoro lento dell'opera precedente
   non puo' mai sovrascrivere quella corrente. */
let lbGen=0;
/* Ambito lightbox: null = tutta la galleria; da Anni = solo indici
   dell'anno/sezione mostrati (Scuola/Fuori come in pagina). */
let lbScope=null;
const lbList=()=>lbScope&&lbScope.length?lbScope.filter(i=>works[i]):works.map((_,i)=>i);
const lbPos=()=>{const l=lbList(),p=l.indexOf(cur);return p<0?0:p};
const lbNeighbor=(dir,wrap=true)=>{const l=lbList();if(l.length<2)return -1;const p=lbPos()+dir;return wrap?l[(p+l.length)%l.length]:(p>=0&&p<l.length?l[p]:-1)};
function lbCancelPending(){
  lbGen++;
  clearTimeout(showLb._swap);clearTimeout(showLb._swapHard);clearTimeout(showLb._pre);
  document.querySelectorAll('.lb-swap-ov').forEach(o=>o.remove());
}
/* Precarica vicini: 1600w (nitida subito) poi originale in idle,
   bassa priorita', decode fuori dal trascinamento. Cosi' al cambio
   si atterra gia' nitidi invece di aspettare l'originale dopo.
   Data-saver/2g: solo miniature. Zoom sempre originale. */
const lbPreCache=new Map();
function lbPreloadSrc(src,priority='low'){
  if(!src||isVideoSrc(src))return null;
  let e=lbPreCache.get(src);
  if(e){if(priority==='high')e.img.fetchPriority='high';return e}
  const img=new Image();img.decoding='async';img.fetchPriority=priority;
  e={img,ready:false,promise:null};lbPreCache.set(src,e);
  img.src=src;
  const done=()=>{e.ready=Boolean(img.complete&&img.naturalWidth>0);return e.ready};
  e.promise=img.decode?img.decode().then(done).catch(done):new Promise(r=>{img.onload=()=>r(done());img.onerror=()=>r(done())});
  if(lbPreCache.size>12){for(const k of lbPreCache.keys()){if(k!==src){lbPreCache.delete(k);break}}}
  return e;
}
function lbCachedReady(src){const e=src&&lbPreCache.get(src);return Boolean(e&&e.ready&&e.img.naturalWidth>0)}
function lbPreloadNeighbors(){
  if(!lb.classList.contains('open')||lbList().length<2)return;
  const conn=navigator.connection,save=Boolean(conn&&(conn.saveData||/2g/.test(conn.effectiveType||'')));
  [lbNeighbor(-1),lbNeighbor(1)].forEach(i=>{
    const n=works[i];
    if(!n||n===works[cur])return;
    fzDomColor(n,()=>{}); /* alone pronto prima del paging */
    if(isVideoSrc(n.src))return;
    lbPreloadSrc(thumbSrc(n.src));
    if(save)return;
    const large=lbPreloadSrc(largeFor(n));
    /* Originale solo dopo la 1600w decodificata e se il vicino
       e' ancora vicino: niente banda rubata all'opera corrente. */
    large?.promise.then(()=>{if(lb.classList.contains('open')&&(works[lbNeighbor(-1)]===n||works[lbNeighbor(1)]===n))lbPreloadSrc(n.src)});
  });
}
/* Media lightbox: immagine (con zoom) o video (controlli nativi, autoplay muto) */
function showLbMedia(src,opts={}){
  lbCancelPending();const gen=lbGen;
  lbMediaSrc=src;
  const w=works[cur];
  if(isVideoSrc(src)){
    clearTimeout(showLb._swap);
    lbImg.hidden=true;lb.classList.add('lb-video');lb.classList.remove('zoomed');
    if(lbVideo){
      lbVideo.hidden=false;lbVideo.poster=posterFor(w||{src})||'';
      if(lbVideo.getAttribute('src')!==src){lbVideo.src=src}
      lbVideo.muted=true;lbVideo.play?.().catch(()=>{});
    }
    [lbZoomBtn,lbZoomIn,lbZoomOut,lbZoomReset].forEach(b=>{if(b)b.disabled=true});
    return;
  }
  lb.classList.remove('lb-video');lbImg.hidden=false;
  if(lbVideo){lbVideo.pause?.();lbVideo.hidden=true;lbVideo.removeAttribute('src');lbVideo.load?.()}
  lbImg.onload=()=>{if(gen!==lbGen||lbPage)return;lbMeasure();lbPaint()}; /* durante il paging niente measure/paint: resetterebbe il transform del dito */
  const flipThumb=opts.flip&&window.__fzOpening&&window.fzFlipThumb?window.fzFlipThumb():'';
  /* Mai l'originale diretto in navigazione: finche' non e' scaricato il
     browser continua a mostrare l'immagine PRECEDENTE mentre titolo e
     miniature sono gia' cambiati (il bug "resta sulla foto prima").
     Subito la miniatura della nuova opera (di solito in cache da
     galleria/strip), poi l'originale in crossfade quando decodificato. */
  const immediate=flipThumb||(lbCachedReady(src)?src:(w&&src===w.src&&lbCachedReady(largeFor(w))?largeFor(w):thumbSrc(src)));
  lbImg.onerror=()=>{if(gen===lbGen&&lbImg.getAttribute('src')!==src)lbImg.src=src};
  lbImg.src=immediate;lbImg.alt=(w&&w.title)||'';
  if(immediate!==src){
    /* Originale: download e decode partono SUBITO (anche in apertura
       FLIP); lo swap avviene appena decodificato e fuori dal volo,
       con timer di sicurezza: mai bloccati sulla miniatura in attesa
       di un idle che non arriva o di un decode che non si risolve. */
    const pre=lbPreloadSrc(src,'high').img;
    let swapped=false,retried=false;
    const notBefore=Date.now()+(flipThumb?560:(opts.fromPage?750:0)); /* mai swap durante il volo FLIP */
    const alive=()=>gen===lbGen&&lb.classList.contains('open')&&lbMediaSrc===src;
    const swap=()=>{
      if(swapped||!alive()||lbImg.getAttribute('src')===src)return;
      if(lbPage){setTimeout(swap,140);return} /* mai swap originale durante il paging */
      if(Date.now()<notBefore){setTimeout(swap,notBefore-Date.now()+20);return}
      swapped=true;
      const r=lbImg.getBoundingClientRect(),ov=document.createElement('img');
      ov.src=src;ov.alt='';ov.className='lb-swap-ov';
      ov.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      document.body.appendChild(ov);
      requestAnimationFrame(()=>{if(gen===lbGen)ov.style.opacity='1';else ov.remove()});
      setTimeout(()=>{if(alive())lbImg.src=src;ov.remove()},260);
    };
    const direct=()=>{if(lbPage&&alive()){setTimeout(direct,140);return}if(!swapped&&alive()&&lbImg.getAttribute('src')!==src){swapped=true;lbImg.src=src}};
    const ready=()=>pre.complete&&pre.naturalWidth>0;
    const waitReady=deadline=>{
      if(swapped||!alive())return;
      if(ready()){requestAnimationFrame(swap);return}
      if(Date.now()>deadline){direct();return}
      setTimeout(()=>waitReady(deadline),160);
    };
    const decodeNow=()=>{
      if(!pre.decode){waitReady(Date.now()+3500);return}
      pre.decode().then(()=>{if(alive())requestAnimationFrame(swap)})
        .catch(()=>{
          if(!alive())return;
          if(ready()){requestAnimationFrame(swap);return}
          if(!retried){ /* un secondo tentativo pulito, poi diretto */
            retried=true;
            const again=new Image();again.decoding='async';again.fetchPriority='high';
            again.onload=()=>{if(alive())requestAnimationFrame(swap)};
            again.onerror=direct;
            again.src=src;
            setTimeout(direct,3000);
          }else direct();
        });
    };
    if(flipThumb){
      /* Apertura FLIP: preload/decode subito, swap solo dopo il volo
         (440ms) e comunque entro ~2,4s anche se decode tace. */
      decodeNow();
      showLb._swap=setTimeout(()=>waitReady(Date.now()+1800),560);
      showLb._swapHard=setTimeout(direct,2400);
    }else{
      decodeNow();
      showLb._swapHard=setTimeout(()=>waitReady(Date.now()+1500),1200);
    }
  }
  if(lbImg.complete&&lbImg.naturalWidth){lbMeasure();lbPaint()}
}
function pauseLbVideo(){if(lbVideo&&!lbVideo.hidden)lbVideo.pause?.()}
let cur=0;
const LB_MIN=1,LB_MAX=6;
let lbScale=1,lbTx=0,lbTy=0,lbBaseW=0,lbBaseH=0;
const lbPointers=new Map();
let lbGesture=null,lbLastTap={t:0,x:0,y:0};

function lbMeasure(){
  const cs=getComputedStyle(lbStage);
  const sw=(lbStage.clientWidth||innerWidth)-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const sh=(lbStage.clientHeight||innerHeight*.74)-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const nw=lbImg.naturalWidth||sw,nh=lbImg.naturalHeight||sh;
  /* Niente tetto a 1: la miniatura 512 e l'originale occupano lo stesso
     rettangolo stage-fit, cosi' lo scambio non fa saltare la dimensione */
  const k=Math.min(sw*.96/nw,sh/nh);
  lbBaseW=nw*k;lbBaseH=nh*k;
  if(lbImg.naturalWidth){lbImg.style.width=lbBaseW+'px';lbImg.style.height=lbBaseH+'px'}
}
function lbClampPan(){
  const sw=lbStage.clientWidth||innerWidth,sh=lbStage.clientHeight||innerHeight;
  const mx=Math.max(0,(lbBaseW*lbScale-sw)/2),my=Math.max(0,(lbBaseH*lbScale-sh)/2);
  lbTx=Math.min(mx,Math.max(-mx,lbTx));lbTy=Math.min(my,Math.max(-my,lbTy));
}
function lbPaint(animate=false){
  lbClampPan();
  lbImg.style.transition=animate?'transform .22s cubic-bezier(.2,.8,.2,1)':'none';
  lbImg.style.transform=`translate(${lbTx}px,${lbTy}px) scale(${lbScale})`;
  lb.classList.toggle('zoomed',lbScale>1.01);
  if(lbZoomBtn)lbZoomBtn.textContent=Math.round(lbScale*100)+'%';
  if(lbZoomOut)lbZoomOut.disabled=lbScale<=1.01;
  if(lbZoomIn)lbZoomIn.disabled=lbScale>=LB_MAX-.01;
  if(lbZoomReset)lbZoomReset.disabled=lbScale<=1.01&&!lbTx&&!lbTy;
}
function resetLbImageScale(animate=false){lbScale=1;lbTx=0;lbTy=0;lbPointers.clear();lbGesture=null;lb.classList.remove('panning');lbPaint(animate)}
/* Ingrandisci mantenendo fermo il punto sotto (clientX,clientY). */
function lbZoomAt(targetScale,clientX,clientY,animate=false){
  const r=lbStage.getBoundingClientRect();
  const px=clientX-(r.left+r.width/2),py=clientY-(r.top+r.height/2);
  const next=Math.min(LB_MAX,Math.max(LB_MIN,targetScale));
  if(next<=1.01){resetLbImageScale(animate);return}
  const cx=(px-lbTx)/lbScale,cy=(py-lbTy)/lbScale;
  lbScale=next;lbTx=px-cx*next;lbTy=py-cy*next;lbPaint(animate);
}
function lbZoomCenter(factor){const r=lbStage.getBoundingClientRect();lbZoomAt(lbScale*factor,r.left+r.width/2,r.top+r.height/2,true)}
function lbToggleZoom(clientX,clientY){
  if(lbScale>1.01)resetLbImageScale(true);
  else lbZoomAt(2.5,clientX,clientY,true);
}
let lbThumbSig='';
function buildLbThumbs(instant){
  const strip=document.getElementById('lbThumbs');if(!strip)return;
  const list=lbList();const sig=list.map(i=>works[i].id+works[i].src).join('|');
  if(sig!==lbThumbSig){
    lbThumbSig=sig;strip.replaceChildren();
    list.forEach(i=>{const w=works[i];
      const b=document.createElement('button');b.type='button';b.className='lb-thumb';b.dataset.i=i;
      b.setAttribute('aria-label',w.title||('Opera '+(i+1)));
      const im=fzMediaEl(w);im.alt='';if(im.tagName==='IMG'){im.loading='lazy';im.draggable=false}
      b.appendChild(im);fzVideoBadge(b,w);b.onclick=e=>{e.stopPropagation();if(i!==cur)lbGoTo(i)};
      strip.appendChild(b);
    });
  }
  strip.querySelectorAll('.lb-thumb').forEach(t=>t.classList.toggle('on',+t.dataset.i===cur));
  const onT=strip.querySelector('.lb-thumb.on');if(onT&&!strip.dataset.dragging)strip.scrollTo({left:onT.offsetLeft-(strip.clientWidth-onT.offsetWidth)/2,behavior:instant?'auto':'smooth'});
}
function showLb(dir=0,opts={}){
  const w=works[cur];if(!w)return;
  if(dir&&lb.classList.contains('open')){window.fzFlipCancel?.();lb.classList.remove('lb-fade-in');void lb.offsetWidth;lb.classList.add('lb-fade-in');setTimeout(()=>lb.classList.remove('lb-fade-in'),240)}
  resetLbImageScale();
  const catId=workCategoryId(w),cat=categories.find(c=>c.id===catId);
  showLbMedia(w.src,{flip:true,fromPage:opts.fromPage});
  const gen=lbGen;
  /* Vicini precaricati+decodificati in idle (1600w poi originale,
     bassa priorita'): il cambio atterra nitido, decode mai nel drag. */
  clearTimeout(showLb._pre);showLb._pre=setTimeout(()=>{
    if(gen!==lbGen)return;
    const run=()=>{if(gen===lbGen)lbPreloadNeighbors()};
    if(window.requestIdleCallback)requestIdleCallback(run,{timeout:300});else run();
  },250);
  /* Alone colore dominante: sincrono da cache (precalcolato in idle)
     gia' al primo fotogramma, senza transizione in apertura; al
     paging transizione breve .38s (CSS), niente ritardo 420ms.
     Se manca, calcolo immediato ad alta priorita'. */
  const applyDom=col=>{const c=col||[200,162,74];lb.style.setProperty('--wr',c[0]);lb.style.setProperty('--wg',c[1]);lb.style.setProperty('--wb',c[2]);lb.classList.toggle('dom-on',Boolean(col))};
  if(window.__fzOpening){lb.classList.add('dom-instant');requestAnimationFrame(()=>requestAnimationFrame(()=>lb.classList.remove('dom-instant')))}
  const domHit=fzDomCached(w);
  if(domHit)applyDom(domHit);
  else fzDomColor(w,col=>{if(gen===lbGen&&works[cur]===w)applyDom(col)},'high');
  lbTitle.textContent=w.title||'';
  lbCategory.textContent=cat?cat.name:`Categoria: ${catId}`;
  const metaParts=[metaFor(w).anno,w.tag,w.note_tag||''].filter(Boolean);
  if(lbTagMeta){lbTagMeta.hidden=!metaParts.length;lbTagMeta.textContent=metaParts.join(' · ')}
  countEl.textContent=`${lbPos()+1} / ${lbList().length}`;
  lbDescription.textContent=w.description||'';
  renderLbMeta(w);if(!isVideoSrc(w.src))window.fzHotspots?.(w);
  editOpenedWork.hidden=!canEdit();editOpenedWork.dataset.workId=w.id;
  if(lb.classList.contains('open')&&operaFromHash()!==w.id)
    history.replaceState(null,'','#opera/'+encodeURIComponent(w.id));
  /* Apertura: miniature costruite durante il volo FLIP (chrome nascosta),
     non in sincrono prima ne' sul fotogramma finale. Altezza strip
     riservata in CSS: lo stage non cambia misura. */
  buildLbThumbs(window.__fzOpening||opts.instantThumbs);
}
let lbReturnHash='',lbPushed=false;
/* Precarica l'originale gia' al tocco sulla card: all'apertura il
   download e' avviato e lo swap dalla miniatura non resta in attesa. */
document.addEventListener('pointerdown',e=>{
  const host=e.target.closest?.('.card,.float-card,.fan-card,.fi,#percorso button');
  if(!host||document.body.classList.contains('ve'))return;
  const id=host.dataset.workId||(host.dataset.i!=null&&works[+host.dataset.i]?.id);
  const w=works.find(x=>x.id===id);
  if(w){fzDomColor(w,()=>{},'high');if(!isVideoSrc(w.src)){const p=new Image();p.decoding='async';p.fetchPriority='high';p.src=w.src}}
},true);
function openLb(i,opts={}){
  if(!works.length)return;
  lbScope=Array.isArray(opts.scope)&&opts.scope.length?[...new Set(opts.scope.filter(x=>works[x]))]:null;
  if(lbScope&&!lbScope.includes(((i%works.length)+works.length)%works.length))lbScope=null;
  cur=((i%works.length)+works.length)%works.length;
  const w=works[cur];
  if(!lb.classList.contains('open')){
    lbReturnHash=operaFromHash()?'':location.hash;
    if(!opts.fromHash){history.pushState(null,'','#opera/'+encodeURIComponent(w.id));lbPushed=true}
    else lbPushed=false;
  }
  const wasOpen=lb.classList.contains('open');
  window.__fzOpening=!wasOpen;
  lb.classList.add('open');lb.removeAttribute('aria-hidden');document.body.style.overflow='hidden';showLb();
  window.__fzOpening=false;
  if(!wasOpen)window.fzFlipIn?.(w);
}
function closeLbVisual(){lbPageAbort();lbCancelPending();const flipping=window.fzFlipOut?.();resetLbImageScale();lb.classList.remove('open');lb.setAttribute('aria-hidden','true');setTimeout(()=>{if(!lb.classList.contains('open'))document.body.style.overflow=''},flipping?500:220)}
function closeLb(opts={}){
  if(!lb.classList.contains('open'))return;
  if(lbPushed&&!opts.immediate&&operaFromHash()){history.back();return} /* hashchange chiude */
  closeLbVisual();
  if(operaFromHash())history.replaceState(null,'',lbReturnHash||(location.pathname+location.search));
  lbPushed=false;
}
function syncOperaFromHash(){
  const id=operaFromHash();
  if(id){
    const i=works.findIndex(w=>w.id===id);
    if(i>=0&&(!lb.classList.contains('open')||works[cur]?.id!==id))openLb(i,{fromHash:true});
  }else if(lb.classList.contains('open')){
    lbPushed=false;closeLbVisual();
    /* tornati a categoria/pagina/home: riallinea la vista */
    syncCatViewFromHash();
  }
}
window.openLb=openLb;
/* --- Cambio opera: paging puro 1:1 col dito (iOS) ---
   Nessun effetto: entrambe le foto a opacita' piena e scala 1,
   si muovono solo in orizzontale col dito. Zoom/video fuori. */
const lbReduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let lbPage=null; /* {dir,target,dx,pageW,img,anim,cx,cy,committing} */
function lbPageEls(){
  let img=lbStage.querySelector('.lb-neighbor');
  if(!img){img=document.createElement('img');img.className='lb-neighbor';img.alt='';img.draggable=false;img.hidden=true;lbStage.appendChild(img)}
  return{img};
}
function lbFitSize(nw,nh){
  const cs=getComputedStyle(lbStage);
  const sw=(lbStage.clientWidth||innerWidth)-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const sh=(lbStage.clientHeight||innerHeight*.74)-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const k=Math.min(sw*.96/(nw||sw),sh/(nh||sh));
  return{w:(nw||sw)*k,h:(nh||sh)*k};
}
function lbPageStart(dir,target){
  if(lbPage)lbPageAbort();
  lbPageFxCancel();
  document.querySelectorAll('.lb-swap-ov').forEach(o=>o.remove());
  const w=works[target];if(!w)return false;
  const{img}=lbPageEls();
  const cs=getComputedStyle(lbStage);
  const cx=(parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))/2;
  const cy=(parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom))/2;
  const stageW=lbStage.clientWidth||innerWidth,stageH=lbStage.clientHeight||innerHeight*.74;
  /* Sorgente piu' nitida gia' decodificata: originale > 1600w > miniatura */
  const src=isVideoSrc(w.src)?(posterFor(w)||thumbSrc(w.src))
    :(lbCachedReady(w.src)?w.src:(lbCachedReady(largeFor(w))?largeFor(w):thumbSrc(w.src)));
  const known=lbPreCache.get(src);
  /* pageW con gap garantito (>=28px tra le due foto) se le misure
     sono note; mai cambiato a drag iniziato (salto visivo). */
  let pageW=stageW+24;
  if(known&&known.ready&&known.img.naturalWidth){
    const f=lbFitSize(known.img.naturalWidth,known.img.naturalHeight);
    pageW=Math.max(stageW,(lbBaseW+f.w)/2+28);
  }
  lbPage={dir,target,dx:0,pageW,img,anim:0,committing:false,cx,cy,stageW,stageH,fromScale:lbScale,baseTx:lbTx,baseTy:lbTy,scale:lbScale};img.decoding='async';
  const size=()=>{
    if(!lbPage||lbPage.img!==img||!img.naturalWidth)return;
    const f=lbFitSize(img.naturalWidth,img.naturalHeight);
    img.style.width=f.w+'px';img.style.height=f.h+'px';
    img.style.left=((stageW-f.w)/2+cx)+'px';img.style.top=((stageH-f.h)/2+cy)+'px';
    img.style.visibility='visible';
    lbPagePaint(lbPage.dx);
  };
  img.hidden=false;img.style.opacity='';img.style.visibility='hidden';
  img.style.width='';img.style.height='';img.style.left='0';img.style.top='0';
  img.onerror=()=>{if(lbPage&&img.getAttribute('src')!==w.src&&!isVideoSrc(w.src))img.src=w.src};
  img.onload=size;
  img.src=src;
  if(img.complete&&img.naturalWidth)size();
  lb.classList.add('paging');
  lbPagePaint(0);
  return true;
}

function lbPagePaint(dx){
  const P=lbPage;if(!P)return;
  P.dx=dx;
  /* Solo transform, nessuna lettura di layout per frame */
  lbImg.style.transition='none';
  const k=Math.min(1,Math.abs(dx)/P.pageW),sc=P.scale??P.fromScale;
  lbImg.style.transform=`translate3d(${P.baseTx*(1-k)+dx}px,${P.baseTy*(1-k)}px,0) scale(${sc})`;
  P.img.style.transform=`translate3d(${dx+P.dir*P.pageW}px,0,0)`;
}
function lbPageCleanup(){
  const P=lbPage;if(!P)return;
  cancelAnimationFrame(P.anim);
  P.img.hidden=true;
  P.img.removeAttribute('src');
  P.img.style.left='';P.img.style.top='';P.img.style.opacity='';P.img.style.transform='';
  P.img.style.width='';P.img.style.height='';P.img.style.visibility='';
  lbImg.style.opacity='';
  lb.classList.remove('paging');
  lbPage=null;
}
function lbPageFxCancel(){
  if(!lbPage)lbImg.style.opacity='';
}
function lbPageAbort(){ /* chiusura/processo/pinch: via tutto, subito */
  lbPageFxCancel();
  if(!lbPage)return;
  lbPageCleanup();resetLbImageScale();
}
function lbPageAnimateTo(endDx,dur,done,vel=0){
  const P=lbPage;if(!P)return;
  cancelAnimationFrame(P.anim);
  const from=P.dx,fromSc=P.fromScale,toSc=endDx===0?P.fromScale:1,t0=performance.now();
  const step=t=>{
    if(lbPage!==P)return;
    const k=Math.min(1,(t-t0)/dur);
    const e=1-Math.pow(1-k,4); /* iOS-like spring decel, velocity-matched dur */
    P.scale=fromSc+(toSc-fromSc)*e;
    lbPagePaint(from+(endDx-from)*e);
    if(k<1)P.anim=requestAnimationFrame(step);
    else{P.anim=0;P.scale=toSc;done&&done()}
  };
  P.anim=requestAnimationFrame(step);
}
function lbPageCommit(vel=0){
  const P=lbPage;if(!P||P.committing)return;
  P.committing=true;
  const{dir,target,pageW}=P;
  const remain=Math.max(0,pageW-Math.abs(P.dx));
  const dur=Math.round(vel>.15?Math.min(420,Math.max(170,3*remain/Math.abs(vel)*1000/1000)):Math.min(380,Math.max(200,remain/pageW*380)));
  /* Scorrimento fino in fondo, poi scambio secco sullo stesso
     rettangolo (miniatura gia' in cache). */
  lbPageAnimateTo(-dir*pageW,dur,()=>{
    if(lbPage!==P)return;
    cur=target;
    lbPageCleanup();
    showLb(0,{instantThumbs:true,fromPage:true});
    resetLbImageScale();
  });
}
function lbPageCancel(){
  const P=lbPage;if(!P)return;
  lbPageAnimateTo(0,Math.min(340,Math.max(180,Math.abs(P.dx)/P.pageW*340)),()=>{
    if(lbPage!==P)return;
    const sc=P.fromScale,tx=P.baseTx,ty=P.baseTy;lbPageCleanup();
    if(sc>1.01){lbScale=sc;lbTx=tx;lbTy=ty;lbPaint()}else resetLbImageScale();
  });
}
function lbCanPage(target){
  return lb.classList.contains('open')&&!lbReduce()
    &&!lb.classList.contains('lb-video')&&lbList().length>1
    &&works[target]&&!isVideoSrc(works[target].src)&&!isVideoSrc(works[cur].src)
    &&lbProcessIdx<0;
}
function lbGoTo(target){
  if(!works.length||target===cur)return;
  lbPageFxCancel();
  if(lbPage){ /* animazione in corso: chiudila subito, poi riparti */
    const P=lbPage;if(P.committing)cur=P.target;lbPageCleanup();showLb(0);resetLbImageScale();
    if(target===cur)return;
  }
  const dir=lbList().indexOf(target)>lbPos()?1:-1; /* direzione nell'ambito (Anni puo' differire dalla galleria) */
  if(!lbCanPage(target)){cur=target;showLb(dir);return}
  window.fzFlipCancel?.();
  if(lbPageStart(dir,target))lbPageCommit();
  else{cur=target;showLb(dir)}
}
function lbStep(dir){
  if(!works.length)return;
  const target=lbNeighbor(dir);
  if(target>=0)lbGoTo(target);
}

lbZoomIn?.addEventListener('click',e=>{e.stopPropagation();lbZoomCenter(1.35)});
lbZoomOut?.addEventListener('click',e=>{e.stopPropagation();lbZoomCenter(1/1.35)});
lbZoomReset?.addEventListener('click',e=>{e.stopPropagation();resetLbImageScale(true)});
lbZoomBtn?.addEventListener('click',e=>{e.stopPropagation();const r=lbStage.getBoundingClientRect();lbToggleZoom(r.left+r.width/2,r.top+r.height/2)});

/* Rotella: zoom centrato sul cursore */
lbStage.addEventListener('wheel',e=>{if(lb.classList.contains('lb-video'))return;
  if(!lb.classList.contains('open'))return;
  e.preventDefault();
  const delta=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY;
  lbZoomAt(lbScale*Math.exp(-delta*.0016),e.clientX,e.clientY);
},{passive:false});

/* Pointer unificati: 1 dito/mouse = pan (o swipe a 100%), 2 dita = pinch */
lbStage.addEventListener('pointerdown',e=>{if(lb.classList.contains('lb-video')||e.target===lbVideo)return;
  if(!lb.classList.contains('open')||e.target.closest('button'))return;
  lbPageFxCancel();
  lbStage.setPointerCapture?.(e.pointerId);
  lbPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const pts=[...lbPointers.values()];
  if(pts.length===2){
    lbPageAbort();
    lbGesture={type:'pinch',dist:Math.max(10,Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y)),
      midX:(pts[0].x+pts[1].x)/2,midY:(pts[0].y+pts[1].y)/2,scale:lbScale,tx:lbTx,ty:lbTy};
    lb.classList.add('panning');
  }else if(pts.length===1){
    if(lbPage&&lbPage.anim){const P=lbPage;const done=P.committing;if(done)cur=P.target;lbPageCleanup();if(done)showLb(0);else resetLbImageScale()}
    lbGesture={type:'pan',x:e.clientX,y:e.clientY,tx:lbTx,ty:lbTy,moved:false,t:performance.now(),samples:[{x:e.clientX,t:performance.now()}],lock:''};
  }
  e.preventDefault();
});
lbStage.addEventListener('pointermove',e=>{
  if(!lbPointers.has(e.pointerId)||!lbGesture)return;
  lbPointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const pts=[...lbPointers.values()];
  if(lbGesture.type==='pinch'&&pts.length>=2){
    const dist=Math.max(10,Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y));
    const midX=(pts[0].x+pts[1].x)/2,midY=(pts[0].y+pts[1].y)/2;
    /* Il punto dell'immagine sotto il centro iniziale delle dita
       resta sotto il centro attuale: pinch e spostamento insieme. */
    const r=lbStage.getBoundingClientRect(),cx0=r.left+r.width/2,cy0=r.top+r.height/2;
    const px0=lbGesture.midX-cx0,py0=lbGesture.midY-cy0;
    const contentX=(px0-lbGesture.tx)/lbGesture.scale,contentY=(py0-lbGesture.ty)/lbGesture.scale;
    lbScale=Math.min(LB_MAX,Math.max(LB_MIN,lbGesture.scale*(dist/lbGesture.dist)));
    lbTx=(midX-cx0)-contentX*lbScale;lbTy=(midY-cy0)-contentY*lbScale;lbPaint();
  }else if(lbGesture.type==='pan'&&pts.length===1){
    const dx=e.clientX-lbGesture.x,dy=e.clientY-lbGesture.y;
    if(Math.hypot(dx,dy)>5)lbGesture.moved=true;
    if(lbScale>1.01&&!lbPage){
      const sw=lbStage.clientWidth||innerWidth,mx=Math.max(0,(lbBaseW*lbScale-sw)/2);
      const rawTx=lbGesture.tx+dx,over=rawTx-Math.max(-mx,Math.min(mx,rawTx));
      if(Math.abs(over)>26&&Math.abs(dx)>Math.abs(dy)*1.4&&lbProcessIdx<0){
        const dir=over<0?1:-1,target=lbNeighbor(dir,false);
        if(target>=0&&lbCanPage(target)&&lbPageStart(dir,target)){
          lbGesture.lock='x';lbGesture.edge=true;lbGesture.lastX=e.clientX;lbGesture.samples=[{x:e.clientX,t:performance.now()}];
          lbPagePaint(over);return;
        }
      }
      lb.classList.add('panning');lbTx=rawTx;lbTy=lbGesture.ty+dy;lbPaint()
    }
    else if(lbPage&&lbGesture.edge){lbGesture.samples.push({x:e.clientX,t:performance.now()});while(lbGesture.samples.length>2&&performance.now()-lbGesture.samples[0].t>110)lbGesture.samples.shift();lbPagePaint(lbPage.dx+(e.clientX-(lbGesture.lastX??e.clientX)));lbGesture.lastX=e.clientX}
    else lbDragMove(e,dx,dy)
  }
});
/* Trascinamento a zoom 100%: orizzontale = paging 1:1 col dito,
   verticale = niente (mai chiusura accidentale). Ai capi del catalogo
   elastico (rubber-band) e nessun commit: frecce/tastiera invece
   continuano a girare in tondo come prima. */
function lbDragMove(e,dx,dy){
  const g=lbGesture;if(!g)return;
  const now=performance.now();
  const ce=e.getCoalescedEvents?.().at(-1);g.samples.push({x:ce?ce.clientX:e.clientX,t:now});
  while(g.samples.length>2&&now-g.samples[0].t>110)g.samples.shift();
  if(!g.lock){
    if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.25)g.lock='x';
    else if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)*1.25){g.lock='y';return}
    else return;
  }
  if(g.lock!=='x')return;
  const dir=dx<0?1:-1;
  const target=lbNeighbor(dir,false);
  if(!lbPage||lbPage.dir!==dir){
    if(lbPage)lbPageCleanup();
    if(target<0||!lbCanPage(target)){
      /* capo catalogo / video / processo: solo elastico */
      lbImg.style.transition='none';
      lbImg.style.transform=`translate(${dx*.32}px,0) scale(1)`;
      g.rubber=true;return;
    }
    g.rubber=false;
    window.fzFlipCancel?.();
    if(!lbPageStart(dir,target))return;
  }
  lbPagePaint(dx); /* 1:1 col dito */
}
function lbDragEnd(e,g,dx,dy){
  if(g.lock!=='x'){if(!g.moved)return false;resetLbImageScale(true);return true}
  if(g.rubber||!lbPage){resetLbImageScale(true);return true}
  const s=g.samples;
  let vel=0;
  if(s.length>1){const a=s[0],b=s[s.length-1];if(b.t>a.t)vel=(b.x-a.x)/(b.t-a.t)} /* px/ms */
  const dir=lbPage.dir,pageW=lbPage.pageW;if(g.edge)dx=lbPage.dx;
  const flick=Math.abs(vel)>.45&&Math.sign(vel)===-dir;
  if(Math.abs(dx)>pageW*.2||flick)lbPageCommit(Math.abs(vel));
  else lbPageCancel();
  return true;
}
function lbPointerEnd(e){
  const wasPinch=lbGesture?.type==='pinch';
  const g=lbGesture;
  lbPointers.delete(e.pointerId);
  if(lbPointers.size===1){
    /* Da pinch a un dito: continua come pan senza salto */
    const p=[...lbPointers.values()][0];
    lbGesture={type:'pan',x:p.x,y:p.y,tx:lbTx,ty:lbTy,moved:true,t:performance.now()};
    return;
  }
  if(lbPointers.size>0)return;
  lbGesture=null;lb.classList.remove('panning');
  if(wasPinch){if(lbScale<=1.01)resetLbImageScale(true);else lbPaint(true);return}
  if(!g||g.type!=='pan')return;
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(lbScale<=1.01&&lbDragEnd(e,g,dx,dy))return;
  if(!g.moved&&performance.now()-g.t<400){
    const now=performance.now();
    if(now-lbLastTap.t<320&&Math.hypot(e.clientX-lbLastTap.x,e.clientY-lbLastTap.y)<36){
      lbLastTap={t:0,x:0,y:0};lbToggleZoom(e.clientX,e.clientY);
    }else lbLastTap={t:now,x:e.clientX,y:e.clientY};
  }
}
lbStage.addEventListener('pointerup',lbPointerEnd);
lbStage.addEventListener('pointercancel',lbPointerEnd);
lbImg.addEventListener('click',e=>e.stopPropagation());
addEventListener('resize',()=>{if(lb.classList.contains('open')){lbMeasure();lbPaint()}});

editOpenedWork.onclick=()=>{
  const i=works.findIndex(w=>w.id===editOpenedWork.dataset.workId);
  if(i<0||!canEdit())return;
  closeLb({immediate:true});openManagerOnTab('images',true);renderCategoryEditor();renderEditor();
  const row=workList.querySelector(`[data-work-id="${CSS.escape(works[i].id)}"]`);if(!row)return;
  row.closest('.nw-group')?.classList.remove('is-collapsed');
  openWorkSettingsIds.add(works[i].id);
  row.classList.add('is-settings-open','editing');
  row.querySelector('.nw-gear-btn')?.classList.add('is-active');
  row.scrollIntoView({block:'center'});row.querySelector('input[type="file"]')?.focus();
  setTimeout(()=>row.classList.remove('editing'),2500);
};
(function(){const strip=document.getElementById('lbThumbs');if(!strip)return;let pid=null,sx=0,sl=0,moved=false,suppressUntil=0;
strip.addEventListener('pointerdown',e=>{pid=e.pointerId;sx=e.clientX;sl=strip.scrollLeft;moved=false;strip.dataset.dragging='1';try{strip.setPointerCapture(pid)}catch(_){}});
strip.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const dx=e.clientX-sx;if(Math.abs(dx)>4)moved=true;if(moved){strip.scrollLeft=sl-dx;e.preventDefault()}});
const end=e=>{if(e.pointerId!==pid)return;pid=null;delete strip.dataset.dragging;if(moved)suppressUntil=Date.now()+250;moved=false};
strip.addEventListener('pointerup',end);strip.addEventListener('pointercancel',end);
strip.addEventListener('dragstart',e=>e.preventDefault());
strip.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopPropagation()}},true);})();
document.getElementById('lbShare')?.addEventListener('click',async e=>{
  e.stopPropagation();
  const w=works[cur];if(!w)return;
  const url=location.origin+location.pathname+'#opera/'+encodeURIComponent(w.id);
  const title=(w.title||'Opera')+' — Portfolio di FernanZ';
  if(navigator.share){
    try{await navigator.share({title,url});return}catch(err){if(err&&err.name==='AbortError')return}
  }
  const lbl=e.currentTarget.querySelector('span');
  try{
    await navigator.clipboard.writeText(url);
    if(lbl){const old=lbl.textContent;lbl.textContent='Link copiato';setTimeout(()=>lbl.textContent=old,1600)}
  }catch{
    if(lbl){const old=lbl.textContent;lbl.textContent=url;setTimeout(()=>lbl.textContent=old,2600)}
  }
});
/* Scarica originale: opera finita, fase processo corrente o video */
document.getElementById('lbDownload')?.addEventListener('click',async e=>{
  e.stopPropagation();
  const w=works[cur];if(!w)return;
  const steps=metaFor(w).process;
  const step=lbProcessIdx>=0?steps[lbProcessIdx]:null;
  const url=(step&&step.src)||w.src;if(!url)return;
  const base=((w.title||'opera')+(step?(' - '+(step.caption||('Fase '+(lbProcessIdx+1)))):''))
    .replace(/[\\/:*?"<>|]+/g,' ').replace(/\s+/g,' ').trim()||'opera';
  const btn=e.currentTarget,lbl=btn.querySelector('span'),old=lbl?lbl.textContent:'';
  btn.disabled=true;if(lbl)lbl.textContent='Scaricamento…';
  try{
    const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);
    const blob=await r.blob();
    let ext='';try{ext=(new URL(url,location.href).pathname.match(/\.([a-z0-9]{2,5})$/i)||[])[1]||''}catch(_){}
    if(!ext)ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','video/ogg':'ogg','video/quicktime':'mov','video/x-m4v':'m4v'})[blob.type]||'bin';
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=base+'.'+ext.toLowerCase();
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }catch(_){window.open(url,'_blank','noopener')}
  finally{btn.disabled=false;if(lbl)lbl.textContent=old}
});
document.getElementById('prev').onclick=e=>{e.stopPropagation();lbStep(-1)};
document.getElementById('next').onclick=e=>{e.stopPropagation();lbStep(1)};
document.querySelector('#lb .close').onclick=closeLb;
lb.onclick=e=>{if(e.target===lb&&!lb.classList.contains('zoomed'))closeLb()};
document.addEventListener('keydown',e=>{
  if(!lb.classList.contains('open'))return;
  if(e.key==='Escape')closeLb();
  else if(e.key==='ArrowLeft')lbStep(-1);
  else if(e.key==='ArrowRight')lbStep(1);
  else if(e.key==='+'||e.key==='=')lbZoomCenter(1.35);
  else if(e.key==='-'||e.key==='_')lbZoomCenter(1/1.35);
  else if(e.key==='0')resetLbImageScale(true);
});

setEditorAccess(null);
applySiteSettings();
if(renderFromWorksCache())fzReady('fz-load-g');else renderGallery();
if(!isConfigured||!window.supabase){fzReady('fz-load-t');fzReady('fz-load-g')}
if(!isConfigured)setEditorStatus('Configura Supabase (URL del progetto e chiave pubblicabile) per condividere le immagini tra tutti i visitatori.');
else if(!window.supabase){setEditorStatus('Impossibile caricare il client Supabase. Controlla la connessione e ricarica la pagina.');handleLoadFailure()}
else {
  loadSiteSettings().finally(()=>fzReady('fz-load-t'));
  loadWorks(false).finally(()=>fzReady('fz-load-g'));
  supabaseClient.auth.onAuthStateChange((_ev,sess)=>setTimeout(()=>loadUserSession(sess?.user||null),0));
}

/* --- Effetti visivi: FLIP, sipario categoria, fisica scroll, annotazioni, lente --- */
(function(){
  const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 1) FLIP: la miniatura toccata vola fino alla lightbox e torna indietro */
  let flipSrc=null; /* {el,rect,src,id,t,nw,nh} */
  document.addEventListener('click',e=>{
    const host=e.target.closest?.('.card,.float-card,.fan-card,.fi,#percorso button');
    const media=host?.querySelector('img,video');
    if(!media||document.body.classList.contains('ve'))return;
    const r=media.getBoundingClientRect();
    if(r.width<=20)return;
    /* Rettangolo VERO non ruotato (fan/float sono ruotate: il bounding
       box e' piu' grande e il clone partirebbe gia' deformato), angolo
       e raggio reali della sorgente per il primo frame identico. */
    const hm=new DOMMatrixReadOnly(getComputedStyle(host).transform==='none'?'':getComputedStyle(host).transform);
    const mm=new DOMMatrixReadOnly(getComputedStyle(media).transform==='none'?'':getComputedStyle(media).transform);
    const ang=Math.atan2(hm.b,hm.a)*180/Math.PI;
    const ms=Math.hypot(mm.a,mm.b)||1;
    const uw=media.offsetWidth*ms,uh=media.offsetHeight*ms;
    const rect={left:r.left+r.width/2-uw/2,top:r.top+r.height/2-uh/2,width:uw,height:uh};
    const rad=Math.max(...[host,media,media.parentElement].filter(Boolean).map(el=>parseFloat(getComputedStyle(el).borderTopLeftRadius)||0));
    const id=host.dataset.workId||(host.dataset.i!=null&&works[+host.dataset.i]?.id)||'';
    const w=works.find(x=>x.id===id);
    const src=media.tagName==='VIDEO'?(w?posterFor(w):''):(media.currentSrc||media.src);
    flipSrc={el:media,rect,src,id,t:Date.now(),ang,rad,
      nw:media.naturalWidth||media.videoWidth||0,nh:media.naturalHeight||media.videoHeight||0};
  },true);
  window.fzFlipThumb=()=>(flipSrc&&Date.now()-flipSrc.t<1500&&flipSrc.src)?flipSrc.src:'';
  /* Clone senza discontinuita': il box layout e' l'immagine NON ritagliata
     (stesso aspect naturale ai due estremi => scala uniforme, niente
     distorsione); il ritaglio cover della card si interpola con clip-path
     inset fino a zero in lightbox (e viceversa in chiusura). Raggio dentro
     clip-path round, compensato per la scala finale. */
  let flipGen=0,flipCancelFn=null;
  /* Navigazione/chiusura durante il volo: il clone della vecchia opera
     sparisce subito (con ripristino opacita'), non resta sopra la nuova. */
  window.fzFlipCancel=()=>{flipGen++;if(flipCancelFn){const f=flipCancelFn;flipCancelFn=null;f()}};
  function flipClone(src,from,to,ratio,fromR,toR,dur,done,nearEnd,onCancel,fromA=0,toA=0){
    const gen=++flipGen;
    const uncropped=rect=>{
      const s=Math.max(rect.width/ratio,rect.height); /* h = w/ratio */
      const w=ratio*s,h=s;
      return{left:rect.left+(rect.width-w)/2,top:rect.top+(rect.height-h)/2,width:w,height:h};
    };
    const U0=uncropped(from),U1=uncropped(to),k=U1.width/U0.width;
    const insets=(U,rect)=>[
      Math.max(0,(rect.top-U.top)/U.height*100),Math.max(0,(U.left+U.width-(rect.left+rect.width))/U.width*100),
      Math.max(0,(U.top+U.height-(rect.top+rect.height))/U.height*100),Math.max(0,(rect.left-U.left)/U.width*100)];
    const i0=insets(U0,from),i1=insets(U1,to);
    const clip=(ins,r)=>`inset(${ins[0]}% ${ins[1]}% ${ins[2]}% ${ins[3]}% round ${r}px)`;
    const c=document.createElement('img');c.decoding='async';c.fetchPriority='high';c.src=src;c.alt='';c.className='fz-flip';
    /* Box layout = rettangolo finale non ritagliato; il moto e'
       translate(centro) rotate scala: primo frame identico alla card
       (anche ruotata), ultimo frame identico al target, nessuna
       sovra-elongazione/settle in mezzo. */
    c.style.left='0px';c.style.top='0px';c.style.width=U1.width+'px';c.style.height=U1.height+'px';
    c.style.clipPath=clip(i0,fromR*k);
    document.body.appendChild(c);
    document.body.classList.add('fz-flipping');
    let finished=false;
    const fin=()=>{if(finished||gen!==flipGen)return;finished=true;flipCancelFn=null;document.body.classList.remove('fz-flipping');
      done&&done();requestAnimationFrame(()=>requestAnimationFrame(()=>c.remove()))};
    flipCancelFn=()=>{if(finished)return;finished=true;c.remove();
      document.body.classList.remove('fz-flipping');lb.classList.remove('fz-flip-chrome');
      onCancel&&onCancel()};
    /* Chrome in parallelo dal ~35% del volo (pattern iOS Photos/Material
       container transform: il contenuto secondario sfuma DURANTE, non dopo):
       a atterraggio e' gia' quasi tutto visibile. */
    if(nearEnd)setTimeout(()=>{if(!finished&&gen===flipGen)nearEnd()},Math.round(dur*.35));
    /* Primo frame: clone fermo ESATTAMENTE sopra la card (paint sincrono),
       il moto parte al frame dopo: niente pop di offset/scala all'apertura.
       Curva tipo spring iOS cubic-bezier(.32,.72,0,1), monotona: niente settle. */
    void c.offsetWidth;
    const tf=(U,a,sc)=>`translate3d(${U.left+U.width/2}px,${U.top+U.height/2}px,0) rotate(${a}deg) scale(${sc}) translate3d(${-U1.width/2}px,${-U1.height/2}px,0)`;
    const anim=c.animate([
      {transform:tf(U0,fromA,1/k),clipPath:clip(i0,fromR*k),offset:0},
      {transform:tf(U1,toA,1),clipPath:clip(i1,toR),offset:1}
    ],{duration:dur,fill:'forwards',easing:'cubic-bezier(.32,.72,0,1)'});
    anim.pause();anim.currentTime=0;
    requestAnimationFrame(()=>{if(!finished&&gen===flipGen)anim.play()});
    anim.onfinish=fin;
    setTimeout(fin,dur+320);
  }
  window.fzFlipIn=w=>{
    if(reduce()||!flipSrc||!flipSrc.src||Date.now()-flipSrc.t>1500)return false;
    if(flipSrc.id&&w&&flipSrc.id!==w.id)return false;
    const from=flipSrc.rect,el=flipSrc.el;
    const target=isVideoSrc(w.src)?lbVideo:lbImg;
    if(!target)return false;
    /* Rettangolo finale ESATTO: layout forzato e misura dell'elemento vero
       (niente formula approssimata: stage, rail processo, titolo inclusi).
       Se la miniatura non e' ancora decodificata, prima fissa la larghezza
       stage-fit col ratio noto dalla card. */
    const ratio=(flipSrc.nw&&flipSrc.nh)?flipSrc.nw/flipSrc.nh:from.width/from.height;
    /* Chrome PRIMA della misura: annulla lo scale(.96) dello stage in
       transizione. Misurare prima dava un target ~4% piu' piccolo del
       reale: clone atterrava, poi l'immagine vera (e lo swap originale
       via lbMeasure) si allargava di nuovo = "si ingrandisce ancora". */
    lb.classList.add('fz-flip-chrome');
    const cs=getComputedStyle(lbStage);
    const sw=lbStage.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    const sh=lbStage.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const tw=Math.min(sw*.96,sh*ratio);
    target.style.width=tw+'px';target.style.height=(tw/ratio)+'px';
    lbBaseW=tw;lbBaseH=tw/ratio;
    const to=target.getBoundingClientRect();
    if(to.width<20||to.height<20){lb.classList.remove('fz-flip-chrome');return false}
    /* Sincrono, prima del paint: niente flash dell'immagine finale ne'
       dei controlli; il backdrop sfuma sotto il clone. */
    target.style.transition='none';target.style.opacity='0';
    target.classList.add('fz-no-shadow'); /* ombra/glow entrano in fade, niente pop */
    if(el&&el.isConnected)el.style.opacity='0';
    flipClone(flipSrc.src,from,to,ratio,flipSrc.rad??16,6,440,()=>{
      target.style.opacity='1'; /* sotto il clone, poi il clone sparisce */
      requestAnimationFrame(()=>target.classList.remove('fz-no-shadow'));
      setTimeout(()=>{target.style.transition='';target.style.opacity='';if(el)el.style.opacity=''},60);
    },()=>lb.classList.remove('fz-flip-chrome'),()=>{
      target.style.transition='';target.style.opacity='';target.classList.remove('fz-no-shadow');if(el)el.style.opacity='';
    },flipSrc.ang||0,0);
    return true;
  };
  window.fzFlipOut=()=>{
    window.fzFlipCancel();
    if(reduce())return false;
    const w=works[cur];if(!w)return false;
    const mediaSrc=lbMediaSrc||w.src;
    const src=isVideoSrc(mediaSrc)?posterFor(w):thumbSrc(mediaSrc);
    if(!src||src===FZ_VIDEO_PLACEHOLDER)return false;
    /* Card di destinazione: quella dell'opera CORRENTE (anche se si e'
       navigati in lightbox), non necessariamente quella toccata all'apertura */
    let el=null;
    if(flipSrc&&flipSrc.id===w.id&&flipSrc.el.isConnected)el=flipSrc.el;
    if(!el){
      const host=document.querySelector(`.card[data-work-id="${CSS.escape(w.id)}"],.float-card[data-work-id="${CSS.escape(w.id)}"],.fan-card[data-work-id="${CSS.escape(w.id)}"],#percorso button[data-work-id="${CSS.escape(w.id)}"]`);
      el=host?.querySelector('img,video')||null;
    }
    if(!el)return false;
    const br=el.getBoundingClientRect();
    if(br.width<20||br.bottom<0||br.top>innerHeight||br.right<0||br.left>innerWidth)return false;
    const host=el.closest('.card,.float-card,.fan-card,.fi,#percorso button')||el;
    const hm=new DOMMatrixReadOnly(getComputedStyle(host).transform==='none'?'':getComputedStyle(host).transform);
    const toAng=Math.atan2(hm.b,hm.a)*180/Math.PI;
    const toRad=Math.max(...[host,el,el.parentElement].filter(Boolean).map(x=>parseFloat(getComputedStyle(x).borderTopLeftRadius)||0));
    const to={left:br.left+br.width/2-el.offsetWidth/2,top:br.top+br.height/2-el.offsetHeight/2,width:el.offsetWidth,height:el.offsetHeight};
    const target=isVideoSrc(mediaSrc)?lbVideo:lbImg;
    const from=target.getBoundingClientRect();
    if(from.width<20)return false;
    const ratio=from.width/from.height;
    pauseLbVideo();
    target.style.transition='none';target.style.opacity='0';
    lb.classList.add('fz-flip-chrome');
    el.style.opacity='0';
    flipClone(src,from,to,ratio,6,toRad||16,400,()=>{
      el.style.transition='none';el.style.opacity='1'; /* sotto il clone */
      lb.classList.remove('fz-flip-chrome');
      setTimeout(()=>{el.style.transition='';el.style.opacity='';target.style.transition='';target.style.opacity=''},60);
    },null,()=>{
      el.style.transition='';el.style.opacity='';target.style.transition='';target.style.opacity='';
    },0,toAng);
    return true;
  };
  /* 4) Sipario categoria: pannello scuro con bordo oro + nome a lettere */
  window.fzCurtain=(name,catId,onCovered)=>{
    /* Precarica/decodifica le prime immagini della categoria durante il sipario */
    if(catId&&typeof works!=='undefined')works.filter(w=>workCategoryId(w)===catId&&!/\.(mp4|webm|mov)(\?|$)/i.test(w.src)).slice(0,8).forEach(w=>{const im=new Image();im.decoding='async';im.src=thumbFor(w);im.decode?.().catch(()=>{})});
    if(reduce()||!name){onCovered?.();return}
    (window._fzCurtainTs||[]).forEach(clearTimeout);window._fzCurtainTs=[];
    document.querySelector('.fz-curtain')?.remove();
    const cur=document.createElement('div');cur.className='fz-curtain';cur.setAttribute('aria-hidden','true');
    const h=document.createElement('div');h.className='fz-curtain-name';
    [...name].forEach((ch,i)=>{const sp=document.createElement('span');sp.textContent=ch===' '?'\u00a0':ch;sp.style.animationDelay=(180+i*45)+'ms';h.appendChild(sp)});
    cur.appendChild(h);document.body.appendChild(cur);
    /* Tempi CSS fzCurtain 1.15s: copre tutto al 28% (~322ms), tiene
       fino al 70% (~805ms), poi rivela. Lo scambio di pagina avviene
       a 350ms, a schermo interamente coperto; lo stagger delle card
       parte poco prima della rivelazione, non sotto il sipario. */
    window._fzCurtainTs.push(setTimeout(()=>onCovered?.(),350));
    window._fzCurtainTs.push(setTimeout(()=>{
      const wrap=document.querySelector('main .wrap');
      if(wrap){wrap.classList.remove('fz-stagger');void wrap.offsetWidth;wrap.classList.add('fz-stagger');window._fzCurtainTs.push(setTimeout(()=>wrap.classList.remove('fz-stagger'),1100))}
    },740));
    window._fzCurtainTs.push(setTimeout(()=>cur.remove(),1180));
  };
  /* 3) Respiro allo scroll: immagine 1.10->1, card .96->1 con alone oro, una sola volta */
  if(!reduce()&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{
      const hits=es.filter(e=>e.isIntersecting);
      hits.forEach(e=>{
        io.unobserve(e.target);
        const r=e.target.getBoundingClientRect(),host=e.target.parentElement?.getBoundingClientRect();
        const col=host&&r.width?Math.max(0,Math.min(3,Math.round((r.left-host.left)/(r.width+12)))):0;
        e.target.style.setProperty('--fz-delay',(col*70)+'ms');
        e.target.classList.add('fz-rise-in');
        setTimeout(()=>{e.target.classList.remove('fz-rise','fz-rise-in');e.target.style.removeProperty('--fz-delay')},1250+col*70);
      });
    },{rootMargin:'0px 0px -6% 0px',threshold:.08});
    const watch=()=>document.querySelectorAll('.card:not([data-fzrise]),.percorso-card:not([data-fzrise])').forEach(c=>{c.dataset.fzrise='1';c.classList.add('fz-rise');io.observe(c)});
    new MutationObserver(watch).observe(document.body,{childList:true,subtree:true});
    watch();
  }
  /* 6) Annotazioni sulla lightbox + lente a pressione prolungata */
  const hotLayer=document.createElement('div');hotLayer.className='lb-hot-layer';lbStage.appendChild(hotLayer);
  const hotNote=document.createElement('div');hotNote.className='lb-hot-note';hotNote.hidden=true;lbStage.appendChild(hotNote);
  function placeHotspots(){
    const sr=lbStage.getBoundingClientRect(),ir=lbImg.getBoundingClientRect();
    hotLayer.style.left=(ir.left-sr.left)+'px';hotLayer.style.top=(ir.top-sr.top)+'px';
    hotLayer.style.width=ir.width+'px';hotLayer.style.height=ir.height+'px';
  }
  window.fzHotspots=w=>{
    hotLayer.replaceChildren();hotNote.hidden=true;
    const hs=(typeof metaFor==='function'?metaFor(w).hotspots:[])||[];
    hotLayer.hidden=!hs.length;
    hs.forEach((h,i)=>{
      const b=document.createElement('button');b.type='button';b.className='lb-hot-dot';
      b.style.left=(h.x*100)+'%';b.style.top=(h.y*100)+'%';b.textContent=i+1;
      b.setAttribute('aria-label','Annotazione '+(i+1)+': '+h.note);
      b.addEventListener('pointerdown',e=>e.stopPropagation());
      b.onclick=e=>{e.stopPropagation();
        const show=hotNote.hidden||hotNote.dataset.i!=i;
        hotNote.hidden=!show;hotNote.dataset.i=i;hotNote.textContent=h.note;
        hotNote.style.left=Math.min(88,Math.max(12,h.x*100))+'%';
        hotNote.style.top=(h.y*100)+'%';
        hotLayer.querySelectorAll('.lb-hot-dot').forEach((d,di)=>d.classList.toggle('on',show&&di===i));
      };
      hotLayer.appendChild(b);
    });
    requestAnimationFrame(placeHotspots);
    lbImg.addEventListener('load',placeHotspots,{once:true});
  };
  addEventListener('resize',()=>{if(lb.classList.contains('open'))placeHotspots()});
  const lens=document.createElement('div');lens.className='lb-lens';lens.hidden=true;lbStage.appendChild(lens);
  let lensTimer=0,lensOn=false,lensPid=null;
  function lensPaint(e){
    const sr=lbStage.getBoundingClientRect(),ir=lbImg.getBoundingClientRect();
    const x=e.clientX-ir.left,y=e.clientY-ir.top;
    if(x<0||y<0||x>ir.width||y>ir.height){lens.hidden=true;return}
    const zoom=2.4,size=lens.offsetWidth||160;
    lens.hidden=false;
    lens.style.left=(e.clientX-sr.left)+'px';lens.style.top=(e.clientY-sr.top)+'px';
    lens.style.backgroundImage=`url("${works[cur]?.src||lbImg.src}")`;
    lens.style.backgroundSize=(ir.width*zoom)+'px '+(ir.height*zoom)+'px';
    lens.style.backgroundPosition=`${-(x*zoom-size/2)}px ${-(y*zoom-size/2)}px`;
  }
  lbStage.addEventListener('pointerdown',e=>{
    if(e.target.closest('button')||lbPointers.size>1)return;
    lensPid=e.pointerId;const sx=e.clientX,sy=e.clientY;
    clearTimeout(lensTimer);
    lensTimer=setTimeout(()=>{lensOn=true;lb.classList.add('lens-on');lensPaint(e)},380);
    lbStage.dataset.lensSx=sx;lbStage.dataset.lensSy=sy;
  });
  lbStage.addEventListener('pointermove',e=>{
    if(e.pointerId!==lensPid)return;
    if(lensOn){lensPaint(e);return}
    if(Math.hypot(e.clientX-+lbStage.dataset.lensSx,e.clientY-+lbStage.dataset.lensSy)>12)clearTimeout(lensTimer);
  });
  const lensEnd=e=>{
    if(e.pointerId!==lensPid)return;
    clearTimeout(lensTimer);
    if(lensOn){lensOn=false;lens.hidden=true;lb.classList.remove('lens-on');resetLbImageScale(true)}
    lensPid=null;
  };
  lbStage.addEventListener('pointerup',lensEnd);
  lbStage.addEventListener('pointercancel',lensEnd);
})();

/* Pesca una carta: ventaglio di 3, scegli -> gira e rivela */
(function(){
  const btn=document.createElement('button');btn.id='drawBtn';btn.type='button';
  btn.setAttribute('aria-label','Pesca una carta');btn.title='Pesca una carta';
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" transform="rotate(8 12 12)"/><path d="M12 8l1.2 2.6L16 11l-2.8.4L12 14l-1.2-2.6L8 11l2.8-.4Z"/></svg>';
  const ov=document.createElement('div');ov.id='drawOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Pesca una carta');
  const back='<div class="draw-face draw-back"><svg class="draw-orn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 13.8 10.2 21.5 12 13.8 13.8 12 21.5 10.2 13.8 2.5 12 10.2 10.2Z"/><circle cx="12" cy="12" r="1.6"/></svg><div class="draw-name">FernanZ</div></div>';
  ov.innerHTML='<button id="drawClose" type="button" aria-label="Chiudi">×</button><div class="draw-particles" aria-hidden="true"></div><div class="draw-pick-hint" id="drawHint">Scegli una carta</div><div class="draw-scene" id="drawScene">'+
    [0,1,2].map(i=>'<div class="draw-card" data-i="'+i+'" role="button" tabindex="0" aria-label="Carta '+(i+1)+'">'+back+'<div class="draw-face draw-front"><img alt=""><div class="draw-rarity"></div><div class="draw-title"></div><div class="draw-shine"></div></div></div>').join('')+
    '</div><button id="drawAgain" type="button">Mescola e pesca</button>';
  const dust=ov.querySelector('.draw-particles');
  let dustCount=-1;
  function buildDust(n){
    if(n===dustCount)return;dustCount=n;dust.replaceChildren();
    for(let i=0;i<n;i++){const p=document.createElement('i');const s=3+Math.random()*5;p.style.cssText=`left:${8+Math.random()*84}%;width:${s}px;height:${s}px;animation-duration:${7+Math.random()*7}s;animation-delay:${-Math.random()*12}s`;dust.appendChild(p)}
  }
  /* Applica le impostazioni Carte (CSS var + particelle + badge) */
  window.fzApplyCarte=()=>{
    const cfg=carteCfg(),r=document.documentElement.style;
    r.setProperty('--fz-card-scale',cfg.size/100);
    r.setProperty('--fz-card-glow',cfg.glow/100);
    r.setProperty('--fz-card-flip',(cfg.flipMs/1000)+'s');
    ov.classList.toggle('no-rarity',!cfg.rarity);
    dust.style.display=cfg.particles?'':'none';
    buildDust(cfg.particles?cfg.particleCount:0);
  };
  document.body.append(btn,ov);
  const scene=ov.querySelector('#drawScene'),hint=ov.querySelector('#drawHint');
  const cards=[...ov.querySelectorAll('.draw-card')];
  let picks=[],chosen=-1,busy=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Rarita' dalla dimensione categoria; soglie regolabili in Carte
     (0 = automatica: piu' piccola = Leggendaria, piu' grande = Comune) */
  function rarityOf(mine,vals,cat){
    const cfg=carteCfg();
    const legendTh=cfg.legendMax>0?cfg.legendMax:(vals.length>1?Math.min(...vals):-1);
    if(mine<=legendTh)return{cls:'legend',label:'★★★ Leggendaria · '+cat};
    const rareTh=cfg.rareMax>0?cfg.rareMax:(vals.length>1?Math.max(...vals)-1:-1);
    if(mine<=rareTh)return{cls:'rare',label:'★★ Rara · '+cat};
    return{cls:'common',label:'★ Comune · '+cat};
  }
  let nextPicks=null,prepQueued=false;
  function pickThree(){
    const pool=works.filter(w=>w&&w.src&&!isVideoSrc(w.src));
    return [...pool].sort(()=>Math.random()-.5).slice(0,Math.min(3,pool.length)).map(w=>({w,land:null}));
  }
  /* Prepara e pre-decodifica le prossime 3 miniature in idle: al click
     Mescola non si decodifica niente, niente scatto. */
  function prepareNext(){
    if(nextPicks||prepQueued)return;prepQueued=true;
    const run=()=>{prepQueued=false;if(nextPicks||!works.length)return;
      const cand=pickThree();
      Promise.all(cand.map(c=>new Promise(res=>{
        const im=new Image();im.decoding='async';
        im.onload=()=>{c.land=im.naturalWidth>im.naturalHeight;res()};
        im.onerror=()=>res();
        im.src=thumbFor(c.w);
        if(im.decode)im.decode().then(()=>{if(im.naturalWidth)c.land=im.naturalWidth>im.naturalHeight;res()}).catch(()=>res());
      }))).then(()=>{if(!nextPicks)nextPicks=cand});
    };
    if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1200});else setTimeout(run,350);
  }
  function takeNext(){
    const cand=nextPicks;nextPicks=null;
    /* scarta preparate stantie (opere cambiate nel frattempo) */
    if(cand&&cand.every(c=>works.some(w=>w.id===c.w.id&&w.src===c.w.src)))return cand;
    return pickThree();
  }
  /* Applica le carte riusando gli stessi nodi DOM. Chiamata solo a dorso
     visibile (overlay chiuso o carte raccolte): lo swap src non si vede. */
  function applyDeal(cand){
    picks=cand.map(c=>c.w);chosen=-1;
    scene.classList.remove('revealed');hint.textContent='Scegli una carta';
    const counts={};works.forEach(x=>{const c=workCategoryId(x);counts[c]=(counts[c]||0)+1});
    cards.forEach((card,i)=>{
      const c=cand[i],w=c&&c.w;
      card.classList.remove('flipped','picked','gone','landscape');
      card.style.visibility='';card.style.transform='';card.style.zIndex='';card.style.transition='';
      card.removeAttribute('aria-hidden');card.tabIndex=0;
      card.style.removeProperty('--tx');card.style.removeProperty('--ty');
      card.style.display=w?'':'none';if(!w)return;
      const img=card.querySelector('img');img.decoding='async';
      /* landscape noto dalla pre-decodifica: niente toggle in ritardo.
         La classe landscape si aggiunge solo alla scelta, mai a ventaglio. */
      card.dataset.land=c.land?'1':'';
      img.onload=()=>{card.dataset.land=img.naturalWidth>img.naturalHeight?'1':''};
      img.src=thumbFor(w);img.alt=w.title||'';
      card.querySelector('.draw-title').textContent=w.title||'';
      const mine=counts[workCategoryId(w)]||99,vals=Object.values(counts);
      const cat=(categories.find(x=>x.id===workCategoryId(w))||{}).name||'';
      const r=rarityOf(mine,vals,cat);
      card.querySelector('.draw-rarity').textContent=r.label;card.dataset.rarity=r.cls;
      card.setAttribute('aria-label','Carta '+(i+1));
    });
  }
  function deal(){
    if(!works.length)return;
    applyDeal(takeNext());
    scene.classList.remove('dealing','piled');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{scene.classList.add('dealing');
      setTimeout(()=>scene.classList.remove('dealing'),950)}));
    prepareNext();
  }
  function shuffleThenDeal(){
    if(busy||!works.length)return;busy=true;
    if(reduced){applyDeal(takeNext());busy=false;prepareNext();return}
    const cand=takeNext();
    const wasLandscape=cards.some(c=>c.classList.contains('landscape'));
    /* 1) raccogli al centro a dorso in su: opacity sempre 1, niente
       gap trasparente, fronte mai visibile durante lo swap */
    scene.classList.remove('dealing','piled');scene.classList.add('shuffling');
    cards.forEach(c=>{c.style.visibility=''});
    hint.textContent='Mescolo…';
    setTimeout(()=>{
      /* 2) a carte raccolte e coperte: swap contenuti invisibile,
         poi riffle vero: le carte si incrociano sopra/sotto e
         la carta in cima CAMBIA (prima restava sempre la stessa
         sopra, non sembrava mescolato). Ordine casuale a ogni
         Mescola: una scivola fuori a destra e rientra sotto,
         un'altra scivola fuori a sinistra e rientra sopra a
         tutte, la terza si sposta e fa capolino in mezzo.
         Dorso sempre opaco, niente lampo/contorno. */
      applyDeal(cand);hint.textContent='Mescolo…';
      scene.classList.add('piled');
      const pats=[[2,0,1],[0,1,2]];
      const pat=pats[Math.floor(Math.random()*pats.length)];
      const pile=['translate(-55%,-51%) rotate(-5deg) scale(.92)',
                  'translate(-50%,-53%) rotate(1deg) scale(.92)',
                  'translate(-45%,-51%) rotate(5deg) scale(.92)'];
      const dur=Math.max(720,carteCfg().pileMs+(wasLandscape?100:0));
      cards.forEach(c=>{c.style.transition='transform .27s cubic-bezier(.22,.9,.28,1),opacity .3s,width .36s cubic-bezier(.22,.9,.28,1)'});
      const at=(f,fn)=>setTimeout(fn,Math.round(dur*f));
      /* a) prima carta fuori a destra, sopra le altre */
      at(.10,()=>{const c=cards[pat[0]];c.style.zIndex=6;
        c.style.transform='translate(16%,-62%) rotate(10deg) scale(.92)'});
      /* b) rientra SOTTO; seconda carta fuori a sinistra sopra */
      at(.38,()=>{const a=cards[pat[0]],b=cards[pat[1]];
        a.style.zIndex=1;a.style.transform=pile[pat[0]];
        b.style.zIndex=7;b.style.transform='translate(-116%,-62%) rotate(-10deg) scale(.92)'});
      /* c) seconda rientra SOPRA a tutte; terza fa capolino */
      at(.66,()=>{const b=cards[pat[1]],d=cards[pat[2]];
        b.style.transform='translate(-50%,-54%) rotate(-2deg) scale(.92)';
        d.style.zIndex=4;d.style.transform='translate(-38%,-46%) rotate(7deg) scale(.92)'});
      /* d) terza si riassesta in mezzo, cima = seconda carta */
      at(.88,()=>{cards[pat[2]].style.transform=pile[pat[2]]});
      setTimeout(()=>{
        /* 3) ridistribuisci a ventaglio: via transform inline,
           z-index tenuto finche' le carte sono separate */
        cards.forEach(c=>{c.style.transform='';c.style.transition=''});
        scene.classList.remove('shuffling','piled');
        setTimeout(()=>{cards.forEach(c=>c.style.zIndex='');busy=false;prepareNext()},480);
      },dur);
    },430);
  }
  btn.addEventListener('pointerenter',prepareNext,{passive:true});btn.addEventListener('pointerdown',prepareNext,{passive:true});
  btn.onclick=()=>{if(!busy)deal();ov.classList.add('open');document.body.style.overflow='hidden'};
  const close=()=>{ov.classList.remove('open');if(!document.getElementById('lb').classList.contains('open'))document.body.style.overflow=''};
  ov.querySelector('#drawClose').onclick=close;
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('open'))close()});
  ov.querySelector('#drawAgain').onclick=shuffleThenDeal;
  cards.forEach((card,i)=>{
    card.onclick=()=>{
      if(busy)return;
      if(chosen<0){
        chosen=i;busy=true;hint.textContent='';
        scene.classList.remove('dealing','piled');
        cards.forEach((c,j)=>{if(j!==i){c.classList.add('gone');c.setAttribute('aria-hidden','true');c.tabIndex=-1;if(document.activeElement===c)c.blur();
          /* a volo finito: via del tutto, niente contorno fantasma */
          setTimeout(()=>{if(c.classList.contains('gone'))c.style.visibility='hidden'},650)}});
        const wasLand=card.dataset.land==='1';card.classList.remove('landscape');
        card.classList.add('picked');scene.classList.add('revealed');
        setTimeout(()=>{if(wasLand)card.classList.add('landscape');card.classList.add('flipped');busy=false},reduced?60:Math.round(carteCfg().flipMs*.8));
        card.setAttribute('aria-label','Apri opera');
        return;
      }
      if(i!==chosen)return;
      const idx=works.findIndex(w=>picks[i]&&w.id===picks[i].id);
      if(idx>=0){close();openLb(idx)}
    };
    card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};
  });
  /* Tilt + luce che segue il dito sulla carta rivelata (solo transform/opacity) */
  let tiltRaf=0,tiltRect=null;
  scene.addEventListener('pointermove',e=>{
    if(chosen<0||reduced)return;
    const card=cards[chosen];if(!tiltRect)tiltRect=card.getBoundingClientRect();const r=tiltRect;
    const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
    if(Math.abs(px)>.7||Math.abs(py)>.7)return;
    cancelAnimationFrame(tiltRaf);
    tiltRaf=requestAnimationFrame(()=>{
      const t=carteCfg().tilt/100;
      card.style.setProperty('--tx',(px*-10*t)+'deg');
      card.style.setProperty('--ty',(px*12*t)+'deg');
      card.style.setProperty('--sx',(px*r.width*.7*t)+'px');
      card.style.setProperty('--sy',(py*r.height*.7*t)+'px');
    });
  },{passive:true});
  const resetTilt=()=>{tiltRect=null;if(chosen>=0){cards[chosen].style.removeProperty('--tx');cards[chosen].style.removeProperty('--ty')}};
  scene.addEventListener('pointerleave',resetTilt);
  scene.addEventListener('pointerup',()=>setTimeout(resetTilt,350));
  window.fzApplyCarte();
})();
