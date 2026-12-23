import {moodLabel} from './moods.mjs';
import {openVariants} from './variants.mjs';
import {ID,sceneConfig,saveSceneConfig,clearSceneConfig,globalSettings,saveGlobal,importPack,exportPack,configuredScenes} from './store.mjs';
import {normalizeSceneConfig,normalizeSettings,DEFAULT_MOTIFS} from './core/schema.mjs';
import {proposeConfig} from './core/autoconfig.mjs';
import {PerspectiveTab} from './perspective-tab.mjs';
import {find,labelOf} from './refs.mjs';
import {playRef,playEffect} from './audio.mjs';
import {installExample} from './example.mjs';
import {E} from './core/ids.mjs';
import {IMAGE_POS} from './core/images.mjs';
import {pickImages} from './image-picker.mjs';
import {L} from './ui.mjs';
import {groupMotifs,moveMotif,moveGroup} from './core/motif-groups.mjs';
const {ApplicationV2}=foundry.applications.api;
const getPath=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o);
const setPath=(o,p,v)=>{const ks=p.split('.'),last=ks.pop();ks.reduce((a,k)=>a[k],o)[last]=v;};
const dragData=e=>{try{return foundry.applications.ux.TextEditor.implementation.getDragEventData(e);}catch{try{return JSON.parse(e.dataTransfer.getData('text/plain'));}catch{return null;}}};
/** Convierte lo arrastrado en una ref según lo que acepta la zona. */
export function refFromDrop(data,accept){
 if(accept==='image'&&data?.texture?.src)return {src:data.texture.src}; // baldosa arrastrada desde el explorador de archivos
 if(!data?.uuid&&!data?.src)return null;if(data.src)return {src:data.src};
 const t=data.type;
 if(accept==='sound'){if(t==='PlaylistSound')return {uuid:data.uuid};if(t==='Playlist'){const p=fromUuidSync(data.uuid);const s=p?.sounds?.contents[0];return s?{uuid:s.uuid}:null;}return null;}
 if(accept==='actor')return t==='Actor'?{uuid:data.uuid}:null;
 if(accept==='journal')return ['JournalEntry','JournalEntryPage'].includes(t)?{uuid:data.uuid}:null;
 if(accept==='image')return ['JournalEntry','JournalEntryPage','Actor'].includes(t)?{uuid:data.uuid}:null;
 if(accept==='handout')return ['JournalEntry','JournalEntryPage','Actor'].includes(t)?{uuid:data.uuid}:null;
 return null;
}
const KIND={sound:'sound',actor:'actor',journal:'journal',handout:'journal',image:'journal'};
export class DirectionEditor extends ApplicationV2{
 static DEFAULT_OPTIONS={id:'mr-direccion-editor',classes:['mrd-editor','mrd-win'],tag:'div',window:{title:'MRDIR.Ed.Title',icon:'fa-solid fa-pen-ruler',resizable:true},position:{width:1000,height:780}};
 constructor(options={}){
  const st=game.settings.get(ID,'editorState')??{};
  super(foundry.utils.mergeObject({position:{...(st.left!=null?{left:st.left,top:st.top}:{}),width:st.width??1000,height:st.height??780}},options));
  this.sceneId=options.sceneId??st.sceneId??null;this.tab=st.tab??'scene';this.filter='';
 }
 get scene(){return game.scenes.get(this.sceneId)??configuredScenes()[0]?.scene??game.scenes.contents[0]??null;}
 get cfg(){const s=this.scene;return s?sceneConfig(s)??normalizeSceneConfig({ref:{uuid:s.uuid}}):null;}
 async _prepareContext(){return {};}
 async _renderHTML(){return this.html();}
 _replaceHTML(result,content){content.innerHTML=result;this.bind(content);}
 async close(o){const p=this.position;await game.settings.set(ID,'editorState',{left:p.left,top:p.top,width:p.width,height:p.height,sceneId:this.sceneId,tab:this.tab});return super.close(o);}
 /* ---------- HTML ---------- */
 refField(path,accept,ref,{test=null}={}){
  const name=labelOf(ref,KIND[accept],this.scene),src=ref?.src??'';
  return `<div class="mrd-ref ${ref?'has':''}" data-drop="${path}" data-accept="${accept}"><span class="mrd-ref-name">${E(name||L('Ed.DropHere'))}</span>${accept==='sound'||accept==='handout'||accept==='image'?`<input class="mrd-ref-src" data-path="${path}" data-src placeholder="${E(L('Ed.FilePath'))}" value="${E(src)}">`:''}${accept==='sound'||accept==='handout'||accept==='image'?`<button type="button" data-act="pick" data-path="${path}" data-type="${accept==='sound'?'audio':'image'}" title="${E(L('Ed.Browse'))}"><i class="fa-solid fa-folder-open"></i></button>`:''}${test&&ref?`<button type="button" data-act="test" data-path="${path}" data-mode="${test}" title="${E(L('Ed.Test'))}"><i class="fa-solid fa-play"></i></button>`:''}${ref?`<button type="button" data-act="clear" data-path="${path}" title="${E(L('Ed.Clear'))}"><i class="fa-solid fa-xmark"></i></button>`:''}</div>`;
 }
 sceneTab(c,g){
  const others=this.configured.filter(x=>x.scene.id!==this.scene.id);
  return `<div class="mrd-cols">
  <fieldset><legend>${E(L('Ed.Reading'))}</legend>${this.refField('reading','journal',c.reading)}</fieldset>
  <fieldset><legend>${E(L('Ed.Music'))}</legend>${this.refField('music','sound',c.music,{test:'music'})}</fieldset>
  <fieldset><legend>${E(L('Ed.Motifs'))}</legend><p class="mrd-hint">${E(L('Ed.MotifsHint'))}</p><div class="mrd-checks">${g.motifs.length?g.motifs.map(m=>`<label><input type="checkbox" data-motif="${E(m.id)}" ${c.motifs===null||c.motifs.includes(m.id)?'checked':''}> ${E(m.label)}${m.music?'':' <em>('+E(L('Ed.NoMusic'))+')</em>'}</label>`).join(''):`<em>${E(L('Ed.NoMotifs'))}</em>`}</div></fieldset>
  <fieldset><legend>${E(L('Ed.Ambient'))}</legend><select data-path="ambient" data-null><option value="">—</option>${['light','dim','dark'].map(k=>`<option value="${k}" ${c.ambient===k?'selected':''}>${E(L('Amb_'+k))}</option>`).join('')}</select></fieldset>
  <fieldset><legend>${E(L('Ed.Mood'))}</legend><select data-path="mood" data-null title="${E(L('Ed.MoodTip'))}"><option value="">${E(L('Ed.MoodNone'))}</option><option value="normal" ${c.mood==='normal'?'selected':''}>${E(L('Mood.normal'))}</option>${g.moods.map(m=>`<option value="${E(m.id)}" ${c.mood===m.id?'selected':''}>${E(moodLabel(m))}</option>`).join('')}</select><p class="mrd-hint">${E(L('Ed.MoodHint'))}</p></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.Cues'))}</legend>${c.cues.map((q,i)=>`<div class="mrd-row"><input data-path="cues.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(q.label)}"><input class="icon" data-path="cues.${i}.icon" title="Font Awesome" value="${E(q.icon)}">${this.refField(`cues.${i}.sound`,'sound',q.sound,{test:'fx'})}<button type="button" data-act="del" data-list="cues" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}<div class="mrd-dropzone" data-drop-add="cues" data-accept="sound">${E(L('Ed.DropSounds'))}</div></fieldset>
  <fieldset><legend>${E(L('Ed.Figures'))}</legend>${c.figures.map((f,i)=>`<div class="mrd-row"><input data-path="figures.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(f.label)}">${this.refField(`figures.${i}.ref`,'actor',f.ref)}<button type="button" data-act="del" data-list="figures" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}<div class="mrd-dropzone" data-drop-add="figures" data-accept="actor">${E(L('Ed.DropActors'))}</div></fieldset>
  <fieldset><legend>${E(L('Ed.Handouts'))}</legend>${c.handouts.map((f,i)=>`<div class="mrd-row"><input data-path="handouts.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(f.label)}">${this.refField(`handouts.${i}.ref`,'handout',f.ref)}<button type="button" data-act="del" data-list="handouts" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}<div class="mrd-dropzone" data-drop-add="handouts" data-accept="handout">${E(L('Ed.DropHandouts'))}</div></fieldset>
  <fieldset><legend>${E(L('Ed.Thumb'))}</legend><div class="mrd-row"><input data-path="thumb" value="${E(c.thumb)}" placeholder="${E(L('Ed.ThumbAuto'))}"><button type="button" data-act="pick" data-path="thumb" data-type="image"><i class="fa-solid fa-folder-open"></i></button></div></fieldset>
  <fieldset class="wide mrd-images"><legend>${E(L('Ed.Images'))}</legend>${c.images.map((f,i)=>`<div class="mrd-row"><input data-path="images.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(f.label)}">${this.refField(`images.${i}.ref`,'image',f.ref)}<input data-path="images.${i}.group" list="mrd-img-groups" placeholder="${E(L('Ed.ImageGroup'))}" title="${E(L('Ed.ImageGroupTip'))}" value="${E(f.group)}"><select data-path="images.${i}.pos" title="${E(L('ImagePos'))}">${IMAGE_POS.map(p=>`<option value="${p}" ${f.pos===p?'selected':''}>${E(L('Pos_'+p))}</option>`).join('')}</select><button type="button" data-act="del" data-list="images" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}<datalist id="mrd-img-groups">${[...new Set(c.images.map(x=>x.group).filter(Boolean))].map(g=>`<option value="${E(g)}">`).join('')}</datalist><div class="mrd-img-add"><div class="mrd-dropzone" data-drop-add="images" data-accept="image">${E(L('Ed.DropImages'))}</div><button type="button" data-act="img-pick"><i class="fa-solid fa-folder-open"></i> ${E(L('Ed.ImagesPick'))}</button></div><p class="mrd-hint">${E(L('Ed.ImagesHint'))}</p></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.Notes'))}</legend><textarea data-path="notes" rows="3">${E(c.notes)}</textarea></fieldset>
  <fieldset class="wide mrd-tools"><legend>${E(L('Ed.Tools'))}</legend><button type="button" data-act="auto"><i class="fa-solid fa-wand-magic-sparkles"></i> ${E(L('Ed.Auto'))}</button> ${others.length?`<select class="copy-from">${others.map(x=>`<option value="${x.scene.id}">${E(x.scene.name)}</option>`).join('')}</select><button type="button" data-act="copy"><i class="fa-solid fa-copy"></i> ${E(L('Ed.Copy'))}</button>`:''} <button type="button" data-act="unconfig" class="danger"><i class="fa-solid fa-eraser"></i> ${E(L('Ed.Unconfig'))}</button></fieldset></div>`;
 }
 /** Motivos por divisiones: cabecera de cada división (nombre, quitar) y sus motivos; el asa ⠿ arrastra. */
 motifRows(g){
  const idx=new Map(g.motifs.map((m,i)=>[m.id,i])),gi=new Map(g.motifGroups.map((x,i)=>[x.id,i]));
  const opts=cur=>`<option value="">${E(L('Ed.NoGroup'))}</option>`+g.motifGroups.map(x=>`<option value="${E(x.id)}" ${x.id===cur?'selected':''}>${E(x.label)}</option>`).join('');
  const mrow=m=>{const i=idx.get(m.id);return `<div class="mrd-row mrd-emotif" data-emotif="${E(m.id)}"><span class="mrd-handle" draggable="true" data-edrag="motif" title="${E(L('MotifGroup.Help'))}" aria-hidden="true">⠿</span><input data-gpath="motifs.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(m.label)}"><input class="icon" data-gpath="motifs.${i}.icon" value="${E(m.icon)}">${this.refField('g:motifs.'+i+'.music','sound',m.music,{test:'music'})}<select data-motif-group="${E(m.id)}" title="${E(L('Ed.MotifGroup'))}" aria-label="${E(L('Ed.MotifGroup'))}">${opts(gi.has(m.group)?m.group:'')}</select><button type="button" data-act="gdel" data-list="motifs" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`;};
  return groupMotifs(g.motifs,g.motifGroups).map(p=>{const body=`<div class="mrd-ezone" data-ezone="${E(p.id)}">${p.motifs.map(mrow).join('')||(p.id?`<p class="mrd-hint mrd-ezone-empty">${E(L('MotifGroup.Empty'))}</p>`:'')}</div>`;
   return p.id?`<div class="mrd-egroup" data-egroup="${E(p.id)}"><div class="mrd-row mrd-egroup-head"><span class="mrd-handle" draggable="true" data-edrag="group" title="${E(L('MotifGroup.DragHint'))}" aria-hidden="true">⠿</span><i class="fa-solid fa-folder-open" aria-hidden="true"></i><input data-gpath="motifGroups.${gi.get(p.id)}.label" value="${E(p.label)}" aria-label="${E(L('Ed.MotifGroup'))}"><small>${p.motifs.length}</small><button type="button" data-act="gdel" data-list="motifGroups" data-i="${gi.get(p.id)}" title="${E(L('MotifGroup.Delete'))}"><i class="fa-solid fa-trash"></i></button></div>${body}</div>`:body;}).join('');
 }
 /** Arrastre del asa ⠿: un motivo delante/detrás de otro o al final de una división; una división delante/detrás de otra. */
 motifDropSpot(e){
  const d=this.mdrag;if(!d)return null;
  if(d.kind==='motif'){const r=e.target.closest('[data-emotif]'),z=e.target.closest('[data-ezone]')??e.target.closest('[data-egroup]')?.querySelector('[data-ezone]');if(!z)return null;
   if(r&&r.dataset.emotif!==d.id){const b=r.getBoundingClientRect(),after=e.clientY>b.top+b.height/2;return {el:r,cls:after?'drop-after':'drop-before',group:z.dataset.ezone,before:after?r.nextElementSibling?.dataset?.emotif??null:r.dataset.emotif};}
   return {el:z,cls:'over',group:z.dataset.ezone,before:null};}
  const gEl=e.target.closest('[data-egroup]');if(!gEl||gEl.dataset.egroup===d.id)return null;const b=gEl.getBoundingClientRect(),after=e.clientY>b.top+b.height/2;
  return {el:gEl,cls:after?'drop-after':'drop-before',before:after?gEl.nextElementSibling?.dataset?.egroup??null:gEl.dataset.egroup};
 }
 globalTab(g){
  const row=(kind,i,it,extra='')=>`<div class="mrd-row"><input data-gpath="${kind}.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(it.label)}">${extra}<button type="button" data-act="gdel" data-list="${kind}" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`;
  // Casilla compacta: texto corto a la vista y la explicación completa al pasar el ratón.
  const chip=(path,on,key,tip,icon)=>`<label class="mrd-chip" title="${E(L(tip))}"><input type="checkbox" data-gpath="${path}" data-bool ${on?'checked':''}><i class="fa-solid fa-${icon}" aria-hidden="true"></i> ${E(L(key))}</label>`;
  return `<div class="mrd-cols"><fieldset><legend>${E(L('Ed.Fade'))}</legend><label><input type="number" min="0.3" max="10" step=".5" data-gpath="fade" data-num value="${g.fade??3.5}"> s</label></fieldset>
  <fieldset class="wide mrd-emotifs"><legend>${E(L('Ed.GMotifs'))}</legend><p class="mrd-hint">${E(L('Ed.MotifGroupsHint'))}</p>${this.motifRows(g)}<button type="button" data-act="gadd-motif"><i class="fa-solid fa-plus"></i> ${E(L('Ed.AddMotif'))}</button> <button type="button" data-act="gadd-motif-group"><i class="fa-solid fa-folder-plus"></i> ${E(L('MotifGroup.Add'))}</button> <button type="button" data-act="gdefault-motifs">${E(L('Ed.DefaultMotifs'))}</button></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.GEffects'))}</legend>${g.effects.map((m,i)=>row('effects',i,m,`<input class="icon" data-gpath="effects.${i}.icon" value="${E(m.icon)}">${this.refField('g:effects.'+i+'.sound','sound',m.sound,{test:'fx'})}`)).join('')}<div class="mrd-dropzone" data-drop-add="g:effects" data-accept="sound">${E(L('Ed.DropSounds'))}</div></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.GMoods'))}</legend><p class="mrd-hint">${E(L('Ed.GMoodsHint'))}</p>${g.moods.map((m,i)=>`<div class="mrd-row"><input data-gpath="moods.${i}.label" placeholder="${E(moodLabel(m))}" value="${E(m.label)}"><input class="icon" data-gpath="moods.${i}.icon" title="Font Awesome" value="${E(m.icon)}"><button type="button" data-act="gdel" data-list="moods" data-i="${i}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}<button type="button" data-act="gadd-mood"><i class="fa-solid fa-plus"></i> ${E(L('Ed.Add'))}</button> <button type="button" data-act="variants"><i class="fa-solid fa-masks-theater"></i> ${E(L('Var.Open'))}</button></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.Milestones'))}</legend><div class="mrd-ms-list">${g.markers.milestones.map((m,i)=>`<div class="mrd-ms"><input data-gpath="markers.milestones.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(m.label)}" aria-label="${E(L('Ed.Label'))}">${chip(`markers.milestones.${i}.public`,m.public!==false,'Ed.MsPublicShort','Ed.MsPublic','eye')}<button type="button" data-act="gdel" data-list="markers.milestones" data-i="${i}" title="${E(L('Ed.Delete'))}"><i class="fa-solid fa-trash"></i></button></div>`).join('')}</div><button type="button" data-act="gadd-milestone"><i class="fa-solid fa-plus"></i> ${E(L('Ed.Add'))}</button></fieldset>
  <fieldset class="wide"><legend>${E(L('Ed.Clocks'))}</legend><div class="mrd-clock-list">${g.markers.clocks.map((m,i)=>{const n=(m.phrases??[]).filter(Boolean).length;return `<div class="mrd-clock-card"><div class="mrd-clock-head"><input data-gpath="markers.clocks.${i}.label" placeholder="${E(L('Ed.Label'))}" value="${E(m.label)}" aria-label="${E(L('Ed.Label'))}"><label class="mrd-seg" title="${E(L('Ed.Segments'))}"><i class="fa-solid fa-chart-pie" aria-hidden="true"></i><input type="number" min="2" max="12" data-gpath="markers.clocks.${i}.segments" data-num value="${m.segments}" aria-label="${E(L('Ed.Segments'))}"></label><button type="button" data-act="gdel" data-list="markers.clocks" data-i="${i}" title="${E(L('Ed.Delete'))}"><i class="fa-solid fa-trash"></i></button></div><div class="mrd-clock-opts">${chip(`markers.clocks.${i}.public`,m.public===true,'Ed.ClockPublicShort','Ed.ClockPublic','eye')}${chip(`markers.clocks.${i}.announce`,m.announce===true,'Ed.ClockAnnounceShort','Ed.ClockAnnounce','bullhorn')}</div><label class="mrd-phrases-l"><span>${E(L('Ed.ClockPhrasesShort',{n,total:m.segments}))}</span><textarea class="mrd-phrases" data-gpath="markers.clocks.${i}.phrases" data-lines title="${E(L('Ed.ClockPhrases'))}" placeholder="${E(L('Ed.ClockPhrases'))}">${E((m.phrases??[]).join('\n'))}</textarea></label></div>`;}).join('')}</div><button type="button" data-act="gadd-clock"><i class="fa-solid fa-plus"></i> ${E(L('Ed.Add'))}</button></fieldset></div>`;
 }
 html(){
  // Una sola pasada por las escenas por render (cada consulta normaliza la configuración de todas).
  this.configured=configuredScenes();
  const scenes=game.scenes.contents,cur=this.scene,cfgd=new Set(this.configured.map(x=>x.scene.id)),g=globalSettings();
  const q=this.filter.toLowerCase(),list=scenes.map(s=>`<button type="button" ${q&&!s.name.toLowerCase().includes(q)?'hidden':''} class="mrd-ed-item ${cur?.id===s.id?'is-current':''} ${cfgd.has(s.id)?'':'no-cfg'}" data-scene="${s.id}"><i class="fa-solid fa-${cfgd.has(s.id)?'circle-check':'circle'}" aria-hidden="true"></i> ${E(s.name)}</button>`).join('');
  const tabs=['scene','floor','global'].map(t=>`<button type="button" role="tab" class="${this.tab===t?'is-on':''}" data-tab="${t}" aria-selected="${this.tab===t}">${E(L('Ed.Tab_'+t))}</button>`).join('');
  let body='';
  if(this.tab==='global')body=this.globalTab(g);else if(!cur)body=`<p>${E(L('Ed.NoScenes'))}</p>`;else body=this.tab==='floor'?this.floorTab(this.cfg):this.sceneTab(this.cfg,g);
  return `<div class="mrd-ed"><nav class="mrd-ed-list" aria-label="${E(L('Ed.Scenes'))}"><input type="search" class="mrd-filter" placeholder="${E(L('Ed.Filter'))}" value="${E(this.filter)}"><div class="mrd-ed-items">${list}</div><div class="mrd-ed-actions"><button type="button" data-act="import"><i class="fa-solid fa-file-import"></i> ${E(L('Ed.Import'))}</button><button type="button" data-act="export"><i class="fa-solid fa-file-export"></i> ${E(L('Ed.Export'))}</button><button type="button" data-act="example"><i class="fa-solid fa-flask"></i> ${E(L('Ed.Example'))}</button><button type="button" data-act="tutorial"><i class="fa-solid fa-graduation-cap"></i> ${E(L('Tutorial'))}</button><input type="file" accept="application/json,.json" hidden class="mrd-file"></div></nav><section class="mrd-ed-main"><header><h2>${E(this.tab==='global'?L('Ed.Tab_global'):cur?.name??'')}</h2><div role="tablist" class="mrd-tabs">${tabs}</div></header><div class="mrd-ed-body">${body}</div></section></div>`;
 }
 /* ---------- eventos ---------- */
 async commit(mut,{rerender=true}={}){
  const s=this.scene;if(!s)return;const c=structuredClone(this.cfg);mut(c);await saveSceneConfig(s,normalizeSceneConfig(c));if(rerender)this.render();
 }
 async commitGlobal(mut,{rerender=true}={}){const g=structuredClone(globalSettings());mut(g);await saveGlobal(g);if(rerender)this.render();}
 bind(root){
  // `root` sobrevive a los renders (solo se sustituye su contenido): los oyentes del contenedor se añaden una sola vez;
  // si se repitieran, cada clic dispararía tantos renders como renders previos (crece al doble por clic y bloquea el navegador).
  if(!root.dataset.mrdBound){
   root.dataset.mrdBound='1';
   root.addEventListener('click',e=>this.onClick(e));
   root.addEventListener('change',e=>this.onChange(e));
   const clr=()=>root.querySelectorAll('.mrd-emotifs .drop-before,.mrd-emotifs .drop-after,.mrd-emotifs .over').forEach(x=>x.classList.remove('drop-before','drop-after','over'));
   root.addEventListener('dragstart',e=>{const h=e.target.closest?.('[data-edrag]');if(!h)return;const kind=h.dataset.edrag;
    this.mdrag={kind,id:kind==='motif'?h.closest('[data-emotif]').dataset.emotif:h.closest('[data-egroup]').dataset.egroup};
    e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',this.mdrag.id);e.dataTransfer.setDragImage(h.closest(kind==='motif'?'[data-emotif]':'[data-egroup]'),12,12);});
   root.addEventListener('dragend',()=>{this.mdrag=null;clr();});
   root.addEventListener('dragover',e=>{if(this.mdrag){clr();const s=this.motifDropSpot(e);if(s){e.preventDefault();s.el.classList.add(s.cls);}return;}
    if(e.target.closest('[data-drop],[data-drop-add]')){e.preventDefault();e.target.closest('[data-drop],[data-drop-add]').classList.add('over');}});
   root.addEventListener('dragleave',e=>e.target.closest?.('[data-drop],[data-drop-add]')?.classList.remove('over'));
   root.addEventListener('drop',e=>{if(!this.mdrag)return this.onDrop(e);e.preventDefault();clr();const s=this.motifDropSpot(e),d=this.mdrag;this.mdrag=null;if(!s)return;
    this.commitGlobal(g=>{if(d.kind==='motif')g.motifs=moveMotif(g.motifs,d.id,s.group,s.before);else g.motifGroups=moveGroup(g.motifGroups,d.id,s.before);});});
  }
  // El buscador filtra la lista en el sitio, sin rehacer la ventana en cada tecla.
  root.querySelector('.mrd-filter')?.addEventListener('input',e=>{this.filter=e.target.value;const q=this.filter.toLowerCase();for(const b of root.querySelectorAll('.mrd-ed-item'))b.hidden=!!q&&!b.textContent.toLowerCase().includes(q);});
  this.bindFloor(root);
 }
 async onDrop(e){
  const z=e.target.closest('[data-drop],[data-drop-add]');if(!z)return;e.preventDefault();z.classList.remove('over');
  const ref=refFromDrop(dragData(e),z.dataset.accept);if(!ref)return ui.notifications.warn(L('Ed.BadDrop'));
  if(z.dataset.dropAdd){const k=z.dataset.dropAdd;
   if(k==='g:effects')return this.commitGlobal(g=>g.effects.push({id:'e'+Date.now().toString(36),label:'',icon:'wave-square',sound:ref}));
   return this.commit(c=>c[k].push(k==='cues'?{label:'',icon:'wave-square',sound:ref}:k==='images'?{ref,label:'',pos:'c'}:{ref,label:''}));}
  const p=z.dataset.drop;if(p.startsWith('g:'))return this.commitGlobal(g=>setPath(g,p.slice(2),ref));
  return this.commit(c=>setPath(c,p,ref));
 }
 async onChange(e){
  const t=e.target;
  if(t.matches('[data-motif]'))return this.commit(c=>{const all=globalSettings().motifs.map(m=>m.id),on=new Set(c.motifs??all);t.checked?on.add(t.dataset.motif):on.delete(t.dataset.motif);c.motifs=all.every(x=>on.has(x))?null:[...on];},{rerender:false});
  if(t.matches('[data-motif-group]'))return this.commitGlobal(g=>{g.motifs=moveMotif(g.motifs,t.dataset.motifGroup,t.value);});
  if(t.matches('[data-gpath]')){const v=t.dataset.bool!==undefined?t.checked:t.dataset.lines!==undefined?t.value.split(/\r?\n/):t.dataset.num!==undefined?Number(t.value):t.value;return this.commitGlobal(g=>setPath(g,t.dataset.gpath,v),{rerender:false});}
  if(this.tab==='floor'&&this.perspChange(t))return;
  if(t.matches('[data-path]')){
   const p=t.dataset.path;
   if(t.dataset.src!==undefined)return this.commit(c=>setPath(c,p,t.value.trim()?{src:t.value.trim()}:null));
   const v=t.dataset.num!==undefined?Number(t.value):(t.dataset.null!==undefined&&!t.value?null:t.value);
   return this.commit(c=>setPath(c,p,v),{rerender:t.dataset.path.startsWith('stage')});
  }
 }
 async onClick(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.scene){this.sceneId=b.dataset.scene;return this.render();}
  if(b.dataset.tab){this.tab=b.dataset.tab;return this.render();}
  const a=b.dataset.act;if(!a)return;
  if(a.startsWith('p-'))return this.perspAction(a,b);
  const refAt=p=>p.startsWith('g:')?getPath(globalSettings(),p.slice(2)):getPath(this.cfg,p);
  switch(a){
   case 'clear':{const p=b.dataset.path;return p.startsWith('g:')?this.commitGlobal(g=>setPath(g,p.slice(2),null)):this.commit(c=>setPath(c,p,null));}
   case 'del':return this.commit(c=>c[b.dataset.list].splice(Number(b.dataset.i),1));
   case 'gdel':return this.commitGlobal(g=>getPath(g,b.dataset.list).splice(Number(b.dataset.i),1));
   case 'pick':{const p=b.dataset.path;const fp=new foundry.applications.apps.FilePicker.implementation({type:b.dataset.type,callback:path=>p==='thumb'?this.commit(c=>{c.thumb=path;}):p.startsWith('g:')?this.commitGlobal(g=>setPath(g,p.slice(2),{src:path})):this.commit(c=>setPath(c,p,{src:path}))});return fp.render(true);}
   case 'test':{const r=refAt(b.dataset.path);return b.dataset.mode==='fx'?playEffect(r,this.scene):playRef(r,this.scene);}
   case 'auto':return this.autoconfigure();
   case 'img-pick':{const last=[...this.cfg.images].reverse().find(i=>i.ref?.src)?.ref.src??'',current=last.includes('/')?last.slice(0,last.lastIndexOf('/')):'';
    return pickImages({current,onPick:async paths=>{const have=new Set(this.cfg.images.map(i=>i.ref?.src).filter(Boolean)),add=paths.filter(p=>!have.has(p));
     if(add.length)await this.commit(c=>{for(const src of add){const dir=src.split('/').slice(-2,-1)[0]??'';let group=dir;try{group=decodeURIComponent(dir);}catch{}c.images.push({ref:{src},label:'',group,pos:'c'});}});ui.notifications.info(L('Ed.ImagesAdded',{n:add.length}));}});}
   case 'copy':{const src=sceneConfig(game.scenes.get(this.element.querySelector('.copy-from').value));if(!src)return;return this.commit(c=>{Object.assign(c,structuredClone({...src,ref:c.ref,thumb:c.thumb,name:c.name}));});}
   case 'unconfig':await clearSceneConfig(this.scene);return this.render();
   case 'clear-anchors':return this.stageCommit(s=>{s.anchors=[];});
   case 'variants':return openVariants();
   case 'gadd-mood':return this.commitGlobal(g=>g.moods.push({id:'a'+Date.now().toString(36),label:L('Ed.NewMood'),icon:'face-meh'}));
   case 'gadd-motif-group':return this.commitGlobal(g=>g.motifGroups.push({id:'g'+Date.now().toString(36),label:L('Ed.NewMotifGroup')}));
   case 'gadd-motif':return this.commitGlobal(g=>g.motifs.push({id:'m'+Date.now().toString(36),label:L('Ed.NewMotif'),icon:'music',music:null}));
   case 'gdefault-motifs':return this.commitGlobal(g=>{const have=new Set(g.motifs.map(m=>m.id));for(const [id,es,en,icon] of DEFAULT_MOTIFS)if(!have.has(id))g.motifs.push({id,label:game.i18n.lang==='es'?es:en,icon,music:null});});
   case 'gadd-milestone':return this.commitGlobal(g=>g.markers.milestones.push({id:'h'+Date.now().toString(36),label:L('Ed.NewMilestone'),public:true}));
   case 'gadd-clock':return this.commitGlobal(g=>g.markers.clocks.push({id:'r'+Date.now().toString(36),label:L('Ed.NewClock'),segments:6,public:false,announce:false,phrases:[]}));
   case 'import':return this.element.querySelector('.mrd-file').click();
   case 'export':{const p=exportPack();return foundry.utils.saveDataToFile(JSON.stringify(p,null,1),'application/json',`mr-direccion-${game.world.id}.json`);}
   case 'example':{const r=await installExample();ui.notifications.info(L('Ed.ExampleDone',{n:r.done.length}));this.sceneId=game.scenes.find(s=>s.getFlag(ID,'example')==='camino')?.id??this.sceneId;return this.render();}
   case 'tutorial':return game.modules.get(ID).api.startTutorial();
  }
 }
 async autoconfigure(){
  const s=this.scene,tokenActorIds=s.tokens.contents.map(t=>t.actorId).filter(Boolean);
  const prop=proposeConfig({sceneName:s.name,tokenActorIds,
   playlists:game.playlists.contents.map(p=>({name:p.name,sounds:p.sounds.contents.map(x=>({name:x.name,uuid:x.uuid}))})),
   journals:game.journal.contents.map(j=>({name:j.name,uuid:j.uuid,pages:j.pages.contents.map(p=>({name:p.name,uuid:p.uuid}))})),
   actors:game.actors.contents.map(a=>({id:a.id,name:a.name,uuid:a.uuid}))});
  await this.commit(c=>{if(!c.music&&prop.music)c.music=prop.music;if(!c.reading&&prop.reading)c.reading=prop.reading;if(!c.figures.length)c.figures=prop.figures;});
  ui.notifications.info(L('Ed.AutoDone',{m:prop.found.music?'✓':'✗',r:prop.found.reading?'✓':'✗',f:prop.found.figures}));
 }
 async importFile(file){
  try{const r=await importPack(await file.text());ui.notifications.info(L('Ed.Imported',{n:r.done.length,m:r.missing.length}));if(r.missing.length)console.warn(`${ID} | escenas sin encontrar`,r.missing);this.render();}
  catch(err){ui.notifications.error(L('Ed.ImportError',{e:err.message}));}
 }
 _onRender(ctx,o){super._onRender?.(ctx,o);this.element.querySelector('.mrd-file')?.addEventListener('change',e=>{const f=e.target.files[0];if(f)this.importFile(f);});}
}
let instance=null;
export function openEditor(sceneId,{tab=null}={}){
 if(!game.user.isGM)return null;
 if(instance?.rendered){if(sceneId)instance.sceneId=sceneId;if(tab)instance.tab=tab;if(sceneId||tab)instance.render();instance.bringToFront?.();return instance;}
 instance=new DirectionEditor(sceneId?{sceneId}:{});if(tab)instance.tab=tab;instance.render({force:true});return instance;
}
export class EditorMenu extends ApplicationV2{
 static DEFAULT_OPTIONS={id:'mr-direccion-menu',window:{title:'MRDIR.Ed.Title'},position:{width:10,height:10}};
 async render(){openEditor();return this;}
}
Object.assign(DirectionEditor.prototype,PerspectiveTab);
