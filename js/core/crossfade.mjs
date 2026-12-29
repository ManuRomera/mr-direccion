/** Fundido cruzado: la entrante sube y las salientes bajan a la vez, de modo que la suma de volúmenes es constante. */
export const DEFAULT_FADE=3.5;
export const AMBIENTS=Object.freeze({light:{dark:0,level:.35},dim:{dark:.38,level:.3},dark:{dark:.72,level:.22}});
export const ambientFor=key=>AMBIENTS[key]??null;
export const audioVolume=(level,quiet)=>{const n=Number(level);return Math.min(1,Math.max(0,Number.isFinite(n)?n:.3))*(quiet?.28:1);};
/** Backwards-compatible world mix: "level" remains the music fader used by existing macros.
 * The new master and FX faders default to unity so old worlds keep their exact previous mix.
 * Music quiet mode attenuates only music; FX retain the gain of their original sound. */
export const clampGain=(value,fallback=1)=>{const n=value==null||value===''?NaN:Number(value);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):fallback;};
export function normalizeMix(value={}){
 const x=value??{},level=clampGain(x.level??x.musicLevel,.3);
 return {level,musicLevel:level,masterLevel:clampGain(x.masterLevel),fxLevel:clampGain(x.fxLevel),quiet:!!x.quiet};
}
export function channelGain(value,channel,base=1){
 const m=normalizeMix(value);
 return channel==='fx'?clampGain(base,.5)*m.fxLevel*m.masterLevel:audioVolume(m.musicLevel,m.quiet)*m.masterLevel;
}
export const fadeMs=(seconds,fallback=DEFAULT_FADE)=>{const n=Number(seconds);return Math.round(Math.min(10,Math.max(.3,Number.isFinite(n)&&n>0?n:fallback))*1000);};
/** Ganancia de entrada y de salida en el instante t∈[0,1] para un volumen objetivo V. */
export function crossfadeGain(t,V){const x=Math.min(1,Math.max(0,t));return {in:V*x,out:V*(1-x)};}
/** Qué suena y qué debe salir: todo lo que suena y no es la pista pedida (también si se repite la misma: no hay hueco). */
export function crossfadePlan(playing,target){return {leaving:playing.filter(s=>s!==target),starting:!playing.includes(target)};}
/** Clave de un sonido gestionado: el mismo archivo puede existir como música (bucle) y como efecto. */
export const soundKey=(channel,path)=>`${channel}|${path}`;
export const baseName=p=>{try{return decodeURIComponent(String(p).split('/').pop()).replace(/\.[^.]+$/,'');}catch{return String(p);}};
