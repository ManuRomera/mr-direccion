/** Perspectiva de figuras sobre el suelo real del fondo. Lógica pura (sin Foundry) para poder probarla con node --test. */
export const FIGURE_DEFAULTS=Object.freeze({foot:.055,visible:.885,base:360,min:20,max:4000});
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
/** La cabeza de una persona de pie queda en la línea de horizonte (eye): su altura en pantalla es (pies − eye) × alto.
 *  `visible` es la parte útil del token (margen transparente); `pixels` escala todo el reparto a la vez. */
export function figureSize(stage,footY,height,pixels=360,width=Infinity,o=FIGURE_DEFAULTS,fx=null){
 const base=rawHeight(stage,fx,footY/height)*height/o.visible*(stage.fine??1)*(o.stature??1); // stature: estatura de la figura respecto a una persona (enano .75, mediano .6); k: calibración (1 sin ella); en un plano elevado, la del plano; fine: ajuste fino
 return Math.min(o.max,width,height,Math.max(o.min,base*(pixels/o.base)));
}
/** ¿Está el punto (x,y) —fracciones— dentro del cuadrilátero `q`? */
export function inQuad(q,x,y){let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [xi,yi]=q[i],[xj,yj]=q[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;}
/** Escala que corresponde a unos pies en (fx,fy): la del plano elevado (balcón, tarima, escalera) que los contiene o, si no, la de la escena. */
export function planeK(stage,fx,fy){
 // k<0: plano por encima de la cámara (lo alto de una escalinata): sus pies quedan sobre el horizonte y la cuenta cambia de signo.
 if(Number.isFinite(fx))for(const p of stage.planes??[])if(Number.isFinite(p.k)&&p.k!==0&&inQuad(p.quad,fx,fy))return p.k;
 return stage.k??1;
}
/** Altura de una persona con los pies en (fx,fy), en fracción del alto y antes del ajuste fino. Un plano con `h` fija la altura sin mirar la profundidad:
 *  para un estrado o lo alto de una escalinata visto casi de canto (a la altura de los ojos), donde la regla del horizonte no sirve. */
export function rawHeight(stage,fx,fy){
 if(Number.isFinite(fx))for(const p of stage.planes??[])if(p.h>0&&inQuad(p.quad,fx,fy))return p.h;
 return Math.max(.02,(fy-stage.eye)*planeK(stage,fx,fy));
}
/** Suelo pisable: `stage.walk` = polígonos (fracciones) donde puede haber pies; los planos elevados también cuentan. Sin `walk`, todo vale. */
export const onFloor=(stage,x,y)=>!stage?.walk?.length||[...stage.walk,...(stage.planes??[]).map(p=>p.quad)].some(q=>inQuad(q,x,y));
/** Pies fuera del suelo (sobre un muro, en el vacío): el punto pisable más cercano, un pelo hacia dentro. `aspect` mide en proporciones reales. */
export function snapFeet(stage,x,y,aspect=16/9){
 if(onFloor(stage,x,y))return [x,y];
 let best=null,d=Infinity;
 for(const q of [...stage.walk,...(stage.planes??[]).map(p=>p.quad)])for(let i=0;i<q.length;i++){
  const [ax,ay]=q[i],[bx,by]=q[(i+1)%q.length],dx=(bx-ax)*aspect,dy=by-ay,L=dx*dx+dy*dy;
  const t=L?clamp((((x-ax)*aspect)*dx+(y-ay)*dy)/L,0,1):0,px=ax+(bx-ax)*t,py=ay+dy*t,dd=((px-x)*aspect)**2+(py-y)**2;
  if(dd<d){d=dd;best=[px,py,q];}
 }
 // Un pelo hacia el centro del polígono para quedar dentro y no sobre el borde.
 const [px,py,q]=best,cx=q.reduce((s,p)=>s+p[0],0)/q.length,cy=q.reduce((s,p)=>s+p[1],0)/q.length;
 return [px+(cx-px)*.02,py+(cy-py)*.02];
}
export const depthFactor=(stage,footY,height,o=FIGURE_DEFAULTS)=>figureSize(stage,footY,height,o.base,Infinity,o)/o.base;
export const STAGE_MODES=Object.freeze(['horizon','vanishing','none']);
/** El horizonte puede caer fuera de la imagen (cámara en picado: por encima del borde superior, valores negativos). */
export const EYE_MIN=-3,EYE_MAX=1.5;
/** Punto de fuga a partir del RECTÁNGULO DE SALIDA `box`=[x0,y0,x1,y1] (fracciones): donde acaba la perspectiva (el fondo de un pasillo, el final de una calle).
 *  Como en un dibujo de perspectiva con un punto de fuga, cada esquina del cuadro (de la imagen) se une con su esquina del rectángulo y las cuatro líneas se cruzan
 *  en el punto de fuga. Si el rectángulo no es exacto las líneas no se cruzan en un solo punto: se toma el punto que minimiza la distancia a las cuatro
 *  (mínimos cuadrados, en proporciones reales: `aspect` = ancho/alto de la imagen). null si las líneas son paralelas o el rectángulo ocupa todo el cuadro. */
export function vpFromBox(box,aspect=16/9){
 if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite))return null;
 const [x0,y0,x1,y1]=box,pairs=[[[0,0],[x0,y0]],[[1,0],[x1,y0]],[[0,1],[x0,y1]],[[1,1],[x1,y1]]];
 let a=0,b=0,c=0,e=0,f=0;
 for(const [p,q] of pairs){
  const dx=(q[0]-p[0])*aspect,dy=q[1]-p[1],n=Math.hypot(dx,dy);if(n<1e-6)continue;
  const ux=dx/n,uy=dy/n,m11=1-ux*ux,m12=-ux*uy,m22=1-uy*uy,px=p[0]*aspect,py=p[1];
  a+=m11;b+=m12;c+=m22;e+=m11*px+m12*py;f+=m12*px+m22*py;
 }
 const det=a*c-b*b;if(Math.abs(det)<1e-6)return null;
 return [clamp((c*e-b*f)/det/aspect,-2,3),clamp((a*f-b*e)/det,EYE_MIN,EYE_MAX)].map(v=>+v.toFixed(4));
}
/** Punto de fuga de una escena en modo `vanishing`: el que sale del rectángulo de salida y, sin él, el colocado a mano. */
export const derivedVp=(st,aspect=16/9)=>st?.mode==='vanishing'?((st.ref&&vpFromBox(st.ref,aspect))||st.vp||null):null;
/** Métodos de calibración de la perspectiva (uno por escena, `stage.method`):
 *  none = sin perspectiva (mapa cenital) · floor = rectángulo de suelo · exit = pasillo o calle (rectángulo de salida → punto de fuga) ·
 *  people = dos siluetas de persona · ref = objeto de medida conocida (puerta, pared) · manual = horizonte y escala a mano. */
