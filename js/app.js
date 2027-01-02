const CONTENT_KEYS=['kicker','title','subtitle','showcaseHint','aboutTitle','aboutText','contactEmail','instagramUrl','copyright'];
const APPEARANCE_KEYS=['columns','maxWidth','bg','panel','ink','muted','accent'];
const COLOR_KEYS=['bg','panel','ink','muted','accent'];
const defaultCategories=[
  {id:'num',name:'Inktober 2026',position:0,is_system:true},
  {id:'study',name:'Kpop fanart',position:1,is_system:true},
  {id:'8674070f-e8ab-4673-9257-5177c8bfb217',name:'Anime fanart',position:2,is_system:false}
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
  carte:{size:100,glow:100,particles:true,particleCount:8,flipMs:600,pileMs:360,rarity:true,tilt:100,legendMax:0,rareMax:0,rarityByWork:{}},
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
const cleanCarte=v=>{const d=defaultSiteSettings.carte;if(!v||typeof v!=='object'||Array.isArray(v))return {...d,rarityByWork:{}};
  const num=(x,fb,a,b)=>{x=Number(x);return Number.isFinite(x)?Math.min(b,Math.max(a,Math.round(x))):fb};
  /* Rarita' per singola opera: {workId:'legend'|'rare'|'common'}.
     Assente = automatica (soglie categoria). */
  const rarityByWork={};
  if(v.rarityByWork&&typeof v.rarityByWork==='object'&&!Array.isArray(v.rarityByWork))
    Object.entries(v.rarityByWork).slice(0,500).forEach(([id,r])=>{
      if(typeof id==='string'&&id&&id.length<=120&&['legend','rare','common'].includes(r))rarityByWork[id]=r});
  const out={size:num(v.size,d.size,70,130),glow:num(v.glow,d.glow,0,200),
    particles:v.particles!==false,particleCount:num(v.particleCount,d.particleCount,0,30),
    flipMs:num(v.flipMs,d.flipMs,300,1400),pileMs:num(v.pileMs,d.pileMs,0,900),
    rarity:v.rarity!==false,tilt:num(v.tilt,d.tilt,0,200),
    legendMax:num(v.legendMax,d.legendMax,0,50),rareMax:num(v.rareMax,d.rareMax,0,50),rarityByWork};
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
/* Copie locali in media/ (recuperate dalla cache weserv il 2026-12-30, quota egress Supabase esaurita):
   se esiste la copia locale la si usa per la visualizzazione; w.src resta l'originale Supabase (download/admin). */
const FZ_LOCAL_MEDIA=new Set(["050a1694-9083-43c3-bb0a-64c85750479b", "05aca94b-7229-42c0-a0ef-db6fed260b38", "134c63d9-b784-4224-930e-916dbe3349e1", "174f3e14-6075-4e2f-a4f2-61b0abf8c09d", "1d20ddc2-f81a-4367-bf35-8c6d5f9bf106", "1f55fa2c-a818-43d9-8d40-f4c4e9b81062", "2153e1d3-4563-47c8-a2e1-5d4554e89478", "234cae65-1680-4169-87dd-1a8e6d08a684", "25684273-8ec0-41df-bdfe-a14618489ac3", "2eda281d-996d-47c6-a133-ca76009d389f", "337a49fd-da65-4a1b-9722-88e8354f26fc", "38d56dcf-4e08-4194-9559-5d84cfad9678", "47acc35f-8b4b-44f8-9e4c-32b835ee584a", "4b2cc696-623a-488f-9db6-fc0a28c243cc", "50349e63-6e9b-4ece-8e4a-a45b0b346c80", "5124977d-0aa2-42ea-98ab-c68a3f0cd75a", "526d77fc-ec4a-4b8d-af71-d42092941cb8", "5adc8790-21c5-4d40-bb42-47756b215108", "5cc54e2a-2ebe-4613-b1ec-e6a2037a273f", "5e58cf9e-fcce-4556-a150-fec80f9ccbb0", "65b078b4-28eb-4381-81ae-bd00afc7301b", "6e43d510-a679-4d70-ad43-ac405c61995e", "7194d15d-abc7-4cbe-a81a-b50ef6de9ec0", "74c745ec-ab31-46a7-b74e-51382c1d4a28", "757c92e0-391c-45d4-b479-46ceb1173e21", "7b67aab1-f7ef-498b-aa00-0b352873324f", "7bd856f3-4359-4e26-9b7b-9ab08e7290c1", "7bdd2b41-3a56-43c6-90b6-2a62be1494c6", "815625bf-69cc-4017-aa66-963ce88e02b5", "89092a00-dedc-4510-9a52-f5e9a4d81bbd", "89f1173d-77b0-4ee2-b447-58b275eab557", "8d35f393-19b3-4efb-966c-fb6aa56452a4", "8e043ce6-e5b7-4cf1-a0cf-d6704a472df4", "99549084-102f-4433-8def-2ed4e696a5cd", "9be6acb4-87f7-4147-9973-fa2eb9acb086", "9ecd6853-5e8c-4599-94f6-f25c39c247d9", "a1497d6d-bd63-437a-9ca5-a5e0d534a664", "afc90d9e-7582-4fe9-91e4-7cf1a782ec28", "b1bdbd3e-806e-489a-9b89-52609e9b96a6", "b2c9e26a-4915-4022-a930-d8a5e3c0f592", "b91afad5-5df5-4b8e-9590-5a5c35289967", "c9428f76-94bf-48dc-8242-ae90ba5dd871", "e13a4008-5c61-4f19-9fe8-7e6893ac0811", "e2c17019-12e7-4996-af7e-c077a646dee7", "e2d92c44-e0da-41fd-9902-b5b14f6488c0", "eb59d6d4-0185-4df1-a5be-7195ec03cd3f", "f2906f65-1dd6-4e90-8e9a-2214c0cb6f22", "f9360b19-6e78-4973-9bca-f3fbb5ef006c", "faf18b0c-481f-4870-97ff-5d2ad52b5aa9"]);
const fzLocalMedia=src=>{if(typeof src!=='string')return '';const m=src.match(/\/gallery\/([0-9a-f-]{36})(?:-thumb)?\.(?:jpe?g|png|webp)(?:\?|#|$)/i);return m&&FZ_LOCAL_MEDIA.has(m[1].toLowerCase())?'media/'+m[1].toLowerCase()+'.svg':''};
const fzWeserv=(src,w=512)=>fzLocalMedia(src)||(typeof src==='string'&&/^https?:\/\//i.test(src)&&!src.includes('images.weserv.nl')?`https://images.weserv.nl/?url=${encodeURIComponent(src)}&w=${w}&output=webp&q=80`:src);
/* Video: mai weserv, mai in un <img>. Poster = miniatura salvata all'upload
   (primo fotogramma); senza poster si usa un <video preload=metadata>. */
const FZ_VIDEO_RE=/\.(mp4|webm|mov|m4v|ogg|3gp)(\?|#|$)/i;
const isVideoSrc=src=>typeof src==='string'&&FZ_VIDEO_RE.test(src);
const FZ_VIDEO_ACCEPT='image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,.heic,.heif,video/*,.mov,.m4v,.mp4,.webm,.3gp';
const isVideoFile=f=>Boolean(f)&&((f.type||'').startsWith('video/')||/\.(mp4|webm|mov|m4v|ogg|3gp)$/i.test(f.name||''));
const isMediaFile=f=>Boolean(f)&&(['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif'].includes(f.type)||/\.(heic|heif)$/i.test(f.name||'')||isVideoFile(f));
const FZ_VIDEO_PLACEHOLDER='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640"><rect width="100%" height="100%" fill="#1c1a18"/><circle cx="256" cy="320" r="54" fill="none" stroke="#c8a24a" stroke-width="4"/><path d="M238 288 L292 320 L238 352 Z" fill="#c8a24a"/></svg>');
const thumbSrc=src=>isVideoSrc(src)?(fzLocalMedia(src)||(siteSettings.thumbs&&siteSettings.thumbs[src])||FZ_VIDEO_PLACEHOLDER):(/\.gif(\?|#|$)/i.test(src)?((siteSettings.thumbs&&siteSettings.thumbs[src])||src):fzWeserv(src));
/* Video >50MB: caricato automaticamente a blocchi <50MB + manifest
   .fzchunks.mp4 (JSON). In riproduzione i blocchi vengono scaricati
   in parallelo e ricomposti in un Blob identico all'originale:
   nessuna ricompressione, qualita' intatta. */
const FZ_CHUNK_RE=/\.fzchunks\.mp4(?:\?|#|$)/i;
const isChunkedVideoSrc=src=>typeof src==='string'&&FZ_CHUNK_RE.test(src);
const fzChunkCache=new Map();
async function fzChunkManifest(src){
  const r=await fetch(src);if(!r.ok)throw new Error('Video non disponibile (HTTP '+r.status+')');
  const m=await r.json();
  if(!m||m.fzChunks!==1||!Array.isArray(m.chunks)||!m.chunks.length||!m.chunks.every(u=>typeof u==='string'&&/^https:\/\//i.test(u)))throw new Error('Video non valido.');
  return m;
}
function fzChunkedBlob(src){
  let e=fzChunkCache.get(src);
  if(e)return e.promise;
  e={promise:(async()=>{
    const m=await fzChunkManifest(src),parts=new Array(m.chunks.length);let i=0;
    await Promise.all(Array.from({length:Math.min(3,m.chunks.length)},async()=>{
      while(i<m.chunks.length){const k=i++;const r=await fetch(m.chunks[k]);if(!r.ok)throw new Error('Parte video mancante (HTTP '+r.status+')');parts[k]=await r.blob()}
    }));
    const blob=new Blob(parts,{type:m.type||'video/mp4'});
    if(m.size&&blob.size!==m.size)throw new Error('Video incompleto: riprova.');
    e.blob=blob;e.manifest=m;e.url=URL.createObjectURL(blob);return e;
  })().catch(err=>{fzChunkCache.delete(src);throw err})};
  fzChunkCache.set(src,e);
  while(fzChunkCache.size>2){const k=fzChunkCache.keys().next().value;if(k===src)break;const old=fzChunkCache.get(k);fzChunkCache.delete(k);old.promise.then(x=>URL.revokeObjectURL(x.url)).catch(()=>{})}
  return e.promise;
}
function fzSetVideoSrc(video,src){
  if(!video)return Promise.resolve(false);
  video.dataset.fzSrc=src||'';
  if(!isChunkedVideoSrc(src)){if(video.getAttribute('src')!==src)video.src=src;return Promise.resolve(true)}
  video.removeAttribute('src');
  return fzChunkedBlob(src).then(e=>{
    if(video.dataset.fzSrc!==src)return false;
    video.src=e.url;return true;
  }).catch(err=>{if(video.dataset.fzSrc===src&&typeof fzToast==='function')fzToast(err.message||'Video non caricabile.',true);return false});
}
function fzClearVideoSrc(video){if(!video)return;video.pause?.();delete video.dataset.fzSrc;video.removeAttribute('src');video.load?.()}
async function fzStoragePathsForSrc(src){
  const one=u=>{const m='/storage/v1/object/public/gallery/',i=String(u||'').indexOf(m);return i<0?null:decodeURIComponent(String(u).slice(i+m.length).split(/[?#]/)[0])};
  const paths=[one(src)].filter(Boolean);
  if(isChunkedVideoSrc(src)){try{const m=await fzChunkManifest(src);m.chunks.forEach(u=>{const q=one(u);if(q)paths.push(q)})}catch{}}
  return [...new Set(paths)];
}
window.fzIsChunkedVideo=isChunkedVideoSrc;window.fzSetVideoSrc=fzSetVideoSrc;window.fzClearVideoSrc=fzClearVideoSrc;
window.fzChunkedBlob=fzChunkedBlob;window.fzStoragePathsForSrc=fzStoragePathsForSrc;
const thumbFor=w=>thumbSrc(w.src);
const posterFor=w=>fzLocalMedia(w.src)||(siteSettings.thumbs&&siteSettings.thumbs[w.src])||'';
const largeFor=w=>isVideoSrc(w.src)?w.src:fzWeserv(w.src,1600);
window.fzThumbFor=thumbFor;window.fzThumbSrc=thumbSrc;window.fzLargeFor=largeFor;
window.fzIsVideo=isVideoSrc;window.fzPosterFor=posterFor;

/* --- Colore dominante per opera: campiona la miniatura su canvas.
   Vince soprattutto il colore che occupa piu' superficie; il colore
   chiave/accento ha solo un bonus limitato, cosi' un dettaglio saturo
   piccolo non batte il fondo e l'alone resta un colore presente
   nell'immagine. Cache in localStorage. Guida alone lightbox,
   accento titolo e glow hover card. --- */
const FZ_DOM_KEY='fz-dom-colors-v2';
let fzDomCache={};try{fzDomCache=JSON.parse(localStorage.getItem(FZ_DOM_KEY)||'{}')||{}}catch(e){fzDomCache={}}
const fzDomPending=new Map();
function fzDomSave(){try{const k=Object.keys(fzDomCache);if(k.length>240)k.slice(0,k.length-240).forEach(x=>delete fzDomCache[x]);localStorage.setItem(FZ_DOM_KEY,JSON.stringify(fzDomCache))}catch(e){}}
/* Visibilita' minima senza inventare colore: niente saturazione o
   luminosita' forzate (prima un grigio/bruno pallido diventava un colore
   vivido assente dall'opera). Solo i quasi-neri vengono schiariti in
   proporzione, mantenendo i rapporti RGB quindi la stessa tinta. */
function fzDomVisible(r,g,b){
  const mx=Math.max(r,g,b);
  if(mx>0&&mx<96){const k=96/mx;r*=k;g*=k;b*=k}
  return [r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))));
}
/* Sceglie il colore principale dai pixel RGBA.
   - popolazione reale (superficie) = fattore dominante: i pixel cromatici
     si sommano per famiglia di tinta (12 settori con peso triangolare sui
     vicini, cosi' le sfumature pittoriche dello stesso colore non si
     frammentano e non perdono contro un blocco saturo piu' piccolo);
   - bonus accento limitato: il colore chiave puo' vincere su carta
     bianca/fondo nero (neutri estremi scontati), ma un dettaglio saturo
     del 5% non batte un fondo colorato del 40%;
   - il risultato e' la media dei pixel reali del bucket piu' popolato
     della famiglia vincente: mai la miscela di due colori diversi,
     mai saturazione/luminosita' forzate. */
function fzDomPick(px){
  const buckets=new Map(),sectors=Array.from({length:12},()=>({n:0,r:0,g:0,b:0}));
  const neutrals=Array.from({length:5},()=>({n:0,r:0,g:0,b:0}));
  let total=0;
  const hueOf=(r,g,b)=>{const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    if(!d)return 0;let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;return h<0?h+360:h};
  for(let i=0;i<px.length;i+=4){
    if(px[i+3]<128)continue;
    const r=px[i],g=px[i+1],b=px[i+2],qr=r>>4,qg=g>>4,qb=b>>4;
    const key=(qr<<8)|(qg<<4)|qb;
    const bk=buckets.get(key)||{qr,qg,qb,r:0,g:0,b:0,n:0};
    bk.r+=r;bk.g+=g;bk.b+=b;bk.n++;buckets.set(key,bk);total++;
    const chroma=Math.max(r,g,b)-Math.min(r,g,b),lum=(r+g+b)/765;
    if(chroma>=24){
      const pos=hueOf(r,g,b)/30,base=Math.floor(pos)%12,frac=pos-Math.floor(pos);
      /* peso pieno al settore piu' vicino, mezzo al vicino: la
         popolazione non si diluisce (un oro al 20% deve poter
         vincere su un fondo nero al 65% scontato) */
      [[base,1-.5*frac],[(base+1)%12,.5+.5*frac]].forEach(([si,w])=>{
        if(!w)return;const sc=sectors[si];sc.n+=w;sc.r+=r*w;sc.g+=g*w;sc.b+=b*w;});
    }else{
      const bi=lum<.15?0:lum<.35?1:lum<.65?2:lum<.85?3:4;
      const nb=neutrals[bi];nb.n++;nb.r+=r;nb.g+=g;nb.b+=b;
    }
  }
  if(!total)return null;
  const factor=(r,g,b)=>{
    const chroma=Math.max(r,g,b)-Math.min(r,g,b),lum=(r+g+b)/765;
    let f=.62+.55*Math.min(1,chroma/110);
    if(chroma<28&&(lum>.93||lum<.07))f*=.42; /* carta bianca / fondo nero */
    return f;
  };
  let best=null;
  sectors.forEach((sc,si)=>{
    if(!sc.n)return;
    const r=sc.r/sc.n,g=sc.g/sc.n,b=sc.b/sc.n,score=sc.n*factor(r,g,b);
    if(!best||score>best.score)best={score,sector:si};
  });
  neutrals.forEach((nb,bi)=>{
    if(!nb.n)return;
    const r=nb.r/nb.n,g=nb.g/nb.n,b=nb.b/nb.n,score=nb.n*factor(r,g,b);
    if(!best||score>best.score)best={score,neutral:bi};
  });
  if(!best)return null;
  /* Rappresentante: bucket piu' popolato (con smoothing sui vicini
     immediati) dentro la famiglia vincente. */
  let rep=null;
  buckets.forEach(bk=>{
    const r=bk.r/bk.n,g=bk.g/bk.n,b=bk.b/bk.n;
    const chroma=Math.max(r,g,b)-Math.min(r,g,b),lum=(r+g+b)/765;
    if(best.sector!==undefined){
      if(chroma<24)return;
      const d=Math.abs(((hueOf(r,g,b)-best.sector*30+540)%360)-180);
      if(d>30)return;
    }else{
      if(chroma>=24)return;
      const bi=lum<.15?0:lum<.35?1:lum<.65?2:lum<.85?3:4;
      if(bi!==best.neutral)return;
    }
    let n=0,cr=0,cg=0,cb=0,cn=0;
    for(let dr=-1;dr<=1;dr++)for(let dg=-1;dg<=1;dg++)for(let db=-1;db<=1;db++){
      const nb=buckets.get(((bk.qr+dr)<<8)|((bk.qg+dg)<<4)|(bk.qb+db));
      if(!nb)continue;
      const d2=dr*dr+dg*dg+db*db;
      n+=nb.n/(1+d2);
      if(d2<=1){cn+=nb.n;cr+=nb.r;cg+=nb.g;cb+=nb.b}
    }
    if(!rep||n>rep.n)rep={n,r:cr/cn,g:cg/cn,b:cb/cn};
  });
  return rep?fzDomVisible(rep.r,rep.g,rep.b):null;
}
function fzDomColor(w,cb,prio){
  if(!w||!w.src){cb(null);return}
  const hit=fzDomCache[w.src];
  if(hit){cb(hit);return}
  if(fzDomPending.has(w.src)){const pend=fzDomPending.get(w.src);pend.cbs.push(cb);
    if(prio==='high'&&pend.im){try{pend.im.fetchPriority='high'}catch(e){}}return}
  const src=isVideoSrc(w.src)?posterFor(w):fzWeserv(w.src,256);
  if(!src||src.startsWith('data:')){cb(null);return}
  const pend={cbs:[cb],im:null};fzDomPending.set(w.src,pend);
  const done=col=>{
    const cbs=(fzDomPending.get(w.src)||{}).cbs||[];fzDomPending.delete(w.src);
    if(col){fzDomCache[w.src]=col;fzDomSave()}
    cbs.forEach(f=>{try{f(col)}catch(e){}});
  };
  const im=new Image();pend.im=im;im.crossOrigin='anonymous';im.decoding='async';im.fetchPriority=prio||'low';
  im.onload=()=>{
    try{
      /* Proporzioni reali: niente schiacciamento a quadrato, cosi' la
         superficie campionata rispecchia quella dell'opera. */
      const nw=im.naturalWidth||40,nh=im.naturalHeight||40;
      const sc=Math.min(1,64/Math.max(nw,nh));
      const cw=Math.max(8,Math.round(nw*sc)),ch=Math.max(8,Math.round(nh*sc));
      const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
      const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,cw,ch);
      done(fzDomPick(cx.getImageData(0,0,cw,ch).data));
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
/* Calcolo SINCRONO da un <img> gia' caricato (card premuta/strip):
   stesso fotogramma dell'apertura, prima dell'immagine lightbox.
   Se il canvas e' tainted (niente CORS) fallisce in silenzio e
   resta la via async ad alta priorita'. */
function fzDomFromImg(img,w){
  if(!img||!w||!img.complete||!img.naturalWidth)return null;
  if(fzDomCache[w.src])return fzDomCache[w.src];
  try{
    const nw=img.naturalWidth,nh=img.naturalHeight,sc=Math.min(1,64/Math.max(nw,nh));
    const cw=Math.max(8,Math.round(nw*sc)),ch=Math.max(8,Math.round(nh*sc));
    const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
    const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0,cw,ch);
    const col=fzDomPick(cx.getImageData(0,0,cw,ch).data);
    if(col){fzDomCache[w.src]=col;fzDomSave()}
    return col;
  }catch(e){return null}
}
function fzDomSync(w,hostImg){
  if(!w)return null;
  return fzDomCache[w.src]||fzDomFromImg(hostImg,w)||
    fzDomFromImg([...document.images].find(im=>im.complete&&im.naturalWidth&&
      (im.getAttribute('src')===thumbSrc(w.src)||im.getAttribute('src')===w.src)),w);
}
window.fzDomSync=fzDomSync;window.fzDomFromImg=fzDomFromImg;
/* Precalcola i colori mancanti in idle, uno alla volta (miniature di
   solito gia' in cache browser): aprire un'opera non deve aspettare
   download+canvas. Data-saver: niente precalcolo. */
let fzDomPreBusy=false;
function fzDomPrecompute(list){
  if(fzDomPreBusy||!Array.isArray(list))return;
  if(navigator.connection&&navigator.connection.saveData)return;
  const queue=list.filter(w=>w&&w.src&&!fzDomCache[w.src]&&!fzDomPending.has(w.src));
  if(!queue.length)return;fzDomPreBusy=true;
  const idle=fn=>{if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:6000});else setTimeout(fn,80)};
  const step=()=>{const w=queue.shift();if(!w){fzDomPreBusy=false;return}
    if(fzDomCache[w.src]){idle(step);return}
    fzDomColor(w,()=>idle(step));};
  idle(step);
}
window.fzDomPrecompute=fzDomPrecompute;
/* Proporzioni opere: cache locale, cosi' le orizzontali sono
   orizzontali subito (anche sotto la piega, prima del lazy load) */
const FZ_AR_KEY='fz-aspects-v1';let fzArCache={};try{fzArCache=JSON.parse(localStorage.getItem(FZ_AR_KEY)||'{}')||{}}catch(e){fzArCache={}}
function fzArSave(){try{localStorage.setItem(FZ_AR_KEY,JSON.stringify(fzArCache))}catch(e){}}
/* Galleria 3 colonne, ordine stretto senza dense/backfill:
   cursore solo in avanti, i vuoti dietro non vengono mai riempiti.
   Verticale = 2 mezze righe e inizia solo a riga dispari (inizio
   banda); orizzontale = 1 mezza riga. Cosi' due orizzontali
   consecutive si impilano nella stessa colonna, mentre una
   verticale dopo un'orizzontale nell'ultima colonna va alla banda
   successiva invece di infilarsi sotto l'orizzontale. */
function fzLayoutCategoryGrid(g){
  if(!g)return;
  const occ=new Set();let r=1,c=1;
  const adv=()=>{c++;if(c>3){c=1;r++}};
  [...g.children].forEach(card=>{
    if(!card.classList?.contains('card'))return;
    if(card.classList.contains('hide')){card.style.gridColumn='';card.style.gridRow='';return}
    const land=card.classList.contains('is-land');
    for(;;){
      if(occ.has(r+':'+c)){adv();continue}
      if(!land&&(r%2===0||occ.has((r+1)+':'+c))){adv();continue}
      break;
    }
    /* gridRowStart da solo cancellerebbe lo span del CSS
       (verticale span 2 -> span 1, meta' altezza): span esplicito.
       Solo l'orizzontale e' meta' altezza, verticale invariata. */
    card.style.gridColumn=c+' / span 1';
    card.style.gridRow=r+' / span '+(land?1:2);
    occ.add(r+':'+c);if(!land)occ.add((r+1)+':'+c);
    adv();
  });
}
let fzLayoutQueued=false;
function fzLayoutAllCategoryGrids(){
  if(fzLayoutQueued)return;fzLayoutQueued=true;
  requestAnimationFrame(()=>{fzLayoutQueued=false;document.querySelectorAll('.category-grid').forEach(fzLayoutCategoryGrid)});
}
function fzArApply(w,ar){if(!w||!ar)return;fzArCache[w.src]=Math.round(ar*1000)/1000;
  document.querySelectorAll('[data-work-id="'+CSS.escape(w.id)+'"]').forEach(h=>{if(h.matches('.card,.percorso-card,.fan-card,.fi,.float-card')){h.classList.toggle('is-land',ar>1.08);h.style.setProperty('--ar',Math.min(1.9,Math.max(.55,ar)).toFixed(3));h.closest('.anni-card-wrap')?.style.setProperty('--ar',Math.min(1.9,Math.max(.55,ar)).toFixed(3))}});fzLayoutAllCategoryGrids()}
let fzArBusy=false;
function fzAspectProbe(list){if(fzArBusy||!Array.isArray(list))return;
  const q=list.filter(w=>w&&w.src&&!isVideoSrc(w.src)&&!fzArCache[w.src]);if(!q.length)return;fzArBusy=true;
  const idle=fn=>{if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:6000});else setTimeout(fn,120)};
  const step=()=>{const w=q.shift();if(!w){fzArBusy=false;fzArSave();return}
    const im=new Image();im.decoding='async';im.fetchPriority='low';
    im.onload=()=>{if(im.naturalWidth){fzArApply(w,im.naturalWidth/im.naturalHeight);if(q.length%8===0)fzArSave()}idle(step)};
    im.onerror=()=>idle(step);im.src=fzWeserv(w.src,256)};
  idle(step);idle(step)}
window.fzAspectProbe=fzAspectProbe;
/* Orizzontali: marca la card appena note le dimensioni reali */
document.addEventListener('load',e=>{const t=e.target;if(t.tagName!=='IMG'||!t.naturalWidth)return;const host=t.closest?.('.card,.fan-card,.fi,.float-card,.percorso-card');if(host){const land=t.naturalWidth>t.naturalHeight*1.08;host.classList.toggle('is-land',land);host.style.setProperty('--ar',Math.min(1.9,Math.max(.55,t.naturalWidth/t.naturalHeight)).toFixed(3));host.closest('.anni-card-wrap')?.style.setProperty('--ar',Math.min(1.9,Math.max(.55,t.naturalWidth/t.naturalHeight)).toFixed(3));if(host.matches('.category-grid .card'))fzLayoutAllCategoryGrids()}},true);
document.addEventListener('loadedmetadata',e=>{const t=e.target;if(t.tagName!=='VIDEO'||!t.videoWidth)return;const host=t.closest?.('.card,.fan-card,.fi,.float-card,.percorso-card');if(host){const land=t.videoWidth>t.videoHeight*1.08;host.classList.toggle('is-land',land);host.style.setProperty('--ar',Math.min(1.9,Math.max(.55,t.videoWidth/t.videoHeight)).toFixed(3));host.closest('.anni-card-wrap')?.style.setProperty('--ar',Math.min(1.9,Math.max(.55,t.videoWidth/t.videoHeight)).toFixed(3));if(host.matches('.category-grid .card'))fzLayoutAllCategoryGrids()}},true);
/* Elemento anteprima opera: poster img, oppure <video> muto col primo frame */
function fzMediaEl(w){
  if(isVideoSrc(w.src)&&!posterFor(w)&&!isChunkedVideoSrc(w.src)){
    const v=document.createElement('video');v.src=w.src+'#t=0.1';v.muted=true;v.playsInline=true;v.preload='metadata';
    v.setAttribute('aria-label',w.title||'Video');v.classList.add('fz-img','loaded');return v;
  }
  const img=fzImgPrio(fzFadeImg(document.createElement('img')),'low');img.decoding='async';
  const th=thumbFor(w);
  if(th.includes('images.weserv.nl')&&th.includes('&w=512')){ /* telefono scarica 256/384w, tablet/desktop 512w come prima */
    img.srcset=[256,384,512].map(n=>th.replace('&w=512','&w='+n)+' '+n+'w').join(',');
    img.sizes='(max-width:640px) 34vw,(max-width:1100px) 31vw,380px';
  }
  img.src=th;img.alt=w.title||'';
  img.onerror=()=>{if(!isVideoSrc(w.src)){const fb=fzLocalMedia(w.src);if(fb&&!img.src.endsWith(fb)){img.removeAttribute('srcset');img.src=fb}}};
  return img;
}
window.fzMediaEl=fzMediaEl;
function fzVideoBadge(host,w){
  if(!isVideoSrc(w.src)||host.querySelector?.('.fz-vbadge'))return;
  const b=document.createElement('span');b.className='fz-vbadge';b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span class="fz-vdur"></span>';
  host.appendChild(b);
  if(isChunkedVideoSrc(w.src))return;const probe=document.createElement('video');probe.preload='metadata';probe.muted=true;probe.src=w.src;
  probe.addEventListener('loadedmetadata',()=>{const d=probe.duration;if(Number.isFinite(d)&&d>0){const m=Math.floor(d/60),s=Math.round(d%60);b.querySelector('.fz-vdur').textContent=m+':'+String(s).padStart(2,'0')}probe.removeAttribute('src');probe.load()},{once:true});
}
window.fzVideoBadge=fzVideoBadge;
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.src.includes('images.weserv.nl')&&!t.dataset.fzFb){t.dataset.fzFb='1';try{const o=new URL(t.src).searchParams.get('url');if(o){t.removeAttribute('srcset');t.src=o}}catch{}}},true);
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
  /* Sezioni core home (Disegno, anteprima): mai nascoste da un override
     salvato vecchio/errato, restano sempre visibili in home. */
  const coreHome=key==='heroWords'||key==='panelShowcase'||key==='showcaseHint';
  el.classList.toggle('ve-dom-hidden',Boolean(ov?.hidden)&&!coreHome);
  el.style.display=(ov?.hidden&&!coreHome)?'none':'';
  if(ov){
    if(typeof ov.text==='string'&&!key.startsWith('hero')&&!key.startsWith('workCard_')&&!key.startsWith('floatCard_')&&!key.startsWith('fanCard_')&&!key.startsWith('featItem_'))el.textContent=ov.text;
    if(isLink&&typeof ov.href==='string'&&ov.href.trim()&&(/^mailto:/i.test(ov.href.trim())||fzSafe(ov.href.trim())))el.setAttribute('href',ov.href.trim());
    el.style.fontSize=(ov.fs&&key!=='heroWords')?ov.fs+'px':'';
    el.style.color=key==='heroWords'?'':(ov.c||'');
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
    if(o.t==='video'&&fzSafe(o.src)){const v=document.createElement('video');fzSetVideoSrc(v,o.src);v.controls=true;v.playsInline=true;v.preload='metadata';if(o.text)v.setAttribute('aria-label',o.text);e.append(v)}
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
    sc.src='js/visual-editor.js?v=20270102z63';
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
  const st=document.getElementById('siteTitle');
  if(st){st.classList.add('is-home-link');st.setAttribute('role','button');st.tabIndex=0;st.title='Home'}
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
let homeScrollY=0,catDeepLinkScrolled=false,fzHomeTopOnce=false;
function scrollToCatView(){if(document.body.classList.contains('ve'))return;requestAnimationFrame(()=>{if(currentPageView){const bar=document.getElementById('pageViewBar');if(bar)bar.scrollIntoView({block:'start',behavior:'instant'})}else window.scrollTo({top:0,behavior:'instant'})})} /* anni/categoria: titolo FernanZ visibile in alto */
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
    if(now)scrollToCatView();else if(prev){const top=fzHomeTopOnce?0:homeScrollY;fzHomeTopOnce=false;requestAnimationFrame(()=>window.scrollTo({top,behavior:'instant'}))}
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
function goHome(top=false){fzHomeTopOnce=Boolean(top);history.pushState(null,'',location.pathname+location.search);syncCatViewFromHash()}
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
    st.raf=0;
    if(!el.isConnected)return;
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
    if(Math.abs((st._pw||0)-st.w)>.1){st._pw=st.w;drop.style.width=st.w+'px'}
    drop.style.transform=`translate(${st.x}px,-50%) scale(${mag*(1+stretch)},${mag*(1-stretch*.45)})`;
    /* Ferma il loop da fermo: prima girava a 60fps per sempre su
       ogni riga capsule (layout+paint continui = drag a scatti). */
    if(st.drag||Math.abs(tx-st.x)>.15||Math.abs(tw-st.w)>.15||Math.abs(st.vx)>.15||Math.abs(st.vw)>.15)
      st.raf=requestAnimationFrame(frame);
  };
  st.wake=()=>{if(!st.raf)st.raf=requestAnimationFrame(frame)};
  new MutationObserver(()=>st.wake()).observe(el,{attributes:true,attributeFilter:['class'],subtree:true,childList:true});
  if('ResizeObserver' in window)new ResizeObserver(()=>st.wake()).observe(el);
  st.wake();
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
  let geo=null; /* geometria in cache al pointerdown: niente layout per move */
  const nearest=x=>{let best=null,bd=1e9;
    const list=geo?geo.chips:chips().map(c=>({c,cx:c.offsetLeft+c.offsetWidth/2}));
    list.forEach(o=>{const d=Math.abs(o.cx-x);if(d<bd){bd=d;best=o.c}});return best};
  const setPreview=c=>{if(c===preview)return;preview=c;chips().forEach(x=>{x.classList.toggle(onClass,x===c);if(x.hasAttribute('aria-selected'))x.setAttribute('aria-selected',String(x===c))})};
  const restore=()=>{if(committed)chips().forEach(x=>{x.classList.toggle(onClass,x===committed);if(x.hasAttribute('aria-selected'))x.setAttribute('aria-selected',String(x===committed))});preview=null};
  const edgeLoop=()=>{edgeRaf=0;if(!locked||!edgeDir)return;el.scrollLeft+=edgeDir*7;moveDrop();edgeRaf=requestAnimationFrame(edgeLoop)};
  function moveDrop(){
    if(!st)return;
    const r=geo?geo.r:el.getBoundingClientRect();
    const cx=Math.max(0,Math.min(el.scrollWidth,st.px-r.left+el.scrollLeft));
    const c=nearest(cx);if(!c)return;
    st.tx=Math.max(c.offsetLeft-14,Math.min(c.offsetLeft+c.offsetWidth+14-st.tw,cx-st.tw/2));
    st.tw=c.offsetWidth;setPreview(c);
  }
  el.addEventListener('pointerdown',e=>{
    if(e.button!==undefined&&e.button!==0)return;
    down=true;locked=false;moved=false;pid=e.pointerId;sx=e.clientX;sy=e.clientY;sl=el.scrollLeft;downT=performance.now();
    geo={r:el.getBoundingClientRect(),chips:chips().map(c=>({c,cx:c.offsetLeft+c.offsetWidth/2}))};
    st?.wake?.();
    committed=el.querySelector('button.'+onClass);preview=null;
    if(st){st.px=e.clientX;const c=e.target.closest('button');if(c)st.tw=c.offsetWidth}
    /* Tablet: cattura subito, altrimenti iOS puo' rubare il gesto
       come scroll nativo e mandare pointercancel prima della soglia. */
    if(opts&&opts.immediateCapture){try{el.setPointerCapture(pid)}catch{}}
  });
  el.addEventListener('pointermove',e=>{
    if(!down||e.pointerId!==pid)return;
    const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1];
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!locked){
      if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy)*1.2)return;
      locked=true;moved=true;el.classList.add('fz-dragging');
      try{el.setPointerCapture(pid)}catch{}
      if(st)st.drag=true;
    }
    e.preventDefault();
    if(select){
      st.px=e.clientX;moveDrop();st.wake?.();
      const r=geo?geo.r:el.getBoundingClientRect();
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
  fzLayoutAllCategoryGrids();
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
      fig.className='card'+((fzArCache[w.src]||0)>1.08?' is-land':'');fig.dataset.i=i;fig.dataset.f=cat.id;fig.dataset.workId=w.id;
      fig.style.cssText=`--ar:${Math.min(1.9,Math.max(.55,fzArCache[w.src]||.8))};--gallery-x:${d.x};--gallery-y:${d.y};--gallery-rotation:${d.r};--gallery-duration:${5.5+(i%5)*.6}s;--gallery-delay:-${(i%7)*.7}s`;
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
const fzTitleHome=()=>{if(document.body.classList.contains('ve'))return;if(currentCatView||currentPageView||currentAnniView)goHome(true);else window.scrollTo({top:0,behavior:fzReduceMotion()?'instant':'smooth'})};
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
let workList=null; /* creato da admin.js dopo il login */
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

const ADMIN_TITLES={images:'Opere e categorie',users:'Utenti e permessi',visits:'Visite',site:'Modifica sito'};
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
  {const h=document.getElementById('adminHome');if(h)h.hidden=false}syncAdminRail();
  {const h=document.getElementById('adminBackBar');if(h)h.hidden=true}
  document.querySelectorAll('[data-admin-pane]').forEach(p=>{p.hidden=true});
  syncFabState();
}
function switchAdminTab(tab){
  if(!canEdit())return;
  document.getElementById('editorTools').classList.add('admin-in-pane');
  {const h=document.getElementById('adminHome');if(h)h.hidden=false}syncAdminRail();
  {const h=document.getElementById('adminBackBar');if(h)h.hidden=false}
  {const h=document.getElementById('adminSectionTitle');if(h)h.textContent=ADMIN_TITLES[tab]||''}
  if((tab==='users'||tab==='visits')&&currentRole!=='admin')return;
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
  else{editorTools.hidden=true;const h=document.getElementById('adminHome');if(h)h.hidden=true}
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
    {const h=document.getElementById('adminHome');if(h)h.hidden=true}
    document.querySelectorAll('[data-admin-pane]').forEach(pn=>{pn.hidden=true});
    if(wasEdit)closeManagerPanel();
  }
  managerTitle.textContent=user?(editOk?(fabPanelOpen?'Opere e categorie':'Modifica sito'):'Sola visualizzazione'):'Accedi';
  managerNote.hidden=true;
  managerNote.textContent=user?(editOk?`Accesso con ruolo ${currentRole}. Puoi modificare i contenuti del sito.`:'Il tuo ruolo consente solo di visualizzare il sito.'):'';
  {const h=document.getElementById('siteSettings');if(h)h.hidden=!editOk}
  {const h=document.getElementById('roleNote');if(h)h.textContent=currentRole==='admin'
    ?'Amministratore: puoi modificare il sito e gestire i ruoli degli utenti.'
    :'Editor: puoi modificare testi, aspetto e finestre del sito.'}
  const isAdmin=currentRole==='admin';
  {const h=document.getElementById('userManager');if(h)h.hidden=!isAdmin}
  {const h=document.getElementById('usersTab');if(h)h.hidden=!isAdmin}{const h=document.getElementById('adminUsersTile');if(h)h.hidden=!isAdmin}{const h=document.getElementById('adminVisitsTile');if(h)h.hidden=!isAdmin}
  const toggle=document.getElementById('manageToggle');
  syncManageToggle(toggle.getAttribute('aria-expanded')==='true'?'Chiudi':editOk?'Modifica sito':user?'Account':'Accedi');
  if(editOk&&!window.__fzAdmin){
    setEditorStatus('Caricamento pannello…');
    ensureAdmin().then(()=>{if(canEdit())setEditorAccess(currentUser,currentRole)}).catch(()=>setEditorStatus('Pannello non caricato: ricarica la pagina.'));
  }
  if(editOk&&window.__fzAdmin){
    if(fabPanelOpen)switchAdminTab('images');else showAdminHome();
    renderCategoryEditor();renderEditor();renderFeaturedEditor();renderSiteSettingsForm();renderTrash();ensureVisualEditor();
  }else if(workList)workList.replaceChildren();
  renderAnni();
  syncFabState();
}

/* --- Admin lazy: js/admin.js (HTML pannello + editor/upload/
   presentazione) si scarica SOLO dopo login con ruolo editor/
   admin. L'ospite scarica solo sito + immagini. --- */
let fzAdminPromise=null;
function ensureAdmin(){
  if(window.__fzAdmin)return Promise.resolve(window.__fzAdmin);
  if(!fzAdminPromise)fzAdminPromise=new Promise((res,rej)=>{
    const sc=document.createElement('script');sc.src='js/admin.js?v=20270102z63';
    sc.onload=()=>res(window.__fzAdmin);sc.onerror=rej;document.head.appendChild(sc);
  });
  return fzAdminPromise;
}
window.fzEnsureAdmin=ensureAdmin;
const fzAdminFn=name=>(...args)=>{
  const fn=window.__fzAdmin&&window.__fzAdmin[name];
  if(fn)return fn(...args);
  if(canEdit())return ensureAdmin().then(a=>a&&a[name]&&a[name](...args));
  return undefined;
};
const renderSiteSettingsForm=fzAdminFn('renderSiteSettingsForm');
const renderBlockEditor=fzAdminFn('renderBlockEditor');
const loadUsers=fzAdminFn('loadUsers');
const renderCategoryEditor=fzAdminFn('renderCategoryEditor');
const syncUploadPreview=fzAdminFn('syncUploadPreview');
const renderFeaturedEditor=fzAdminFn('renderFeaturedEditor');
const renderTrash=fzAdminFn('renderTrash');
const scheduleAutoThumbs=fzAdminFn('scheduleAutoThumbs');
const renderEditor=fzAdminFn('renderEditor');
const fzPool=(...args)=>window.__fzAdmin?window.__fzAdmin.fzPool(...args):ensureAdmin().then(a=>a.fzPool(...args));
const uploadImage=(...args)=>window.__fzAdmin?window.__fzAdmin.uploadImage(...args):ensureAdmin().then(a=>a.uploadImage(...args));
const numberedTag=(...args)=>window.__fzAdmin?window.__fzAdmin.numberedTag(...args):'';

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
    $('cfGateForm').onsubmit=async e=>{
    e.preventDefault();
    const tok=$('cfPass').value.trim(); if(!tok)return;
    $('cfGateBtn').disabled=true; $('cfGateStatus').textContent='Verifica…';
    try{
      const cur=await (await fetch(CF+'/works',{cache:'no-store'})).json().catch(()=>[]);
      const r=await fetch(CF+'/works',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},
        body:JSON.stringify(Array.isArray(cur)?cur:[])});
      if(r.status===401)throw new Error('Password errata.');
      if(!r.ok)throw new Error('Verifica non riuscita ('+r.status+')');
      window.__cfTok=tok;
      $('cfGate').hidden=true; $('cfMain').hidden=false; fillCats();
      $('cfGateStatus').textContent='';
    }catch(err){$('cfGateStatus').textContent=err.message;}
    finally{$('cfGateBtn').disabled=false;}
  };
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
      else if(direct&&/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(direct)){const m=document.createElement('div');m.className='block-media';const v=document.createElement('video');fzSetVideoSrc(v,direct);v.controls=true;v.playsInline=true;v.preload='metadata';m.appendChild(v);sec.appendChild(m)}
    }
    (b.page&&pageList?pageList:list).appendChild(sec);
  });
  window.applyDomOverrides?.();
}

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
    if(Array.isArray(c.c)&&c.c.length)categories=c.c.map(x=>{const d=defaultCategories.find(y=>y.id===x.id);return d&&['Serie numerata','Studio'].includes(x.name)?{...x,name:d.name}:x});
    for(const d of defaultCategories)if(!categories.some(x=>x.id===d.id))categories.push({...d});
    const trashIds=new Set(cleanTrash(siteSettings.trash).map(e=>e.work.id));
    works=c.w.filter(w=>w&&typeof w.id==='string'&&typeof w.src==='string'&&!trashIds.has(w.id));
    if(!works.length)return false;
    renderGallery();renderEditor();fzDomPrecompute(works);fzAspectProbe(works);
    return true;
  }catch{return false}
}
let fzFallbackTried=false;
async function renderFromBundledFallback(){
  if(fzFallbackTried)return false;fzFallbackTried=true;
  try{
    const r=await fetch('data/fallback.json?v=20270102z63',{cache:'force-cache'});
    if(!r.ok)return false;
    const snap=await r.json();
    if(snap?.settings&&typeof snap.settings==='object'){fzCacheSettings(snap.settings);hydrateSiteSettings(snap.settings,true);renderAnni()}
    if(Array.isArray(snap?.categories)&&snap.categories.length)categories=snap.categories.map(c=>{const {symbol:_ignored,...rest}=c;return rest});
    const trashIds=new Set(cleanTrash(siteSettings.trash).map(e=>e.work.id));
    works=(Array.isArray(snap?.works)?snap.works:[]).filter(w=>w&&typeof w.id==='string'&&typeof w.src==='string'&&!trashIds.has(w.id)).sort((a,b)=>a.position-b.position).map(w=>({...w,note_tag:w.note_tag||''}));
    if(!works.length)return false;
    renderFilters();renderGallery();renderEditor();fzDomPrecompute(works);fzAspectProbe(works);syncOperaFromHash();
    return true;
  }catch{return false}
}
async function handleLoadFailure(){
  let hadCache=works.length>0||renderFromWorksCache();
  if(!hadCache)hadCache=await renderFromBundledFallback();
  if(!works.length)renderGallery(); /* rimuove lo skeleton */
  showLoadNotice(hadCache
    ?'Connessione non riuscita: stai vedendo l’ultima versione salvata.'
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
    fzDomPrecompute(works);fzAspectProbe(works);syncOperaFromHash();return;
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
  renderGallery();renderEditor();fzDomPrecompute(works);fzAspectProbe(works);syncOperaFromHash();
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

/* Visite: una riga per apertura pagina, solo data/ora (server), citta',
   paese e accesso effettuato. Nessun IP salvato, nessun fingerprint;
   la citta' arriva da ipapi.co (gratis, senza chiave) e se fallisce
   resta vuota. Un errore di scrittura non disturba mai la visita. */
let fzVisitRecorded=false;
async function recordVisit(user){
  if(fzVisitRecorded||!supabaseClient)return;
  fzVisitRecorded=true;
  try{
    if(/^(localhost|127\.|::1)/.test(location.hostname)&&sessionStorage.getItem('fzVisitTest')!=='1')return;
    let city=null,country=null;
    try{
      const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),2500);
      const r=await fetch('https://ipapi.co/json/',{signal:ctl.signal});clearTimeout(timer);
      if(r.ok){const j=await r.json();
        const clean=v=>typeof v==='string'&&v.trim()?v.trim().slice(0,80):null;
        city=clean(j.city);country=clean(j.country_name);}
    }catch{}
    await supabaseClient.from('visits').insert({city,country,logged_in:Boolean(user)});
  }catch{}
}
async function loadUserSession(user){
  recordVisit(user);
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
  await ensureAdmin();
  for(const f of files){
    if(!isMediaFile(f)){fzToast(`“${f.name}” non è un’immagine o un video valido.`,true);return}
    if(f.size>50*1024*1024&&!isVideoFile(f)){fzToast(`“${f.name}” supera il limite di 50 MB.`,true);return}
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
    }catch(err){if(up)await supabaseClient.storage.from('gallery').remove(up.paths||[up.path]).catch(()=>{});throw err}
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
  const changed=anniSelYear!==year;anniSelYear=year;if(changed&&!fzReduceMotion()){try{navigator.vibrate?.(8)}catch(e){}}
  const big=document.getElementById('anniBigYear');
  if(big&&big.dataset.year!==String(year)){
    const prev=big.dataset.year||'',next=String(year);big.dataset.year=next;big.setAttribute('aria-label',next);big.replaceChildren();
    [...next].forEach((ch,i)=>{const d=document.createElement('span');d.className='anni-digit';d.setAttribute('aria-hidden','true');d.textContent=ch;
      if(prev&&changed&&!fzReduceMotion()&&prev[i]!==ch)d.classList.add('pop');big.appendChild(d)});
  }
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
      const cardWrap=document.createElement('div');cardWrap.className='anni-card-wrap';cardWrap.style.setProperty('--ar',Math.min(1.9,Math.max(.55,fzArCache[w.src]||.8)).toFixed(3));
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
  let trackRect=null;
  const fracAt=x=>{const r=trackRect||track.getBoundingClientRect();return Math.min(1,Math.max(0,(x-r.left-30)/innerW()))};
  const paintDrop=(stretch,mag)=>{
    /* Solo transform: left/width per frame = layout continuo. */
    const iw=innerW();
    handle.style.left='30px';
    handle.style.transform=`translate(calc(-50% + ${(drop.x-30).toFixed(1)}px),-50%) scale(${mag*(1+stretch)},${mag*(1-stretch*.45)})`;
    fill.style.width=iw+'px';
    fill.style.transform=`scaleX(${Math.max(0,Math.min(1,(drop.x-30)/iw)).toFixed(4)})`;
  };
  const settleDrop=()=>{
    const i=Math.max(0,years.indexOf(anniSelYear)),frac=years.length>1?i/(years.length-1):0;
    drop.x=nodeX(frac);drop.tx=drop.x;drop.vx=0;
    handle.style.left=`calc(30px + (100% - 60px) * ${frac})`;
    fill.style.width=`calc((100% - 60px) * ${frac})`;fill.style.transform='';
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
    drag={id:e.pointerId};trackRect=track.getBoundingClientRect();track.setPointerCapture?.(e.pointerId);track.classList.add('is-drag');
    if(drop.x===null)drop.x=nodeX(years.length>1?Math.max(0,years.indexOf(anniSelYear))/(years.length-1):0);
    drop.drag=true;dragTo(e.clientX);
    e.preventDefault();
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const ce=e.getCoalescedEvents?.();dragTo(ce?.length?ce[ce.length-1].clientX:e.clientX);
  });
  const end=e=>{
    if(!drag||e.pointerId!==drag.id)return;drag=null;trackRect=null;track.classList.remove('is-drag');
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
    const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1];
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
    ws.slice(0,4).forEach(w=>{const im=fzMediaEl(w);im.removeAttribute('id');if(im.tagName==='IMG')im.sizes='80px';th.appendChild(im)});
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
        const im=fzMediaEl({src:s.src,title:s.label});im.alt='';if(im.tagName==='IMG'){im.loading='lazy';im.draggable=false;im.sizes='80px'}
        const sp=document.createElement('span');sp.textContent=s.label;
        b.append(im,sp);fzVideoBadge(b,{src:s.src});
        b.onclick=e=>{e.stopPropagation();
          rail.querySelectorAll('.lb-processo-thumb').forEach(x=>x.classList.remove('on'));b.classList.add('on');
          lbProcessIdx=i===all.length-1?-1:i;
          lbSizeLock=null;lbPageAbort();window.fzFlipCancel?.();resetLbImageScale();showLbMedia(s.src);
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
  [lbNeighbor(-1),lbNeighbor(1),lbNeighbor(-2),lbNeighbor(2)].forEach(i=>{
    const n=works[i];
    if(!n||n===works[cur])return;
    if(isVideoSrc(n.src))return;
    lbPreloadSrc(thumbSrc(n.src));
    if(save)return;
    const large=lbPreloadSrc(largeFor(n));
    /* Originale solo dopo la 1600w decodificata e se il vicino
       e' ancora vicino: niente banda rubata all'opera corrente. */
    large?.promise.then(()=>{if(!fzLocalMedia(n.src)&&lb.classList.contains('open')&&[lbNeighbor(-1),lbNeighbor(1)].some(j=>works[j]===n))lbPreloadSrc(n.src)});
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
      lbVideo.muted=true;
      fzSetVideoSrc(lbVideo,src).then(ok=>{if(ok&&gen===lbGen)lbVideo.play?.().catch(()=>{})});
    }
    [lbZoomBtn,lbZoomIn,lbZoomOut,lbZoomReset].forEach(b=>{if(b)b.disabled=true});
    return;
  }
  lb.classList.remove('lb-video');lbImg.hidden=false;
  if(lbVideo){lbVideo.hidden=true;fzClearVideoSrc(lbVideo)}
  lbImg.onload=()=>{if(gen!==lbGen||lbPage)return;lbMeasure();lbPaint()}; /* durante il paging niente measure/paint: resetterebbe il transform del dito */
  const flipThumb=opts.flip&&window.__fzOpening&&window.fzFlipThumb?window.fzFlipThumb():'';
  /* Mai l'originale diretto in navigazione: finche' non e' scaricato il
     browser continua a mostrare l'immagine PRECEDENTE mentre titolo e
     miniature sono gia' cambiati (il bug "resta sulla foto prima").
     Subito la miniatura della nuova opera (di solito in cache da
     galleria/strip), poi l'originale in crossfade quando decodificato. */
  /* Copia locale in media/: si mostra quella e NON si tira l'originale
     Supabase (quota egress esaurita = 402, lo swap lo rendeva vuoto).
     L'originale resta per il download (w.src intatto). */
  const local=fzLocalMedia(src);
  const immediate=local||flipThumb||(lbCachedReady(src)?src:(w&&src===w.src&&lbCachedReady(largeFor(w))?largeFor(w):thumbSrc(src)));
  lbImg.onerror=()=>{if(gen!==lbGen)return;const fb=local||src;if(lbImg.getAttribute('src')!==fb)lbImg.src=fb};
  lbImg.src=immediate;lbImg.alt=(w&&w.title)||'';
  if(immediate!==src&&!local){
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
let lbSizeLock=null; /* {id,w,h} rettangolo di atterraggio paging: niente salto */
const lbPointers=new Map();
let lbGesture=null,lbLastTap={t:0,x:0,y:0};

function lbMeasure(){
  const cs=getComputedStyle(lbStage);
  const sw=(lbStage.clientWidth||innerWidth)-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
  const sh=(lbStage.clientHeight||innerHeight*.74)-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
  const nw=lbImg.naturalWidth||sw,nh=lbImg.naturalHeight||sh;
  /* Niente tetto a 1: la miniatura 512 e l'originale occupano lo stesso
     rettangolo stage-fit, cosi' lo scambio non fa saltare la dimensione */
  const k=Math.min(sw*.99/nw,sh/nh);
  lbBaseW=nw*k;lbBaseH=nh*k;
  if(lbSizeLock&&works[cur]&&works[cur].id===lbSizeLock.id){
    /* Atterraggio paging: stessa misura della vicina in arrivo.
       Solo riduci se il nuovo palco e' piu' basso (niente crop). */
    const cap=Math.min(1,sw*.99/lbSizeLock.w,sh/lbSizeLock.h);
    lbBaseW=lbSizeLock.w*cap;lbBaseH=lbSizeLock.h*cap;
  }
  /* Alone stessa forma dell'immagine: verticale per i ritratti,
     orizzontale per le orizzontali (raggi ellisse in CSS). */
  if(lbImg.naturalWidth){lbImg.style.width=lbBaseW+'px';lbImg.style.height=lbBaseH+'px'}
}
function lbClampPan(){
  const sw=lbStage.clientWidth||innerWidth,sh=lbStage.clientHeight||innerHeight;
  const mx=Math.max(0,(lbBaseW*lbScale-sw)/2),my=Math.max(0,(lbBaseH*lbScale-sh)/2);
  lbTx=Math.min(mx,Math.max(-mx,lbTx));lbTy=Math.min(my,Math.max(-my,lbTy));
}
let lbPaintSig='';
function lbPaint(animate=false){
  lbClampPan();
  lbImg.style.transition=animate?'transform .22s cubic-bezier(.2,.8,.2,1)':'none';
  lbImg.style.transform=`translate3d(${lbTx}px,${lbTy}px,0) scale(${lbScale})`;
  const sig=Math.round(lbScale*100)+'|'+(lbScale>1.01)+'|'+(!lbTx&&!lbTy);
  if(sig!==lbPaintSig){lbPaintSig=sig;
    lb.classList.toggle('zoomed',lbScale>1.01);
    if(lbZoomBtn)lbZoomBtn.textContent=Math.round(lbScale*100)+'%';
    if(lbZoomOut)lbZoomOut.disabled=lbScale<=1.01;
    if(lbZoomIn)lbZoomIn.disabled=lbScale>=LB_MAX-.01;
    if(lbZoomReset)lbZoomReset.disabled=lbScale<=1.01&&!lbTx&&!lbTy;
  }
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
      const im=fzMediaEl(w);im.alt='';if(im.tagName==='IMG'){im.loading='lazy';im.decoding='async';im.fetchPriority='low';im.draggable=false;im.sizes='80px'}
      b.appendChild(im);fzVideoBadge(b,w);b.onclick=e=>{e.stopPropagation();if(i!==cur)lbGoTo(i)};
      strip.appendChild(b);
    });
  }
  strip.querySelectorAll('.lb-thumb').forEach(t=>t.classList.toggle('on',+t.dataset.i===cur));
  const onT=strip.querySelector('.lb-thumb.on');if(onT&&!strip.dataset.dragging)strip.scrollTo({left:onT.offsetLeft-(strip.clientWidth-onT.offsetWidth)/2,behavior:instant?'auto':'smooth'});
}
function showLb(dir=0,opts={}){
  const w=works[cur];if(!w)return;
  if(dir&&lb.classList.contains('open')){window.fzFlipCancel?.()}
  resetLbImageScale();
  const catId=workCategoryId(w),cat=categories.find(c=>c.id===catId);
  /* Chrome PRIMA della misura immagine: titolo/descrizione/meta
     cambiano l'altezza del palco; misurare prima e aggiornare dopo
     faceva ingrandire l'immagine di colpo allo swap originale. */
  lbTitle.textContent=w.title||'';
  lbCategory.textContent=cat?cat.name:`Categoria: ${catId}`;
  const metaParts=[metaFor(w).anno,w.tag,w.note_tag||''].filter(Boolean);
  if(lbTagMeta){lbTagMeta.hidden=!metaParts.length;lbTagMeta.textContent=metaParts.join(' · ')}
  countEl.textContent=`${lbPos()+1} / ${lbList().length}`;
  lbDescription.textContent=w.description||'';
  renderLbMeta(w);
  showLbMedia(w.src,{flip:true,fromPage:opts.fromPage});
  const gen=lbGen;
  /* Vicini precaricati+decodificati in idle (1600w poi originale,
     bassa priorita'): il cambio atterra nitido, decode mai nel drag. */
  clearTimeout(showLb._pre);showLb._pre=setTimeout(()=>{
    if(gen!==lbGen)return;
    const run=()=>{if(gen===lbGen)lbPreloadNeighbors()};
    if(window.requestIdleCallback)requestIdleCallback(run,{timeout:600});else run();
  },60);
  if(!isVideoSrc(w.src))window.fzHotspots?.(w);
  editOpenedWork.hidden=!canEdit();editOpenedWork.dataset.workId=w.id;
  if(lb.classList.contains('open')&&operaFromHash()!==w.id)
    history.replaceState(null,'','#opera/'+encodeURIComponent(w.id));
  /* Apertura: miniature costruite durante il volo FLIP (chrome nascosta),
     non in sincrono prima ne' sul fotogramma finale. Altezza strip
     riservata in CSS: lo stage non cambia misura. */
  if(window.__fzOpening&&!opts.instantThumbs){const g=lbGen;setTimeout(()=>{if(g===lbGen&&lb.classList.contains('open'))buildLbThumbs(true)},480)}
  else buildLbThumbs(opts.instantThumbs||dir!==0);
}
let lbReturnHash='',lbPushed=false;
/* Precarica l'originale gia' al tocco sulla card: all'apertura il
   download e' avviato e lo swap dalla miniatura non resta in attesa. */
