/* --- Editor Visuale + Ridimensionamento Schermate --- */
(function(){
const W=1200,GRID=8,PANEL_POS_KEY='fz.panels.pos.v2';
const uid=()=>'c'+crypto.randomUUID().slice(0,8);
const num=(v,d,a,b)=>{v=Number(v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const safe=v=>typeof v==='string'&&/^https?:\/\//i.test(v)?v.slice(0,1000):'';

window.cleanCanvas=arr=>(Array.isArray(arr)?arr:[]).slice(0,200).map(o=>{
  if(!o||typeof o!=='object'||!['text','img','video','shape','btn'].includes(o.t))return null;
  return {id:str(o.id,40)||uid(),t:o.t,x:num(o.x,40,-2000,4000),y:num(o.y,40,0,20000),w:num(o.w,320,16,4000),h:num(o.h,180,16,4000),r:num(o.r,0,-180,180),o:num(o.o,1,.05,1),text:str(o.text,2000),fs:num(o.fs,28,8,200),c:isHex(o.c)?o.c:'#e8e2d8',bg:isHex(o.bg)?o.bg:'#c8a24a',src:safe(o.src),url:safe(o.url),shape:o.shape==='circle'?'circle':'rect',rad:num(o.rad,0,0,200),locked:Boolean(o.locked),hidden:Boolean(o.hidden)};
}).filter(Boolean);

window.cleanDomOverrides=map=>{
  if(!map||typeof map!=='object')return {};
  const out={};
  Object.entries(map).slice(0,260).forEach(([k,v])=>{
    if(!v||typeof v!=='object')return;
    out[str(k,100)]={
      text:typeof v.text==='string'?v.text.slice(0,2000):undefined,
      href:typeof v.href==='string'?v.href.slice(0,1000):undefined,
      fs:v.fs!==undefined&&v.fs!==''?num(v.fs,0,8,240):undefined,
      c:isHex(v.c)?v.c:'',
      dx:num(v.dx,0,-1200,1200),dy:num(v.dy,0,-1200,1200),
      zIndex:v.zIndex!==undefined&&v.zIndex!==''?num(v.zIndex,0,-50,200):undefined,
      order:v.order!==undefined&&v.order!==''?num(v.order,0,-50,200):undefined,
      hidden:Boolean(v.hidden),locked:Boolean(v.locked),
      bg:isHex(v.bg)?v.bg:'',bgAlpha:v.bgAlpha!==undefined&&v.bgAlpha!==''?num(v.bgAlpha,1,0,1):undefined,
      rad:v.rad!==undefined&&v.rad!==''?num(v.rad,0,0,120):undefined,
      pad:v.pad!==undefined&&v.pad!==''?num(v.pad,0,0,160):undefined,
      op:v.op!==undefined&&v.op!==''?num(v.op,1,.05,1):undefined,
      scale:v.scale!==undefined&&v.scale!==''?num(v.scale,1,.3,3):undefined,
      borderC:isHex(v.borderC)?v.borderC:'',
      borderW:v.borderW!==undefined&&v.borderW!==''?num(v.borderW,0,0,24):undefined
    };
  });
  return out;
};

const DEF={text:{w:360,h:80,text:'Doppio clic per scrivere',fs:36},shape:{w:200,h:200,bg:'#c8a24a'},btn:{w:210,h:52,text:'Pulsante',c:'#121110',fs:18,rad:26},img:{w:360,h:240},video:{w:420,h:240}};
const DOM_TARGETS=[
  {key:'siteKicker',sel:'#siteKicker',label:'Badge facciata'},{key:'siteTitle',sel:'#siteTitle',label:'Titolo facciata'},
  {key:'siteSubtitle',sel:'#siteSubtitle',label:'Descrizione facciata'},{key:'heroFan',sel:'#fan',label:'Ventaglio anteprima facciata'},
  {key:'heroWords',sel:'#wl',label:'Parole in movimento facciata'},{key:'showcaseHint',sel:'#showcaseHint',label:'Testo anteprima'},
  {key:'footerAboutTitle',sel:'#footerAboutTitle',label:'Titolo Chi sono'},{key:'footerAboutText',sel:'#footerAboutText',label:'Testo Chi sono'},
  {key:'contactEmail',sel:'#contactEmail',label:'Link Email',isLink:true},{key:'instagramLink',sel:'#instagramLink',label:'Link Instagram',isLink:true},
  {key:'copyrightText',sel:'#copyrightText',label:'Copyright'},{key:'ctaMail',sel:'#ctaMail',label:'CTA Contatto',isLink:true},
  {key:'ctaEmailTxt',sel:'#ctaEmailTxt',label:'Testo Email CTA',isLink:true},{key:'ctaIg',sel:'#ctaIg',label:'Link Instagram CTA',isLink:true},
  {key:'featTitle',sel:'#feat .big',label:'Titolo opere in evidenza'}
];

let editing=false,dirty=false,sel=null,domSel=null,undo=[];
const items=()=>siteSettings.canvas||(siteSettings.canvas=[]);
const overrides=()=>siteSettings.domOverrides||(siteSettings.domOverrides={});
const get=id=>items().find(o=>o.id===id);
const idx=o=>items().indexOf(o);
const K=()=>document.documentElement.clientWidth/W;

const layer=document.getElementById('cv')||document.createElement('div');layer.id='cv';if(!layer.isConnected)document.body.append(layer);
const guides=document.createElement('div');guides.id='ve-guides';guides.innerHTML='<div class="ve-guide-x"></div><div class="ve-guide-y"></div>';
const dock=document.createElement('div');dock.id='ve-dock';dock.hidden=true;
dock.innerHTML='<span class="ve-dock-grip" id="veDockGrip"><svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/></svg></span><button class="ve-b " data-a="text"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg><span>Testo</span></button><button class="ve-b " data-a="logo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/></svg><span>Logo</span></button><button class="ve-b " data-a="img"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 3 3 3-3 5 5"/></svg><span>Immagine</span></button><button class="ve-b " data-a="video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10.5 5-3v9l-5-3"/></svg><span>Video</span></button><button class="ve-b " data-a="rect"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="13" height="13" rx="2"/><circle cx="16.5" cy="16.5" r="4.5"/></svg><span>Forma</span></button><button class="ve-b " data-a="circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/></svg><span>Cerchio</span></button><button class="ve-b " data-a="btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="8" rx="4"/><path d="M8 12h8"/></svg><span>Pulsante</span></button><button class="ve-b " data-a="pagebg"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16c3-4 6-4 9 0s6 4 9 0"/></svg><span>Sfondo</span></button><button class="ve-b " data-a="undo" title="Annulla (Ctrl+Z)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6 4 10l4 4M4 10h9a6 6 0 0 1 0 12h-3"/></svg><span>Annulla</span></button><span id="ve-msg"></span><button class="ve-b pri" data-a="save"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h11l4 4v14H5Z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/></svg><span>Salva</span></button><button class="ve-b " data-a="exit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h4v16h-4M11 8l-4 4 4 4M7 12h10"/></svg><span>Esci</span></button>';
const ins=document.createElement('div');ins.id='ve-ins';ins.hidden=true;
const layersPanel=document.createElement('aside');layersPanel.id='ve-layers';layersPanel.hidden=true;layersPanel.setAttribute('aria-label','Elementi e sovrapposizione');
const tg=document.createElement('button');tg.id='ve-tg';tg.type='button';tg.hidden=true;tg.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 19 9.5-9.5M15 4l.7 1.8L17.5 6.5l-1.8.7L15 9l-.7-1.8L12.5 6.5l1.8-.7ZM19 11l.5 1.2 1.2.5-1.2.5L19 14.4l-.5-1.2-1.2-.5 1.2-.5Z"/></svg><span>Editor visuale</span>';
const file=document.createElement('input');file.type='file';file.accept='image/jpeg,image/png,image/webp,image/gif';file.hidden=true;
const videoFile=document.createElement('input');videoFile.type='file';videoFile.accept='video/mp4,video/webm,video/ogg';videoFile.hidden=true;
const handles=document.createElement('div');handles.id='ve-handles';handles.hidden=true;
handles.innerHTML='<button type="button" class="ve-move-handle" title="Trascina per spostare" aria-label="Sposta elemento"><svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/></svg></button><button type="button" class="ve-resize-handle" title="Trascina per ridimensionare" aria-label="Ridimensiona elemento"><svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg></button>';
document.body.append(guides,dock,ins,layersPanel,tg,file,videoFile,handles);

const msg=t=>{dock.querySelector('#ve-msg').textContent=t};
const markDirty=()=>{dirty=true;msg('Modifiche non salvate')};
const snap=()=>{const s=JSON.stringify({c:items(),d:overrides(),p:siteSettings.pageBg||null,h:{heroPrefix:siteSettings.heroPrefix,heroWords:siteSettings.heroWords}});if(undo[undo.length-1]!==s)undo.push(s);if(undo.length>60)undo.shift()};

let savedPanelPos={};
try{const r=JSON.parse(localStorage.getItem(PANEL_POS_KEY)||'{}');if(r&&typeof r==='object')savedPanelPos=r}catch{}
const persistPanelPos=()=>{try{localStorage.setItem(PANEL_POS_KEY,JSON.stringify(savedPanelPos))}catch{}};

function freeAnchor(panel,panelId){
  if(panelId==='ve-dock')panel.classList.add('is-free-pos');
  panel.style.right='auto';panel.style.bottom='auto';
  if(panelId==='ve-dock')panel.style.transform='none';
}

function clampGeom(panel,left,top,width,height){
  const pad=8,maxW=Math.max(240,innerWidth-pad*2),maxH=Math.max(120,innerHeight-pad*2),r=panel.getBoundingClientRect();
  const w=width?Math.round(Math.min(maxW,Math.max(240,width))):(r.width||280);
  const h=height?Math.round(Math.min(maxH,Math.max(120,height))):(r.height||160);
  return {left:Math.round(Math.min(Math.max(pad,innerWidth-w-pad),Math.max(pad,left))),top:Math.round(Math.min(Math.max(pad,innerHeight-h-pad),Math.max(pad,top))),width:w,height:h};
}

function applySavedPanelPos(panelId){
  const p=document.getElementById(panelId),pos=savedPanelPos[panelId];
  if(!p||p.hidden||!pos||typeof pos!=='object')return;
  if(typeof pos.width==='number')p.style.width=Math.round(Math.min(innerWidth-16,Math.max(230,pos.width)))+'px';
  if(typeof pos.height==='number')p.style.height=Math.round(Math.min(innerHeight-16,Math.max(60,pos.height)))+'px';
  if(typeof pos.left==='number'&&typeof pos.top==='number'){
    freeAnchor(p,panelId);const g=clampGeom(p,pos.left,pos.top,pos.width,pos.height);
    p.style.left=g.left+'px';p.style.top=g.top+'px';
  }
}

function resetPanelPos(panelId){
  const p=document.getElementById(panelId);
  delete savedPanelPos[panelId];persistPanelPos();
  if(!p)return;
  p.style.cssText='';
  if(panelId==='ve-dock')p.classList.remove('is-free-pos');
}
window.fzSyncPanelPos=applySavedPanelPos;

function attachPanelResizer(panel,panelId){
  if(!panel)return;
  let grip=panel.querySelector(':scope > .fz-resize-grip');
  if(!grip){
    grip=document.createElement('span');grip.className='fz-resize-grip';grip.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';
    grip.title='Trascina per ridimensionare · Doppio clic per ripristinare';panel.appendChild(grip);
  }
  grip.ondblclick=e=>{e.stopPropagation();resetPanelPos(panelId)};
  grip.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    e.stopPropagation();e.preventDefault();
    const r=panel.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,sw=r.width,sh=r.height,cl=r.left,ct=r.top;
    freeAnchor(panel,panelId);panel.style.left=Math.round(cl)+'px';panel.style.top=Math.round(ct)+'px';
    const onMove=m=>{
      const nw=Math.min(innerWidth-cl-8,Math.max(230,sw+(m.clientX-sx))),nh=Math.min(innerHeight-ct-8,Math.max(60,sh+(m.clientY-sy)));
      panel.style.width=Math.round(nw)+'px';panel.style.height=Math.round(nh)+'px';
      savedPanelPos[panelId]={left:Math.round(cl),top:Math.round(ct),width:Math.round(nw),height:Math.round(nh)};
    };
    const onUp=()=>{window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);persistPanelPos()};
    window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  };
  if(typeof ResizeObserver!=='undefined'&&!panel.dataset.fzRo){
    panel.dataset.fzRo='1';
    new ResizeObserver(()=>{
      if(panel.hidden||!(panel.style.width||panel.style.height))return;
      const r=panel.getBoundingClientRect();
      if(r.width>0&&r.height>0){savedPanelPos[panelId]={...(savedPanelPos[panelId]||{}),width:Math.round(r.width),height:Math.round(r.height)};persistPanelPos()}
    }).observe(panel);
  }
}

function makePanelDraggable(panel,handle,panelId,ignoreBtn=false){
  if(!panel||!handle)return;
  const skip=t=>ignoreBtn&&Boolean(t.closest('button'));
  handle.ondblclick=e=>{if(!skip(e.target)){e.stopPropagation();resetPanelPos(panelId)}};
  handle.onpointerdown=e=>{
    if((e.button!==0&&e.pointerType==='mouse')||skip(e.target))return;
    e.stopPropagation();
    const r=panel.getBoundingClientRect(),sx=e.clientX,sy=e.clientY,ol=r.left,ot=r.top;let moved=false;
    const onMove=m=>{
      const dx=m.clientX-sx,dy=m.clientY-sy;
      if(!moved&&Math.hypot(dx,dy)>=3){moved=true;freeAnchor(panel,panelId);handle.classList.add('dragging')}
      if(!moved)return;
      const g=clampGeom(panel,ol+dx,ot+dy);
      panel.style.left=g.left+'px';panel.style.top=g.top+'px';
      savedPanelPos[panelId]={...(savedPanelPos[panelId]||{}),left:g.left,top:g.top,width:g.width,height:g.height};
    };
    const onUp=()=>{window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);handle.classList.remove('dragging');if(moved)persistPanelPos()};
    window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  };
}

const managerEl=document.getElementById('manager'),managerDragBar=document.getElementById('managerDragBar');
makePanelDraggable(managerEl,managerDragBar,'manager',true);
attachPanelResizer(managerEl,'manager');
makePanelDraggable(dock,dock.querySelector('#veDockGrip'),'ve-dock');
attachPanelResizer(dock,'ve-dock');

managerDragBar?.querySelectorAll('[data-panel-size]').forEach(btn=>{
  btn.onclick=e=>{
    e.stopPropagation();const mode=btn.dataset.panelSize;
    if(mode==='reset'){resetPanelPos('manager');return}
    const w=mode==='compact'?Math.min(400,innerWidth-24):Math.min(920,innerWidth-24);
    const h=mode==='compact'?Math.min(480,innerHeight-40):Math.min(880,innerHeight-32);
    const left=Math.max(12,innerWidth-w-16),top=58;
    freeAnchor(managerEl,'manager');managerEl.style.cssText=`left:${left}px;top:${top}px;width:${w}px;height:${h}px;right:auto;bottom:auto`;
    savedPanelPos.manager={left,top,width:w,height:h};persistPanelPos();
  };
});

addEventListener('resize',()=>{
  ['manager','ve-layers','ve-ins','ve-dock'].forEach(id=>{const p=document.getElementById(id);if(p&&!p.hidden&&savedPanelPos[id])applySavedPanelPos(id)});
  if(!editing||!document.activeElement?.closest?.('#ve-ins'))render();
});

function scrollToTargetElement(el){
  if(!el||!el.isConnected)return;
  const hiddenSec=el.closest('[hidden]');if(hiddenSec)hiddenSec.hidden=false;
  const prevDisp=el.style.display;
  if(getComputedStyle(el).display==='none')el.style.display='';
  const r=el.getBoundingClientRect();
  if(r.width>0||r.height>0||el.offsetParent!==null)el.scrollIntoView({behavior:'smooth',block:'center',inline:'nearest'});
  else if(prevDisp==='none')el.style.display=prevDisp;
}

function syncSettingFromDom(key,val){
  const map={siteKicker:'kicker',siteTitle:'title',siteSubtitle:'subtitle',showcaseHint:'showcaseHint',footerAboutTitle:'aboutTitle',footerAboutText:'aboutText',copyrightText:'copyright'};
  if(map[key]){siteSettings[map[key]]=val;fzCacheSettings(siteSettings)}
  if((key==='contactEmail'||key==='ctaEmailTxt')&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.replace(/^mailto:/i,'').trim())){siteSettings.contactEmail=val.replace(/^mailto:/i,'').trim();fzCacheSettings(siteSettings)}
  if((key==='instagramLink'||key==='ctaIg')&&safe(val)){siteSettings.instagramUrl=safe(val);fzCacheSettings(siteSettings)}
}