export const METHODS=Object.freeze(['floor','exit','people','ref','manual','none']);
/** Método de una escena guardada antes de que existieran los métodos (deducido de lo que tenía). */
export function stageMethod(st){
 if(METHODS.includes(st?.method))return st.method;
 if(!st||st.mode==='none')return 'none';
 if(st.mode==='vanishing')return 'exit';
 if(st.floor)return 'floor';
 if(Number(st.k)>0)return 'people';
 if(st.ref)return 'ref';
 return st.anchors?.length?'manual':'none';
}
/** Perspectiva efectiva de una escena según su método ({eye,k,vp?,anchors,planes,fine}), o null si no hay que escalar por profundidad
 *  (sin perspectiva, o el método aún no tiene lo que necesita). Con la cámara a nivel el punto de fuga cae en el horizonte: su altura hace de `eye`. */
export function effectiveStage(st,aspect=16/9){
 if(!st)return null;
 const m=stageMethod(st),k0=Number(st.k)>0?st.k:null;
 switch(m){
  case 'none':return null;
  case 'exit':{const vp=(st.ref&&vpFromBox(st.ref,aspect))||st.vp;if(!vp)return null;return {...st,method:m,vp,eye:vp[1],k:(st.ref&&refScale(vp[1],st.ref,st.refM))||k0||1};}
  case 'ref':return st.ref?{...st,method:m,k:refScale(st.eye,st.ref,st.refM)||1}:null;
  case 'floor':case 'people':return k0?{...st,method:m,k:k0}:null;
  default:return {...st,method:m,k:k0||1};
 }
}
/** Altura de una persona (fracción del alto de la imagen) con los pies en (x,y): la que muestran la silueta de prueba y los puntos de colocación. */
export const personHeight=(stage,x,y,pixels=360)=>stage?(rawHeight(stage,x,y)>.02?rawHeight(stage,x,y):0)*(stage.fine??1)*pixels/360:0;
/** Escala de cada plano elevado con el horizonte de la escena (al cambiar el horizonte hay que recalcularlas). */
export function syncPlanes(st,aspect=16/9,pixels=360){
 const s=effectiveStage(st,aspect);if(!s)return st.planes;
 return (st.planes??[]).map(p=>{const r=calibrateFloor(p.quad,p.widthM,{aspect,pixels,eye:s.eye});return {...p,k:r.error?p.k:r.k};});
}
/** Referencia de escala: un rectángulo dibujado sobre algo de medida conocida (la puerta del fondo, una mesa…), `ref`=[x0,y0,x1,y1] en fracciones.
 *  Con una cámara a nivel, una persona al pie del rectángulo mide PERSON_M/refM de su alto; el resto sigue la regla de (pies − horizonte).
 *  `k` es el factor sobre el modelo base (cabeza de la figura en el horizonte): sin referencia vale 1. */
