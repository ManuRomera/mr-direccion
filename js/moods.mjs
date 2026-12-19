import {ID,globalSettings,sceneConfig} from './store.mjs';
import {MOOD_NORMAL} from './core/schema.mjs';
import {E} from './core/ids.mjs';
import {L} from './ui.mjs';
import {openVariants} from './variants.mjs';
import {swapPatch} from './figures.mjs';
/** Ánimos de las figuras. El máster asigna a cada actor una imagen por ánimo (bandera `mr-direccion.moods` del actor: {id: ruta});
 * quien controla el token cambia de ánimo desde el HUD (clic derecho). La imagen original se guarda en el token (`moodBase`) para volver a «Normal». */
const docOf=t=>t?.document??t;
// Un token o un actor (ficha). Las variantes viven siempre en el actor del mundo, también para tokens sin vincular.
const actorOf=doc=>doc instanceof Actor?(doc.isToken?game.actors?.get(doc.token?.actorId)??doc:doc):game.actors?.get(doc?.actorId)??doc?.actor??null;
export const variantsOf=doc=>actorOf(doc)?.getFlag?.(ID,'moods')??{};
export const moodLabel=m=>m.label||(game.i18n.has(`MRDIR.Mood.${m.id}`)?L(`Mood.${m.id}`):m.id);
/** Por la ruta, no por el dibujo: justo tras cambiar de ánimo la ficha aún se está redibujando. */
export const isVideoDoc=doc=>/\.(webm|mp4|m4v|ogv)(\?|$)/i.test(doc?.texture?.src??'');
const moodOf=doc=>doc.flags?.[ID]?.mood??MOOD_NORMAL;
/** Cambio que pone el ánimo `id` en un token, o null si no hay nada que cambiar. */
function moodPatch(doc,id){
 if(moodOf(doc)===id)return null;
 const base=doc.flags?.[ID]?.moodBase??doc.texture.src;
 if(id===MOOD_NORMAL)return {'texture.src':base,[`flags.${ID}.mood`]:MOOD_NORMAL,[`flags.${ID}.-=moodBase`]:null};
 const src=variantsOf(doc)[id];if(!src)return null;
 return {'texture.src':src,[`flags.${ID}.mood`]:id,[`flags.${ID}.moodBase`]:base};
}
/** Fundido entre la imagen vieja y la nueva (filtro de transición de Foundry; sin duración, el cambio de imagen es un corte).
 *  Objeto nuevo en cada llamada: Foundry escribe en las opciones de la actualización (movimiento) y no admite reutilizarlas. */
const moodFade=()=>({animation:{duration:700,transition:'fade'},mrdDepth:true});
// ponytail: duración fija; hacerla ajuste si alguien la quiere más lenta o rápida.
/** El cambio de ánimo y su reajuste de pies y tamaño en una sola actualización, para que el fundido no se corte a medias. */
async function moodUpdate(doc,id){
 const p=moodPatch(doc,id);if(!p)return null;
 return foundry.utils.mergeObject(foundry.utils.expandObject(p),await swapPatch(doc,p['texture.src'])??{});
}
export async function setMood(token,id){
 const doc=docOf(token);if(!doc?.isOwner)return false;
 const p=await moodUpdate(doc,id);if(p)await doc.update(p,moodFade());return !!p;
}
/** Pausa de los tokens de vídeo, en tres niveles (el más concreto manda): bandera `paused` del token, bandera `videosPaused`
 * de la escena y ajuste de mundo `videosPaused`. Cada cliente congela el fotograma al dibujar el token o al cambiar cualquiera
 * de los tres. Sigue puesta al cambiar de ánimo: el vídeo nuevo sale también quieto. */
