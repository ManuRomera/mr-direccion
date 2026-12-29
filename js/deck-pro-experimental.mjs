// MR Dirección · optional experimental Deck Pro integration. Disabled by default.
const MOD="mr-direccion", DIR=MOD, KEY="deckProPrivateWorlds";
const LOOPBACK="http://127.0.0.1:8765", CODE=LOOPBACK+"/vinculacion";
const FIRST=!globalThis.__MRD_DECK_PRO_PRIVATE__;
globalThis.__MRD_DECK_PRO_PRIVATE__=true;
let session="", heartbeat=null, pollTimer=null, epoch=0, polling=false, sending=false, stateDirty=false, controller=null;
let last={status:"desactivado",detail:"Activa el mando en esta partida."};
let menu=null;
const GM=()=>Boolean(game.user?.isGM);
const T=(es,en)=>game.i18n?.lang==="en"?en:es;
const worldKey=()=>String(game.world?.id||game.world?.name||"");
const defaults=()=>({enabled:false,mode:"auto",url:"",panel:""});
export function normalizeConfig(v={}){
 const mode=["auto","direct","loopback","manual"].includes(v.mode)?v.mode:"auto";
 return {enabled:v.enabled===true,mode,url:typeof v.url==="string"?v.url.trim().slice(0,200):"",panel:typeof v.panel==="string"?v.panel.trim().slice(0,200):""};
}
// Restrict private network traffic to loopback or RFC1918 addresses. Never bake
// a user's installation name, credentials or LAN address into the public build.
function privateUrl(raw,paths){
 try{
  const u=new URL(String(raw).trim());
  if(u.protocol!=="http:"||u.username||u.password||u.search||u.hash)return null;
  const h=u.hostname,parts=h.split(".").map(Number),valid4=parts.length===4&&parts.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&/^\d+\.\d+\.\d+\.\d+$/.test(h);
  const local=h==="localhost"||h==="127.0.0.1"||valid4&&(parts[0]===10||parts[0]===192&&parts[1]===168||parts[0]===172&&parts[1]>=16&&parts[1]<=31);
  if(!local||!paths.includes(u.pathname))return null;
  return u.href.replace(/\/+$/,"");
 }catch{return null;}
}
export const privateEndpoint=raw=>privateUrl(raw,["/api/deck-pro/foundry","/api/deck-pro/foundry/"]);
export const panelEndpoint=raw=>privateUrl(raw,["/deck-pro","/deck-pro/"]);
export function chooseEndpoint(config,loc=location){
 const c=normalizeConfig(config);
 if(c.mode==="direct"){const panel=panelEndpoint(c.panel);return panel?new URL("/api/deck-pro/foundry",panel).href:null;}
 if(c.mode==="manual")return privateEndpoint(c.url);
 return LOOPBACK+"/api/deck-pro/foundry";
}
function setting(){try{return normalizeConfig(game.settings.get(MOD,KEY)?.[worldKey()]||defaults());}catch{return defaults();}}
function updateStatus(status,detail){last={status,detail};menu?.refreshStatus();}
function baseUrl(){return chooseEndpoint(setting());}
function newSession(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");}
function active(e=epoch){return GM()&&Boolean(session)&&e===epoch&&setting().enabled;}
async function req(path,options={},e=epoch){
 if(!active(e))throw new Error("Deck Pro desactivado");
 const base=baseUrl();if(!base)throw new Error("Dirección de enlace no válida");
 const r=await fetch(base+path,{...options,signal:controller?.signal,cache:"no-store"});
 if(!r.ok)throw new Error("El enlace devolvió HTTP "+r.status);
 return r;
}
function resolverPathSonido(ref) {
  if (!ref) return null;
  if (ref.src) return ref.src;
  if (ref.uuid) {
    try { return fromUuidSync(ref.uuid)?.path ?? null; } catch { return null; }
  }
  const all = game.playlists.contents.flatMap(p => p.sounds.contents);
  if (ref.flag) {
    const d = all.find(s => String(s.flags?.[ref.flag[0]]?.[ref.flag[1]]) === ref.flag[2]);
    return d?.path ?? null;
  }
  if (ref.name) return all.find(s => s.name === ref.name)?.path ?? null;
  return null;
}

function sonidosActivos() {
  return game.playlists.contents.flatMap(p => p.sounds.contents).filter(s => s.playing);
}

async function silenciarNativos() {
  const nativos = sonidosActivos().filter(s => !s.parent?.flags?.[DIR]?.managed && !s.flags?.[DIR]?.ch);
  await Promise.all(nativos.map(s => s.parent.stopSound(s).catch(() => {})));
}

async function silenciarTodo() {
  const dir = game.modules.get(DIR)?.api;
  if (dir?.dispatch) await dir.dispatch("stop", "");
  const todos = sonidosActivos();
  await Promise.all(todos.map(s => s.parent.stopSound(s).catch(() => {})));
}

function recopilarEstado() {
  const dir = game.modules.get(DIR)?.api;
  const sc = canvas?.scene || game.scenes.active || null;
  const g = dir?.globalSettings?.() || { motifs: [], effects: [] };
  const cfg = (sc && dir?.sceneConfig?.(sc)) || {};
  const mix = dir?.mix?.() || (game.modules.get(DIR)?.active ? game.settings.get(DIR, "mix") : null) || { level: 0.3, quiet: false };
  const gain=(n,fallback=null)=>typeof n==="number"&&Number.isFinite(n)?Math.min(1,Math.max(0,n)):fallback;
  // Older MR Dirección installations support the historical music level only.
  const musicLevel=gain(mix.level,.3),sharedChannels=typeof dir?.mix==="function";
  const toggles=typeof dir?.presentationState==="function",presentation=toggles?dir.presentationState(sc):null;

  const playing = sonidosActivos();
  const musicPaths = new Set(playing.filter(s => toggles?s.flags?.[DIR]?.ch === "music":s.flags?.[DIR]?.ch !== "fx").map(s => s.path));
  const fxPaths = new Set(playing.filter(s => s.flags?.[DIR]?.ch === "fx").map(s => s.path));
  const musicaSonando = playing.filter(s => s.flags?.[DIR]?.ch !== "fx").map(s => s.name);

  // The navigation ribbon contains only some scenes. Use actual MR config order,
  // plus other scenes, with folders and hidden-scene preferences matching the bar.
  const hidden=game.settings.get(DIR,"hidden")||{},showHidden=game.settings.get(DIR,"showHiddenScenes")===true;
  const rows=game.scenes.contents.map(s=>({s,c:dir?.sceneConfig?.(s)}));
  const folderPath=s=>[...(s.folder?.ancestors||[])].reverse().concat(s.folder?[s.folder]:[]);
  const visible=({s})=>s.id===sc?.id||s.active||showHidden||(!(hidden.scenes||[]).includes(s.id)&&!folderPath(s).some(f=>(hidden.folders||[]).includes(f.id)));
  const escenas=rows.filter(visible).sort((a,b)=>(a.c?.order??100000)-(b.c?.order??100000)||(a.s.sort??0)-(b.s.sort??0)||a.s.name.localeCompare(b.s.name)).slice(0,200)
    .map(({s})=>({id:s.id,nombre:s.name,activa:s.active,vista:s.id===sc?.id,grupo:folderPath(s).map(f=>f.name).join(" / "),configurada:!!dir?.sceneConfig?.(s)}));

  const pathEscena = resolverPathSonido(cfg.music);
  const motivos = (g.motifs || [])
    .filter(m => m.music && (cfg.motifs==null||cfg.motifs.includes(m.id)))
    .map(m => {
      const p = resolverPathSonido(m.music);
      return { id: m.id, label: m.label || m.id, grupo: m.group||"", activo: Boolean(p && musicPaths.has(p)) };
    });
  const gruposMotivos=(g.motifGroups||[]).map(x=>({id:x.id,label:x.label}));
  const efectosGlobales = (g.effects || [])
    .filter(e => e.sound)
    .map(e => {
      const p = resolverPathSonido(e.sound);
      return { id: e.id, label: e.label || e.id, activo: Boolean(p && fxPaths.has(p)) };
    });

  const efectosEscena = (cfg.cues || [])
    .map((c, idx) => {
      const p = resolverPathSonido(c.sound);
      return { idx, label: c.label || `Efecto ${idx + 1}`, activo: Boolean(p && fxPaths.has(p)), ok: Boolean(c.sound) };
    })
    .filter(c => c.ok)
    .map(({ idx, label, activo }) => ({ idx, label, activo }));

  const imagenes = (cfg.images || []).map((im, idx) => ({ idx, label: im.label || `Imagen ${idx + 1}`, activo: presentation?.images?.includes(idx)===true }));
  const handouts = (cfg.handouts || []).map((h, idx) => ({ idx, label: h.label || `Handout ${idx + 1}` }));

  return {
    session: session, origen: location.hostname || "Foundry Mac", mundo: game.world?.title || "Foundry VTT",
    escena: sc?.navName || sc?.name || "",
    ambiente: sc?.flags?.[DIR]?.ambient || "",
    tieneMusicaEscena: Boolean(cfg.music),
    musicaEscenaActiva: presentation?presentation.music===true:Boolean(pathEscena && musicPaths.has(pathEscena)),
    lecturaActiva: presentation?.reading===true,toggleSupport:toggles,
    tieneFiguras: Boolean(cfg.figures?.length),
    tieneLectura: Boolean(cfg.reading),
    escenas,
    motivos,
    gruposMotivos,
    efectosGlobales,
    efectosEscena,
    imagenes,
    handouts,
    quiet: Boolean(mix.quiet),
    level: musicLevel, musicLevel,
    masterLevel: sharedChannels?gain(mix.masterLevel):null, fxLevel: sharedChannels?gain(mix.fxLevel):null,
    pausado: Boolean(game.paused),
    sonando: musicaSonando
  };
}

async function enviarEstado(e=epoch){
 if(!active(e))return false;
 if(sending){stateDirty=true;return true;}
 sending=true;
 try{
  await req("/estado",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(recopilarEstado())},e);
  if(active(e))updateStatus("conectado","Partida conectada al panel MR Deck Pro.");return true;
 }catch(err){
  if(active(e))updateStatus("sin conexión",String(err?.message||err));return false;
 }finally{sending=false;if(stateDirty){stateDirty=false;if(active(e))queueMicrotask(()=>enviarEstado(e));}}
}
async function ejecutarOrden(ord,e){
 if(!active(e))return;
 const {action,arg=""}=ord||{};
 if(action==="foundry-pause"){await game.togglePause(!game.paused,{broadcast:true});return;}
 if(action==="stop"){await silenciarTodo();return;}
 if(["music","motif","activate"].includes(action))await silenciarNativos();
 if(action==="music-toggle"&&!game.modules.get(DIR)?.api?.presentationState?.(canvas?.scene)?.music)await silenciarNativos();
 if(!active(e))return;
 const dir=game.modules.get(DIR)?.api;
 if(dir?.dispatch){if(["read-toggle","music-toggle","image-toggle"].includes(action)&&typeof dir.presentationState!=="function")throw new Error("Actualiza MR Dirección para los interruptores");if(["master-level","fx-level"].includes(action)&&typeof dir.mix!=="function")throw new Error("Actualiza MR Dirección para los canales de mezcla independientes");const command=action==="music-level"&&typeof dir.mix!=="function"?"level":action;const ok=await dir.dispatch(command,arg);if(ok===false)throw new Error("MR Dirección no pudo ejecutar esta acción");if(action==="activate"){const sc=game.scenes.get(arg);if(sc&&canvas?.scene?.id!==sc.id)await sc.view();}}
 else if(action==="activate"&&arg){const sc=game.scenes.get(arg);if(!sc)throw new Error("Escena no disponible");await sc.activate();}
 else throw new Error("MR Dirección no disponible");
}
async function recogerOrdenes(e=epoch){
 if(!active(e)||polling)return;
 polling=true;
 try{
  const r=await req("/ordenes?session="+encodeURIComponent(session),{},e);const d=await r.json();
  for(const ord of d.ordenes||[]){
   if(!active(e))break;
   const result={session,id:ord.id,ok:true};
   try{await ejecutarOrden(ord,e);}catch(err){result.ok=false;result.error=String(err?.message||err);}
   if(active(e))await req("/resultado",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(result)},e).catch(()=>{});
  }
  if(active(e)&&(d.ordenes||[]).length)await enviarEstado(e);
 }catch(err){if(active(e))updateStatus("sin conexión",String(err?.message||err));}
 finally{polling=false;}
}
export function stopDeck(){
 const old=session;const base=baseUrl();epoch++;
 clearInterval(heartbeat);clearInterval(pollTimer);heartbeat=pollTimer=null;
 controller?.abort();controller=null;session="";
 if(old&&base)fetch(base+"/offline",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({session:old}),keepalive:true}).catch(()=>{});
 updateStatus("desactivado","El mando no puede enviar acciones a esta partida.");
}
export function startDeck(){
 if(!GM()||!setting().enabled){stopDeck();return;}
 if(session)return;
 if(!baseUrl()){updateStatus("sin conexión","Revisa la dirección privada del enlace.");return;}
 session=newSession();const e=++epoch;controller=new AbortController();
 updateStatus("conectando","Comprobando enlace…");
 enviarEstado(e).then(()=>recogerOrdenes(e));
 heartbeat=setInterval(()=>enviarEstado(e),1000);pollTimer=setInterval(()=>recogerOrdenes(e),300);
}
async function saveConfig(v){
 if(!GM()||!worldKey())throw new Error("Solo el DJ puede configurar esta opción.");
 const c=normalizeConfig(v);if(c.panel&&!panelEndpoint(c.panel))throw new Error(T("La dirección del panel debe ser una IP privada y terminar en /deck-pro.","Use a private IP address ending in /deck-pro."));
 if(c.enabled&&!chooseEndpoint(c))throw new Error(T("Introduce una dirección HTTP privada válida para el modo elegido.","Enter a valid private HTTP address for the selected mode."));
 // Stop old session before changing its endpoint so pending commands cannot leak to the next one.
 stopDeck();
 const all={...(game.settings.get(MOD,KEY)||{})};all[worldKey()]=c;
 await game.settings.set(MOD,KEY,all);
 if(c.enabled)startDeck();
}
const {ApplicationV2}=foundry.applications.api;
export class DeckExperimentalMenu extends ApplicationV2{
 static DEFAULT_OPTIONS={id:"mrd-private-deck-settings",tag:"div",window:{title:"MRDIR.Set.DeckProTitle",icon:"fa-solid fa-flask",resizable:true},position:{width:560,height:560}};
 async _prepareContext(){return {};}
 async _renderHTML(){
  const c=setting();
  return `<div class="mrd-deck-private" style="padding:12px;display:grid;gap:12px;color:inherit">
   <div style="border:1px solid #7fa8de55;border-radius:12px;padding:13px;background:#1f3a5b22"><h2 style="margin:0 0 8px">MR Deck Pro</h2><p style="margin:0;font-size:13px">${T("Controla la partida, el audio y el ordenador desde una tablet vinculada.","Control the game, sound and computer from a paired tablet.")} ${T("Función experimental opcional; requiere el servicio MR Deck Pro en tu red privada.","Optional experimental feature; requires an MR Deck Pro service on your private network.")}</p></div>
   <label style="display:flex;align-items:center;gap:10px;font-weight:700"><input name="enabled" type="checkbox" ${c.enabled?"checked":""}> ${T("Activar MR Deck Pro en esta partida","Enable MR Deck Pro in this world")}</label>
   <fieldset data-options style="display:${c.enabled?"grid":"none"};gap:10px;border:1px solid #7fa8de55;border-radius:10px;padding:12px"><legend>${T("Opciones de vinculación","Pairing options")}</legend>
     <label for="mrd-deck-mode">${T("Modo de conexión","Connection mode")}</label><select id="mrd-deck-mode" name="mode">
     <option value="auto" ${c.mode==="auto"?"selected":""}>${T("Automático (recomendado)","Automatic (recommended)")}</option><option value="direct" ${c.mode==="direct"?"selected":""}>${T("Red local · dirección del panel","Local network · panel address")}</option><option value="loopback" ${c.mode==="loopback"?"selected":""}>${T("Puente local del ordenador · HTTPS","Computer loopback bridge · HTTPS")}</option><option value="manual" ${c.mode==="manual"?"selected":""}>${T("Dirección personalizada privada","Custom private address")}</option></select>
     <label data-manual style="display:${c.mode==="manual"?"block":"none"}">${T("Dirección del puente","Bridge address")} <input type="text" name="url" autocomplete="off" placeholder="http://IP-PRIVADA/api/deck-pro/foundry"></label>
     <label>${T("Dirección del panel (opcional en modo automático)","Panel address (optional in automatic mode)")} <input type="text" name="panel" autocomplete="off" placeholder="http://IP-PRIVADA/deck-pro"></label>
     <div style="font-size:12px;overflow-wrap:anywhere" data-endpoint></div>
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" data-action="panel"><i class="fa-solid fa-tablet-screen-button"></i> ${T("Abrir panel","Open panel")}</button><button type="button" data-action="copy"><i class="fa-solid fa-copy"></i> ${T("Copiar enlace","Copy link")}</button><button type="button" data-action="pin"><i class="fa-solid fa-key"></i> ${T("Ver código (Mac)","View pairing code (local computer)")}</button><button type="button" data-action="test"><i class="fa-solid fa-network-wired"></i> ${T("Comprobar enlace","Check connection")}</button></div>
     <p style="font-size:12px;margin:0">${T("Abre <b>MR Deck</b> en la tablet e introduce el código privado que muestra el Mac. Las mesas HTTPS utilizan el puente local: concede permiso de red local al navegador si lo solicita.","Open <b>MR Deck</b> on the tablet and enter the private code shown on the computer. HTTPS worlds use the loopback bridge: allow local network access if prompted.")}</p>
   </fieldset>
   <div data-status role="status" style="border:1px solid #7fa8de55;border-radius:10px;padding:9px;font-size:12px"></div>
   <button type="button" data-action="save" style="font-weight:700"><i class="fa-solid fa-floppy-disk"></i> ${T("Guardar ajustes","Save settings")}</button>
   <small>${T("Ajustes personales de este navegador y esta partida; no se guardan en la aventura ni se hace público el mando.","Personal settings for this browser and world; they are not saved to the adventure or shared publicly.")}</small>
   </div>`;
 }
 _replaceHTML(result,content){
  content.innerHTML=result;this.root=content;menu=this;
  const q=n=>content.querySelector(n),en=q('[name=enabled]'),mode=q('[name=mode]'),url=q('[name=url]'),panel=q('[name=panel]');url.value=setting().url;panel.value=setting().panel;
  const cfg=()=>({enabled:en.checked,mode:mode.value,url:url.value,panel:panel.value});
  const update=()=>{q('[data-options]').style.display=en.checked?"grid":"none";q('[data-manual]').style.display=mode.value==="manual"?"block":"none";q('[data-endpoint]').textContent=chooseEndpoint(cfg())||"Dirección inválida";};
  en.addEventListener("change",update);mode.addEventListener("change",update);url.addEventListener("input",update);panel.addEventListener("input",update);update();
  content.addEventListener("click",async ev=>{
   const b=ev.target.closest("[data-action]");if(!b||!GM())return;
   try{
    if(b.dataset.action==="panel"){window.open(panelEndpoint(cfg().panel)||CODE,"_blank","noopener,noreferrer");return;}
    if(b.dataset.action==="pin"){window.open(CODE,"_blank","noopener,noreferrer");return;}
    if(b.dataset.action==="copy"){
     const link=panelEndpoint(cfg().panel)||CODE;
     try{if(!navigator.clipboard?.writeText)throw new Error("clipboard");await navigator.clipboard.writeText(link);}
     catch{const a=document.createElement("textarea");a.value=link;a.style.position="fixed";a.style.opacity="0";document.body.append(a);a.select();const ok=document.execCommand("copy");a.remove();if(!ok)throw new Error("Copia manualmente "+link);}
     ui.notifications.info("Enlace MR Deck Pro copiado");return;}
    if(b.dataset.action==="save"||b.dataset.action==="test"){
     b.disabled=true;await saveConfig(cfg());
     if(cfg().enabled){const ok=await enviarEstado();ui.notifications[ok?"info":"warn"](ok?"MR Deck Pro conectado":"Enlace sin confirmar; revisa el puente");}
     else ui.notifications.info("MR Deck Pro desactivado");
     this.refreshStatus();b.disabled=false;
    }
   }catch(err){ui.notifications.error(String(err?.message||err));b.disabled=false;}
  });
  this.refreshStatus();
 }
 refreshStatus(){const el=this.root?.querySelector("[data-status]");if(el){el.textContent=last.status.toUpperCase()+" · "+last.detail;el.style.borderColor=last.status==="conectado"?"#4ad99d":last.status==="sin conexión"?"#efb85c":"#7fa8de55";}}
 async close(options){if(menu===this)menu=null;return super.close(options);}
}
if(FIRST)Hooks.once("init",()=>{
 game.settings.register(MOD,KEY,{scope:"client",config:false,type:Object,default:{}});
 game.settings.registerMenu(MOD,"experimentalDeckPro",{name:"MRDIR.Set.DeckProName",label:"MRDIR.Set.DeckProLabel",hint:"MRDIR.Set.DeckProHint",icon:"fa-solid fa-flask",type:DeckExperimentalMenu,restricted:true});
});
if(FIRST)Hooks.once("ready",()=>{
 if(!GM())return;
 if(game.modules.get(MOD)?.api)game.modules.get(MOD).api.deckProPrivate={start:startDeck,stop:stopDeck,status:()=>({...last})};
 if(setting().enabled)startDeck();
 for(const h of ["canvasReady","pauseGame","updatePlaylistSound","updateScene","createTile","updateTile","deleteTile","renderJournalSheet","closeJournalSheet","renderJournalEntrySheet","closeJournalEntrySheet"])Hooks.on(h,()=>{if(active())enviarEstado();});
 Hooks.on("updateSetting",d=>{if(active()&&d.key===DIR+".mix")enviarEstado();});
});