export const PERSON_M=1.75,EYE_M=1.6;
export function refScale(eye,ref,refM=2.1){
 if(!Array.isArray(ref)||ref.length!==4)return null;
 const top=Math.min(ref[1],ref[3]),base=Math.max(ref[1],ref[3]),h=base-top;
 if(!(h>.01)||!(base-eye>.02))return null;
 return clamp(PERSON_M/clamp(refM,.3,50)*h/(base-eye),.25,4);
}
/** Horizonte a la altura de los ojos (EYE_M) medida sobre la referencia: la línea de los ojos cae a ese tanto de su altura. */
export function eyeFromRef(ref,refM=2.1){
 const top=Math.min(ref[1],ref[3]),base=Math.max(ref[1],ref[3]);
 return clamp(base-EYE_M/clamp(refM,.3,50)*(base-top),EYE_MIN,EYE_MAX);
}
/** Puntos de apoyo repartidos a lo largo de rayos que salen del punto de fuga (como figuras alejándose por un pasillo):
 *  cada uno a distinta profundidad, de izquierda a derecha. Se usan cuando la escena tiene punto de fuga pero aún no puntos de apoyo. */
export function vpAnchors(vp,count,bottom=.94){
 const n=Math.max(1,Math.round(count)),floor=Math.max(bottom,vp[1]+.1);
 return Array.from({length:n},(_,i)=>{
  const bx=.14+.72*((i+.5)/n),t=.5+.42*((i*.618)%1);
  return [+clamp(vp[0]+(bx-vp[0])*t,0,1).toFixed(3),+clamp(vp[1]+(floor-vp[1])*t,0,1).toFixed(3)];
 });
}
/** Posiciones iniciales sobre los puntos de apoyo; si hay más figuras que puntos se desplazan un poco sin salir del suelo. */
export function stageLayout(scene,count,start,pixels,stage,bounds={x:0,y:0,width:scene.width,height:scene.height},o=FIGURE_DEFAULTS,per=[]){
 const unit=scene.grid?.size||100,anchors=stage.anchors??[];
 return Array.from({length:count},(_,i)=>{
  const oi=per[i]??o,j=start+i,a=anchors[j%Math.max(1,anchors.length)],jitter=Math.floor(j/Math.max(1,anchors.length))*.035; // per[i]: medidas reales de la figura i
  const fx=a?a[0]+jitter:.3+((j*.137)%.5),fy=a?a[1]:.9,feet=fy*scene.height,cx=fx*scene.width;
  const size=figureSize(stage,feet,scene.height,pixels,bounds.width,oi,clamp(fx,0,1));
  // `sort`: la figura con los pies más abajo (más cerca) se pinta delante de las del fondo.
  return {x:clamp(cx-size/2,bounds.x,bounds.x+bounds.width-size),y:clamp(feet-size*(1-oi.foot),bounds.y,bounds.y+bounds.height-size),width:size/unit,height:size/unit,sort:Math.round(feet)};
 });
}
/** Reajusta una figura a su profundidad conservando el centro y la línea de los pies. */
export function depthPatch(scene,token,pixels,stage,pos={},o=FIGURE_DEFAULTS){
 const unit=scene.grid?.size||100,size0=token.width*unit,h0=token.height*unit;
 const x=pos.x??token.x,y=pos.y??token.y,cx=x+size0/2,feet=y+h0*(1-o.foot);
 const size=figureSize(stage,feet,scene.height,pixels,scene.width,o,clamp(cx/scene.width,0,1));
 return {width:size/unit,height:size/unit,x:cx-size/2,y:feet-size*(1-o.foot),sort:Math.round(feet)};
}
/** Cuadro fijo: la ficha conserva un cuadro de selección de una casilla (o menos, si la figura es más pequeña) con la línea de los pies en su borde de abajo,
 *  y el tamaño de la figura va en la escala de su imagen (`texture.scaleX/Y` y `anchorY`). `p` = parche a tamaño completo {x,y,width,height,…} en casillas;
 *  `mirror` conserva el volteo horizontal de la imagen (−1). */