function getDomRegistry(){
  const list=[],seen=new Set();
  const push=(key,el,label,isLink=false,group='Facciata',thumb='')=>{if(el&&!seen.has(key)){seen.add(key);list.push({key,el,label,isLink:Boolean(isLink),group,thumb})}};
  DOM_TARGETS.forEach(t=>{const n=document.querySelector(t.sel);push(t.key,n,t.label,t.isLink,'Facciata',n?.querySelector('img')?.src||'')});
  /* Pannelli/sezioni intere: sfondo, bordi, spaziatura, posizione, blocco */
  push('panelHero',document.querySelector('header .wrap'),'Pannello facciata',false,'Pannelli');
  push('panelShowcase',document.querySelector('.showcase'),'Pannello anteprima fluttuante',false,'Pannelli');
  push('panelFeatured',document.getElementById('feat'),'Pannello opere in evidenza',false,'Pannelli');
  push('panelFilters',document.getElementById('filters'),'Pannello filtri categorie',false,'Pannelli');
  push('panelToolbar',document.querySelector('.gallery-toolbar'),'Pannello ricerca e filtri',false,'Pannelli');
  push('panelAbout',document.querySelector('.about'),'Pannello Chi sono',false,'Pannelli');
  push('panelCta',document.querySelector('.cta'),'Pannello contatto',false,'Pannelli');
  push('panelFooter',document.querySelector('footer'),'Pannello piè di pagina',false,'Pannelli');
  document.querySelectorAll('.category-preview,.category-gallery').forEach((sec,i)=>push('catSection_'+i,sec,'Sezione categoria: '+(sec.querySelector('h2')?.textContent||'').trim(),false,'Pannelli'));
  document.querySelectorAll('.custom-block').forEach((sec,i)=>push('blockSection_'+i,sec,'Finestra (pannello): '+(sec.querySelector('h2')?.textContent||'').trim().slice(0,26),false,'Pannelli'));
  document.querySelectorAll('.category-preview h2,.category-gallery h2').forEach((h,i)=>push('catHeading_'+i,h,'Titolo categoria: '+(h.textContent||'').trim(),false,'Sezioni'));
  document.querySelectorAll('.float-card').forEach((fc,i)=>{const im=fc.querySelector('img');push('floatCard_'+i,fc,'Anteprima: '+(im?.alt||fc.getAttribute('aria-label')||`Anteprima ${i+1}`),false,'Anteprime',im?.src||'')});
  document.querySelectorAll('.fan-card').forEach((fn,i)=>{const im=fn.querySelector('img');push('fanCard_'+i,fn,'Ventaglio: '+(im?.alt||fn.getAttribute('aria-label')||`Ventaglio ${i+1}`),false,'Anteprime',im?.src||'')});
  document.querySelectorAll('.fi').forEach((fi,i)=>{const im=fi.querySelector('img');push('featItem_'+i,fi,'Evidenza: '+(im?.alt||fi.getAttribute('aria-label')||`Evidenza ${i+1}`),false,'Anteprime',im?.src||'')});
  document.querySelectorAll('.card').forEach((c,i)=>{const im=c.querySelector('img'),t=c.querySelector('.cap b')?.textContent||im?.alt||`Opera ${i+1}`,g=c.querySelector('.cap span')?.textContent||'';push('workCard_'+i,c,'Opera: '+t+(g?' ('+g+')':''),false,'Opere',im?.src||'')});
  document.querySelectorAll('.custom-block,.custom-block h2,.custom-block p,.custom-block .block-button').forEach((n,i)=>push('blockNode_'+i,n,'Finestra: '+(n.textContent||'').trim().slice(0,26)||'Elemento',n.tagName==='A','Finestre',n.querySelector('img')?.src||''));
  return list;
}