const fzPressWarm=e=>{
  const host=e.target.closest?.('.card,.float-card,.fan-card,.fi,.percorso-card,.anni-card,.fzc,.lb-thumb,#percorso button,[data-work-id]');
  if(!host||document.body.classList.contains('ve'))return;
  const id=host.dataset.workId||(host.dataset.i!=null&&works[+host.dataset.i]?.id);
  const w=works.find(x=>x.id===id);
  if(!w)return;
  /* Al tocco/hover: colore sincrono dalla miniatura gia' a schermo
     se possibile, altrimenti download+canvas ad alta priorita'
     (upgrade anche se era in coda idle a bassa priorita'). */
  if(e.type==='pointerdown'&&!isVideoSrc(w.src))lbPreloadSrc(largeFor(w),'high')
};
document.addEventListener('pointerdown',fzPressWarm,true);
document.addEventListener('pointerover',fzPressWarm,true);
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
  if(!lb.classList.contains('open'))lbSizeLock=null;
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
  const k=Math.min(sw*.99/(nw||sw),sh/(nh||sh));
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
    :(fzLocalMedia(w.src)||(lbCachedReady(w.src)?w.src:(lbCachedReady(largeFor(w))?largeFor(w):thumbSrc(w.src))));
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
    if(lbPage)lbPage.fit=f;
    img.style.width=f.w+'px';img.style.height=f.h+'px';
    img.style.left=((stageW-f.w)/2+cx)+'px';img.style.top=((stageH-f.h)/2+cy)+'px';
    img.style.visibility='visible';
    lbPagePaint(lbPage.dx);
  };
  img.hidden=false;img.style.opacity='';img.style.visibility='hidden';
  img.style.width='';img.style.height='';img.style.left='0';img.style.top='0';
  img.onerror=()=>{const fb=fzLocalMedia(w.src);if(lbPage&&fb&&img.getAttribute('src')!==fb&&!isVideoSrc(w.src))img.src=fb};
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
    const fit=P.fit;
    lbPageCleanup();
    lbSizeLock=fit&&works[target]?{id:works[target].id,w:fit.w,h:fit.h}:null;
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
  if(!lbCanPage(target)){lbSizeLock=null;cur=target;showLb(dir);return}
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

