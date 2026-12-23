import {IMAGE_POS} from './images.mjs';
import {stageMethod} from './perspective.mjs';
/** Paquete de dirección: JSON versionado con validación y normalización. Lógica pura. */
export const SCHEMA=1;
export const AMBIENT_KEYS=['light','dim','dark'];
const UUID=/^(Compendium\.|[A-Z][A-Za-z]+\.[A-Za-z0-9]{16})/;
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const str=(v,d='')=>typeof v==='string'?v:d;
const num=(v,d,min,max)=>{const n=Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):d;};
/** Ref: {uuid} | {src} | {flag:[scope,key,value]} | {name} | {sceneFlag:[scope,key]}. Una cadena se interpreta como uuid o como ruta de archivo. */
export function normalizeRef(r){
 if(typeof r==='string'&&r)return UUID.test(r)?{uuid:r}:{src:r};
 if(!isObj(r))return null;
 if(typeof r.uuid==='string'&&r.uuid)return {uuid:r.uuid};
 if(typeof r.src==='string'&&r.src)return {src:r.src};
 if(Array.isArray(r.flag)&&r.flag.length===3)return {flag:r.flag.map(String)};
 if(Array.isArray(r.sceneFlag)&&r.sceneFlag.length===2)return {sceneFlag:r.sceneFlag.map(String)};
 if(typeof r.name==='string'&&r.name)return {name:r.name};
 return null;
}
export const DEFAULT_MOTIFS=Object.freeze([['batalla','Batalla','Battle','swords'],['tension','Tensión','Tension','eye'],['persecucion','Persecución','Chase','person-running'],['sigilo','Sigilo','Stealth','user-secret'],['horror','Horror','Horror','ghost'],['duelo','Duelo','Mourning','cross'],['esperanza','Esperanza','Hope','dove'],['misterio','Misterio','Mystery','magnifying-glass']]);
/** Ánimos de las figuras: el máster asigna a cada actor una imagen por ánimo; «normal» (la imagen original del token) siempre existe. */
export const DEFAULT_MOODS=Object.freeze([['asustado','face-grimace'],['combate','hand-fist'],['investigacion','magnifying-glass'],['herido','droplet'],['alegre','face-smile']].map(([id,icon])=>({id,label:'',icon})));
export const MOOD_NORMAL='normal';
function cue(c,i,w){
 if(!isObj(c)){w.push(`cue ${i}: no es un objeto`);return null;}
 const sound=normalizeRef(c.sound);if(!sound){w.push(`cue ${i}: falta sound`);return null;}
 return {label:str(c.label),icon:str(c.icon,'wave-square'),sound};
}
function sceneCfg(s,i,w,ids){
 const p=`scenes[${i}]`;if(!isObj(s)){w.push(`${p}: no es un objeto`);return null;}
 const ref=normalizeRef(s.ref);if(!ref){w.push(`${p}.ref: falta (uuid, flag o name)`);return null;}
 const st=isObj(s.stage)?s.stage:{};
 const quad=q=>Array.isArray(q)&&q.length===4&&q.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))?q.map(a=>[+num(a[0],.5,0,1).toFixed(4),+num(a[1],.5,0,1).toFixed(4)]):null;
 const floor=quad(st.floor?.quad)?{quad:quad(st.floor.quad),widthM:num(st.floor.widthM,2,.05,200)}:null;
 // Polígono de 3 a 32 vértices (suelo pisable, planos elevados que no son rectángulos: una escalinata, un estrado).
 const poly=q=>Array.isArray(q)&&q.length>=3&&q.length<=32&&q.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))?q.map(a=>[+num(a[0],.5,0,1).toFixed(4),+num(a[1],.5,0,1).toFixed(4)]):null;
 // widthM solo si el plano se calibró en el editor; sin él, k va dado (negativo = plano por encima de la cámara).
 const planes=(Array.isArray(st.planes)?st.planes:[]).slice(0,16).map(p=>poly(p?.quad)?{quad:poly(p.quad),widthM:Number(p.widthM)>0?num(p.widthM,1,.05,200):null,k:Number(p.k)&&Math.abs(p.k)>=.05?num(p.k,1,-20,20):null,h:Number(p.h)>0?num(p.h,.2,.005,1):null}:null).filter(Boolean);
 const walk=(Array.isArray(st.walk)?st.walk:[]).slice(0,16).map(poly).filter(Boolean);
 const method=stageMethod(st),sil=v=>Array.isArray(v)&&v.length===2&&v.every(o=>[o?.x,o?.y,o?.h].every(Number.isFinite))?v.map(o=>({x:num(o.x,.5,0,1),y:num(o.y,.9,0,1),h:num(o.h,.2,.01,.95)})):null;
 const anchors=(Array.isArray(st.anchors)?st.anchors:[]).filter(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)).map(a=>[num(a[0],.5,0,1),num(a[1],.9,0,1)]);
 if(s.ambient!=null&&!AMBIENT_KEYS.includes(s.ambient))w.push(`${p}.ambient: «${s.ambient}» no válido`);
 return {ref,order:num(s.order,i,-9999,9999),name:str(s.name),reading:normalizeRef(s.reading),music:normalizeRef(s.music),
  motifs:Array.isArray(s.motifs)?s.motifs.map(String):null,cues:(Array.isArray(s.cues)?s.cues:[]).map((c,k)=>cue(c,k,w)).filter(Boolean),
  ambient:AMBIENT_KEYS.includes(s.ambient)?s.ambient:null,
  figures:(Array.isArray(s.figures)?s.figures:[]).map(f=>({ref:normalizeRef(f?.ref??f),label:str(f?.label)})).filter(f=>f.ref),
  handouts:(Array.isArray(s.handouts)?s.handouts:[]).map(h=>({ref:normalizeRef(h?.ref??h),label:str(h?.label)})).filter(h=>h.ref),
  images:(Array.isArray(s.images)?s.images:[]).map(h=>({ref:normalizeRef(h?.ref??h),label:str(h?.label),group:str(h?.group),pos:IMAGE_POS.includes(h?.pos)?h.pos:'c'})).filter(h=>h.ref),
  notes:str(s.notes),thumb:str(s.thumb),mood:str(s.mood)||null,
  stage:{method,mode:method==='none'?'none':method==='exit'?'vanishing':'horizon',fine:num(st.fine,1,.5,2),people:sil(st.people),eye:num(st.eye,.5,-3,1.5),
   vp:Array.isArray(st.vp)&&st.vp.length===2&&st.vp.every(Number.isFinite)?[num(st.vp[0],.5,-2,3),num(st.vp[1],.5,-3,1.5)]:null,
   ref:Array.isArray(st.ref)&&st.ref.length===4&&st.ref.every(Number.isFinite)?(([a,b,c,d])=>[Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d)])(st.ref.map(v=>num(v,0,0,1))):null,
   refM:num(st.refM,2.1,.3,50),k:Number(st.k)>0?num(st.k,1,.05,20):null,floor,planes,walk,anchors}};
}
/** Frases de un reloj: una por casilla, en orden; admite lista o texto con una por línea. */
const phrases=v=>{const a=Array.isArray(v)?v:typeof v==='string'?v.split(/\r?\n/):[];const o=a.slice(0,12).map(x=>String(x??'').trim());while(o.length&&!o[o.length-1])o.pop();return o;};
export function normalizeSettings(raw){
 const s=isObj(raw)?raw:{},m=isObj(s.markers)?s.markers:{};
 const seen=new Set(),uniq=(a,k)=>a.filter(x=>x&&x.id&&!seen.has(k+x.id)&&seen.add(k+x.id));
 return {fade:s.fade==null?null:num(s.fade,3.5,.3,10),
  motifs:uniq((Array.isArray(s.motifs)?s.motifs:[]).map(x=>isObj(x)&&x.id?{id:String(x.id),label:str(x.label,String(x.id)),icon:str(x.icon,'music'),music:normalizeRef(x.music),group:str(x.group)}:null),'m'),
  motifGroups:uniq((Array.isArray(s.motifGroups)?s.motifGroups:[]).map(x=>isObj(x)&&x.id?{id:String(x.id),label:str(x.label,String(x.id))}:null),'g'),
  moods:Array.isArray(s.moods)?uniq(s.moods.map(x=>isObj(x)&&x.id&&String(x.id)!==MOOD_NORMAL?{id:String(x.id),label:str(x.label),icon:str(x.icon,'face-meh')}:null),'a'):null,
  effects:uniq((Array.isArray(s.effects)?s.effects:[]).map(x=>isObj(x)&&x.id&&normalizeRef(x.sound)?{id:String(x.id),label:str(x.label),icon:str(x.icon,'wave-square'),sound:normalizeRef(x.sound)}:null),'e'),
  markers:{milestones:uniq((Array.isArray(m.milestones)?m.milestones:[]).map(x=>isObj(x)&&x.id?{id:String(x.id),label:str(x.label,String(x.id)),public:x.public!==false}:null),'h'),
   clocks:uniq((Array.isArray(m.clocks)?m.clocks:[]).map(x=>isObj(x)&&x.id?{id:String(x.id),label:str(x.label,String(x.id)),segments:Math.round(num(x.segments,6,2,12)),public:x.public===true,announce:x.announce===true,phrases:phrases(x.phrases)}:null),'c')}};
}
export const normalizeSceneConfig=(s,w=[])=>sceneCfg(s,0,w,new Set());
/** Migra a la versión actual (hoy solo existe la 1). */
export function migratePack(raw){
 if(!isObj(raw))throw new Error('El paquete debe ser un objeto JSON');
 if(raw.schema===undefined)return {...raw,schema:SCHEMA};
 if(!Number.isInteger(raw.schema)||raw.schema<1)throw new Error('schema no válido');
 if(raw.schema>SCHEMA)throw new Error(`El paquete usa el esquema ${raw.schema}; este módulo entiende hasta el ${SCHEMA}. Actualiza MR- Dirección.`);
 return raw;
}
export function validatePack(raw){
 const errors=[],warnings=[];let src;
 try{src=migratePack(typeof raw==='string'?JSON.parse(raw):raw);}catch(e){return {ok:false,errors:[e.message],warnings,pack:null};}
 if(!str(src.id))errors.push('id: falta');
 if(!Array.isArray(src.scenes))errors.push('scenes: debe ser una lista');
 const settings=normalizeSettings(src.settings),scenes=(Array.isArray(src.scenes)?src.scenes:[]).map((s,i)=>sceneCfg(s,i,warnings));
 const known=new Set(settings.motifs.map(m=>m.id));
 scenes.forEach((s,i)=>{if(!s){errors.push(`scenes[${i}]: no válida`);return;}for(const m of s.motifs??[])if(!known.has(m))warnings.push(`scenes[${i}].motifs: «${m}» no está definido en settings.motifs`);});
 if(errors.length)return {ok:false,errors,warnings,pack:null};
 return {ok:true,errors,warnings,pack:{schema:SCHEMA,id:String(src.id),title:str(src.title,String(src.id)),version:str(src.version,'1.0.0'),author:str(src.author),license:str(src.license),settings,scenes}};
}
/** ¿Esta escena (con sus datos) coincide con la ref? Se usa tanto en runtime como en tests. */
export function sceneMatches(ref,scene){
 if(ref.uuid)return scene.uuid===ref.uuid;
 if(ref.flag)return String(scene.flags?.[ref.flag[0]]?.[ref.flag[1]])===ref.flag[2];
 if(ref.name)return scene.name===ref.name;
 return false;
}