function applySingleDomOverride(el,key,isLink){
  if(!el)return;
  el.dataset.veItem=key;
  const ov=overrides()[key];
  el.classList.toggle('ve-dom-hidden',Boolean(ov?.hidden));
  el.style.display=ov?.hidden&&!editing?'none':'';
  if(ov){
    if(typeof ov.text==='string'&&!key.startsWith('hero')&&!key.startsWith('workCard_')&&!key.startsWith('floatCard_')&&!key.startsWith('fanCard_')&&!key.startsWith('featItem_'))el.textContent=ov.text;
    if(isLink&&typeof ov.href==='string'&&ov.href.trim()&&(/^mailto:/i.test(ov.href.trim())||safe(ov.href.trim())))el.setAttribute('href',ov.href.trim());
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
  el.classList.toggle('ve-dom-sel',editing&&domSel===key);
}

const tagExistingDomElements=()=>{getDomRegistry().forEach(d=>applySingleDomOverride(d.el,d.key,d.isLink));if(typeof positionHandles==='function')positionHandles()};
window.applyDomOverrides=tagExistingDomElements;

function getCombinedStack(){
  const doms=getDomRegistry().map((d,i)=>{const ov=overrides()[d.key]||{};return {kind:'dom',key:d.key,label:d.label,group:d.group,thumb:d.thumb||'',badgeText:d.group==='Opere'?'IMG':d.group==='Anteprime'?'ANT':'TXT',z:typeof ov.zIndex==='number'?ov.zIndex:i,hidden:Boolean(ov.hidden),locked:Boolean(ov.locked),el:d.el,isLink:d.isLink}});
  const cvs=items().map((o,i)=>({kind:'canvas',id:o.id,label:(o.t==='text'||o.t==='btn')?(o.text||o.t):o.t==='video'?'Video':o.t==='img'?'Immagine':o.shape==='circle'?'Cerchio':'Rettangolo',group:'Libero',thumb:o.t==='img'&&safe(o.src)?o.src:'',badgeText:o.t==='video'?'VID':o.t==='img'?'IMG':o.t==='btn'?'BTN':o.shape==='circle'?'○':o.t==='shape'?'□':'T',z:i+300,hidden:Boolean(o.hidden),locked:Boolean(o.locked),obj:o,index:i}));
  return [...cvs,...doms].sort((a,b)=>b.z-a.z);
}

function applyOrderedStack(ordered){
  const total=ordered.length,nextCanvas=[];
  ordered.forEach((e,pos)=>{
    if(e.kind==='dom'){const ov=overrides()[e.key]||(overrides()[e.key]={dx:0,dy:0,hidden:false});ov.zIndex=total-pos;ov.order=pos}
    else if(e.obj)nextCanvas.push(e.obj);
  });
  if(nextCanvas.length>1)siteSettings.canvas=nextCanvas.reverse();
  getDomRegistry().forEach((d,i)=>{const ov=overrides()[d.key]||(overrides()[d.key]={dx:0,dy:0,hidden:false});if(typeof ov.zIndex!=='number')ov.zIndex=i});
  render();buildInsp();markDirty();
}

function moveStackEntry(entry,dir){
  snap();
  if(entry.kind==='canvas'){
    const l=items(),i=idx(entry.obj),t=i+dir;
    if(i<0||t<0||t>=l.length)return;
    [l[i],l[t]]=[l[t],l[i]];render();buildInsp();buildLayersPanel();markDirty();return;
  }
  const st=getCombinedStack(),pos=st.findIndex(x=>x.kind==='dom'&&x.key===entry.key),sw=st[pos+dir];if(!sw)return;
  const ovA=overrides()[entry.key]||(overrides()[entry.key]={dx:0,dy:0,hidden:false}),zA=typeof ovA.zIndex==='number'?ovA.zIndex:pos;
  if(sw.kind==='dom'){
    const ovB=overrides()[sw.key]||(overrides()[sw.key]={dx:0,dy:0,hidden:false}),zB=typeof ovB.zIndex==='number'?ovB.zIndex:pos+dir;
    ovA.zIndex=zB===zA?zA+(dir<0?1:-1):zB;ovB.zIndex=zA;
    ovA.order=(ovA.order??0)+(dir<0?-1:1);ovB.order=(ovB.order??0)+(dir<0?1:-1);
  }else ovA.zIndex=dir<0?(sw.z+1):Math.max(1,sw.z-1);
  tagExistingDomElements();buildInsp();buildLayersPanel();markDirty();
}

function attachGripOnlyDrag(grip,row,listEl){
  grip.onpointerdown=e=>{
    if(e.button!==0&&e.pointerType==='mouse')return;
    e.stopPropagation();
    const sx=e.clientX,sy=e.clientY,rows=[...listEl.querySelectorAll('.ve-layer-item')],from=rows.indexOf(row);
    if(from<0)return;
    let active=false,targetIdx=from,after=false;
    const clear=()=>rows.forEach(r=>r.classList.remove('drop-above','drop-below','is-dragging'));
    const onMove=m=>{
      if(!active&&Math.hypot(m.clientX-sx,m.clientY-sy)<4)return;
      if(!active){active=true;snap();row.classList.add('is-dragging')}
      rows.forEach(r=>r.classList.remove('drop-above','drop-below'));
      let ci=from,ca=false;
      for(let i=0;i<rows.length;i++){const mid=rows[i].getBoundingClientRect().top+rows[i].getBoundingClientRect().height/2;if(m.clientY>mid){ci=i;ca=true}else if(i===0){ci=0;ca=false;break}}
      targetIdx=ci;after=ca;
      if(rows[targetIdx]&&rows[targetIdx]!==row)rows[targetIdx].classList.add(after?'drop-below':'drop-above');
    };
    const onUp=()=>{
      window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);clear();
      if(active){const st=getCombinedStack(),[mv]=st.splice(from,1);let insAt=targetIdx+(after?1:0);if(from<insAt)insAt--;st.splice(Math.max(0,Math.min(st.length,insAt)),0,mv);applyOrderedStack(st)}
    };
    window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp);
  };
}

