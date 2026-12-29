import {ID,configuredScenes,sceneConfig,globalSettings,saveSceneConfig,saveGlobal} from './store.mjs';
import {toFront} from './windows.mjs';
import {find,labelOf,soundInfo,isPlaying,imageSrc} from './refs.mjs';
import {imageRect,IMAGE_POS} from './core/images.mjs';
import {pickSound} from './picker.mjs';
import {DEFAULT_MOTIFS} from './core/schema.mjs';
import {groupMotifs,moveMotif,moveGroup,deleteGroup} from './core/motif-groups.mjs';
import {E} from './core/ids.mjs';
import {previewPlace} from './core/geometry.mjs';
import {AMBIENTS} from './core/crossfade.mjs';
import {mix,applyMix,playRef,stopAudio,stopMusic,stopEffects,playEffect,setAmbient,quiesceNative,fadeSeconds} from './audio.mjs';
import {options,placeActors,castOf,resolveActors,resizeTokens,targetTokens,setOption,fitScreen,visibleBounds} from './figures.mjs';
import {L,enableRightDrag,closeOnOutside} from './ui.mjs';
import {toggleMarkersPanel,toggleMilestone,setClock} from './markers.mjs';
import {applySceneMood,scenePaused,pauseScene,pauseAll,setMoodMany,moodSummary,pauseMany,moodLabel,isVideoDoc} from './moods.mjs';
import {MOOD_NORMAL} from './core/schema.mjs';
import {readingVisible,displayedImages} from './core/toggle-state.mjs';
const MARK=`modules/${ID}/brand/MR_09_Monograma_Marfil_Transparente.png`;
let bar,queue=Promise.resolve(),queued=false,selectedId=null,applyPos=()=>{};
const activeGM=()=>game.user.isGM&&(!game.users.activeGM||game.users.activeGM.id===game.user.id);
const warn=k=>ui.notifications.warn(L(k));
const enqueue=fn=>(queue=queue.catch(()=>{}).then(fn));
function subject(){
 const list=configuredScenes();if(canvas?.scene&&list.some(x=>x.scene.id===canvas.scene.id))return canvas.scene;
 return list.find(x=>x.scene.id===selectedId)?.scene??list[0]?.scene??null;
}
const sceneById=id=>game.scenes.get(id);
const pressed=(s,v)=>`aria-pressed="${!!v}"`;
function btn(action,arg,text,icon,extra='',cls=''){return `<button type="button" class="mrd-btn ${cls}" data-mrd-action="${action}" data-mrd-arg="${E(arg)}" title="${E(text)}" ${extra}><i class="fa-solid fa-${icon}" aria-hidden="true"></i><span>${E(text)}</span></button>`;}
export async function dispatch(action,arg=''){
 if(!game.user.isGM)return false;
 const free=['variants','read','read-toggle','fit','recenter','compact','editor','tutorial','markers','handout','view','assign','default-motifs','size-target','hide','toggle-hidden','orient','videos','mood-target','mood','mood-video','motif-group-add','motif-group-rename','motif-group-del'];
 if(!free.includes(action)&&!activeGM()){warn('ActiveGM');return false;}
 arg=arg.replace(/(^|~)@(?=~|$)/g,'$1'+(subject()?.id??''));
 const scene=sceneById(arg.split('~')[0]);
 switch(action){
  case 'fit':fitScreen(true,true);return true;
  case 'hide':return toggleHidden(arg);
  case 'toggle-hidden':await game.settings.set(ID,'showHiddenScenes',!game.settings.get(ID,'showHiddenScenes'));refresh();return true;
  case 'orient':return toggleOrient();
  case 'recenter':await game.settings.set(ID,game.settings.get(ID,'orient')==='v'?'posV':'pos',null);applyPos();return true;
  case 'compact':await game.settings.set(ID,'compact',!game.settings.get(ID,'compact'));refresh();return true;
  case 'editor':game.modules.get(ID).api.openEditor(arg);return true;
  case 'variants':game.modules.get(ID).api.openVariants();return true;
  case 'tutorial':game.modules.get(ID).api.startTutorial();return true;
  case 'markers':toggleMarkersPanel();return true;
  case 'view':if(scene){selectedId=scene.id;await scene.view();refresh();}return true;
  case 'read':case 'read-toggle':{const d=find(sceneConfig(scene)?.reading,'journal',scene);if(!d)return warn('NoReading'),false;
   const doc=d.sheet||d.parent?.sheet?d:await fromUuid(d.uuid);if(!doc)return warn('NoReading'),false;const target=readingTarget(doc);if(!target?.sheet)return warn('NoReading'),false;
   if(action==='read-toggle'&&readingVisible(target.sheet,target.pageId)){await target.sheet.close();refresh();return true;}
   await target.sheet.render(true,target.pageId?{pageId:target.pageId}:{});refresh();return true;}
  case 'image':{const [,i,pos]=arg.split('~');return showImage(scene,Number(i),pos);}
  case 'image-toggle':{const [,i]=arg.split('~'),idx=Number(i);if(!scene||!sceneConfig(scene)?.images[idx])return false;
   if(displayedImages(scene,ID).has(idx)){await scene.deleteEmbeddedDocuments('Tile',imageTiles(scene,idx).map(t=>t.id));refresh();return true;}
   const ok=await showImage(scene,idx);refresh();return ok;}
  case 'image-hide':{const [,i]=arg.split('~');await scene?.deleteEmbeddedDocuments('Tile',imageTiles(scene,Number(i)).map(t=>t.id));return true;}
  case 'images-clear':await scene?.deleteEmbeddedDocuments('Tile',imageTiles(scene).map(t=>t.id));return true;
  case 'handout':{const idx=Number(arg.split('~')[1]),h=sceneConfig(scene)?.handouts[idx];if(h)await showHandout(h.ref,scene);return !!h;}
  case 'assign':return assign(arg);
  case 'size-target':await game.settings.set(ID,'sizeTarget',arg==='selected'?'selected':'all');refresh();return true;
  case 'default-motifs':{const have=new Set(globalSettings().motifs.map(m=>m.id));await saveGlobal({motifs:[...globalSettings().motifs,...DEFAULT_MOTIFS.filter(m=>!have.has(m[0])).map(([id,es,en,icon])=>({id,label:game.i18n.lang==='es'?es:en,icon,music:null}))]});refresh();return true;}
  case 'motif-group-add':case 'motif-group-rename':{const g=globalSettings(),cur=g.motifGroups.find(x=>x.id===arg);
   const label=await askName(L(cur?'MotifGroup.Rename':'MotifGroup.Add'),cur?.label??'');if(!label)return false;
   await saveGlobal({motifGroups:cur?g.motifGroups.map(x=>x===cur?{...x,label}:x):[...g.motifGroups,{id:'g'+Date.now().toString(36),label}]});refresh();return true;}
  case 'motif-group-del':{const g=globalSettings(),d=deleteGroup(g,arg);await saveGlobal({motifs:d.motifs,motifGroups:d.motifGroups});refresh();return true;}
  case 'mood-target':await game.settings.set(ID,'moodTarget',arg==='all'?'all':'selected');refresh();return true;
  case 'mood':{const id=arg.split('~')[1],tk=targetTokens(scene,moodTarget());if(!tk.length)return warn('SizeNoSel'),false;
   if(!await setMoodMany(scene,tk,id))ui.notifications.info(L('MoodNone'));refresh();return true;}
  case 'mood-video':{const p=arg.split('~')[1]==='pause';if(moodTarget()==='all')await pauseScene(scene,p);
   else{const tk=targetTokens(scene,'selected').filter(isVideoDoc);if(!tk.length)return warn('Video.NoneSel'),false;await pauseMany(scene,tk,p);}
   refresh();return true;}
  case 'videos':{const [,k]=arg.split('~');await (k==='all'?pauseAll():pauseScene(scene));refresh();return true;}
  case 'marker':await toggleMilestone(arg);return true;
  case 'clock':{const [id,i]=arg.split('~');await setClock(id,Number(i));return true;}
 }
 return enqueue(async()=>{
  if(!activeGM())return false;const cfg=sceneConfig(scene),g=globalSettings();
  switch(action){
   case 'activate':{if(!scene)return false;activating.add(scene.id);
    try{await scene.activate();}finally{setTimeout(()=>activating.delete(scene.id),1500);}
    await applySceneMood(scene);
    Hooks.callAll('mrDireccion.sceneChanged',scene,cfg);
    if(cfg?.music){await quiesceNative(scene);if(await playRef(cfg.music,scene)){setTimeout(()=>quiesceNative(scene).catch(()=>{}),700);}else if(!soundInfo(cfg.music,scene))warn('NoSound');}
    if(cfg?.ambient)await setAmbient(scene,cfg.ambient);break;}
   case 'music':if(!(cfg?.music&&await playRef(cfg.music,scene))&&!soundInfo(cfg?.music,scene))warn('NoSound');break;
   case 'music-toggle':if(!cfg?.music||!soundInfo(cfg.music,scene))return warn('NoSound'),false;
    if(isPlaying(cfg.music,'music',scene))await stopMusic();else if(!await playRef(cfg.music,scene))return false;break;
   case 'motif':{const [id]=arg.split('~'),m=g.motifs.find(x=>x.id===id);const sc=sceneById(arg.split('~')[1]);
    if(!m||!soundInfo(m.music))return warn('NoSound'),false;
    if(isPlaying(m.music,'music')){const back=sc&&sceneConfig(sc)?.music;if(back&&soundInfo(back,sc)&&soundInfo(back,sc).path!==soundInfo(m.music,sc)?.path)await playRef(back,sc);else await stopMusic();}
    else await playRef(m.music,sc);
    Hooks.callAll('mrDireccion.motif',m.id,sc);break;}
   case 'effect':{const [k,i]=arg.split('~');const item=k==='g'?g.effects.find(e=>e.id===i):sceneConfig(scene)?.cues[Number(i)];if(!(item&&await playEffect(item.sound,scene))&&!soundInfo(item?.sound,scene))warn('NoSound');break;}
   case 'quiet':await applyMix(mix().level,!mix().quiet);break;
   case 'level':case 'music-level':await applyMix(Number(arg),mix().quiet);break;
   case 'master-level':await applyMix(mix().level,mix().quiet,{masterLevel:Number(arg)});break;
   case 'fx-level':await applyMix(mix().level,mix().quiet,{fxLevel:Number(arg)});break;
   case 'ambient':{const [,key]=arg.split('~');if(scene&&AMBIENTS[key])await setAmbient(scene,key);break;}
   case 'stop':await stopAudio();break;
   case 'stop-effects':await stopEffects();break;
   case 'figures':{if(!cfg?.figures.length)return warn('NoFigures'),false;const cast=await castOf(scene);if(!cast.length)return warn('NoActors'),false;const n=await placeActors(scene,cast);if(!n)ui.notifications.info(L('AlreadyPlaced'));else await applySceneMood(scene);break;}
   case 'figure':{const [a]=await resolveActors([cfg?.figures[Number(arg.split('~')[1])]?.ref].filter(Boolean));if(!a)return warn('NoActors'),false;if(!await placeActors(scene,[a]))ui.notifications.info(L('AlreadyPlaced'));else await applySceneMood(scene);break;}
   case 'presentation':{const [k,v]=arg.split('~');await setOption(k,k==='tokenPixels'?Number(v):v==='true');break;}
   case 'resize':case 'resize-selected':await resizeTokens(scene,action==='resize-selected'?'selected':sizeTarget(),options().tokenPixels);break;
   default:return false;
  }
  refresh();return true;
 });
}
const sizeTarget=()=>game.settings.get(ID,'sizeTarget')==='selected'?'selected':'all';
const moodTarget=()=>game.settings.get(ID,'moodTarget')==='all'?'all':'selected';
const sizeMax=()=>Math.min(4000,Math.max(100,Number(game.settings.get(ID,'sizeMax'))||900));
const activating=new Set();
/** Asignación rápida: elige un sonido y lo guarda donde corresponda (música de escena, motivo, efecto de escena o efecto global). */
async function assign(arg){
 const [kind,a,b]=arg.split('~'),g=globalSettings();
 const scene=kind==='motif'||kind==='geffect'?null:sceneById(a);
 const title=L('Pick.Title_'+kind,{n:kind==='motif'?g.motifs.find(m=>m.id===a)?.label??a:''});
 const ref=await pickSound({title});if(!ref)return false;
 if(kind==='music'){const cfg=structuredClone(sceneConfig(scene));cfg.music=ref;await saveSceneConfig(scene,cfg);}
 else if(kind==='cue'){const cfg=structuredClone(sceneConfig(scene));if(b==='new')cfg.cues.push({label:'',icon:'wave-square',sound:ref});else cfg.cues[Number(b)].sound=ref;await saveSceneConfig(scene,cfg);}
 else if(kind==='motif')await saveGlobal({motifs:g.motifs.map(m=>m.id===a?{...m,music:ref}:m)});
 else if(kind==='geffect')await saveGlobal({effects:g.effects.map(e=>e.id===a?{...e,sound:ref}:e)});
 else return false;
 ui.notifications.info(L('Assigned'));refresh();return true;
}
function readingTarget(doc){
 if(!doc)return null;
 const page=doc.documentName==='JournalEntryPage'?doc:null,j=page?page.parent:doc;
 return {sheet:j?.sheet,pageId:page?.id??null};
}
/** Actual client-side state, not a local toggle flag: manual closing, page navigation and tile deletion are reflected. */
export function presentationState(scene=subject()){
 const cfg=sceneConfig(scene),target=readingTarget(find(cfg?.reading,'journal',scene));
 return {reading:readingVisible(target?.sheet,target?.pageId),images:[...displayedImages(scene,ID)],music:isPlaying(cfg?.music,'music',scene)};
}
/** Baldosas que ha puesto el módulo para las imágenes de la escena (todas o la de un índice). */
const imageTiles=(scene,i=null)=>scene?scene.tiles.filter(t=>{const v=t.flags?.[ID]?.image;return v!==undefined&&(i===null||v===i);}):[];
/** Pone (o mueve) una imagen de la escena como baldosa en el centro o en un cuadrante de lo que se ve; todos la ven y el GM la estira por las esquinas. */
async function showImage(scene,i,pos){
 const im=sceneConfig(scene)?.images[i];if(!im)return false;
 const src=await imageSrc(im.ref,scene);if(!src)return warn('NoImage'),false;
 let ratio=16/9;try{const img=new Image();img.src=src;await img.decode();ratio=img.naturalWidth/img.naturalHeight;}catch(e){console.warn(`${ID} | imagen`,e);}
 const b=visibleBounds(scene)??{x:0,y:0,width:scene.width,height:scene.height},d=scene.dimensions,r=imageRect(ratio,b,IMAGE_POS.includes(pos)?pos:im.pos);
 const data={texture:{src},x:r.x+(d?.sceneX??0),y:r.y+(d?.sceneY??0),width:r.width,height:r.height,elevation:1,hidden:false,flags:{[ID]:{image:i}}};
 const [old]=imageTiles(scene,i);
 const doc=old?(await old.update(data),old):(await scene.createEmbeddedDocuments('Tile',[data]))[0];
 // En la escena que se está viendo, la baldosa queda seleccionada para estirarla por las esquinas al momento.
 if(canvas?.scene?.id===scene.id&&doc?.object){canvas.tiles?.activate();doc.object.control({releaseOthers:true});}
 return true;
}
async function showHandout(ref,scene){
 let d=find(ref,'journal',scene)??find(ref,'actor',scene);
 if(d&&!d.sheet&&!d.parent?.sheet&&d.uuid)d=await fromUuid(d.uuid).catch(()=>null);
 if(d){const j=d.documentName==='JournalEntryPage'?d.parent:d;return j.show?.(undefined,true)??j.sheet.render(true);}
 const src=ref.src;if(!src)return warn('NoHandout');
 const pop=new foundry.applications.apps.ImagePopout({src,window:{title:labelOf(ref,'journal')||src}});await pop.render({force:true});pop.shareImage?.();
}
export function refresh(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;render();});}
/* ---- escenas ocultas: carpetas o escenas que se quitan del menú mientras no hacen falta (ajuste de mundo) ---- */
const hiddenSet=()=>{const h=game.settings.get(ID,'hidden')??{};return {scenes:new Set(h.scenes??[]),folders:new Set(h.folders??[])};};
const folderIds=s=>{const f=s.folder;return f?[f.id,...(f.ancestors??[]).map(a=>a.id)]:[];};
const isHidden=(s,h=hiddenSet())=>h.scenes.has(s.id)||folderIds(s).some(id=>h.folders.has(id));
async function toggleHidden(arg){
 const [kind,id]=arg.split('~'),h=hiddenSet(),set=kind==='folder'?h.folders:h.scenes;
 if(set.has(id))set.delete(id);else set.add(id);
 await game.settings.set(ID,'hidden',{scenes:[...h.scenes],folders:[...h.folders]});refresh();return true;
}
let openGroups=new Set(),openImgGroups=new Set(),filterText='';
/** Menú de escenas: agrupado por carpeta (la carpeta de la escena actual, resaltada y abierta), con buscador y con opción de ocultar escenas o carpetas. */
function sceneMenu(list,sel){
 const hid=hiddenSet(),showHid=!!game.settings.get(ID,'showHiddenScenes');
 const hideBtn=(kind,id,off)=>`<button type="button" class="mrd-hide" data-mrd-action="hide" data-mrd-arg="${kind}~${id}" title="${E(L(off?'Unhide':'Hide'))}" aria-label="${E(L(off?'Unhide':'Hide'))}"><i class="fa-solid fa-eye${off?'':'-slash'}" aria-hidden="true"></i></button>`;
 const item=s=>{const off=isHidden(s,hid);return `<div class="mrd-scene-row ${off?'is-hidden':''}"><button type="button" role="option" class="mrd-scene-item ${s.id===sel.id?'is-current':''}" aria-selected="${s.id===sel.id}" data-mrd-action="view" data-mrd-arg="${s.id}" data-thumb="${E(sceneConfig(s)?.thumb||s.thumb||s.background?.src||'')}">${E(s.name)}</button>${hideBtn('scene',s.id,off)}</div>`;};
 const visible=list.filter(x=>x.scene.id===sel.id||showHid||!isHidden(x.scene,hid));
 const hiddenCount=list.filter(x=>isHidden(x.scene,hid)).length;
 // Árbol de carpetas de escenas de Foundry: cada carpeta es un grupo plegable (la de primer nivel, como un acto) con sus escenas y sus subcarpetas.
 const nodes=new Map(),node=f=>{const k=f?.id??'';if(!nodes.has(k))nodes.set(k,{f,scenes:[],kids:new Map(),n:0});return nodes.get(k);};
 for(const {scene:s} of visible){let f=s.folder,child=null;node(f).scenes.push(s);
  for(let c=f;c;c=c.folder){const nd=node(c);nd.n++;if(child)nd.kids.set(child.id,child);child=c;}
  if(child)node(null).kids.set(child.id,child);}
 const groups=nodes;
 const kids=nd=>[...nd.kids.values()].sort((a,b)=>(a.sort??0)-(b.sort??0)||a.name.localeCompare(b.name));
 const group=(f,depth)=>{const nd=nodes.get(f.id),here=folderIds(sel).includes(f.id),off=hid.folders.has(f.id);
  return `<details class="mrd-scene-group ${depth?'':'is-act'} ${here?'is-current':''} ${off?'is-hidden':''}" data-folder="${E(f.id)}" ${here||openGroups.has(f.id)?'open':''}><summary><span>${E(f.name)}</span><small>${nd.n}</small>${hideBtn('folder',f.id,off)}</summary>${nd.scenes.map(item).join('')}${kids(nd).map(c=>group(c,depth+1)).join('')}</details>`;};
 const tools=groups.size>=2||hiddenCount||visible.length>8?`<div class="mrd-scene-tools"><input type="search" class="mrd-scene-filter" placeholder="${E(L('FilterScenes'))}" aria-label="${E(L('FilterScenes'))}" value="${E(filterText)}">${hiddenCount?`<button type="button" class="mrd-btn mrd-icon mrd-show-hidden" data-mrd-action="toggle-hidden" data-mrd-arg="" aria-pressed="${showHid}" title="${E(L('ShowHidden',{n:hiddenCount}))}" aria-label="${E(L('ShowHidden',{n:hiddenCount}))}"><i class="fa-solid fa-eye${showHid?'':'-slash'}" aria-hidden="true"></i><small>${hiddenCount}</small></button>`:''}</div>`:'';
 const root=nodes.get('')??{scenes:[],kids:new Map()};
 const body=tools+(groups.size<2?visible.map(x=>item(x.scene)).join(''):root.scenes.map(item).join('')+kids(root).map(f=>group(f,0)).join(''));
 return `<details data-menu="scenes" class="mrd-scenes"><summary class="mrd-btn mrd-scene-pick" aria-label="${E(L('ChooseScene'))}" title="${E(sel.name)}"><span class="mrd-scene-name">${E(sel.name)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary><div class="mrd-menu mrd-scene-list" role="listbox">${body}</div></details>`;
}
/** Buscador del menú de escenas: oculta lo que no coincide y abre los grupos con coincidencias. */
function filterScenes(input){
 const q=input.value.trim().toLocaleLowerCase(),list=input.closest('.mrd-scene-list');filterText=input.value;
 const rows=[...list.querySelectorAll('.mrd-scene-row')];
 const groupsEl=[...list.querySelectorAll('.mrd-scene-group')],nameHit=g=>!!q&&g.firstElementChild.textContent.toLocaleLowerCase().includes(q);
 for(const r of rows){const ok=!q||r.textContent.toLocaleLowerCase().includes(q)||groupsEl.some(g=>g.contains(r)&&nameHit(g));r.hidden=!ok;}
 for(const g of groupsEl){const n=g.querySelectorAll('.mrd-scene-row:not([hidden])').length;g.hidden=!n;if(q)g.open=n>0;}
}
function render(){
 if(!game.user.isGM||!game.settings.get(ID,'showBar')){bar?.remove();bar=null;return;}
 if(!bar)build();
 const list=configuredScenes(),compact=!!game.settings.get(ID,'compact');
 bar.classList.toggle('is-compact',compact);bar.classList.toggle('no-bg',!game.settings.get(ID,'bg'));bar.classList.toggle('is-glass',game.settings.get(ID,'style')==='glass');
 const open=new Set([...bar.querySelectorAll('details[open]')].map(x=>x.dataset.menu));
 openGroups=new Set([...bar.querySelectorAll('details.mrd-scene-group[open]')].map(x=>x.dataset.folder));
 openImgGroups=new Set([...bar.querySelectorAll('details.mrd-img-group[open]')].map(x=>x.dataset.imgGroup));
 for(const d of bar.querySelectorAll('details.mrd-motif-group'))closedMotifGroups[d.open?'delete':'add'](d.dataset.motifGroup);
 const vertical=game.settings.get(ID,'orient')==='v';bar.classList.toggle('is-vertical',vertical);
 const grip=`<div class="mrd-grip" title="${E(L('DragHint'))}"><img class="mrd-mark" src="${MARK}" alt="MR" draggable="false"><span class="mrd-title"><b>${E(L('Direction'))}</b><small>${E(L('Subtitle'))}</small></span></div>`;
 const orientBtn=`<button type="button" class="mrd-btn mrd-icon mrd-orient" data-mrd-action="orient" data-mrd-arg="" title="${E(L(vertical?'Orient_h':'Orient_v'))}" aria-label="${E(L(vertical?'Orient_h':'Orient_v'))}"><i class="fa-solid fa-${vertical?'ruler-horizontal':'ruler-vertical'}" aria-hidden="true"></i></button>`;
 const collapse=orientBtn+`<button type="button" class="mrd-btn mrd-icon mrd-collapse" data-mrd-action="compact" data-mrd-arg="" aria-pressed="${compact}" title="${E(L(compact?'Expand':'Compact'))}"><i class="fa-solid fa-chevron-${compact?'down':'up'}" aria-hidden="true"></i></button>`;
 if(!list.length){
  bar.innerHTML=`<div class="mrd-head">${grip}<span class="mrd-empty">${E(L('Empty'))}</span>${btn('editor','',L('OpenEditor'),'pen-ruler','','is-primary')}${btn('tutorial','',L('Tutorial'),'graduation-cap')}${collapse}</div>`;
  applyPos();return;
 }
 const sel=subject()??list[0].scene,cfg=sceneConfig(sel),g=globalSettings(),m=mix(),o=options();
 const music=find(cfg.music,'sound',sel),hasMusic=!!soundInfo(cfg.music,sel),playing=isPlaying(cfg.music,'music',sel);
 const motifs=g.motifs.filter(x=>cfg.motifs===null||cfg.motifs.includes(x.id));
 const noAudio=L('NoAudioHint');
 // Se arrastran para ordenarlos o pasarlos a otra división; las divisiones, por su cabecera.
 const mb=x=>{const drag=`draggable="true" data-motif-drag="${E(x.id)}"`,on=isPlaying(x.music,'music');return soundInfo(x.music)?btn('motif',x.id+'~'+sel.id,x.label,on?'volume-high':x.icon||'music',pressed(0,on)+' '+drag,'mrd-motif'+(on?' is-on':'')):btn('assign','motif~'+x.id,x.label,x.icon||'music',`aria-disabled="true" ${drag}`,'mrd-motif mrd-off').replace(/title="[^"]*"/,`title="${E(x.label+' · '+noAudio)}"`);};
 const zone=(id,ms)=>`<div class="mrd-motif-grid" data-motif-zone="${E(id)}">${ms.map(mb).join('')}${ms.length?'':`<p class="mrd-status mrd-motif-empty">${E(L(id?'MotifGroup.Empty':'MotifGroup.Loose'))}</p>`}</div>`;
 const parts=groupMotifs(motifs,g.motifGroups),hasGroups=parts.length>1;
 const motifBody=parts.map(p=>p.id?`<details class="mrd-motif-group" data-motif-group="${E(p.id)}" ${closedMotifGroups.has(p.id)?'':'open'}><summary draggable="true" title="${E(L('MotifGroup.DragHint'))}"><span>${E(p.label)}</span><small>${p.motifs.length}</small><span class="mrd-mg-tools"><button type="button" data-mrd-action="motif-group-rename" data-mrd-arg="${E(p.id)}" title="${E(L('MotifGroup.Rename'))}" aria-label="${E(L('MotifGroup.Rename'))}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button><button type="button" data-mrd-action="motif-group-del" data-mrd-arg="${E(p.id)}" title="${E(L('MotifGroup.Delete'))}" aria-label="${E(L('MotifGroup.Delete'))}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></span></summary>${zone(p.id,p.motifs)}</details>`:(p.motifs.length||hasGroups?zone('',p.motifs):'')).join('');
 const motifMenu=`<details data-menu="motifs"><summary class="mrd-btn"><i class="fa-solid fa-wave-square" aria-hidden="true"></i><span>${E(L('Motifs'))}</span></summary><div class="mrd-menu mrd-motifs-menu"><p><strong>${E(L('Motifs'))}</strong></p><p class="mrd-status">${E(L('MotifsHelp'))}</p>${motifs.length?`${motifBody}<p class="mrd-motif-foot">${btn('motif-group-add','',L('MotifGroup.Add'),'folder-plus')}<span class="mrd-status">${E(L('MotifGroup.Help'))}</span></p>`:`<p class="mrd-status">${E(L('NoMotifsYet'))}</p><p>${btn('default-motifs','',L('AddMotifs'),'plus')}</p>`}</div></details>`;
 const handouts=cfg.handouts.length?`<details data-menu="handouts"><summary class="mrd-btn mrd-icon" aria-label="${E(L('Handouts'))}" title="${E(L('Handouts'))}"><i class="fa-solid fa-file-image" aria-hidden="true"></i></summary><div class="mrd-menu"><p><strong>${E(L('Handouts'))}</strong></p><p class="mrd-status">${E(L('HandoutsHelp'))}</p>${cfg.handouts.map((h,i)=>btn('handout',sel.id+'~'+i,h.label||labelOf(h.ref,'journal',sel)||`#${i+1}`,'share-from-square')).join('')}</div></details>`:'';
 const shownImg=displayedImages(sel,ID);
 const posBtn=(i,p,def)=>`<button type="button" class="mrd-pos ${def?'is-def':''}" data-pos="${p}" data-mrd-action="image" data-mrd-arg="${E(sel.id+'~'+i+'~'+p)}" title="${E(L('Pos_'+p))}" aria-label="${E(L('Pos_'+p))}"><span></span></button>`;
 const imgRow=(im,i)=>{const on=shownImg.has(i),name=im.label||labelOf(im.ref,'journal',sel)||`#${i+1}`;return `<div class="mrd-img-row">${btn(on?'image-hide':'image',sel.id+'~'+i+(on?'':'~'+im.pos),name,on?'eye':'eye-slash',pressed(0,on),'mrd-img-name'+(on?' is-on':''))}<span class="mrd-pos-grid" role="group" aria-label="${E(L('ImagePos'))}">${IMAGE_POS.map(p=>posBtn(i,p,p===im.pos)).join('')}</span></div>`;};
 // Con grupos, cada grupo es plegable (abierto si tiene alguna imagen puesta); las que no tienen grupo van primero.
 const imgRows=()=>{const byG=new Map();cfg.images.forEach((im,i)=>{const g=im.group||'';if(!byG.has(g))byG.set(g,[]);byG.get(g).push(i);});
  if(byG.size<2&&byG.has(''))return cfg.images.map(imgRow).join('');
  return [...byG].sort((a,b)=>(a[0]?1:0)-(b[0]?1:0)).map(([g,ix])=>g?`<details class="mrd-img-group" data-img-group="${E(g)}" ${ix.some(i=>shownImg.has(i))||openImgGroups.has(g)?'open':''}><summary>${E(g)}<small>${ix.length}</small></summary>${ix.map(i=>imgRow(cfg.images[i],i)).join('')}</details>`:ix.map(i=>imgRow(cfg.images[i],i)).join('')).join('');};
 const images=cfg.images.length?`<details data-menu="images"><summary class="mrd-btn mrd-icon" aria-label="${E(L('Images'))}" title="${E(L('Images'))}"><i class="fa-solid fa-image" aria-hidden="true"></i></summary><div class="mrd-menu mrd-images-menu"><p><strong>${E(L('Images'))}</strong></p><p class="mrd-status">${E(L('ImagesHelp'))}</p>${imgRows()}${shownImg.size?`<p>${btn('images-clear',sel.id,L('ImagesClear'),'xmark')}</p>`:''}</div></details>`:'';
 const notes=cfg.notes?`<details data-menu="notes"><summary class="mrd-btn mrd-icon" aria-label="${E(L('Notes'))}" title="${E(L('Notes'))}"><i class="fa-solid fa-note-sticky" aria-hidden="true"></i></summary><div class="mrd-menu"><p><strong>${E(L('Notes'))}</strong></p><p class="mrd-notes">${E(cfg.notes)}</p></div></details>`:'';
 const target=sizeTarget(),maxPx=sizeMax(),nTok=targetTokens(sel,target).length;
 const seg=t=>`<button type="button" class="mrd-segbtn ${target===t?'is-on':''}" data-mrd-action="size-target" data-mrd-arg="${t}" aria-pressed="${target===t}">${E(L('Target_'+t))}</button>`;
 const mt=moodTarget(),mtk=targetTokens(sel,mt),ms=moodSummary(mtk),sp=scenePaused(sel),ap=game.settings.get(ID,'videosPaused');
 const mseg=t=>`<button type="button" class="mrd-segbtn ${mt===t?'is-on':''}" data-mrd-action="mood-target" data-mrd-arg="${t}" aria-pressed="${mt===t}">${E(L(t==='all'?'Mood.TargetScene':'Target_selected'))}</button>`;
 const mbtn=(id,icon,label)=>{const n=ms.has(id);return btn('mood',sel.id+'~'+id,`${label} · ${n}`,icon,pressed(0,ms.current===id)+(n?'':' aria-disabled="true"'),(ms.current===id?'is-on':'')+(n?'':' mrd-off'));};
 const vidPaused=mt==='all'?sp:ms.videos>0&&ms.paused===ms.videos;
 const moodsMenu=`<details data-menu="moods"><summary class="mrd-btn"><i class="fa-solid fa-masks-theater" aria-hidden="true"></i><span>${E(L('Mood.Bar'))}</span></summary><div class="mrd-menu mrd-moods-menu"><p><strong>${E(L('Mood.Bar'))}</strong></p><div class="mrd-seg2" role="group" aria-label="${E(L('SizeOn'))}">${mseg('selected')}${mseg('all')}</div><p class="mrd-status">${E(L('SizeCount',{n:mtk.length}))} ${E(L(mt==='selected'&&!mtk.length?'SizeNoSel':'Mood.BarHelp'))}</p><p>${mbtn(MOOD_NORMAL,'user',L('Mood.normal'))}${g.moods.map(x=>mbtn(x.id,x.icon,moodLabel(x))).join('')}</p><p>${btn('variants','',L('Var.Open'),'pen')}</p><p><strong>${E(L('Video.Title'))}</strong></p><p>${btn('mood-video',sel.id+'~'+(vidPaused?'play':'pause'),L(vidPaused?'Video.Resume':'Video.Pause'),vidPaused?'play':'pause',pressed(0,vidPaused))}${btn('videos',sel.id+'~all',L(ap?'Video.AllResume':'Video.AllPause'),ap?'play':'pause',pressed(0,ap))}</p><p class="mrd-status">${E(L('Video.Count',{n:ms.videos}))} ${E(L('Video.Help'))}</p></div></details>`;
 const figs=`<details data-menu="figures"><summary class="mrd-btn"><i class="fa-solid fa-people-group" aria-hidden="true"></i><span>${E(L('Figures'))}</span></summary><div class="mrd-menu mrd-figures-menu"><p><strong>${E(L('Figures'))}</strong></p>${cfg.figures.length?`<p>${btn('figures',sel.id,L('PlaceAll'),'people-group')}</p><p>${cfg.figures.map((f,i)=>btn('figure',sel.id+'~'+i,f.label||labelOf(f.ref,'actor'),'person')).join('')}</p>`:`<p class="mrd-status">${E(L('NoFigures'))}</p>`}<div class="mrd-size"><p><strong>${E(L('TokenSize'))}</strong></p><div class="mrd-seg2" role="group" aria-label="${E(L('SizeOn'))}">${seg('all')}${seg('selected')}</div><input type="range" class="mrd-size-range" min="20" max="${maxPx}" step="5" value="${Math.min(o.tokenPixels,maxPx)}" aria-label="${E(L('TokenSize'))}"><div class="mrd-size-nums"><label>${E(L('SizeValue'))} <input type="number" class="mrd-size-val" min="20" max="${maxPx}" step="5" value="${o.tokenPixels}"> px</label><label>${E(L('SizeMax'))} <input type="number" class="mrd-size-max" min="100" max="4000" step="50" value="${maxPx}"> px</label></div><p class="mrd-status">${E(L('SizeCount',{n:nTok}))} ${E(L(target==='selected'&&!nTok?'SizeNoSel':'TokenSizeHelp'))}</p><p>${btn('resize',sel.id,L('ResizeAll'),'up-right-and-down-left-from-center')}</p></div>${[['depthScale'],['rotate'],['hideTrails'],['cover']].map(([k])=>`<label><input type="checkbox" data-mrd-option="${k}" ${(k==='rotate'?!o.lockRotation:o[k])?'checked':''}> ${E(L('Opt_'+k))}</label>`).join('')}<p class="mrd-status">${E(L('DepthScaleHelp'))}</p></div></details>`;
 const mixMenu=`<details data-menu="mix"><summary class="mrd-btn mrd-icon" aria-label="${E(L('More'))}" title="${E(L('More'))}"><i class="fa-solid fa-sliders" aria-hidden="true"></i></summary><div class="mrd-menu"><p>${E(L('Mix'))}</p>${[['master-level','MasterLevel',m.masterLevel],['music-level','MusicLevel',m.musicLevel],['fx-level','FxLevel',m.fxLevel]].map(([action,label,value])=>`<label>${E(L(label))}<input data-mrd-mix-action="${action}" type="range" min="0" max="1" step=".01" value="${E(value)}" aria-label="${E(L(label))}"></label>`).join('')}<p class="mrd-status">${E(music?.name??'')} · ${E(L(playing?'Playing':'Stopped'))} · ${E(L('FadeInfo',{s:fadeSeconds()}))}</p><p><strong>${E(L('Ambient'))}</strong></p><p>${['light','dim','dark'].map(k=>btn('ambient',sel.id+'~'+k,L('Amb_'+k),{light:'sun',dim:'cloud-moon',dark:'moon'}[k],pressed(0,sel.getFlag(ID,'ambient')===k||(!sel.getFlag(ID,'ambient')&&cfg.ambient===k)))).join('')}</p><p>${btn('stop-effects',sel.id,L('StopEffects'),'stop')}${btn('recenter','',L('Recenter'),'arrows-to-dot')}</p><p>${btn('editor',sel.id,L('Editor'),'pen-ruler')}${btn('variants','',L('Var.Open'),'masks-theater')}${btn('markers','',L('Markers'),'list-check')}${btn('tutorial','',L('Tutorial'),'graduation-cap')}</p><p class="mrd-status">${E(L('DragHint'))}</p></div></details>`;
 const cueBtn=(ok,playArg,assignArg,label,icon,on)=>ok?btn('effect',playArg,label,on?'volume-high':icon,pressed(0,on),'mrd-chip'+(on?' is-on':'')):btn('assign',assignArg,label,icon,'aria-disabled="true"','mrd-chip mrd-off').replace(/title="[^"]*"/,`title="${E(label+' · '+noAudio)}"`);
 const chips=[...cfg.cues.map((c,i)=>cueBtn(!!soundInfo(c.sound,sel),sel.id+'~'+i,'cue~'+sel.id+'~'+i,c.label||find(c.sound,'sound',sel)?.name||'—',c.icon||'wave-square',isPlaying(c.sound,'fx',sel))),
  ...g.effects.map(e=>cueBtn(!!soundInfo(e.sound,sel),'g~'+e.id,'geffect~'+e.id,e.label||find(e.sound,'sound',sel)?.name||'—',e.icon||'wave-square',isPlaying(e.sound,'fx',sel))),
  btn('assign','cue~'+sel.id+'~new',L('AddEffect'),'plus','','mrd-chip mrd-add')].join('');
 bar.innerHTML=`<div class="mrd-head">${grip}${sceneMenu(list,sel)}<div class="mrd-grp">${btn('read-toggle',sel.id,L('Read'),'book-open',pressed(0,presentationState(sel).reading),presentationState(sel).reading?'is-on':'')}${btn('activate',sel.id,L('Show'),'panorama','','is-primary')}</div><div class="mrd-grp mrd-secondary">${hasMusic?btn('music-toggle',sel.id,L(playing?'StopMusic':'Music'),'music',pressed(0,playing),playing?'is-on':''):btn('assign','music~'+sel.id,L('Music'),'music','aria-disabled="true"','mrd-off').replace(/title="[^"]*"/,`title="${E(L('Music')+' · '+noAudio)}"`)}${motifMenu}${btn('quiet',sel.id,L('Quiet'),'volume-low',pressed(0,m.quiet))}${btn('stop',sel.id,L('Stop'),'volume-xmark')}</div><div class="mrd-grp mrd-secondary">${btn('fit',sel.id,L('Fit'),'expand')}${figs}${moodsMenu}${images}${handouts}${notes}${mixMenu}</div>${collapse}</div><div class="mrd-cues">${chips}</div>`;
 for(const d of bar.querySelectorAll('details[data-menu]'))d.open=open.has(d.dataset.menu);
 const fl=bar.querySelector('.mrd-scene-filter');if(fl&&filterText)filterScenes(fl);
 for(const b of bar.querySelectorAll('.mrd-btn:not([title])')){const t=b.textContent.trim();if(t)b.title=t;}
 applyPos();fitHead();
}
/** Que la barra horizontal nunca pase a una segunda línea: si no cabe, primero se ocultan los textos y luego el título. */
function fitHead(){
 if(!bar)return;const head=bar.querySelector('.mrd-head');bar.classList.remove('tight1','tight2','tight3');
 if(!head||bar.classList.contains('is-vertical'))return;
 for(const c of ['tight1','tight2','tight3']){if(head.scrollWidth<=head.clientWidth+1)break;bar.classList.add(c);}
}
/** Cambia entre barra horizontal y vertical; al pasar a vertical se pega al margen más cercano. */
async function toggleOrient(){
 const to=game.settings.get(ID,'orient')==='v'?'h':'v',r=bar?.getBoundingClientRect();
 await game.settings.set(ID,'orient',to);
 if(to==='v'&&r&&!game.settings.get(ID,'posV')){const left=r.left+r.width/2<innerWidth/2;await game.settings.set(ID,'posV',{x:left?12:Math.max(0,innerWidth-232),y:Math.max(8,Math.round(r.top))});}
 refresh();return true;
}
function build(){
 bar=document.createElement('aside');bar.id='mr-direccion-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label',L('Direction'));document.body.append(bar);
 let timer=null,preview=null;
 const hide=()=>{clearTimeout(timer);timer=null;preview?.remove();preview=null;};
 bar.addEventListener('pointerover',e=>{
  const it=e.target.closest('.mrd-scene-item');if(!it||it.contains(e.relatedTarget))return;hide();
  timer=setTimeout(()=>{
   const src=it.dataset.thumb;if(!src||!it.isConnected)return;
   preview=document.createElement('div');preview.className='mrd-scene-preview';preview.style.zIndex=String(Number(bar.style.zIndex||0)+1||200);preview.innerHTML=`<img src="${E(src)}" alt=""><span>${E(it.textContent)}</span>`;document.body.append(preview);
   const place=()=>{const r=it.getBoundingClientRect(),b=preview.getBoundingClientRect(),p=previewPlace(r,b,[innerWidth,innerHeight]);preview.style.left=p.x+'px';preview.style.top=p.y+'px';};
   place();preview.querySelector('img').addEventListener('load',place);
  },1000);
 });
 bar.addEventListener('pointerout',e=>{const it=e.target.closest('.mrd-scene-item');if(it&&!it.contains(e.relatedTarget))hide();});
 bar.addEventListener('click',e=>{if(e.target.closest('.mrd-scene-item')){hide();bar.querySelector('details[data-menu=scenes]')?.removeAttribute('open');}},true);
 bar.addEventListener('toggle',e=>{if(!e.target.open)hide();else if(e.target.matches('details[data-menu=scenes]'))e.target.querySelector('.mrd-scene-item.is-current')?.scrollIntoView({block:'center'});},true);
 // Solo los menús de la barra: los grupos de carpetas dentro del menú de escenas no se cierran al hacer clic fuera (la carpeta actual debe seguir abierta).
 // Sus menús se despliegan por delante de las fichas y demás ventanas abiertas.
 bar.addEventListener('pointerdown',()=>toFront(bar),true);bar.addEventListener('toggle',e=>{if(e.target.open)toFront(bar);},true);
 closeOnOutside(()=>bar,'details[data-menu][open]');
 bar.addEventListener('click',e=>{const b=e.target.closest('[data-mrd-action]');if(!b)return;e.preventDefault();if(b.dataset.mrdAction==='assign')for(const d of bar.querySelectorAll('details[open]'))d.open=false;dispatch(b.dataset.mrdAction,b.dataset.mrdArg).catch(fail);});
 motifDrag(bar);
 bar.addEventListener('input',e=>{if(e.target.matches('.mrd-size-range,.mrd-size-val'))liveSize(Number(e.target.value),e.target);if(e.target.matches('.mrd-scene-filter'))filterScenes(e.target);});
 bar.addEventListener('change',e=>{
  if(e.target.dataset.mrdMixAction)dispatch(e.target.dataset.mrdMixAction,e.target.value).catch(fail);
  if(e.target.dataset.mrdOption){let k=e.target.dataset.mrdOption,v=e.target.type==='checkbox'?e.target.checked:e.target.value;if(k==='rotate'){k='lockRotation';v=!v;}dispatch('presentation',k+'~'+v).catch(fail);}
  if(e.target.matches('.mrd-size-range,.mrd-size-val'))commitSize(Number(e.target.value));
  if(e.target.matches('.mrd-size-max')){const n=Math.min(4000,Math.max(100,Number(e.target.value)||900));game.settings.set(ID,'sizeMax',n).then(()=>{if(options().tokenPixels>n)commitSize(n);else refresh();});}
 });
 const side=()=>{const r=bar.getBoundingClientRect();bar.classList.toggle('side-right',r.left+r.width/2>innerWidth/2);};
 applyPos=enableRightDrag(bar,{get:()=>game.settings.get(ID,bar.classList.contains('is-vertical')?'posV':'pos'),save:p=>game.settings.set(ID,bar.classList.contains('is-vertical')?'posV':'pos',p),onMove:side});
 addEventListener('resize',fitHead);
}
/** Nombre de una división (null si se cancela). */
const askName=(title,value)=>foundry.applications.api.DialogV2.prompt({classes:['mrd-win'],window:{title},content:`<input type="text" name="label" autofocus value="${E(value)}" placeholder="${E(L('MotifGroup.Placeholder'))}">`,ok:{label:L('MotifGroup.Save'),callback:(ev,b)=>b.form.elements.label.value.trim()||null},rejectClose:false});
/** Arrastrar en el menú de motivos: un motivo se suelta delante o detrás de otro (en cualquier división) o en el hueco de una
 *  división; una división se suelta delante de otra. Se guarda al soltar. */