export function boxPatch(p,unit,o=FIGURE_DEFAULTS,mirror=1){
 const S=p.width*unit,b=Math.min(S,unit),s=S/b,cx=p.x+S/2,feet=p.y+S*(1-o.foot);
 return {...p,x:cx-b/2,y:feet-b,width:b/unit,height:b/unit,texture:{scaleX:(mirror<0?-1:1)*s,scaleY:s,anchorX:.5,anchorY:(1-o.foot)-b/(2*S)}};
}
/** Al revés: la figura a tamaño completo de una ficha (con cuadro fijo o sin él), para recalcular su tamaño. `t` = {x,y,width,height,texture}. */
export function fullToken(t,unit,o=FIGURE_DEFAULTS){
 const bw=t.width*unit,bh=t.height*unit,s=Math.abs(t.texture?.scaleY??1)||1,a=t.texture?.anchorY??.5,S=bh*s;
 const cx=t.x+bw/2,feet=t.y+bh/2+((1-o.foot)-a)*S;
 return {x:cx-S/2,y:feet-S*(1-o.foot),width:S/unit,height:S/unit};
}
/** Sin datos de suelo: fila de figuras al pie de la escena. */
export function rowLayout(scene,count,start=0,pixels=360,bounds={x:0,y:0,width:scene.width,height:scene.height}){
 const unit=scene.grid?.size||100,size=Math.min(clamp(pixels,60,900),bounds.width,bounds.height);
 const gap=Math.max(12,size*.08),slots=Math.max(6,start+count),step=(bounds.width-size)/Math.max(1,slots-1);
 return Array.from({length:count},(_,i)=>({x:bounds.x+Math.min(bounds.width-size,(start+i)*step),y:bounds.y+Math.max(0,bounds.height-size-gap),width:size/unit,height:size/unit}));
}
/** Zoom de cobertura: conserva proporciones y el paneo queda dentro de la ilustración. */
export function coverPosition(rect,screen,position={},center=false){
 if(!(rect.width>0&&rect.height>0&&screen[0]>0&&screen[1]>0))return null;
 const minimum=Math.max(screen[0]/rect.width,screen[1]/rect.height),scale=center?minimum:Math.max(minimum,Number(position.scale)||minimum);
 const hx=screen[0]/(2*scale),hy=screen[1]/(2*scale),fin=v=>Number.isFinite(Number(v));
 return {scale,x:clamp(center||!fin(position.x)?rect.x+rect.width/2:Number(position.x),rect.x+hx,rect.x+rect.width-hx),y:clamp(center||!fin(position.y)?rect.y+rect.height/2:Number(position.y),rect.y+hy,rect.y+rect.height-hy)};
}
export const figureOptions=(v={})=>{const px=Number(v.tokenPixels);return {tokenPixels:Math.round(clamp(Number.isFinite(px)?px:360,20,4000)),lockRotation:v.lockRotation!==false,hideTrails:v.hideTrails!==false,cover:v.cover===true,depthScale:v.depthScale!==false};};
export const missingCast=(existing,actors)=>{const ids=new Set(existing.map(t=>t.actorId));return actors.filter(a=>!ids.has(a.id));};
/** En v13 un movimiento llega con width/height/shape ya dentro del cambio (con los valores actuales): solo es un reajuste explícito si difieren. */
export function isExplicitResize(changes,doc,eps=1e-6){
 const diff=(k)=>changes[k]!==undefined&&Math.abs(Number(changes[k])-Number(doc[k]))>eps;
 return diff('width')||diff('height');
}
/** Parche de tamaño de una ficha (`token` = {x,y,width,height} en casillas/píxeles de documento): con suelo, por perspectiva; sin él,
 *  un cuadrado de `pixels` que conserva el centro y la línea de los pies. */