function buildLayersPanel(){
  layersPanel.textContent='';
  if(!editing){layersPanel.hidden=true;return}
  layersPanel.hidden=false;applySavedPanelPos('ve-layers');
  const head=document.createElement('div');head.className='ve-layer-head';head.title='Trascina pannello · Doppio clic per ripristinare';
  const tag=document.createElement('div');tag.className='ve-tag';tag.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/></svg><span>Livelli &amp; sovrapposizione</span>';
  head.append(tag);makePanelDraggable(layersPanel,head,'ve-layers');
  const list=document.createElement('div');list.className='ve-layer-list';
  const st=getCombinedStack();
  st.forEach((entry,i)=>{
    const row=document.createElement('div');
    const isSel=(entry.kind==='canvas'&&sel===entry.id)||(entry.kind==='dom'&&domSel===entry.key);
    row.className='ve-layer-item'+(isSel?' sel':'')+(entry.hidden?' hidden-el':'');
    const grip=document.createElement('span');grip.className='ve-layer-grip';grip.innerHTML='<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1" fill="currentColor" stroke="none"/></svg>';grip.title='Trascina qui per riordinare';
    const thumb=document.createElement('button');thumb.type='button';thumb.className='ve-layer-thumb';thumb.title='Seleziona e vai all’elemento';
    const onPick=e=>{e.stopPropagation();entry.kind==='canvas'?selectCanvas(entry.id,true):selectDom(entry.key,true)};
    if(entry.thumb){const im=new Image();im.src=entry.thumb;im.alt=entry.label;thumb.appendChild(im)}else thumb.textContent=entry.badgeText||'•';
    thumb.onclick=onPick;
    const pick=document.createElement('button');pick.type='button';pick.className='ve-layer-pick';
    pick.innerHTML=`<span>${entry.label}</span><span class="ve-layer-meta">${entry.group} · z:${entry.z}</span>`;pick.onclick=onPick;
    const mkBtn=(t,title,dis,fn)=>{const b=document.createElement('button');b.type='button';b.className='ve-layer-btn';b.innerHTML=t;b.title=title;b.disabled=dis;b.onclick=e=>{e.stopPropagation();fn()};return b};
    const toggleHidden=()=>{snap();
      if(entry.kind==='dom'){const ov=overrides()[entry.key]||(overrides()[entry.key]={dx:0,dy:0,hidden:false});ov.hidden=!ov.hidden;tagExistingDomElements()}
      else entry.obj.hidden=!entry.obj.hidden;
      render();buildInsp();buildLayersPanel();markDirty()};
    const toggleLock=()=>{snap();
      if(entry.kind==='dom'){const ov=overrides()[entry.key]||(overrides()[entry.key]={dx:0,dy:0,hidden:false});ov.locked=!ov.locked;tagExistingDomElements()}
      else entry.obj.locked=!entry.obj.locked;
      render();buildInsp();buildLayersPanel();markDirty()};
    const vis=mkBtn(entry.hidden?'<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16"/><path d="M9.9 6.2A9.5 9.5 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3.3 3.7M6 8.5A16.6 16.6 0 0 0 2.5 12S6 18 12 18c1.2 0 2.3-.2 3.3-.6"/></svg>':'<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>',entry.hidden?'Mostra elemento':'Nascondi elemento',false,toggleHidden);
    const lock=mkBtn(entry.locked?'<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3"/></svg>':'<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.8-1.3"/><circle cx="12" cy="15.5" r="1.3"/></svg>',entry.locked?'Sblocca elemento':'Blocca elemento (non si sposta)',false,toggleLock);
    row.append(grip,thumb,pick,mkBtn('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg>','Porta sopra di un livello',i===0||entry.locked,()=>moveStackEntry(entry,-1)),mkBtn('<svg class="fz-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>','Porta sotto di un livello',i===st.length-1||entry.locked,()=>moveStackEntry(entry,1)),vis,lock);
    attachGripOnlyDrag(grip,row,list);list.append(row);
  });
  layersPanel.append(head,list);attachPanelResizer(layersPanel,'ve-layers');
}

