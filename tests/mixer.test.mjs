import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeMix,channelGain,soundKey} from '../js/core/crossfade.mjs';
import {mix,applyMix,playEffect,playRef,setAmbient} from '../js/audio.mjs';

const ID='mr-direccion';
function mock({setting={level:.3,quiet:false}}={}){
 let state=structuredClone(setting);
 const collection=contents=>({contents,find:fn=>contents.find(fn),get:id=>contents.find(x=>x.id===id)});
 const pl={getFlag:(scope,key)=>scope===ID&&key==='managed',sounds:collection([]),
  async playSound(s){s.playing=true;return s;},
  async stopSound(s){s.playing=false;return s;}};
 const np={getFlag:()=>false,sounds:collection([])};
 function sound(id,channel,volume,playing,parent=pl){
  const flags=channel?{[ID]:{ch:channel,key:soundKey(channel,id+'.ogg')}}:{};
  const s={id,path:id+'.ogg',name:id,volume,playing,parent,flags,changes:[],
   getFlag:(scope,key)=>flags[scope]?.[key],async update(patch){this.changes.push(patch);for(const [k,v] of Object.entries(patch)){if(k.startsWith('flags.')){const [,scope,key]=k.split('.');(flags[scope]??={})[key]=v;}else this[k]=v;}return this;}};
  parent.sounds.contents.push(s);return s;
 }
 const music=sound('music','music',.3,true),fx=sound('fx','fx',.8,true),idle=sound('idle','fx',.4,false),native=sound('native',null,.65,true,np);
 globalThis.game={settings:{get:(_id,k)=>k==='mix'?state:k==='global'?{}:null,set:async(_id,k,v)=>{assert.equal(k,'mix');state=structuredClone(v);}},
  audio:{locked:false},playlists:collection([pl,np]),scenes:collection([]),actors:collection([]),journal:collection([]),
  user:{isGM:true,id:'gm'},users:{activeGM:null},i18n:{localize:k=>k}};
 globalThis.canvas={scene:null};globalThis.foundry={applications:{api:{ApplicationV2:class{}}}};
 globalThis.ui={notifications:{warn(){}}};
 return {music,fx,idle,native,get state(){return state;}};
}
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-10,`${actual} ≠ ${expected}`);

test('migration preserves old music and authored effects; no quiet attenuation on effects',()=>{
 const old={level:.37,quiet:true};
 assert.deepEqual(normalizeMix(old),{level:.37,musicLevel:.37,masterLevel:1,fxLevel:1,quiet:true});
 close(channelGain(old,'music'),.37*.28);close(channelGain(old,'fx',.8),.8);
 assert.deepEqual(normalizeMix({level:0,musicLevel:.8,masterLevel:0,fxLevel:0}),{level:0,musicLevel:0,masterLevel:0,fxLevel:0,quiet:false});
});
test('channel changes are independent, master affects both, old authored FX base survives zero and replay',async()=>{
 const x=mock();
 await applyMix(.6,false);close(x.music.volume,.6);close(x.fx.volume,.8);assert.equal(x.fx.changes.length,0);
 await applyMix(mix().level,false,{fxLevel:.5});close(x.fx.volume,.4);close(x.music.volume,.6);
 assert.equal(x.fx.getFlag(ID,'fxBaseVolume'),.8);
 await applyMix(mix().level,false,{masterLevel:.5});close(x.music.volume,.3);close(x.fx.volume,.2);
 await applyMix(mix().level,true);close(x.music.volume,.084);close(x.fx.volume,.2);
 await applyMix(mix().level,true,{fxLevel:0});close(x.fx.volume,0);
 // A previously silent FX starts at the real mix, not its unscaled original gain.
 await playEffect({src:'idle.ogg'});assert.equal(x.idle.playing,true);close(x.idle.volume,0);assert.equal(x.idle.getFlag(ID,'fxBaseVolume'),.4);
 await playEffect({src:'idle.ogg'});assert.equal(x.idle.playing,false);
 await applyMix(mix().level,true,{fxLevel:1});close(x.fx.volume,.4);
 await playEffect({src:'idle.ogg'});assert.equal(x.idle.playing,true);close(x.idle.volume,.2);
 await playRef({src:'music.ogg'});close(x.music.volume,.084);
 // Native Foundry tracks are not part of the shared MR mix.
 close(x.native.volume,.65);assert.equal(x.native.changes.length,0);
 // Ambient presets still alter only music and reset reading mode, preserving the other faders.
 const sc={async update(patch){assert.equal(patch['environment.darknessLevel'],.72);}};
 await setAmbient(sc,'dark');close(x.music.volume,.11);close(x.fx.volume,.4);assert.equal(x.state.level,.22);assert.equal(x.state.masterLevel,.5);assert.equal(x.state.fxLevel,1);
});
test('legacy level action still controls MUSIC, new master and FX dispatch independently',async()=>{
 const x=mock();
 const {dispatch}=await import('../js/director.mjs');
 assert.equal(await dispatch('level','0.7'),true);close(x.music.volume,.7);close(x.fx.volume,.8);
 assert.equal(await dispatch('fx-level','0.25'),true);close(x.fx.volume,.2);close(x.music.volume,.7);
 assert.equal(await dispatch('master-level','0.5'),true);close(x.fx.volume,.1);close(x.music.volume,.35);
 assert.equal(await dispatch('music-level','0.9'),true);close(x.music.volume,.45);close(x.fx.volume,.1);
 assert.equal(await dispatch('quiet'),true);close(x.music.volume,.126);close(x.fx.volume,.1);
 assert.equal(x.state.level,.9);assert.equal(x.state.musicLevel,.9);assert.equal(x.state.masterLevel,.5);assert.equal(x.state.fxLevel,.25);
});