export const scenePaused=scene=>scene?.flags?.[ID]?.videosPaused??game.settings.get(ID,'videosPaused');
const pausedOf=doc=>doc?.flags?.[ID]?.paused??scenePaused(doc?.parent);
export async function setPaused(token,paused){
 const doc=docOf(token);if(!doc?.isOwner)return null;
 paused??=!pausedOf(doc);await doc.update({[`flags.${ID}.paused`]:paused});return paused;
}
const unsetTokens=scene=>{const ch=scene.tokens.filter(t=>t.flags?.[ID]?.paused!==undefined).map(t=>({_id:t.id,[`flags.${ID}.-=paused`]:null}));return ch.length?scene.updateEmbeddedDocuments('Token',ch):null;};
/** Todos los vídeos de una escena (también los que se coloquen después); sin valor, alterna. Quita las pausas sueltas de sus tokens. */
export async function pauseScene(scene,paused){
 if(!game.user.isGM||!scene)return null;paused??=!scenePaused(scene);
 await scene.update({[`flags.${ID}.videosPaused`]:paused});await unsetTokens(scene);return paused;
}
/** Todos los vídeos de todas las escenas; sin valor, alterna. Quita las pausas de escenas y tokens. */
export async function pauseAll(paused){
 if(!game.user.isGM)return null;paused??=!game.settings.get(ID,'videosPaused');
 for(const s of game.scenes){if(s.flags?.[ID]?.videosPaused!==undefined)await s.update({[`flags.${ID}.-=videosPaused`]:null});await unsetTokens(s);}
 await game.settings.set(ID,'videosPaused',paused);return paused;
}
/** Pausa (o reanuda) a la vez varias fichas sueltas de una escena. */
export async function pauseMany(scene,tokens,paused){
 if(!game.user.isGM||!scene||!tokens.length)return 0;
 await scene.updateEmbeddedDocuments('Token',tokens.map(t=>({_id:t.id,[`flags.${ID}.paused`]:paused})));return tokens.length;
}
export const applyPauseAll=()=>canvas?.tokens?.placeables.forEach(t=>applyPause(t));
function applyPause(token,drawn=false){
 const v=token?.isVideo&&!token.isPreview?token.sourceElement:null;if(!v)return;
 if(!pausedOf(token.document)){if(!drawn&&v.paused)game.video.play(v,{volume:0}).catch(()=>{});return;}
 // Antes del primer clic Foundry guarda el vídeo en `pending` y lo arrancaría al desbloquear.
 for(const p of game.video.pending)if(p[0]===v)game.video.pending.delete(p);
 // Al dibujarlo Foundry acaba de pedir play(): pausar ya rompería esa promesa (AbortError), así que se pausa al arrancar.
 if(!drawn||v.paused)v.pause();else v.addEventListener('playing',()=>{if(pausedOf(token.document))v.pause();},{once:true});
}
/** Ánimo `id` para varias fichas de una escena (las que tienen esa variante; «normal» vale para todas). Devuelve cuántas cambian. */
export async function setMoodMany(scene,tokens,id){
 if(!game.user.isGM||!scene)return 0;
 const ch=(await Promise.all(tokens.map(async t=>{const p=await moodUpdate(t,id);return p&&{_id:t.id,...p};}))).filter(Boolean);
 if(ch.length)await scene.updateEmbeddedDocuments('Token',ch,moodFade());return ch.length;
}
/** Ánimo de la escena (editor): lo reciben al mostrarla, o al colocarlas, las figuras que tienen esa variante. */
export async function applySceneMood(scene){
 const id=sceneConfig(scene)?.mood;return id?setMoodMany(scene,scene.tokens.contents,id):0;
}
/** Para el menú de la barra: cuántas de estas fichas tienen cada ánimo disponible y cuál llevan todas (o null). */
export function moodSummary(tokens){
 const has=id=>id===MOOD_NORMAL?tokens.length:tokens.filter(t=>variantsOf(t)[id]).length;
 const cur=new Set(tokens.map(moodOf));
 return {has,current:cur.size===1?[...cur][0]:null,videos:tokens.filter(isVideoDoc).length,paused:tokens.filter(t=>isVideoDoc(t)&&pausedOf(t)).length};
}
/** Variantes de un personaje: abre la ventana central de variantes centrada en su actor (el del mundo, también para tokens sin vincular). */
function editVariants(doc){const a=actorOf(doc);if(a)openVariants({actorId:a.id});}
/* Cambio de imagen sin hueco. Al acabar el fundido Foundry redibuja la ficha: la deja invisible, clona el vídeo, espera a que cargue
 * y lo arranca en un punto al azar; esos fotogramas sin ficha (y el salto de pose) se veían como un parpadeo. Mientras tanto, una copia
 * fija de la imagen nueva (la misma con la que acabó el fundido) ocupa su sitio y se desvanece en cuanto el vídeo nuevo pinta. */