function place(e,o,i){
  const k=K(),s=e.style;
  s.left=o.x*k+'px';s.top=o.y*k+'px';s.width=o.w*k+'px';s.height=o.t==='text'?'auto':o.h*k+'px';
  s.zIndex=i+300;s.opacity=o.o;s.transform=`rotate(${o.r}deg)`;s.fontSize=o.fs*k+'px';s.color=o.c;
  s.background=(o.t==='shape'||o.t==='btn')?o.bg:'';
  s.borderRadius=(o.t==='shape'&&o.shape==='circle')?'50%':o.rad*k+'px';
}

function mk(o,i){
  const linked=!editing&&o.t==='btn'&&safe(o.url);
  const e=document.createElement(linked?'a':'div');
  e.className='ci ci-'+o.t;e.dataset.id=o.id;
  if(linked){e.href=safe(o.url);e.target='_blank';e.rel='noopener noreferrer'}
  if(o.t==='text'||o.t==='btn'){const tx=document.createElement('span');tx.className='tx';tx.textContent=o.text;e.append(tx)}
  if(o.t==='img'&&safe(o.src)){const im=new Image();im.src=o.src;im.alt=o.text||'';im.draggable=false;im.decoding='async';im.loading='lazy';e.append(im)}
  if(o.t==='video'&&safe(o.src)){const v=document.createElement('video');window.fzSetVideoSrc(v,o.src);v.controls=!editing;v.playsInline=true;v.preload='metadata';if(o.text)v.setAttribute('aria-label',o.text);e.append(v)}
  place(e,o,i);return e;
}

const fit=()=>{const b=[...layer.children].reduce((m,e)=>Math.max(m,e.offsetTop+e.offsetHeight),0),ex=editing?400:0;layer.style.height=(b?b+ex:0)+'px';document.body.style.minHeight=b?b+40+ex+'px':''};
function render(){
  layer.textContent='';
  items().forEach((o,i)=>{if(o.hidden&&!editing)return;const e=mk(o,i);if(o.id===sel)e.classList.add('sel');if(o.hidden)e.classList.add('ve-ci-hidden');if(o.locked)e.classList.add('ve-locked');layer.append(e)});
  fit();tagExistingDomElements();buildLayersPanel();positionHandles();
}
window.renderCanvas=render;
const el=o=>layer.querySelector(`[data-id="${o.id}"]`);
function refresh(o){const e=el(o);if(!e)return;place(e,o,idx(o));const tx=e.querySelector('.tx');if(tx&&document.activeElement!==tx)tx.textContent=o.text;fit();buildLayersPanel();positionHandles();markDirty()}

function selectCanvas(id,shouldScroll=false){
  sel=id;domSel=null;positionHandles();layer.querySelectorAll('.ci').forEach(e=>e.classList.toggle('sel',e.dataset.id===id));
  tagExistingDomElements();buildInsp();buildLayersPanel();
  if(shouldScroll){const o=get(id),cvEl=o?el(o):null;if(cvEl)scrollToTargetElement(cvEl)}
}
function selectDom(key,shouldScroll=false){
  domSel=key;sel=null;positionHandles();layer.querySelectorAll('.ci').forEach(e=>e.classList.remove('sel'));
  tagExistingDomElements();buildInsp();buildLayersPanel();
  if(shouldScroll){const t=document.querySelector(`[data-ve-item="${CSS.escape(key)}"]`);if(t)scrollToTargetElement(t)}
}

function selectedElRect(){
  if(sel){const o=get(sel),e=o?el(o):null;return e?{rect:e.getBoundingClientRect(),kind:'canvas',obj:o,node:e}:null}
  if(domSel&&domSel!=='__page'){const e=document.querySelector(`[data-ve-item="${CSS.escape(domSel)}"]`);return e?{rect:e.getBoundingClientRect(),kind:'dom',node:e}:null}
  return null;
}
function isSelLocked(){
  if(sel)return Boolean(get(sel)?.locked);
  if(domSel)return Boolean(overrides()[domSel]?.locked);
  return true;
}
function positionHandles(){
  const info=editing?selectedElRect():null;
  if(!info||isSelLocked()||(!info.rect.width&&!info.rect.height)){handles.hidden=true;return}
  handles.hidden=false;
  const r=info.rect;
  handles.style.left=r.left+'px';handles.style.top=r.top+'px';
  handles.style.width=r.width+'px';handles.style.height=r.height+'px';
}
addEventListener('scroll',()=>{if(editing)positionHandles()},{passive:true});
addEventListener('resize',()=>{if(editing)positionHandles()});
handles.addEventListener('pointerdown',e=>{
  const isMove=e.target.closest('.ve-move-handle'),isResize=e.target.closest('.ve-resize-handle');
  if(!isMove&&!isResize)return;
  e.preventDefault();e.stopPropagation();
  const info=selectedElRect();if(!info||isSelLocked())return;
  snap();
  const sx=e.clientX,sy=e.clientY,k=K(),r0=info.rect;
  const o=info.kind==='canvas'?info.obj:null;
  const ov=info.kind==='dom'?(overrides()[domSel]||(overrides()[domSel]={dx:0,dy:0,hidden:false})):null;
  const start=o?{x:o.x,y:o.y,w:o.w,h:o.h,fs:o.fs}:{dx:ov.dx||0,dy:ov.dy||0,scale:ov.scale||1};
  const startDist=Math.max(20,Math.hypot(sx-r0.left,sy-r0.top));
  const g=v=>Math.round(v/GRID)*GRID;
  const mv=m=>{
    const dx=m.clientX-sx,dy=m.clientY-sy;
    if(isMove){
      if(o){o.x=g(start.x+dx/k);o.y=Math.max(0,g(start.y+dy/k));place(info.node,o,idx(o));fit()}
      else{ov.dx=Math.max(-1200,Math.min(1200,start.dx+g(dx)));ov.dy=Math.max(-1200,Math.min(1200,start.dy+g(dy)));applySingleDomOverride(info.node,domSel,info.node.tagName==='A')}
    }else{
      if(o){
        const ratio=Math.max(.15,(start.w+dx/k)/start.w);
        o.w=Math.max(24,Math.round(start.w*ratio));
        if(o.t==='text'){o.fs=Math.max(8,Math.min(200,Math.round(start.fs*ratio)))}
        else o.h=Math.max(24,Math.round(start.h*ratio));
        place(info.node,o,idx(o));fit();
      }else{
        const dist=Math.max(20,Math.hypot(m.clientX-r0.left,m.clientY-r0.top));
        ov.scale=Math.max(.3,Math.min(3,Math.round(start.scale*(dist/startDist)*100)/100));
        applySingleDomOverride(info.node,domSel,info.node.tagName==='A');
      }
    }
    positionHandles();markDirty();
  };
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);buildInsp();positionHandles()};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
});