test('reading toggle follows the actual journal sheet, page, manual open/close; music off leaves FX intact',async()=>{
 const x=mock(),{dispatch,presentationState}=await import('../js/director.mjs');
 const sheet={rendered:false,pageId:'',async render(_force,opts){this.rendered=true;this.pageId=opts.pageId??'';},async close(){this.rendered=false;}};
 const page={id:'p1',documentName:'JournalEntryPage',parent:{sheet}},cfg={ref:{name:'Escena'},reading:{uuid:'JournalEntry.J.JournalEntryPage.p1'},music:{src:'music.ogg'},images:[{label:'Pista',ref:{src:'pista.webp'},pos:'center'}]};
 globalThis.fromUuidSync=()=>page;
 const scene={id:'s',name:'Escena',width:1000,height:800,tiles:[{id:'foreign',flags:{}},{id:'tile1',flags:{[ID]:{image:0}},hidden:false}],getFlag:(_id,k)=>k==='config'?cfg:null,
  async deleteEmbeddedDocuments(_type,ids){this.tiles=this.tiles.filter(t=>!ids.includes(t.id));}};
 game.scenes.contents.push(scene);canvas.scene=scene;
 assert.equal(presentationState(scene).reading,false);
 assert.equal(await dispatch('read-toggle','s'),true);assert.equal(presentationState(scene).reading,true);
 sheet.pageId='different';assert.equal(presentationState(scene).reading,false);
 await dispatch('read-toggle','s');assert.equal(presentationState(scene).reading,true);
 await sheet.close();assert.equal(presentationState(scene).reading,false);
 await dispatch('read-toggle','s');await dispatch('read-toggle','s');assert.equal(sheet.rendered,false);
 assert.deepEqual(presentationState(scene).images,[0]);await dispatch('image-toggle','s~0');assert.deepEqual(presentationState(scene).images,[]);assert.deepEqual(scene.tiles.map(x=>x.id),['foreign']);
 assert.equal(presentationState(scene).music,true);await dispatch('music-toggle','s');assert.equal(presentationState(scene).music,false);assert.equal(x.fx.playing,true);assert.equal(x.native.playing,true);
 await dispatch('music-toggle','s');assert.equal(presentationState(scene).music,true);assert.equal(x.fx.playing,true);
 delete globalThis.fromUuidSync;
});
