import {ID,sceneConfig,saveSceneConfig} from './store.mjs';
import {find} from './refs.mjs';
import {facingAngle} from './core/geometry.mjs';
import {figureOptions,stageLayout,rowLayout,depthPatch,snapFeet,sizePatch,coverPosition,missingCast,effectiveStage,vpAnchors,boxPatch,fullToken,FIGURE_DEFAULTS} from './core/perspective.mjs';
import {normalizeSceneConfig} from './core/schema.mjs';
import {figureMetrics} from './core/metrics.mjs';
import {metricsOf,ensureMetrics} from './metrics.mjs';
/** Módulos que ajustan fichas por su cuenta: se les avisa de que estas ya están colocadas para que no las reajusten. */
const FOREIGN=['mr-trono-de-la-sed'];
const foreignFlags=()=>Object.fromEntries(FOREIGN.filter(id=>game.modules.get(id)?.active).map(id=>[id,{placed:true}]));
const activeGM=()=>game.user.isGM&&(!game.users.activeGM||game.users.activeGM.id===game.user.id);
export const options=()=>figureOptions(game.settings.get(ID,'figures'));
const stageOf=scene=>{const c=sceneConfig(scene);return c?effectiveStage(c.stage,(scene.width||16)/(scene.height||9)):null;};
/** Las opciones (giro, línea de desplazamiento, escala por profundidad, tamaño) valen para TODAS las fichas de una escena configurada. */
const managed=scene=>!!sceneConfig(scene);
/** Imagen de una ficha (documento de token o actor) y sus medidas reales (pies y parte visible) o, si aún no se midieron, las estándar. */
const srcOf=t=>t?.texture?.src??t?._source?.texture?.src??t?.prototypeToken?.texture?.src;
/** Estatura de una figura respecto a una persona (1): bandera `mr-direccion.stature` del token o de su actor (un enano .75, un mediano .6, un gigante 2). */
const statureOf=d=>{const v=Number(d?.flags?.[ID]?.stature??d?._source?.flags?.[ID]?.stature??(d?.actor??game.actors?.get(d?.actorId))?.flags?.[ID]?.stature);return Number.isFinite(v)&&v>0?Math.min(4,Math.max(.2,v)):1;};
const figOpts=(src,doc)=>({...figureMetrics(FIGURE_DEFAULTS,metricsOf(src)),stature:statureOf(doc)});
/** El cuadro de selección no crece con la figura: se queda en una casilla a los pies y la imagen se escala (core/perspective boxPatch). */
const unitOf=scene=>scene.grid?.size||100;
const srcTok=t=>t._source??t;
const full=(scene,t,o)=>fullToken(srcTok(t),unitOf(scene),o);
const boxed=(scene,p,o,t)=>boxPatch(p,unitOf(scene),o,Math.sign(srcTok(t??{}).texture?.scaleX??1)||1);
/** Solo las fichas colocadas por la barra (o de actores de la lista) reciben el tamaño inicial al crearse. */
const isCast=(scene,token)=>{
 if(token.getFlag?.(ID,'placed')||token._source?.flags?.[ID]?.placed)return true;
 const c=sceneConfig(scene);return !!c&&c.figures.some(f=>find(f.ref,'actor')?.id===token.actorId);
};
export function visibleBounds(scene){
 if(!globalThis.canvas?.ready||canvas.scene?.id!==scene.id)return undefined;
 const rect=canvas.dimensions.sceneRect,k=canvas.stage.scale.x,sc=canvas.screenDimensions;
 const x=Math.max(0,canvas.stage.pivot.x-sc[0]/(2*k)-rect.x),y=Math.max(0,canvas.stage.pivot.y-sc[1]/(2*k)-rect.y);
 return {x,y,width:Math.min(scene.width-x,sc[0]/k),height:Math.min(scene.height-y,sc[1]/k)};
}
export async function placeActors(scene,actors){
 const o=options(),found=o.depthScale?stageOf(scene):null,pending=missingCast(scene.tokens.contents,actors);
 if(!pending.length)return 0;
 // Sin puntos de colocación, el reparto se escalona a lo largo de rayos que salen del punto de fuga (o del centro del horizonte).
 const stage=found&&!found.anchors?.length?{...found,anchors:vpAnchors(found.vp??[.5,found.eye],scene.tokens.size+pending.length)}:found;
 await ensureMetrics(pending.map(srcOf));
 const per=pending.map(a=>figOpts(srcOf(a),a));
 const b=visibleBounds(scene),pos=stage?stageLayout(scene,pending.length,scene.tokens.size,o.tokenPixels,stage,b,undefined,per):rowLayout(scene,pending.length,scene.tokens.size,o.tokenPixels,b);
 const docs=[];
 for(let i=0;i<pending.length;i++){
  const proto=pending[i].prototypeToken;const t=await pending[i].getTokenDocument({...boxed(scene,pos[i],per[i],proto),lockRotation:o.lockRotation,flags:{...foreignFlags(),[ID]:{placed:true}}});docs.push(t.toObject());
 }
 await scene.createEmbeddedDocuments('Token',docs);return docs.length;
}
/** Actores de la escena como documentos completos (un uuid de compendio da solo una entrada de índice: se carga entero). */
export async function resolveActors(refs){
 const out=[];
 for(const ref of refs){
  let a=find(ref,'actor');
  if(a&&typeof a.getTokenDocument!=='function'&&a.uuid)a=await fromUuid(a.uuid).catch(()=>null);
  if(a&&typeof a.getTokenDocument==='function')out.push(a);
 }
 return out;
}
export const castOf=scene=>resolveActors((sceneConfig(scene)?.figures??[]).map(f=>f.ref));
/** Fichas sobre las que actúa la barra de tamaño: todas las de la escena o solo las seleccionadas (en la escena que se está viendo). */
export function targetTokens(scene,target){
 if(!scene)return [];
 if(target!=='selected')return scene.tokens.contents;
 if(!globalThis.canvas?.ready||canvas.scene?.id!==scene.id)return [];
 const ids=new Set((canvas.tokens?.controlled??[]).map(t=>t.id));
 return scene.tokens.contents.filter(t=>ids.has(t.id));
}
/** Pone las fichas elegidas a `pixels` (con suelo marcado y escala por profundidad, ese es el tamaño en primer plano). */
export async function resizeTokens(scene,target,pixels){
 if(!activeGM())return 0;const o=options(),stage=o.depthScale?stageOf(scene):null;
 const tokens=targetTokens(scene,target);await ensureMetrics(tokens.map(srcOf));
 const ch=tokens.map(t=>{const o=figOpts(srcOf(t),t);return {_id:t.id,...boxed(scene,sizePatch(scene,full(scene,t,o),pixels,stage,o),o,t)};});
 if(ch.length)await scene.updateEmbeddedDocuments('Token',ch,{mrdDepth:true,animate:false});return ch.length;
}
export const resizeFigures=(scene,selectedOnly=false)=>resizeTokens(scene,selectedOnly?'selected':'all',options().tokenPixels);
export async function setOption(key,value){
 if(!activeGM())return;const next=figureOptions({...options(),[key]:value});await game.settings.set(ID,'figures',next);
 if(key==='lockRotation')for(const s of game.scenes){
  if(!managed(s))continue;
  const up=s.tokens.contents.filter(t=>t.lockRotation!==next.lockRotation).map(t=>({_id:t.id,lockRotation:next.lockRotation}));
  if(up.length)await s.updateEmbeddedDocuments('Token',up);
 }
}
let adjusting=false;
/** `force`: el botón «Ajustar pantalla» rellena la pantalla con la imagen de la escena sin deformarla, aunque «mantener a pantalla completa» esté desactivado. */
export function fitScreen(center=true,force=false){
 if(adjusting||!canvas?.ready)return;
 if(!force&&(!options().cover||!sceneConfig(canvas.scene)))return; // canvasPan llega en cada fotograma: primero lo barato
 const old={x:canvas.stage.pivot.x,y:canvas.stage.pivot.y,scale:canvas.stage.scale.x};
 const p=coverPosition(canvas.dimensions.sceneRect,canvas.screenDimensions,old,center);if(!p)return;
 if(['x','y','scale'].every(k=>Math.abs(old[k]-p[k])<1e-5))return;
 adjusting=true;try{canvas.pan(p);}finally{adjusting=false;}
}
/** Posición y tamaño de la ficha `token` (cuadro `cur`, hecho para la imagen `old`) con la imagen `now`, o null si no cambian. */
function reframe(token,cur,old,now){
 const scene=token.parent,stage=options().depthScale?stageOf(scene):null,swapped=old!==now,src=token._source;
 if(!stage&&!(swapped&&managed(scene)))return null;
 const o=figOpts(now,token),was=figOpts(old,token),unit=unitOf(scene),f=full(scene,cur,was),S=f.height*unit;
 if(swapped)f.y+=S*(o.foot-was.foot); // misma posición de los pies con la imagen nueva
 // Pies sobre un muro o en el vacío: al suelo pisable más cercano (stage.walk).
 if(stage){const [sx,sy]=snapFeet(stage,(f.x+S/2)/scene.width,(f.y+S*(1-o.foot))/scene.height,scene.width/scene.height);f.x=sx*scene.width-S/2;f.y=sy*scene.height-S*(1-o.foot);}
 let fig=f;
 if(!stage){ // sin perspectiva: la misma altura visible que tenía la figura
  const S2=S*was.visible/o.visible,feet=f.y+S*(1-o.foot);
  fig={x:f.x+S/2-S2/2,y:feet-S2*(1-o.foot),width:S2/unit,height:S2/unit};
 }
 const patch=boxed(scene,stage?depthPatch(scene,f,options().tokenPixels,stage,{},o):fig,o,token);
 if(Math.abs(patch.texture.scaleY-Math.abs(src.texture?.scaleY??1))<.01&&Math.abs(patch.width-src.width)<.01&&Math.abs((patch.sort??0)-(src.sort??0))<2&&Math.abs(patch.y-src.y)<1&&Math.abs(patch.x-src.x)<1)return null;
 return patch;
}
/** Reajuste que acompaña al cambio de imagen de `token` a `now` (ánimos), para mandarlo en la misma actualización. */
export async function swapPatch(token,now){
 const old=srcOf(token);await ensureMetrics([now,old]).catch(()=>{});
 return reframe(token,token._source,old,now);
}
export function registerFigureHooks(){
 // Alejar la escena: sin margen (padding 0, lo normal en escenas de imagen) Foundry no deja alejar más allá de llenar la pantalla.
 // En las escenas de Dirección el zoom baja hasta un 35 % de ese tamaño. Foundry recalcula las medidas al redimensionar la ventana.
 const allowZoomOut=()=>{if(!canvas?.ready||!canvas.dimensions||!managed(canvas.scene))return;const d=canvas.dimensions,fit=Math.min(window.innerWidth/d.sceneWidth,window.innerHeight/d.sceneHeight);d.scale.min=Math.min(d.scale.min,fit*.35);};
 // Foundry rehace las medidas al cargar y al redimensionar: se repone en cada movimiento de cámara (barato si ya está puesto).
 Hooks.on('canvasReady',allowZoomOut);Hooks.on('canvasPan',allowZoomOut);window.addEventListener('resize',()=>setTimeout(allowZoomOut,300));
 // Giro y línea de desplazamiento: todas las fichas de las escenas configuradas.
 // Otros módulos (p. ej. MR Token Stage) pueden quitar el giro automático del movimiento: el giro se aplica también aquí, tras el movimiento.
 const facing=new Map();
 Hooks.on('preMoveToken',(token,mv,opts)=>{
  if(!managed(token.parent))return;const o=options();
  // Los reajustes de tamaño del propio módulo mueven la ficha unos píxeles: ni giran ni dibujan regla.
  if(opts?.mrdDepth){mv.autoRotate=false;mv.showRuler=false;return;}
  mv.autoRotate=!o.lockRotation;if(o.hideTrails)mv.showRuler=false;
  facing.delete(token.id);
  if(o.lockRotation||token.lockRotation)return;
  try{const a=facingAngle(token.getCenterPoint(mv.origin),token.getCenterPoint(mv.destination));if(a!==null)facing.set(token.id,a);}catch(e){console.warn(`${ID} | giro`,e);}
 });
 Hooks.on('updateToken',(token,ch,opts,userId)=>{
  if(userId!==game.user.id||!facing.has(token.id)||opts?.mrdRot||(ch.x===undefined&&ch.y===undefined))return;
  const rot=facing.get(token.id);facing.delete(token.id);
  if(Math.abs((((token._source.rotation-rot)%360)+540)%360-180)<.5)return;
  token.update({rotation:rot},{mrdRot:true,animate:true}).catch(e=>console.warn(`${ID} | giro`,e));
 });
 Hooks.on('preCreateToken',token=>{
  const scene=token.parent;if(!managed(scene))return;const o=options();
  token.updateSource({lockRotation:o.lockRotation});
  const stage=o.depthScale?stageOf(scene):null;if(!stage||token._source.flags?.[ID]?.placed||!isCast(scene,token))return;
  const unit=scene.grid.size||100,n=Math.min(o.tokenPixels,scene.height,scene.width)/unit;
  const fo=figOpts(srcOf(token),token),S=n*unit,[sx,sy]=snapFeet(stage,(token.x+S/2)/scene.width,(token.y+S*(1-fo.foot))/scene.height,scene.width/scene.height);
  token.updateSource(boxed(scene,depthPatch(scene,{width:n,height:n,x:sx*scene.width-S/2,y:sy*scene.height-S*(1-fo.foot)},o.tokenPixels,stage,{},fo),fo,token));
 });
 // Al arrastrar una figura hacia el fondo se empequeñece; hacia el frente, crece. En v13 el movimiento fija width/height durante
 // la propia actualización, así que el reajuste es una segunda actualización, hecha por quien movió la ficha.
 Hooks.on('updateToken',(token,ch,opts,userId)=>{
  // También al cambiar de imagen (ánimos): la nueva tiene los pies y la altura visible en otro sitio del dibujo.
  if(opts?.mrdDepth||userId!==game.user.id||!token.isOwner||(ch.x===undefined&&ch.y===undefined&&ch.texture?.src===undefined))return;
  // Los pies se buscan con las medidas de la imagen para la que se hizo el cuadro (la anterior, si acaba de cambiar).
  const old=opts?.mrdOldSrc?.[token.id]??srcOf(token),now=srcOf(token);
  // token.x/y puede ir por detrás (posición animada): la destino está en el cambio y en _source.
  const src=token._source,cur={...src,x:ch.x??src.x,y:ch.y??src.y};
  const go=()=>{const patch=reframe(token,cur,old,now);if(patch)token.update(patch,{mrdDepth:true,animate:false}).catch(e=>console.warn(`${ID} | reajuste por profundidad`,e));};
  // Con las medidas estándar (imagen aún sin medir) el primer movimiento tras cargar la escena salía de otro tamaño: se espera a medirla.
  if(metricsOf(now)&&metricsOf(old))go();else ensureMetrics([now,old]).then(go,go);
 });
 // Las medidas reales de las imágenes se leen antes de hacer falta: al cargar la escena (fichas y reparto) y al crear una ficha.
 const warm=()=>{const s=canvas?.scene;if(!s||!managed(s))return;ensureMetrics(s.tokens.map(srcOf));castOf(s).then(a=>ensureMetrics(a.map(srcOf))).catch(()=>{});};
 Hooks.on('canvasReady',warm);Hooks.on('createToken',t=>{if(managed(t.parent))ensureMetrics([srcOf(t)]);});
 Hooks.on('canvasReady',()=>fitScreen());Hooks.on('canvasPan',()=>fitScreen(false));
}