/* Rotella: sopra l'immagine zoom sul cursore; fuori dall'immagine
   cambia opera (accumulo + cooldown: niente salti multipli). */
let lbWheelAcc=0,lbWheelAt=0,lbWheelLockUntil=0;
lbStage.addEventListener('wheel',e=>{if(lb.classList.contains('lb-video'))return;
  if(!lb.classList.contains('open'))return;
  e.preventDefault();
  const delta=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*400:e.deltaY;
  const r=lbImg.getBoundingClientRect();
  const inside=e.ctrlKey||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
  if(inside){lbWheelAcc=0;lbZoomAt(lbScale*Math.exp(-delta*.0016),e.clientX,e.clientY);return}
  const now=performance.now();
  if(now<lbWheelLockUntil||lbPage||lbProcessIdx>=0)return;
  if(now-lbWheelAt>350||Math.sign(delta)!==Math.sign(lbWheelAcc))lbWheelAcc=0;
  lbWheelAt=now;lbWheelAcc+=delta;
  if(Math.abs(lbWheelAcc)>=60){const dir=lbWheelAcc>0?1:-1;lbWheelAcc=0;lbWheelLockUntil=now+340;lbStep(dir)}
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
    lbGesture={type:'pan',x:e.clientX,y:e.clientY,tx:lbTx,ty:lbTy,moved:false,t:performance.now(),samples:[{x:e.clientX,y:e.clientY,t:performance.now()}],lock:'',pt:e.pointerType};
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
    const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1];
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
      lb.classList.add('panning');lbTx=rawTx;lbTy=lbGesture.ty+dy;lbPaint();lbGesture.samples.push({x:e.clientX,y:e.clientY,t:performance.now()});while(lbGesture.samples.length>2&&performance.now()-lbGesture.samples[0].t>110)lbGesture.samples.shift()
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
  if(lbScale>1.01&&g.moved&&g.samples?.length>1&&!lbReduce()){
    const s=g.samples,A=s[0],B=s[s.length-1];
    if(B.t>A.t){
      let vx=(B.x-A.x)/(B.t-A.t)*16,vy=((B.y??g.y)-(A.y??g.y))/(B.t-A.t)*16,last=performance.now();
      if(Math.hypot(vx,vy)>1.5){
        const step=t=>{if(lbGesture||!lb.classList.contains('open')||lbScale<=1.01)return;
          const dt=Math.min(32,t-last)/16.7;last=t;lbTx+=vx*dt;lbTy+=vy*dt;lbPaint();vx*=Math.pow(.93,dt);vy*=Math.pow(.93,dt);
          if(Math.hypot(vx,vy)>.35)requestAnimationFrame(step);else lbPaint(true)};
        requestAnimationFrame(step);return;
      }
    }
  }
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
addEventListener('resize',()=>{if(lb.classList.contains('open')){lbSizeLock=null;lbMeasure();lbPaint()}});

editOpenedWork.onclick=()=>{
  const i=works.findIndex(w=>w.id===editOpenedWork.dataset.workId);
  if(i<0||!canEdit())return;
  closeLb({immediate:true});openManagerOnTab('images',true);renderCategoryEditor();renderEditor();
  const row=workList&&workList.querySelector(`[data-work-id="${CSS.escape(works[i].id)}"]`);if(!row)return;
  row.closest('.nw-group')?.classList.remove('is-collapsed');
  openWorkSettingsIds.add(works[i].id);
  row.classList.add('is-settings-open','editing');
  row.querySelector('.nw-gear-btn')?.classList.add('is-active');
  row.scrollIntoView({block:'center'});row.querySelector('input[type="file"]')?.focus();
  setTimeout(()=>row.classList.remove('editing'),2500);
};
(function(){const strip=document.getElementById('lbThumbs');if(!strip)return;let pid=null,sx=0,sl=0,moved=false,suppressUntil=0,samples=[],raf=0;
strip.addEventListener('pointerdown',e=>{cancelAnimationFrame(raf);pid=e.pointerId;sx=e.clientX;sl=strip.scrollLeft;moved=false;samples=[{x:e.clientX,t:performance.now()}];strip.dataset.dragging='1'});
strip.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const ce=e.getCoalescedEvents?.();if(ce?.length)e=ce[ce.length-1];const dx=e.clientX-sx,now=performance.now();samples.push({x:e.clientX,t:now});while(samples.length>2&&now-samples[0].t>110)samples.shift();if(Math.abs(dx)>4&&!moved){moved=true;try{strip.setPointerCapture(pid)}catch(_){}}if(moved){strip.scrollLeft=sl-dx;e.preventDefault()}});
const end=e=>{if(e.pointerId!==pid)return;pid=null;delete strip.dataset.dragging;if(moved){suppressUntil=Date.now()+250;
  const A=samples[0],B=samples[samples.length-1];
  if(A&&B&&B.t>A.t&&!matchMedia('(prefers-reduced-motion:reduce)').matches){let v=-(B.x-A.x)/(B.t-A.t)*16,last=performance.now();
    if(Math.abs(v)>1.2){const step=t=>{if(pid!==null)return;const dt=Math.min(32,t-last)/16.7;last=t;strip.scrollLeft+=v*dt;v*=Math.pow(.94,dt);
      if(Math.abs(v)>.35&&strip.scrollLeft>0&&strip.scrollLeft<strip.scrollWidth-strip.clientWidth)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}}}
  moved=false};
strip.addEventListener('pointerup',end);strip.addEventListener('pointercancel',end);
strip.addEventListener('dragstart',e=>e.preventDefault());
strip.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopPropagation();return}const t=e.target.closest?.('.lb-thumb');if(t&&+t.dataset.i!==cur){e.stopPropagation();lbGoTo(+t.dataset.i)}},true);})();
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
    let blob,chunkExt='';
    if(isChunkedVideoSrc(url)){const e=await fzChunkedBlob(url);blob=e.blob;chunkExt=e.manifest.ext||''}
    else{const r=await fetch(url);if(!r.ok)throw new Error('HTTP '+r.status);blob=await r.blob()}
    let ext=chunkExt;try{if(!ext)ext=(new URL(url,location.href).pathname.match(/\.([a-z0-9]{2,5})$/i)||[])[1]||''}catch(_){}
    if(!ext)ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','video/mp4':'mp4','video/webm':'webm','video/ogg':'ogg','video/quicktime':'mov','video/x-m4v':'m4v'})[blob.type]||'bin';
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=base+'.'+ext.toLowerCase();
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }catch(_){if(!isChunkedVideoSrc(url))window.open(url,'_blank','noopener');else fzToast('Scaricamento video non riuscito: riprova.',true)}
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
    const tw=Math.min(sw*.99,sh*ratio);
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
    lens.style.backgroundImage=`url("${lbImg.currentSrc||lbImg.src||works[cur]?.src}")`;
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

