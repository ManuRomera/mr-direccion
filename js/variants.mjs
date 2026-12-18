import {ID,globalSettings} from './store.mjs';
import {E} from './core/ids.mjs';
import {L} from './ui.mjs';
import {moodLabel} from './moods.mjs';
const {ApplicationV2}=foundry.applications.api;
const moodsOf=a=>a.getFlag(ID,'moods')??{};
/** Ventana del máster con todos los personajes y sus variantes de ánimo: una fila por actor, una columna por ánimo.
 * Una casilla vacía significa que ese personaje no tiene ese ánimo (sus jugadores no lo ven). */
export class MoodVariants extends ApplicationV2{
 static DEFAULT_OPTIONS={id:'mr-direccion-variants',classes:['mrd-variants','mrd-win'],tag:'div',window:{title:'MRDIR.Var.Title',icon:'fa-solid fa-masks-theater',resizable:true},position:{width:980,height:700}};
 q='';show=null;type='';actorId=null;
 async _prepareContext(){return {};}
 async _renderHTML(){return this.html();}
 _replaceHTML(html,content){const y=content.querySelector('.mrd-vt-body')?.scrollTop??0;content.innerHTML=html;const b=content.querySelector('.mrd-vt-body');if(b)b.scrollTop=y;this.bind(content);this.filter(content);}
 /** Abre (o enfoca) la ventana; con actorId muestra solo ese personaje. */
 static open({actorId=null}={}){
  if(!game.user.isGM)return null;
  const app=foundry.applications.instances.get('mr-direccion-variants')??new MoodVariants();
  if(actorId){app.actorId=actorId;app.q='';}
  if(app.rendered)app.bringToFront();app.render({force:true});return app;
 }
 html(){
  const moods=globalSettings().moods,actors=game.actors.contents.slice().sort((a,b)=>a.name.localeCompare(b.name));
  // Primera vez: si ya hay personajes con variantes se muestran solo esos; si no, todos.
  this.show??=actors.some(a=>Object.keys(moodsOf(a)).length)?'with':'all';
  const types=[...new Set(actors.map(a=>a.type))];
  const typeName=t=>{const k=CONFIG.Actor.typeLabels?.[t];return k?game.i18n.localize(k):t;};
  const only=this.actorId&&game.actors.get(this.actorId);
  // Los tokens animados (WebM…) se ven como vídeo mudo en bucle: un <img> los dejaría en blanco.
  const media=(src,alt,extra='')=>/\.(webm|mp4|m4v|ogv)(\?|$)/i.test(src)?`<video src="${E(src)}" aria-label="${E(alt)}" ${extra} autoplay loop muted playsinline disablepictureinpicture preload="metadata"></video>`:`<img src="${E(src)}" alt="${E(alt)}" ${extra} loading="lazy">`;
  const cell=(m,v)=>{const src=v[m.id];return `<td class="mrd-vt-cell ${src?'has':''}"><button type="button" class="mrd-vt-pick" data-pick="${E(m.id)}" title="${E(src?`${moodLabel(m)} · ${src}`:L('Var.Add',{mood:moodLabel(m)}))}">${src?media(src,moodLabel(m)):'<i class="fa-solid fa-plus" aria-hidden="true"></i>'}</button>${src?`<button type="button" class="mrd-vt-clear" data-clear="${E(m.id)}" title="${E(L('Var.Clear'))}" aria-label="${E(L('Var.Clear'))}"><i class="fa-solid fa-xmark"></i></button>`:''}</td>`;};
  const rows=actors.map(a=>{const v=moodsOf(a),n=moods.filter(m=>v[m.id]).length;
   return `<tr data-actor="${a.id}" data-name="${E(a.name.toLocaleLowerCase())}" data-type="${E(a.type)}" data-n="${n}"><th scope="row"><div class="mrd-vt-who">${media(a.prototypeToken?.texture?.src||a.img,'',`title="${E(L('Mood.normal'))}"`)}<span><b>${E(a.name)}</b><small class="${n===moods.length?'full':n?'part':''}">${E(L('Var.Count',{n,total:moods.length}))}</small></span></div></th>${moods.map(m=>cell(m,v)).join('')}</tr>`;}).join('');
  return `<div class="mrd-vt"><header class="mrd-vt-tools">
   <input type="search" class="mrd-vt-q" placeholder="${E(L('Var.Search'))}" aria-label="${E(L('Var.Search'))}" value="${E(this.q)}">
   <div class="mrd-vt-seg" role="radiogroup" aria-label="${E(L('Var.Show'))}">${['with','missing','all'].map(k=>`<label><input type="radio" name="mrd-vt-show" value="${k}" ${this.show===k?'checked':''}> ${E(L('Var.Show_'+k))}</label>`).join('')}</div>
   ${types.length>1?`<select class="mrd-vt-type" aria-label="${E(L('Var.Type'))}"><option value="">${E(L('Var.AllTypes'))}</option>${types.map(t=>`<option value="${E(t)}" ${this.type===t?'selected':''}>${E(typeName(t))}</option>`).join('')}</select>`:''}
   ${only?`<button type="button" class="mrd-vt-only" data-unfocus title="${E(L('Var.ShowAll'))}">${E(only.name)} <i class="fa-solid fa-xmark"></i></button>`:''}
   <button type="button" class="mrd-vt-moods" data-moods><i class="fa-solid fa-list"></i> ${E(L('Var.EditMoods'))}</button>
  </header>
  <p class="mrd-hint">${E(L('Var.Hint'))}</p>
  <div class="mrd-vt-body">${moods.length?`<table><thead><tr><th scope="col">${E(L('Var.Character'))}</th>${moods.map(m=>`<th scope="col"><i class="fa-solid fa-${E(m.icon)}" aria-hidden="true"></i> ${E(moodLabel(m))}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table><p class="mrd-vt-empty" hidden>${E(L('Var.Empty'))}</p>`:`<p>${E(L('Mood.NoMoods'))}</p>`}</div></div>`;
 }
 /** Filtra sin volver a pintar (escribir en la búsqueda no pierde el foco). */
 filter(root=this.element){
  const q=this.q.toLocaleLowerCase(),total=globalSettings().moods.length;let shown=0;
  for(const tr of root.querySelectorAll('tbody tr')){const n=Number(tr.dataset.n);
   const who=this.actorId?tr.dataset.actor===this.actorId:(!q||tr.dataset.name.includes(q));
   const ok=who&&(!this.type||tr.dataset.type===this.type)&&(this.actorId||this.show==='all'||(this.show==='with'?n>0:n>0&&n<total));
   tr.hidden=!ok;shown+=ok;}
  const empty=root.querySelector('.mrd-vt-empty');if(empty)empty.hidden=!!shown;
 }
 bind(root){
  root.querySelector('.mrd-vt-q')?.addEventListener('input',e=>{this.q=e.target.value;if(this.actorId){this.actorId=null;root.querySelector('.mrd-vt-only')?.remove();}this.filter(root);});
  root.addEventListener('change',e=>{
   if(e.target.name==='mrd-vt-show'){this.show=e.target.value;if(this.actorId){this.actorId=null;root.querySelector('.mrd-vt-only')?.remove();}this.filter(root);}
   if(e.target.matches('.mrd-vt-type')){this.type=e.target.value;this.filter(root);}
  });
  root.addEventListener('click',async e=>{
   if(e.target.closest('[data-unfocus]')){this.actorId=null;return this.render();}
   if(e.target.closest('[data-moods]'))return game.modules.get(ID).api.openEditor(null,{tab:'global'});
   const tr=e.target.closest('tr[data-actor]'),actor=tr&&game.actors.get(tr.dataset.actor);if(!actor)return;
   const clear=e.target.closest('[data-clear]');
   if(clear)return actor.update({[`flags.${ID}.moods.-=${clear.dataset.clear}`]:null});
   const pick=e.target.closest('[data-pick]');if(!pick)return;
   const id=pick.dataset.pick,cur=moodsOf(actor)[id]??actor.prototypeToken?.texture?.src??'';
   new foundry.applications.apps.FilePicker.implementation({type:'imagevideo',current:cur,callback:src=>actor.update({[`flags.${ID}.moods.${id}`]:src})}).render(true);
  });
 }
}
export const openVariants=opts=>MoodVariants.open(opts);
/** Mantiene la ventana al día cuando cambian actores o la lista de ánimos, y pone el acceso en la pestaña de Actores. */
export function registerVariants(){
 let t=null;const refresh=()=>{clearTimeout(t);t=setTimeout(()=>{const app=foundry.applications.instances.get('mr-direccion-variants');if(app?.rendered)app.render();},120);};
 for(const h of ['createActor','updateActor','deleteActor'])Hooks.on(h,refresh);
 Hooks.on('updateSetting',s=>{if(s.key===`${ID}.global`)refresh();});
 Hooks.on('renderActorDirectory',(app,html)=>{
  const root=html instanceof HTMLElement?html:html?.[0];if(!game.user.isGM||!root||root.querySelector('.mrd-vt-open'))return;
  const at=root.querySelector('.header-actions')??root.querySelector('.directory-header');if(!at)return;
  const b=document.createElement('button');b.type='button';b.className='mrd-vt-open';b.innerHTML=`<i class="fa-solid fa-masks-theater" aria-hidden="true"></i> ${E(L('Var.Open'))}`;
  b.addEventListener('click',()=>openVariants());at.append(b);
 });
}