function buildInsp(){
  ins.textContent='';
  if(!editing){ins.hidden=true;return}
  const row=(l,i)=>{const d=document.createElement('label');d.append(l,i);ins.append(d);return i};
  const inp=(type,val,fn,a={})=>{
    const i=document.createElement(type==='area'?'textarea':type==='shape'?'select':'input');
    if(type==='shape')[['rect','Rettangolo'],['circle','Cerchio']].forEach(([v,t])=>i.add(new Option(t,v)));
    else if(type!=='area')i.type=type;
    Object.assign(i,a);i.value=val;return i;
  };
  const addHead=txt=>{const t=document.createElement('div');t.className='ve-tag';t.style.cursor='grab';t.title='Trascina ispettore · Doppio clic per ripristinare';t.textContent=txt;makePanelDraggable(ins,t,'ve-ins');ins.append(t)};

  if(domSel==='__page'){
    ins.hidden=false;applySavedPanelPos('ve-ins');addHead('⋮⋮ Sfondo pagina');
    const bg=siteSettings.pageBg=window.cleanPageBg?window.cleanPageBg(siteSettings.pageBg):(siteSettings.pageBg||{});
    const bindBg=(i,fn)=>{i.oninput=()=>{fn(i.value);applySiteSettings();markDirty()};return i};
    const modeSel=document.createElement('select');
    [['none','Predefinito (colore tema)'],['color','Colore pieno'],['gradient','Gradiente'],['image','Immagine']].forEach(([v,t])=>modeSel.add(new Option(t,v)));
    modeSel.value=bg.mode||'none';
    modeSel.onchange=()=>{snap();bg.mode=modeSel.value;applySiteSettings();buildInsp();markDirty()};
    row('Tipo di sfondo',modeSel);
    if(bg.mode==='color'||bg.mode==='gradient'||bg.mode==='image')
      row('Colore sfondo',bindBg(inp('color',bg.color||'#121110',()=>{}),v=>bg.color=v));
    if(bg.mode==='gradient'){
      row('Secondo colore',bindBg(inp('color',bg.color2||'#2a2118',()=>{}),v=>bg.color2=v));
      row('Angolo gradiente (°)',bindBg(inp('range',bg.angle??160,()=>{},{min:0,max:360}),v=>bg.angle=+v));
    }
    if(bg.mode==='image'){
      row('URL immagine di sfondo',bindBg(inp('url',bg.imageUrl||'',()=>{},{placeholder:'https://…'}),v=>bg.imageUrl=safe(v)));
      const up=document.createElement('div');up.className='acts';
      const upBtn=document.createElement('button');upBtn.type='button';upBtn.className='ve-b';upBtn.textContent='Carica immagine…';
      upBtn.onclick=async()=>{const f=await new Promise(res=>{const fi=document.createElement('input');fi.type='file';fi.accept='image/jpeg,image/png,image/webp,image/gif';fi.onchange=()=>res(fi.files[0]||null);fi.click()});
        if(!f)return;try{msg('Caricamento…');const {src}=await uploadImage(f);snap();bg.imageUrl=src;applySiteSettings();buildInsp();markDirty();msg('Sfondo aggiornato')}catch(err){msg(err.message||'Errore di caricamento')}};
      up.append(upBtn);ins.append(up);
      const sizeSel=document.createElement('select');
      [['cover','Riempi schermo (cover)'],['contain','Intera, senza tagli (contain)']].forEach(([v,t])=>sizeSel.add(new Option(t,v)));
      sizeSel.value=bg.size||'cover';
      sizeSel.onchange=()=>{snap();bg.size=sizeSel.value;applySiteSettings();markDirty()};
      row('Adattamento immagine',sizeSel);
      row('Velo scuro sopra immagine',bindBg(inp('range',bg.overlay??.35,()=>{},{min:0,max:.92,step:.01}),v=>bg.overlay=+v));
      const fx=document.createElement('label');const fxIn=document.createElement('input');fxIn.type='checkbox';fxIn.checked=Boolean(bg.fixed);
      fxIn.onchange=()=>{snap();bg.fixed=fxIn.checked;applySiteSettings();markDirty()};
      fx.append(fxIn,' Sfondo fisso durante lo scorrimento');ins.append(fx);
    }attachPanelResizer(ins,'ve-ins');return;
  }

  if(domSel){
    const targetEl=document.querySelector(`[data-ve-item="${CSS.escape(domSel)}"]`);if(!targetEl){ins.hidden=true;return}
    ins.hidden=false;applySavedPanelPos('ve-ins');
    const found=DOM_TARGETS.find(t=>t.key===domSel);addHead('⋮⋮ Elemento: '+(found?found.label:domSel));
    const ov=overrides()[domSel]||(overrides()[domSel]={dx:0,dy:0,hidden:false});
    const bind=(i,fn)=>{i.oninput=()=>{fn(i.value);tagExistingDomElements();buildLayersPanel();markDirty()};return i};
    if(domSel==='heroWords'){
      row('Parola fissa',bind(inp('text',siteSettings.heroPrefix||'Disegno',()=>{}),v=>{siteSettings.heroPrefix=v;window.fzSyncHeroWords?.()}));
      row('Parole in movimento (separate da virgola)',bind(inp('area',siteSettings.heroWords||'',()=>{},{rows:3}),v=>{siteSettings.heroWords=v;window.fzSyncHeroWords?.()}));
    }
    const isMedia=domSel.startsWith('workCard_')||domSel.startsWith('floatCard_')||domSel.startsWith('fanCard_')||domSel.startsWith('featItem_')||domSel==='heroFan'||domSel==='heroWords'||domSel.startsWith('panel')||domSel.startsWith('catSection_')||domSel.startsWith('blockSection_');
    if(!isMedia)row('Testo',bind(inp('area',ov.text!==undefined?ov.text:targetEl.textContent,()=>{},{rows:3}),v=>{ov.text=v;syncSettingFromDom(domSel,v)}));
    if(targetEl.tagName==='A'||found?.isLink)row('Link / Email',bind(inp('text',ov.href!==undefined?ov.href:(targetEl.getAttribute('href')||''),()=>{},{placeholder:'https://... oppure mailto:...'}),v=>{ov.href=v;syncSettingFromDom(domSel,v)}));
    row('Dimensione testo (px)',bind(inp('number',ov.fs||Math.round(parseFloat(getComputedStyle(targetEl).fontSize)||16),()=>{},{min:8,max:240}),v=>{ov.fs=num(v,0,8,240)}));
    row('Colore testo',bind(inp('color',ov.c||'#e8e2d8',()=>{}),v=>{ov.c=v}));
    /* Stile pannello/elemento (dal Laboratorio): sfondo, bordi, spaziatura, scala */
    const bgRow=document.createElement('div');bgRow.className='ve-xy';
    const bgLbl=document.createElement('label');bgLbl.append('Colore sfondo',bind(inp('color',ov.bg||'#1c1a18',()=>{}),v=>{ov.bg=v}));
    const bgClear=document.createElement('button');bgClear.type='button';bgClear.className='ve-b';bgClear.textContent='Nessuno sfondo';
    bgClear.onclick=()=>{snap();ov.bg='';tagExistingDomElements();buildInsp();markDirty()};
    bgRow.append(bgLbl,bgClear);ins.append(bgRow);
    row('Opacità sfondo',bind(inp('range',ov.bgAlpha===undefined?1:ov.bgAlpha,()=>{},{min:0,max:1,step:.01}),v=>{ov.bgAlpha=+v;if(!ov.bg)ov.bg='#1c1a18'}));
    const stRow=document.createElement('div');stRow.className='ve-xy';
    const radLbl=document.createElement('label');radLbl.append('Angoli arrotondati (px)',bind(inp('number',ov.rad??0,()=>{},{min:0,max:120}),v=>{ov.rad=num(v,0,0,120)}));
    const padLbl=document.createElement('label');padLbl.append('Spaziatura interna (px)',bind(inp('number',ov.pad??0,()=>{},{min:0,max:160}),v=>{ov.pad=num(v,0,0,160)}));
    stRow.append(radLbl,padLbl);ins.append(stRow);
    const bdRow=document.createElement('div');bdRow.className='ve-xy';
    const bdCLbl=document.createElement('label');bdCLbl.append('Colore bordo',bind(inp('color',ov.borderC||'#c8a24a',()=>{}),v=>{ov.borderC=v;if(!ov.borderW)ov.borderW=1}));
    const bdWLbl=document.createElement('label');bdWLbl.append('Spessore bordo (px)',bind(inp('number',ov.borderW??0,()=>{},{min:0,max:24}),v=>{ov.borderW=num(v,0,0,24)}));
    bdRow.append(bdCLbl,bdWLbl);ins.append(bdRow);
    row('Opacità elemento',bind(inp('range',ov.op===undefined?1:ov.op,()=>{},{min:.05,max:1,step:.01}),v=>{ov.op=+v}));
    row('Scala elemento',bind(inp('range',ov.scale||1,()=>{},{min:.3,max:3,step:.01}),v=>{ov.scale=+v}));
    const xy=document.createElement('div');xy.className='ve-xy';
    const ldx=document.createElement('label');ldx.append('Sposta X',bind(inp('number',Math.round(ov.dx||0),()=>{}),v=>{ov.dx=num(v,0,-1200,1200)}));
    const ldy=document.createElement('label');ldy.append('Sposta Y',bind(inp('number',Math.round(ov.dy||0),()=>{}),v=>{ov.dy=num(v,0,-1200,1200)}));
    xy.append(ldx,ldy);ins.append(xy);
    const zInp=bind(inp('number',ov.zIndex??'',()=>{},{min:-50,max:200,placeholder:'Auto'}),v=>{ov.zIndex=v===''?undefined:num(v,0,-50,200)});
    row('Priorità sovrapposizione (z-index)',zInp);
    const a=document.createElement('div');a.className='acts';
    [['Vai all’elemento',()=>scrollToTargetElement(targetEl)],['Sopra',()=>moveStackEntry({kind:'dom',key:domSel},-1)],['Sotto',()=>moveStackEntry({kind:'dom',key:domSel},1)],['Centra X',()=>{snap();ov.dx=0;tagExistingDomElements();buildInsp();markDirty()}],[ov.hidden?'Mostra':'Nascondi',()=>{snap();ov.hidden=!ov.hidden;tagExistingDomElements();buildInsp();buildLayersPanel();markDirty()}],[ov.locked?'Sblocca':'Blocca',()=>{snap();ov.locked=!ov.locked;tagExistingDomElements();buildInsp();buildLayersPanel();markDirty()}],['Ripristina',()=>{snap();delete overrides()[domSel];tagExistingDomElements();buildInsp();buildLayersPanel();markDirty()}]].forEach(([t,fn])=>{const b=document.createElement('button');b.type='button';b.className='ve-b';b.textContent=t;b.onclick=fn;a.append(b)});
    ins.append(a);attachPanelResizer(ins,'ve-ins');return;
  }

  const o=get(sel);ins.hidden=!o;if(!o)return;
  applySavedPanelPos('ve-ins');addHead('⋮⋮ Elemento libero');
  const bindCv=(i,fn)=>{i.oninput=()=>{fn(i.value);refresh(o)};return i};
  const xy=document.createElement('div');xy.className='ve-xy';
  [['X',o.x,v=>o.x=num(v,o.x,-2000,4000)],['Y',o.y,v=>o.y=num(v,o.y,0,20000)],['Larghezza',o.w,v=>o.w=num(v,o.w,16,4000)],['Altezza',o.h,v=>o.h=num(v,o.h,16,4000)]].forEach(([l,val,fn])=>{const lb=document.createElement('label');lb.append(l,bindCv(inp('number',Math.round(val),()=>{}),fn));xy.append(lb)});
  ins.append(xy);
  if(o.t==='text'||o.t==='btn'){row('Testo',bindCv(inp('area',o.text,()=>{}),v=>o.text=v));row('Dimensione testo',bindCv(inp('range',o.fs,()=>{}),v=>o.fs=+v));row('Colore testo',bindCv(inp('color',o.c,()=>{}),v=>o.c=v))}
  if(o.t==='img')row('URL immagine',bindCv(inp('url',o.src,()=>{}),v=>o.src=safe(v)));
  if(o.t==='video')row('URL video (MP4/WebM/OGG)',bindCv(inp('url',o.src,()=>{}),v=>o.src=safe(v)));
  if(o.t==='img'||o.t==='video')row(o.t==='img'?'Didascalia / Alt':'Etichetta / Titolo',bindCv(inp('text',o.text,()=>{}),v=>o.text=v));
  if(o.t==='shape'||o.t==='btn')row('Colore sfondo',bindCv(inp('color',o.bg,()=>{}),v=>o.bg=v));
  if(o.t==='shape')row('Forma',bindCv(inp('shape',o.shape,()=>{}),v=>o.shape=v));
  if(o.t!=='text')row('Angoli arrotondati',bindCv(inp('range',o.rad,()=>{}),v=>o.rad=+v));
  if(o.t==='btn')row('Link (https://…)',bindCv(inp('url',o.url,()=>{}),v=>o.url=v));
  row('Rotazione',bindCv(inp('range',o.r,()=>{}),v=>o.r=+v));
  row('Opacità',bindCv(inp('range',o.o,()=>{}),v=>o.o=+v));
  const a=document.createElement('div');a.className='acts';
  [['Vai all’elemento',()=>{const cvEl=el(o);if(cvEl)scrollToTargetElement(cvEl)}],['Centra X',()=>{o.x=Math.round((W-o.w)/2);render();buildInsp()}],['Duplica',()=>{const c={...o,id:uid(),x:o.x+24,y:o.y+24};items().push(c);sel=c.id;render();buildInsp()}],['Sopra',()=>{const l=items(),i=idx(o);if(i<l.length-1){[l[i],l[i+1]]=[l[i+1],l[i]];render()}}],['Sotto',()=>{const l=items(),i=idx(o);if(i>0){[l[i],l[i-1]]=[l[i-1],l[i]];render()}}],[o.hidden?'Mostra':'Nascondi',()=>{o.hidden=!o.hidden;render();buildInsp();buildLayersPanel()}],[o.locked?'Sblocca':'Blocca',()=>{o.locked=!o.locked;render();buildInsp();buildLayersPanel()}],['Elimina',()=>{items().splice(idx(o),1);sel=null;render();buildInsp()}]].forEach(([t,fn])=>{const b=document.createElement('button');b.type='button';b.className='ve-b';b.textContent=t;b.onclick=()=>{snap();fn();markDirty()};a.append(b)});
  ins.append(a);attachPanelResizer(ins,'ve-ins');
}

