import {ID,globalSettings,sceneConfig} from './store.mjs';
import {MOOD_NORMAL} from './core/schema.mjs';
import {E} from './core/ids.mjs';
import {L} from './ui.mjs';
/** Ánimos de las figuras. El máster asigna a cada actor una imagen por ánimo (bandera `mr-direccion.moods` del actor: {id: ruta});
 * quien controla el token cambia de ánimo desde el HUD (clic derecho). La imagen original se guarda en el token (`moodBase`) para volver a «Normal». */
const docOf=t=>t?.document??t;
// Un token o un actor (ficha). Las variantes viven siempre en el actor del mundo, también para tokens sin vincular.
const actorOf=doc=>doc instanceof Actor?(doc.isToken?game.actors?.get(doc.token?.actorId)??doc:doc):game.actors?.get(doc?.actorId)??doc?.actor??null;
export const variantsOf=doc=>actorOf(doc)?.getFlag?.(ID,'moods')??{};
export const moodLabel=m=>m.label||(game.i18n.has(`MRDIR.Mood.${m.id}`)?L(`Mood.${m.id}`):m.id);
const moodOf=doc=>doc.flags?.[ID]?.mood??MOOD_NORMAL;
/** Cambio que pone el ánimo `id` en un token, o null si no hay nada que cambiar. */
function moodPatch(doc,id){
 if(moodOf(doc)===id)return null;
 const base=doc.flags?.[ID]?.moodBase??doc.texture.src;
 if(id===MOOD_NORMAL)return {'texture.src':base,[`flags.${ID}.mood`]:MOOD_NORMAL,[`flags.${ID}.-=moodBase`]:null};
 const src=variantsOf(doc)[id];if(!src)return null;
 return {'texture.src':src,[`flags.${ID}.mood`]:id,[`flags.${ID}.moodBase`]:base};
}
export async function setMood(token,id){
 const doc=docOf(token);if(!doc?.isOwner)return false;
 const p=moodPatch(doc,id);if(p)await doc.update(p,{mrdOldSrc:{[doc.id]:doc.texture.src}});return !!p;
}
/** Ánimo de la escena (editor): lo reciben al mostrarla, o al colocarlas, las figuras que tienen esa variante. */
export async function applySceneMood(scene){
 const id=sceneConfig(scene)?.mood;if(!id||!game.user.isGM)return 0;
 const ch=scene.tokens.contents.map(t=>{const p=moodPatch(t,id);return p&&{_id:t.id,...p};}).filter(Boolean);
 // mrdOldSrc: el reajuste por perspectiva busca los pies con las medidas de la imagen anterior.
 if(ch.length)await scene.updateEmbeddedDocuments('Token',ch,{mrdOldSrc:Object.fromEntries(ch.map(c=>[c._id,scene.tokens.get(c._id).texture.src]))});return ch.length;
}
/** Ventana del máster: una imagen por ánimo para el actor del token. */
async function editVariants(doc){
 const actor=actorOf(doc);if(!actor)return;
 const v=variantsOf(doc),moods=globalSettings().moods;
 if(!moods.length)return ui.notifications.warn(L('Mood.NoMoods'));
 const row=m=>`<div class="mrd-mood-row"><img src="${E(v[m.id]||'icons/svg/mystery-man.svg')}" alt=""><label><i class="fa-solid fa-${E(m.icon)}" aria-hidden="true"></i> ${E(moodLabel(m))}</label><input type="text" data-mood="${E(m.id)}" value="${E(v[m.id]??'')}" placeholder="${E(L('Mood.Path'))}"><button type="button" data-pick="${E(m.id)}" title="${E(L('Mood.Pick'))}"><i class="fa-solid fa-folder-open"></i></button></div>`;
 const out=await foundry.applications.api.DialogV2.wait({
  window:{title:L('Mood.Title',{name:actor.name}),icon:'fa-solid fa-masks-theater'},classes:['mrd-win','mrd-moods-dialog'],position:{width:560},
  content:`<p class="mrd-hint">${E(L('Mood.Hint'))}</p>${moods.map(row).join('')}`,
  render:(ev,dialog)=>{const root=(dialog?.element??ev?.target?.element);root?.addEventListener('click',e=>{
   const b=e.target.closest('[data-pick]');if(!b)return;const input=root.querySelector(`[data-mood="${b.dataset.pick}"]`);
   new foundry.applications.apps.FilePicker.implementation({type:'image',current:input.value,callback:path=>{input.value=path;input.closest('.mrd-mood-row').querySelector('img').src=path;}}).render(true);
  });},
  buttons:[{action:'ok',label:L('Mood.Save'),icon:'fa-solid fa-check',default:true,callback:(e,b,dialog)=>Object.fromEntries([...(dialog?.element??b.form).querySelectorAll('[data-mood]')].map(i=>[i.dataset.mood,i.value.trim()]))},{action:'cancel',label:L('Mood.Cancel')}],
  rejectClose:false});
 if(!out||out==='cancel')return;
 // Se sustituye la lista entera: un ánimo vaciado desaparece.
 await actor.update({[`flags.${ID}.-=moods`]:null},{render:false});
 const keep=Object.fromEntries(Object.entries(out).filter(([,src])=>src));
 if(Object.keys(keep).length)await actor.setFlag(ID,'moods',keep);
}
export function registerMoods(){
 // Botón «Variantes…» en la cabecera de la ficha del actor (solo el máster): no hace falta colocar el token.
 const sheetButton=actor=>({icon:'fa-solid fa-masks-theater',label:L('Mood.Edit'),onClick:()=>editVariants(actor)});
 Hooks.on('getHeaderControlsApplicationV2',(app,controls)=>{
  if(game.user.isGM&&app.document instanceof Actor)controls.push({...sheetButton(app.document),action:'mrdMoods'});
 });
 Hooks.on('getActorSheetHeaderButtons',(app,buttons)=>{
  if(game.user.isGM&&app.actor)buttons.unshift({...sheetButton(app.actor),class:'mrd-moods',onclick:()=>editVariants(app.actor)});
 });
 Hooks.on('renderTokenHUD',(hud,html)=>{
  const root=html instanceof HTMLElement?html:html?.[0],doc=hud.document??hud.object?.document;if(!root||!doc?.isOwner)return;
  const v=variantsOf(doc),moods=globalSettings().moods.filter(m=>v[m.id]);
  if(!moods.length&&!game.user.isGM)return;
  const cur=moodOf(doc),item=(id,icon,label)=>`<button type="button" class="mrd-mood ${cur===id?'is-on':''}" data-mood="${E(id)}" title="${E(label)}" aria-pressed="${cur===id}"><i class="fa-solid fa-${E(icon)}" aria-hidden="true"></i><span>${E(label)}</span></button>`;
  const wrap=document.createElement('div');wrap.className='mrd-mood-hud';
  wrap.innerHTML=`<button type="button" class="control-icon mrd-mood-toggle" title="${E(L('Mood.Hud'))}" aria-label="${E(L('Mood.Hud'))}"><i class="fa-solid fa-masks-theater" aria-hidden="true"></i></button>
  <div class="mrd-mood-palette" hidden>${item(MOOD_NORMAL,'user',L('Mood.normal'))}${moods.map(m=>item(m.id,m.icon,moodLabel(m))).join('')}${game.user.isGM?`<button type="button" class="mrd-mood mrd-mood-edit" data-edit><i class="fa-solid fa-pen" aria-hidden="true"></i><span>${E(L('Mood.Edit'))}</span></button>`:''}</div>`;
  const pal=wrap.querySelector('.mrd-mood-palette');
  wrap.addEventListener('click',async e=>{
   e.preventDefault();e.stopPropagation();
   if(e.target.closest('.mrd-mood-toggle')){pal.hidden=!pal.hidden;wrap.classList.toggle('is-open',!pal.hidden);return;}
   if(e.target.closest('[data-edit]')){hud.close?.();return editVariants(doc);}
   const b=e.target.closest('[data-mood]');if(b)await setMood(doc,b.dataset.mood);
  });
  (root.querySelector('.col.left')??root).append(wrap);
 });
}