/* Pesca una carta — riscritta da zero (z36, Mescola pesca nuove z37).
   Un solo stato, solo transizioni CSS transform/opacity:
   chiuso -> ventaglio -> Mescola -> ventaglio -> scelta -> rivelata.
   Niente WAAPI, niente fill, niente decorazioni animate:
   a riposo lo stile e' interamente quello delle classi. */
(function(){
  const $=html=>{const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild};
  const btn=$('<button id="drawBtn" type="button" aria-label="Pesca una carta" title="Pesca una carta"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" transform="rotate(8 12 12)"/><path d="M12 8l1.2 2.6L16 11l-2.8.4L12 14l-1.2-2.6L8 11l2.8-.4Z"/></svg></button>');
  const ov=$('<div id="drawOv" role="dialog" aria-modal="true" aria-label="Pesca una carta" hidden></div>');
  ov.innerHTML=
    '<button id="drawClose" type="button" aria-label="Chiudi">×</button>'+
    '<div class="fzc-dust" aria-hidden="true"></div>'+
    '<p class="fzc-hint" id="drawHint">Scegli una carta</p>'+
    '<div class="fzc-stage" id="drawScene">'+
    [0,1,2].map(i=>
      '<div class="fzc" data-slot="'+i+'" role="button" tabindex="0" aria-label="Carta '+(i+1)+'">'+
        '<span class="fzc-rarity" aria-hidden="true"></span>'+
        '<div class="fzc-flip">'+
          '<div class="fzc-face fzc-back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5 13.8 10.2 21.5 12 13.8 13.8 12 21.5 10.2 13.8 2.5 12 10.2 10.2Z"/><circle cx="12" cy="12" r="1.6"/></svg><span>FernanZ</span></div>'+
          '<div class="fzc-face fzc-front"><img alt="" decoding="async"><span class="fzc-title"></span><i class="fzc-shine" aria-hidden="true"></i></div>'+
        '</div>'+
      '</div>').join('')+
    [0,1,2,3,4,5,6,7].map(i=>'<div class="fzc-ghost" style="--gi:'+i+'" aria-hidden="true"></div>').join('')+
    '</div>'+
    '<button id="drawAgain" type="button">Mescola</button>';
  document.body.append(btn,ov);

  const stage=ov.querySelector('#drawScene'),hint=ov.querySelector('#drawHint'),
        again=ov.querySelector('#drawAgain'),dust=ov.querySelector('.fzc-dust'),
        cards=[...ov.querySelectorAll('.fzc')];
  cards.forEach(c=>{c._img=c.querySelector('img');c._title=c.querySelector('.fzc-title');c._rarity=c.querySelector('.fzc-rarity')});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));

  let state='closed';        /* closed|fan|shuffling|picking|revealed */
  let picks=[],next=null,preparing=false,run=0;

  /* --- Impostazioni Carte (pannello admin) --- */
  let dustCount=-1;
  window.fzApplyCarte=()=>{
    const cfg=carteCfg(),r=document.documentElement.style;
    r.setProperty('--fzc-scale',cfg.size/100);
    r.setProperty('--fzc-glow',cfg.glow/100);
    r.setProperty('--fzc-flip',(cfg.flipMs/1000)+'s');
    ov.classList.toggle('fzc-no-rarity',!cfg.rarity);
    const n=cfg.particles?cfg.particleCount:0;
    dust.hidden=!n;
    if(n!==dustCount){dustCount=n;dust.replaceChildren();
      for(let i=0;i<n;i++){const p=document.createElement('i'),s=3+Math.random()*5;
        p.style.cssText='left:'+(8+Math.random()*84)+'%;top:'+(10+Math.random()*80)+'%;width:'+s+'px;height:'+s+'px;opacity:'+(.25+Math.random()*.5);
        dust.appendChild(p)}}
  };

  /* --- Rarita': manuale per opera > soglie > automatica --- */
  function rarityOf(w,counts,vals){
    const cfg=carteCfg(),manual=cfg.rarityByWork[w.id],mine=counts[workCategoryId(w)]||99;
    const legendMax=cfg.legendMax>0?cfg.legendMax:(vals.length>1?Math.min(...vals):-1);
    const rareMax=cfg.rareMax>0?cfg.rareMax:(vals.length>1?Math.max(...vals)-1:-1);
    if(manual==='legend'||(!manual&&mine<=legendMax))return['legend','★★★ Leggendaria'];
    if(manual==='rare'||(!manual&&mine<=rareMax))return['rare','★★ Rara'];
    return['common','★ Comune'];
  }

  /* --- Scelta opere + pre-decodifica in idle --- */
  function pickThree(exclude){
    /* Mescola/Pesca devono pescare 3 opere NUOVE: escludi quelle
       gia' sul tavolo (se il mazzo basta), altrimenti riempi. */
    const pool=works.filter(w=>w&&w.src&&!isVideoSrc(w.src));
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    const ex=new Set(exclude||[]),fresh=pool.filter(w=>!ex.has(w.id));
    const chosen=(fresh.length>=3?fresh:pool).slice(0,3);
    return chosen.map(w=>({w,thumb:thumbFor(w),land:false}));
  }
  const currentIds=()=>picks.map(w=>w&&w.id).filter(Boolean);
  function prepareNext(){
    if(next||preparing||!works.length)return;preparing=true;
    const go=()=>{
      const cand=pickThree(currentIds());
      Promise.all(cand.map(c=>new Promise(res=>{
        const im=new Image();im.decoding='async';
        const done=()=>{c.land=im.naturalWidth>im.naturalHeight;res()};
        im.onload=done;im.onerror=res;im.src=c.thumb;
        if(im.decode)im.decode().then(done).catch(res);
      }))).then(()=>{preparing=false;if(!next)next=cand});
    };
    if(window.requestIdleCallback)requestIdleCallback(go,{timeout:1500});else setTimeout(go,400);
  }
  function takeNext(){
    const cand=next;next=null;
    const cur=new Set(currentIds());
    const poolN=works.filter(w=>w&&w.src&&!isVideoSrc(w.src)).length;
    const valid=cand&&cand.length&&cand.every(c=>works.some(w=>w.id===c.w.id&&w.src===c.w.src));
    /* se la mano preparata ripete carte gia' sul tavolo e il mazzo
       permette 3 nuove, scartala e pesca davvero nuove */
    if(valid&&!(poolN-cur.size>=3&&cand.some(c=>cur.has(c.w.id))))return cand;
    return pickThree(currentIds());
  }

  /* --- Contenuti sulle carte (sempre a dorso in su) --- */
  function loadDeal(cand){
    picks=cand.map(c=>c.w);
    const counts={};works.forEach(x=>{const k=workCategoryId(x);counts[k]=(counts[k]||0)+1});
    const vals=Object.values(counts);
    cards.forEach((card,i)=>{
      const c=cand[i];
      card.classList.remove('is-picked','is-gone','is-wide','is-tilt','is-shine');
      card.style.removeProperty('--rx');card.style.removeProperty('--ry');
      card.removeAttribute('aria-hidden');card.tabIndex=0;
      if(!c){card.hidden=true;delete card.dataset.workId;return}
      card.hidden=false;
      card.dataset.workId=c.w.id;card.dataset.land=c.land?'1':'';
      if(card._img.getAttribute('src')!==c.thumb)card._img.src=c.thumb;
      card._img.alt=c.w.title||'';card._title.textContent=c.w.title||'';
      const[cls,label]=rarityOf(c.w,counts,vals);
      card.dataset.rarity=cls;card._rarity.textContent=label;
      card.setAttribute('aria-label','Carta '+(i+1));
    });
  }
  function setFan(slots){cards.forEach((c,i)=>{c.dataset.slot=slots[i];c.style.zIndex=slots[i]===1?3:slots[i]===2?2:1})}
  function toFan(){
    stage.classList.remove('is-pile','is-revealed');
    hint.textContent='Scegli una carta';again.textContent='Mescola';
    state='fan';
  }

  /* --- Distribuzione: mazzo -> ventaglio --- */
  async function deal(instant){
    if(!works.length)return;
    const my=++run;state='shuffling';
    hint.textContent='Scegli una carta';again.textContent='Mescola';
    if(stage.classList.contains('is-revealed')){
      /* Pesca un'altra: prima gira a dorso in su, poi scambia */
      cards.forEach(c=>c.classList.remove('is-flipped','is-tilt','is-shine'));
      await wait(carteCfg().flipMs/2);if(my!==run)return;
    }
    loadDeal(takeNext());setFan([0,1,2]);
    stage.classList.remove('is-revealed');stage.classList.add('is-pile');
    if(instant){void stage.offsetWidth;stage.classList.remove('is-pile');state='fan'}
    else{await wait(340);if(my!==run)return;
      stage.classList.add('is-dealing');stage.classList.remove('is-pile');
      await wait(620);if(my!==run)return;
      stage.classList.remove('is-dealing');state='fan'}
    prepareNext();
  }

  /* --- Mescola: mazzo, la carta sopra scivola fuori e rientra
         SOTTO le altre, poi ventaglio con slot nuovi --- */
  async function shuffle(){
    if(state!=='fan'||!works.length)return;
    if(reduced){deal();return}
    const my=++run;state='shuffling';
    hint.textContent='Mescolo\u2026';
    const top=cards.findIndex(c=>c.dataset.slot==='1');
    const others=[0,1,2].filter(i=>i!==top);
    const phase=async(name,ms)=>{if(name)stage.dataset.phase=name;else delete stage.dataset.phase;await wait(ms);return my===run};
    /* 1) raccogli nel mazzo, scambia i contenuti a dorso in su */
    stage.classList.add('is-pile');
    if(!await phase(null,260))return;
    loadDeal(takeNext());
    /* 2) TAGLIO: mazzo intero (8 dorsi fantasma + 3 carte) si
          divide in due pacchetti inclinati ai lati */
    stage.classList.add('is-shuffling');
    if(!await phase('split',380))return;
    /* 3) RIFFLE vero: i dorsi cadono UNO ALLA VOLTA alternando
          sinistra/destra verso il centro (delay a cascata --gi),
          come nelle app di carte; le 3 carte seguono i pacchetti */
    if(!await phase('riffle1',620))return;
    /* 4) secondo taglio + riffle piu' rapido, lati invertiti */
    if(!await phase('split2',300))return;
    if(!await phase('riffle2',520))return;
    /* 5) SQUADRA: mazzo ricompattato al centro, piccolo rimbalzo */
    if(!await phase('square',260+carteCfg().pileMs/2))return;
    delete stage.dataset.phase;stage.classList.remove('is-shuffling');
    /* 6) distribuzione scaglionata dal mazzo: 3 carte nuove.
          Niente carta sopra->sotto: il mescolamento e' gia' avvenuto */
    const slots=[];slots[top]=0;slots[others[0]]=1;slots[others[1]]=2;
    stage.classList.add('is-dealing');
    setFan(slots);stage.classList.remove('is-pile');
    await wait(620);if(my!==run)return;
    stage.classList.remove('is-dealing');
    toFan();prepareNext();
  }

  /* --- Scelta: centro, gira (横图 a meta' giro diventa横版) --- */
  async function pick(i){
    if(state!=='fan')return;
    const my=++run;state='picking';
    hint.textContent='';again.textContent="Pesca un'altra";
    stage.classList.add('is-revealed');
    cards.forEach((c,j)=>{
      if(j===i){c.classList.add('is-picked');c.style.zIndex=5;c.setAttribute('aria-label','Apri opera')}
      else{c.classList.add('is-gone');c.setAttribute('aria-hidden','true');c.tabIndex=-1;
        if(document.activeElement===c)c.blur()}
    });
    await wait(320);if(my!==run)return;
    const card=cards[i],flipMs=carteCfg().flipMs;
    card.classList.add('is-flipped');
    if(card.dataset.land==='1')setTimeout(()=>{if(my===run)card.classList.add('is-wide')},reduced?0:flipMs/2);
    await wait(flipMs);if(my!==run)return;
    card.classList.add('is-tilt');state='revealed';
    prepareNext();
  }

  function open(){
    if(!works.length)return;
    ov.hidden=false;document.body.classList.add('fzc-open');
    document.body.style.overflow='hidden';
    deal(true);
  }
  function close(){
    run++;state='closed';
    ov.hidden=true;document.body.classList.remove('fzc-open');
    stage.classList.remove('is-pile','is-revealed','is-dealing','is-shuffling');delete stage.dataset.phase;
    cards.forEach((c,i)=>{c.className='fzc';c.dataset.slot=i;c.style.zIndex=''});
    hint.textContent='Scegli una carta';again.textContent='Mescola';
    if(!document.getElementById('lb').classList.contains('open'))document.body.style.overflow='';
  }

  btn.addEventListener('pointerenter',prepareNext,{passive:true});
  btn.addEventListener('pointerdown',prepareNext,{passive:true});
  btn.onclick=open;
  ov.querySelector('#drawClose').onclick=close;
  ov.addEventListener('click',e=>{if(e.target===ov)close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state!=='closed')close()});
  again.onclick=()=>{if(state==='fan')shuffle();else if(state==='revealed')deal()};
  cards.forEach((card,i)=>{
    card.onclick=()=>{
      if(state==='fan')pick(i);
      else if(state==='revealed'&&card.classList.contains('is-picked')){
        const idx=works.findIndex(w=>picks[i]&&w.id===picks[i].id);
        if(idx>=0){close();openLb(idx)}
      }
    };
    card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click()}};
  });

  /* --- Tilt dito/mouse; luce SOLO puntatore fine, mai touch --- */
  let raf=0,rect=null;
  stage.addEventListener('pointermove',e=>{
    if(state!=='revealed')return;
    const card=cards.find(c=>c.classList.contains('is-picked'));if(!card)return;
    if(!rect)rect=card.getBoundingClientRect();
    const px=(e.clientX-rect.left)/rect.width-.5,py=(e.clientY-rect.top)/rect.height-.5;
    if(Math.abs(px)>.7||Math.abs(py)>.7)return;
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{
      const t=carteCfg().tilt/100;
      card.style.setProperty('--rx',(py*-10*t)+'deg');
      card.style.setProperty('--ry',(px*12*t)+'deg');
      if(e.pointerType==='touch')card.classList.remove('is-shine');
      else{card.style.setProperty('--sx',((px+.5)*100)+'%');
           card.style.setProperty('--sy',((py+.5)*100)+'%');
           card.classList.add('is-shine')}
    });
  },{passive:true});
  const resetTilt=()=>{rect=null;const c=cards.find(x=>x.classList.contains('is-picked'));
    if(c){c.style.removeProperty('--rx');c.style.removeProperty('--ry');c.classList.remove('is-shine')}};
  stage.addEventListener('pointerleave',resetTilt);
  stage.addEventListener('pointerup',()=>setTimeout(resetTilt,350));

  window.fzApplyCarte();
  prepareNext();
})();