export function sizePatch(scene,token,pixels,stage,o=FIGURE_DEFAULTS){
 if(stage)return depthPatch(scene,token,pixels,stage,{x:token.x,y:token.y},o);
 const unit=scene.grid?.size||100,size=Math.min(pixels,scene.height,scene.width);
 const cx=token.x+token.width*unit/2,feet=token.y+token.height*unit*(1-o.foot);
 return {width:size/unit,height:size/unit,x:clamp(cx-size/2,0,Math.max(0,scene.width-size)),y:clamp(feet-size*(1-o.foot),0,Math.max(0,scene.height-size))};
}
/** Calibra horizonte y escala con fichas ya colocadas al tamaño que se quiere. Cada muestra: `y` = pies en fracción del alto de la escena y `h` = altura de la PERSONA en píxeles.
 *  Con dos muestras salen el horizonte (donde la altura se anula, aunque caiga fuera de la imagen) y la escala; con una se parte del horizonte `eye` que ya hay.
 *  La altura sigue h = (y − horizonte)·alto·k·(pixels/360), la misma de figureSize. Devuelve {eye,k} o {error: count|same|inverted|eye}. */
export function calibrate(samples,height,pixels=360,eye=null){
 const kp=pixels/360,ok=samples.filter(s=>Number.isFinite(s.y)&&s.h>0).sort((p,q)=>p.y-q.y);
 if(ok.length>=2){
  const a=ok[0],b=ok[ok.length-1],dy=(b.y-a.y)*height;
  if(!(dy>1))return {error:'same'};
  const m=(b.h-a.h)/dy;                                   // píxeles de altura por píxel de profundidad: debe crecer hacia el frente
  if(!(m>0))return {error:'inverted'};
  const e=b.y-b.h/m/height;
  if(!(e<a.y-.005))return {error:'eye'};
  return {eye:+clamp(e,EYE_MIN,EYE_MAX).toFixed(4),k:+clamp(m/kp,.05,20).toFixed(4)};
 }
 if(ok.length===1&&Number.isFinite(eye)){
  const s=ok[0],d=(s.y-eye)*height;
  if(!(d>.02*height))return {error:'eye'};
  return {eye,k:+clamp(s.h/d/kp,.05,20).toFixed(4)};
 }
 return {error:'count'};
}
/** Siluetas de calibración del editor (una lejos, otra cerca): parten de la perspectiva actual para que, sin tocarlas, la calibración no cambie nada.
 *  `y` = pies (fracción del alto), `h` = altura de la persona (fracción del alto). */
export function defaultSilhouettes(eye,k=1,pixels=360){
 const kp=pixels/360,near=.92;let far=clamp(eye+.15,.5,.7);if(far>=near-.1)far=near-.25;
 const h=y=>+clamp(Math.max(.02,y-eye)*k*kp,.04,.9).toFixed(4);
 return [{x:.35,y:far,h:h(far)},{x:.65,y:near,h:h(near)}];
}