const ghostOf=(mesh,tex)=>{
 const P=foundry.canvas?.primary?.PrimarySpriteMesh;if(!P||!canvas?.primary)return null;
 const g=new P({texture:tex,name:'mrd-ghost'});
 g.anchor.copyFrom(mesh.anchor);g.position.copyFrom(mesh.position);g.rotation=mesh.rotation;g.alpha=mesh.alpha;
 g.width=mesh.width;g.height=mesh.height;g.scale.x*=Math.sign(mesh.scale.x)||1;g.scale.y*=Math.sign(mesh.scale.y)||1;
 g.elevation=mesh.elevation;g.sortLayer=mesh.sortLayer;g.sort=mesh.sort;
 return canvas.primary.addChild(g);
};
function retireGhost(g,token){
 const v=game.video.getVideoSource(token.texture),t0=performance.now();let shown=0;
 const tick=()=>{
  const now=performance.now(),gone=token.destroyed||!token.mesh?.visible&&now-t0>3000;
  if(!shown&&(gone||now-t0>3000||!v||(v.readyState>=2&&!v.seeking)))shown=now+50; // un fotograma más para que PIXI suba el del vídeo
  if(shown&&now>shown)g.alpha=Math.max(0,g.alpha-(canvas.app.ticker.deltaMS/150));
  if(gone||(shown&&g.alpha<=0)){canvas.app.ticker.remove(tick);g.destroy({texture:false});}
 };
 canvas.app.ticker.add(tick);
}
function patchTokenDraw(){
 // En clear() (v13) o _clear() (v14), que draw() llama antes de _draw(): la ficha aún tiene su sitio y su tamaño. La copia se retira en drawToken.
 const C=CONFIG.Token.objectClass,name='_clear' in C.prototype?'_clear':'clear',orig=C.prototype[name];if(orig.mrdGhost)return;
 const clear=function(...args){
  const src=this.document?.texture?.src,m=this.mesh;
  if(this.mrdSwap===src&&!this.mrdGhost&&m&&!m.destroyed&&m.visible){
   const tex=foundry.canvas.getTexture?.(src),g=tex?ghostOf(m,tex):null;
   if(g){
    this.mrdGhost=g;setTimeout(()=>{if(!g.destroyed&&this.mrdGhost===g)ghostDone(this);},5000); // por si el dibujo falla
    // Sin azar: el vídeo sigue desde el fotograma con que acabó el fundido.
    const d=this.document;d.getFlag=(scope,key)=>scope==='core'&&key==='randomizeVideo'?false:Object.getPrototypeOf(d).getFlag.call(d,scope,key);
   }
  }
  this.mrdSwap=null;return orig.apply(this,args);
 };
 clear.mrdGhost=true;C.prototype[name]=clear;
}
function ghostDone(token){const g=token.mrdGhost;if(!g)return;token.mrdGhost=null;delete token.document.getFlag;retireGhost(g,token);}
export function registerMoods(){
 Hooks.once('setup',patchTokenDraw);
 // Solo los cambios de ánimo con fundido (las opciones de la actualización llegan a todos los clientes).
 Hooks.on('updateToken',(doc,ch,opts)=>{if(opts?.animation?.transition&&ch.texture?.src&&doc.object)doc.object.mrdSwap=ch.texture.src;});
 Hooks.on('drawToken',t=>{applyPause(t,true);ghostDone(t);});
 Hooks.on('updateToken',(doc,ch)=>{if(foundry.utils.hasProperty(ch,`flags.${ID}.paused`)||foundry.utils.hasProperty(ch,`flags.${ID}.-=paused`))applyPause(doc.object);});
 Hooks.on('updateScene',(s,ch)=>{if(s===canvas?.scene&&ch.flags?.[ID]&&Object.keys(ch.flags[ID]).some(k=>/videosPaused/.test(k)))applyPauseAll();});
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
  const col=root.querySelector('.col.left')??root;
  if(hud.object?.isVideo){
   const on=pausedOf(doc),label=L(on?'Video.Resume':'Video.Pause'),b=document.createElement('button');
   b.type='button';b.className=`control-icon mrd-video-pause ${on?'active':''}`;b.title=label;b.setAttribute('aria-label',label);b.setAttribute('aria-pressed',on);
   b.innerHTML=`<i class="fa-solid fa-${on?'play':'pause'}" aria-hidden="true"></i>`;
   b.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();await setPaused(doc);hud.render?.();});
   col.append(b);
  }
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
  col.append(wrap);
 });
}