ins.addEventListener('focusin',snap);ins.addEventListener('pointerdown',snap);

function add(t,x={}){snap();const o=window.cleanCanvas([{t,x:W/2-160+Math.round(Math.random()*60),y:Math.round(scrollY/K())+180,...DEF[t],...x}])[0];items().push(o);selectCanvas(o.id);markDirty()}
async function addImg(f,at){
  if(!supabaseClient){msg('Supabase non configurato');return}
  try{msg('Caricamento…');const {src}=await uploadImage(f);const im=new Image();im.onload=()=>{const w=Math.min(420,im.naturalWidth);add('img',{src,w,h:Math.round(w*im.naturalHeight/im.naturalWidth),...at});msg('Immagine aggiunta')};im.src=src}
  catch(e){msg(e.message||'Errore di caricamento')}
}
async function addVideo(f,at){
  if(!supabaseClient){msg('Supabase non configurato');return}
  try{msg('Caricamento video…');const {src}=await uploadMediaFile(f);add('video',{src,text:f.name.replace(/\.[^.]+$/,''),w:420,h:240,...at});msg('Video aggiunto')}
  catch(e){msg(e.message||'Errore caricamento video')}
}
file.onchange=()=>{if(file.files[0])addImg(file.files[0]);file.value=''};
videoFile.onchange=()=>{if(videoFile.files[0])addVideo(videoFile.files[0]);videoFile.value=''};
document.addEventListener('dragover',e=>{if(editing)e.preventDefault()});
document.addEventListener('drop',e=>{
  if(!editing)return;const f=e.dataTransfer?.files?.[0];if(!f)return;e.preventDefault();
  const pos={x:Math.round(e.clientX/K()-180),y:Math.round((e.clientY+scrollY)/K()-100)};
  f.type.startsWith('video/')?addVideo(f,pos):addImg(f,pos);
});