/* --- TEMPORANEO (quota Supabase): upload via Cloudflare con password,
   stessa interfaccia di prima. Rimuovere quando Supabase torna attivo. --- */
(function(){
  const CF='https://portfolio-media.fernanz.workers.dev';
  async function mergeExtra(){
    try{
      const r=await fetch(CF+'/works',{cache:'no-store'}); if(!r.ok)return;
      const extra=await r.json(); if(!Array.isArray(extra)||!extra.length)return;
      const ids=new Set(works.map(w=>w.id));
      const add=extra.filter(w=>w&&w.id&&w.src&&!ids.has(w.id));
      if(!add.length)return;
      works=[...add,...works].sort((a,b)=>a.position-b.position);
      renderGallery(); if(typeof renderEditor==='function')renderEditor();
    }catch(e){}
  }
  setTimeout(mergeExtra,1500); setTimeout(mergeExtra,6000);

  const panel=document.createElement('section');
  panel.id='manager'; panel.className='fab-mode'; panel.hidden=true;
  panel.style.cssText='position:fixed;inset:auto 12px 84px auto;z-index:9998;max-height:86vh;overflow:auto';
  panel.innerHTML=`
    <div id="cfGate">
      <h2 style="margin:4px 0 12px">Accedi</h2>
      <form class="nw-form-grid" id="cfGateForm">
        <label class="editor-field nw-full">Password
          <input id="cfPass" type="password" autocomplete="current-password" required></label>
        <button class="editor-button primary nw-full" type="submit" id="cfGateBtn">Entra</button>
        <p class="editor-status nw-full" id="cfGateStatus" role="status" aria-live="polite"></p>
      </form>
    </div>
    <div id="cfMain" hidden>
    <h2 style="margin:4px 0 12px">Opere</h2>
    <div class="nw-card"><div class="nw-card-head"><span class="nw-card-title">Aggiungi nuove opere</span></div>
    <form class="nw-form-grid" id="cfUploadForm">
      <div class="nw-dropzone nw-full">
        <div class="nw-dropzone-top">
          <button class="nw-dropzone-pick" type="button" id="cfPick" title="Seleziona immagini" aria-label="Seleziona immagini"><svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 3 3 3-3 5 5"/></svg></button>
        </div>
        <input id="cfFiles" type="file" accept="image/*" multiple hidden>
        <div class="upload-preview" id="cfPreview"></div>
      </div>
      <label class="editor-field">Titolo (vuoto = nome file)<input id="cfTitle" type="text" maxlength="120"></label>
      <label class="editor-field">Categoria<select id="cfCategory"></select></label>
      <label class="editor-field">Numero (vuoto = automatico)<input id="cfNumber" type="number" min="1" max="9999" step="1" inputmode="numeric"></label>
      <label class="editor-field">Strumenti / Tag<input id="cfNoteTag" type="text" maxlength="80" placeholder="es. Procreate, Figura, Bozza"></label>
      <label class="editor-field nw-full">Descrizione (facoltativa, applicata a tutte)<textarea id="cfDescription" maxlength="1000" rows="2"></textarea></label>
      <button class="editor-button primary nw-full" type="submit" id="cfSubmit">Aggiungi opere alla galleria</button>
      <p class="editor-status nw-full" id="cfStatus" role="status" aria-live="polite"></p>
    </form></div></div>`;
  document.body.appendChild(panel);
  const $=id=>panel.querySelector('#'+id);
  function fillCats(){
    const sel=$('cfCategory'); const cur=sel.value;
    sel.innerHTML=(categories&&categories.length?categories:[{id:'num',name:'Inktober 2026'}])
      .map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
    if(cur)sel.value=cur;
  }
  $('cfPick').onclick=()=>$('cfFiles').click();
  $('cfFiles').onchange=()=>{
    $('cfPreview').innerHTML=[...$('cfFiles').files].map(f=>
      `<img src="${URL.createObjectURL(f)}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:10px;margin:4px">`).join('');
  };
  $('cfUploadForm').onsubmit=async e=>{
    e.preventDefault();
    const files=[...$('cfFiles').files];
    const status=$('cfStatus');
    if(!files.length){status.textContent='Seleziona almeno un’immagine.';return;}
    const tok=window.__cfTok;
    if(!tok){status.textContent='Inserisci la password.';return;}
    $('cfSubmit').disabled=true; status.textContent='Caricamento…';
    try{
      const cur=await (await fetch(CF+'/works',{cache:'no-store'})).json().catch(()=>[]);
      const added=[];
      for(const [i,f] of files.entries()){
        const up=await fetch(CF+'/upload',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':f.type||'image/jpeg'},body:f});
        if(up.status===401){window.__cfTok=null;$('cfMain').hidden=true;$('cfGate').hidden=false;throw new Error('Password errata.');}
        if(!up.ok)throw new Error('Caricamento non riuscito ('+up.status+')');
        const {url}=await up.json();
        const num=$('cfNumber').value?Number($('cfNumber').value)+i:null;
        added.push({id:'cf-'+Date.now()+'-'+i,position:-Date.now()/1000+i,src:url,
          title:files.length===1&&$('cfTitle').value.trim()?$('cfTitle').value.trim():f.name.replace(/\.[^.]+$/,''),
          tag:num?'#'+String(num).padStart(2,'0'):'',description:$('cfDescription').value.trim(),
          category:$('cfCategory').value,note_tag:$('cfNoteTag').value.trim()});
        status.textContent=`Caricamento ${i+1}/${files.length}…`;
      }
      const save=await fetch(CF+'/works',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},
        body:JSON.stringify([...added,...(Array.isArray(cur)?cur:[])])});
      if(!save.ok)throw new Error('Salvataggio non riuscito ('+save.status+')');
      
      works=[...added,...works]; renderGallery();
      status.textContent='Opere aggiunte alla galleria.';
      $('cfFiles').value=''; $('cfPreview').innerHTML='';
    }catch(err){status.textContent=err.message;}
    finally{$('cfSubmit').disabled=false;}
  };

  $('cfGateForm').onsubmit=async e=>{
    e.preventDefault();
    const tok=$('cfPass').value.trim(); if(!tok)return;
    $('cfGateBtn').disabled=true; $('cfGateStatus').textContent='Verifica…';
    try{
      const cur=await (await fetch(CF+'/works',{cache:'no-store'})).json().catch(()=>[]);
      const r=await fetch(CF+'/works',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},
        body:JSON.stringify(Array.isArray(cur)?cur:[])});
      if(r.status===401)throw new Error('Password errata.');
      if(!r.ok)throw new Error('Verifica non riuscita ('+r.status+')');
      window.__cfTok=tok;
      $('cfGate').hidden=true; $('cfMain').hidden=false; fillCats();
      $('cfGateStatus').textContent='';
    }catch(err){$('cfGateStatus').textContent=err.message;}
    finally{$('cfGateBtn').disabled=false;}
  };
  const btn=document.createElement('button');
  btn.id='fabAddWork'; btn.type='button'; btn.textContent='+'; btn.title='Carica opera';
  btn.onclick=()=>{
    panel.hidden=!panel.hidden;
    btn.classList.toggle('is-open',!panel.hidden);
    if(!panel.hidden){$('cfGate').hidden=false;$('cfMain').hidden=true;$('cfPass').value='';setTimeout(()=>$('cfPass').focus(),50);}
  };
  document.body.appendChild(btn);
  setInterval(()=>{const hide=document.body.classList.contains('can-edit');
    btn.style.display=hide?'none':''; if(hide)panel.hidden=true;},1000);
})();