/** Cruce de dos rectas (cada una por dos puntos): {x,y,sin} (sin = seno del ángulo entre ellas: lo bien definido que está el cruce) o null si son paralelas. */
function crossing(p1,p2,p3,p4){
 const d1=[p2[0]-p1[0],p2[1]-p1[1]],d2=[p4[0]-p3[0],p4[1]-p3[1]],n=Math.hypot(...d1)*Math.hypot(...d2),den=d1[0]*d2[1]-d1[1]*d2[0];
 if(!(n>1e-9)||Math.abs(den)/n<1e-4)return null;
 const t=((p3[0]-p1[0])*d2[1]-(p3[1]-p1[1])*d2[0])/den;
 return {x:p1[0]+t*d1[0],y:p1[1]+t*d1[1],sin:Math.abs(den)/n};
}
export const quadValid=q=>Array.isArray(q)&&q.length===4&&q.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite));
/** Calibra con un RECTÁNGULO DE SUELO dibujado sobre la imagen (una baldosa, una alfombra, una mesa, el pasillo…), sin fichas.
 *  `quad` = [lejos-izq, lejos-der, cerca-der, cerca-izq] en fracciones de la imagen y `widthM` = lo que mide de ancho su borde cercano en metros.
 *  - Horizonte: con la cámara a nivel, los lados que se alejan convergen en un punto de la línea de horizonte (y los otros dos también, si no son paralelos a ella).
 *  - Escala: se deshace la perspectiva con cámara a 1 de altura (X = (x−cx)/(y−h), Z = f/(y−h); f sale de los dos puntos de fuga o, si el rectángulo está de frente,
 *    no hace falta) y la medida real del borde cercano da la altura de la cámara; una persona (PERSON_M) mide ese tanto menos en píxeles → k.
 *  Con `eye` ya dado (un plano elevado) solo calcula la escala. Devuelve {eye,k,hc} (hc = altura de la cámara en m) o {error: count|inverted|parallel|level|eye|scale}. */
export function calibrateFloor(quad,widthM,{aspect=16/9,pixels=360,eye=null}={}){
 if(!quadValid(quad)||!(widthM>0))return {error:'count'};
 const [A,B,C,D]=quad.map(([x,y])=>[x*aspect,y]),cx=aspect/2;
 if(!(Math.max(A[1],B[1])<Math.min(C[1],D[1])-.005))return {error:'inverted'};
 const v1=crossing(A,D,B,C),v2=crossing(A,B,D,C),vs=[v1,v2].filter(v=>v&&v.sin>.01);
 let e=eye;
 if(!Number.isFinite(e)){
  if(!vs.length)return {error:'parallel'};
  if(vs.length===2&&Math.abs(vs[0].y-vs[1].y)>.08)return {error:'level'};
  const w=vs.map(v=>v.sin*v.sin);e=vs.reduce((t,v,i)=>t+v.y*w[i],0)/w.reduce((t,x)=>t+x,0);
 }
 if(!(e<Math.min(A[1],B[1])-.005))return {error:'eye'};
 // Distancia focal (en alturas de la imagen) a partir de los dos puntos de fuga ortogonales; de frente no interviene.
 let f=1;if(vs.length===2){const q=-((vs[0].x-cx)*(vs[1].x-cx)+(vs[0].y-e)*(vs[1].y-e));if(q>.01)f=Math.sqrt(q);}
 const flat=([x,y])=>[(x-cx)/(y-e),f/(y-e)],P=flat(C),Q=flat(D),len=Math.hypot(P[0]-Q[0],P[1]-Q[1]);
 const hc=widthM/len;if(!(hc>.2&&hc<500))return {error:'scale'};
 return {eye:+clamp(e,EYE_MIN,EYE_MAX).toFixed(4),k:+clamp(PERSON_M/hc/(pixels/360),.05,20).toFixed(4),hc:+hc.toFixed(2)};
}
/** Rectángulo de suelo de partida, coherente con el horizonte actual (de frente, con las líneas de fondo hacia su centro): sin tocarlo no cambia nada. */
export function defaultFloorQuad(eye=.4,{near=.9,spread=.3,cx=.5,depth=.45}={}){
 const far=Math.min(near-.1,clamp(eye+(near-eye)*depth,.2,.8)),t=Math.max(.05,(far-eye)/Math.max(.05,near-eye));
 return [[cx-spread*t,far],[cx+spread*t,far],[cx+spread,near],[cx-spread,near]].map(p=>p.map(v=>+clamp(v,0,1).toFixed(4)));
}