layer.onpointerdown=ev=>{
  if(!editing)return;const e=ev.target.closest('.ci');if(!e)return;
  const o=get(e.dataset.id);if(!o)return;
  if(sel!==o.id)selectCanvas(o.id);
  if(o.locked)msg('Elemento bloccato');
  /* Spostamento solo con la maniglia ✥ (anti tocchi accidentali) */
};

layer.ondblclick=ev=>{
  if(!editing)return;const tx=ev.target.closest('.tx');if(!tx)return;
  const o=get(tx.parentNode.dataset.id);if(o?.locked){msg('Elemento bloccato');return}snap();
  tx.contentEditable='true';tx.focus();getSelection().selectAllChildren(tx);
  tx.onblur=()=>{tx.contentEditable='false';o.text=tx.innerText.replace(/\n$/,'');buildLayersPanel();markDirty();buildInsp()};
  tx.onkeydown=k=>{if(k.key==='Escape')tx.blur();k.stopPropagation()};
};

document.addEventListener('pointerdown',e=>{
  if(!editing||e.target.closest('#ve-dock,#ve-ins,#ve-layers,#cv,#manager,#ve-handles'))return;
  const domTarget=e.target.closest('[data-ve-item]');
  if(domTarget){
    const key=domTarget.dataset.veItem;selectDom(key);
    if(overrides()[key]?.locked)msg('Elemento bloccato');
    /* Spostamento solo con la maniglia ✥ (anti tocchi accidentali) */
    if(domTarget.tagName==='A')e.preventDefault();return;
  }
  if(!e.target.closest('.ci')){sel=null;domSel=null;layer.querySelectorAll('.ci').forEach(x=>x.classList.remove('sel'));tagExistingDomElements();buildInsp();buildLayersPanel();positionHandles()}
});

document.addEventListener('click',e=>{
  if(!editing||e.target.closest('#ve-dock,#ve-ins,#ve-layers,#cv,#manager,#ve-handles'))return;
  const dt=e.target.closest('[data-ve-item]');
  if(dt){if(dt.tagName==='A')e.preventDefault();e.stopPropagation();selectDom(dt.dataset.veItem)}
},true);

document.addEventListener('keydown',e=>{
  if(!editing||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==='z'){e.preventDefault();doUndo();return}
  if(domSel){
    const ov=overrides()[domSel]||(overrides()[domSel]={dx:0,dy:0,hidden:false}),tEl=document.querySelector(`[data-ve-item="${CSS.escape(domSel)}"]`);
    if(e.key.startsWith('Arrow')){e.preventDefault();if(ov.locked){msg('Elemento bloccato');return}const s=e.shiftKey?GRID:1;snap();if(e.key==='ArrowLeft')ov.dx=(ov.dx||0)-s;if(e.key==='ArrowRight')ov.dx=(ov.dx||0)+s;if(e.key==='ArrowUp')ov.dy=(ov.dy||0)-s;if(e.key==='ArrowDown')ov.dy=(ov.dy||0)+s;applySingleDomOverride(tEl,domSel,tEl?.tagName==='A');buildInsp();markDirty();return}
  }
  const o=get(sel);if(!o)return;
  if(o.locked&&(e.key.startsWith('Arrow')||e.key==='Delete'||e.key==='Backspace')){msg('Elemento bloccato');return}
  if(e.key==='Delete'||e.key==='Backspace'){snap();items().splice(idx(o),1);sel=null;render();buildInsp();markDirty()}
  else if(mod&&e.key.toLowerCase()==='d'){e.preventDefault();snap();const c={...o,id:uid(),x:o.x+24,y:o.y+24};items().push(c);selectCanvas(c.id);markDirty()}
  else if(e.key.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?GRID:1;snap();if(e.key==='ArrowLeft')o.x-=s;if(e.key==='ArrowRight')o.x+=s;if(e.key==='ArrowUp')o.y=Math.max(0,o.y-s);if(e.key==='ArrowDown')o.y+=s;refresh(o)}
});

function doUndo(){
  if(!undo.length){msg('Niente da annullare');return}
  const prev=JSON.parse(undo.pop());siteSettings.canvas=prev.c||[];siteSettings.domOverrides=prev.d||{};if(prev.p)siteSettings.pageBg=prev.p;if(prev.h){siteSettings.heroPrefix=prev.h.heroPrefix;siteSettings.heroWords=prev.h.heroWords}applySiteSettings();
  sel=null;domSel=null;render();buildInsp();markDirty();
}

async function save(){
  fzCacheSettings({...siteSettings});
  if(!supabaseClient){msg('Salvato in locale ✓');dirty=false;render();return}
  msg('Salvataggio…');
  siteSettings.canvas=window.cleanCanvas(items());siteSettings.domOverrides=window.cleanDomOverrides(overrides());if(window.cleanPageBg)siteSettings.pageBg=window.cleanPageBg(siteSettings.pageBg);
  if(window.fzPersistSettings){
    const ok=await window.fzPersistSettings({...siteSettings},'Salvato ✓');
    if(!ok){msg('Errore di salvataggio');return}
  }else{
    const {error}=await supabaseClient.from('site_settings').upsert({id:'site',settings:{...siteSettings}}).select().single();
    if(error){msg('Errore: '+error.message);return}
  }
  dirty=false;fzCacheSettings({...siteSettings});msg('Salvato ✓');render();
}

function enter(){
  if(!canEdit())return;
  closeManagerPanel();
  editing=true;undo=[];document.body.classList.add('ve');dock.hidden=false;tg.hidden=true;render();
  applySavedPanelPos('ve-dock');applySavedPanelPos('ve-layers');
  msg('');
}

async function exit(force){
  if(dirty&&!force&&!confirm('Uscire senza salvare le modifiche?'))return;
  editing=false;document.body.classList.remove('ve');dock.hidden=true;ins.hidden=true;layersPanel.hidden=true;handles.hidden=true;sel=null;domSel=null;
  tg.hidden=!canEdit();if(dirty){dirty=false;await loadSiteSettings()}render();
}

dock.onclick=e=>{
  const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
  if(a==='img')file.click();else if(a==='video')videoFile.click();
  else if(a==='logo')add('text',{text:'✦ FERNANZ',fs:26,w:240,h:50,c:'#c8a24a'});
  else if(a==='rect'||a==='circle')add('shape',{shape:a});
  else if(a==='pagebg'){sel=null;domSel='__page';layer.querySelectorAll('.ci').forEach(x=>x.classList.remove('sel'));tagExistingDomElements();buildInsp();buildLayersPanel()}
  else if(['text','btn'].includes(a))add(a);else if(a==='undo')doUndo();else if(a==='save')save();else if(a==='exit')exit();
};
tg.onclick=enter;
addEventListener('beforeunload',e=>{if(editing&&dirty){e.preventDefault();e.returnValue=''}});

const _apply=applySiteSettings;applySiteSettings=function(){_apply();render()};
const _acc=setEditorAccess;setEditorAccess=function(...a){_acc.apply(this,a);const ok=canEdit();if(!ok&&editing)exit(true);else if(!editing)tg.hidden=!ok};
window.__fzVeLoaded=true;tg.hidden=!canEdit();render();
})();
