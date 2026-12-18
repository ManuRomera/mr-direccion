import {alphaMetrics} from './core/metrics.mjs';
/** Medidas reales (pies y parte visible) de cada imagen de ficha, leídas una vez de su transparencia y guardadas en memoria. */
const cache=new Map(),pending=new Map();
const MAXH=384;
/** Lo ya medido (síncrono, para los ganchos de movimiento): null si aún no se midió o no se pudo. */
export const metricsOf=src=>(src&&cache.get(src))||null;
const VIDEO=/\.(webm|mp4|m4v|ogv)(\?|$)/i;
/** La imagen, o el primer fotograma del vídeo (los WebM con alfa se miden igual que una imagen), con su ancho y alto. */
async function source(src){
 if(!VIDEO.test(src)){const img=new Image();img.decoding='async';img.src=src;await img.decode();return [img,img.naturalWidth,img.naturalHeight];}
 const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=src;
 await new Promise((ok,ko)=>{v.addEventListener('loadeddata',ok,{once:true});v.addEventListener('error',ko,{once:true});setTimeout(ko,8000);});
 const r=[v,v.videoWidth,v.videoHeight];setTimeout(()=>v.removeAttribute('src'));return r;
}
async function measure(src){
 try{
  const [img,w,h]=await source(src);
  const H=Math.min(MAXH,h||MAXH),W=Math.max(2,Math.round(H*(w/(h||1))));
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,W,H);
  return alphaMetrics(ctx.getImageData(0,0,W,H).data,W,H);
 }catch(e){return null;}   // imagen externa o ilegible: se usan las medidas por defecto
}
/** Mide (si hace falta) las imágenes y vídeos dados. */
export function ensureMetrics(srcs){
 const todo=[...new Set((srcs??[]).filter(s=>s&&typeof s==='string'&&!cache.has(s)))];
 return Promise.all(todo.map(s=>{
  if(!pending.has(s))pending.set(s,measure(s).then(m=>{cache.set(s,m);pending.delete(s);return m;}));
  return pending.get(s);
 }));
}