let closedMotifGroups=new Set();
function motifDrag(bar){
 let drag=null;
 const clear=()=>bar.querySelectorAll('.drop-before,.drop-after,.drop-into').forEach(x=>x.classList.remove('drop-before','drop-after','drop-into'));
 const spot=e=>{
  if(drag?.kind==='motif'){const b=e.target.closest('[data-motif-drag]'),z=e.target.closest('[data-motif-zone]')??e.target.closest('details.mrd-motif-group')?.querySelector('[data-motif-zone]');if(!z)return null;
   if(b&&b.dataset.motifDrag!==drag.id){const r=b.getBoundingClientRect(),after=e.clientX>r.left+r.width/2;return {el:b,cls:after?'drop-after':'drop-before',group:z.dataset.motifZone,before:after?b.nextElementSibling?.dataset?.motifDrag??null:b.dataset.motifDrag};}
   return {el:z,cls:'drop-into',group:z.dataset.motifZone,before:null};}
  if(drag?.kind==='group'){const d=e.target.closest('details.mrd-motif-group');if(!d||d.dataset.motifGroup===drag.id)return null;const r=d.getBoundingClientRect(),after=e.clientY>r.top+Math.min(r.height/2,16);
   return {el:d,cls:after?'drop-after':'drop-before',before:after?d.nextElementSibling?.dataset?.motifGroup??null:d.dataset.motifGroup};}
  return null;};
 bar.addEventListener('dragstart',e=>{
  const m=e.target.closest?.('[data-motif-drag]'),g=e.target.closest?.('details.mrd-motif-group>summary');
  drag=m?{kind:'motif',id:m.dataset.motifDrag}:g?{kind:'group',id:g.parentElement.dataset.motifGroup}:null;if(!drag)return;
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag.id);bar.querySelector('.mrd-motifs-menu')?.classList.add('is-dragging');
 });
 bar.addEventListener('dragover',e=>{if(!drag)return;const s=spot(e);clear();if(!s)return;e.preventDefault();e.dataTransfer.dropEffect='move';s.el.classList.add(s.cls);});
 bar.addEventListener('drop',async e=>{if(!drag)return;const s=spot(e),d=drag;e.preventDefault();clear();if(!s)return;const g=globalSettings();
  try{if(d.kind==='motif')await saveGlobal({motifs:moveMotif(g.motifs,d.id,s.group,s.before)});else await saveGlobal({motifGroups:moveGroup(g.motifGroups,d.id,s.before)});refresh();}catch(err){fail(err);}
 });
 bar.addEventListener('dragend',()=>{drag=null;clear();bar.querySelector('.mrd-motifs-menu')?.classList.remove('is-dragging');});
}
/** Barra de tamaño: mientras se arrastra se aplica a las fichas elegidas (una actualización cada vez, sin redibujar la barra); al soltar se guarda. */
let pendingSize=null,sizeBusy=false;
function liveSize(px,from){
 if(!Number.isFinite(px)||!bar)return;const max=sizeMax();px=Math.min(max,Math.max(20,Math.round(px)));
 const r=bar.querySelector('.mrd-size-range'),v=bar.querySelector('.mrd-size-val');if(from!==r&&r)r.value=px;if(from!==v&&v)v.value=px;
 const scene=subject();if(!scene||!activeGM())return;
 pendingSize=px;if(sizeBusy)return;sizeBusy=true;
 (async()=>{while(pendingSize!==null){const n=pendingSize;pendingSize=null;try{await resizeTokens(scene,sizeTarget(),n);}catch(e){fail(e);}}sizeBusy=false;})();
}
async function commitSize(px){
 if(!Number.isFinite(px))return;px=Math.min(sizeMax(),Math.max(20,Math.round(px)));
 liveSize(px);await game.settings.set(ID,'figures',{...game.settings.get(ID,'figures'),tokenPixels:px});refresh();
}
const fail=e=>{console.error(`${ID} | director`,e);ui.notifications.error(`${L('Error')} ${e?.message??''}`.trim());};
export function setupDirector(){
 refresh();
 for(const h of ['controlToken','canvasReady','createTile','updateTile','deleteTile','updateScene','createScene','deleteScene','updatePlaylist','updatePlaylistSound','createPlaylist','mrDireccion.packRegistered','mrDireccion.packImported','renderJournalSheet','closeJournalSheet','renderJournalEntrySheet','closeJournalEntrySheet'])Hooks.on(h,refresh);
 // Con el menú de ánimos abierto, que cuente bien tras cambiar o redibujar fichas (el vídeo se sabe al dibujarla).
 for(const h of ['updateToken','drawToken','createToken','deleteToken'])Hooks.on(h,()=>{if(bar?.querySelector('details[data-menu=moods][open]'))refresh();});
 // El volumen de lectura también se sincroniza cuando la escena arranca su música por enlace nativo.
 Hooks.on('updateScene',(scene,ch)=>{const cfg=sceneConfig(scene);if(ch.active&&cfg?.music&&activeGM()&&!scene.playlist&&!activating.has(scene.id))dispatch('music',scene.id).catch(fail);});
}
export const toggleBar=()=>game.settings.set(ID,'showBar',!game.settings.get(ID,'showBar'));
export {refresh as refreshDirector};
