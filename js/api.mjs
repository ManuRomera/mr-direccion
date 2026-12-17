import {ID,registerPack,importPack,exportPack,packs,sceneConfig,globalSettings} from './store.mjs';
import {dispatch} from './director.mjs';
import {validatePack,SCHEMA} from './core/schema.mjs';
import {convertTrono} from './core/trono.mjs';
import {installExample} from './example.mjs';
import {startTutorial} from './tutorial.mjs';
import {setMood} from './moods.mjs';
import {openVariants} from './variants.mjs';
/** game.modules.get('mr-direccion').api */
export function buildApi(openEditor){
 return {version:game.modules.get(ID)?.version,schema:SCHEMA,registerPack,importPack,exportPack,packs,validatePack,dispatch,
  sceneConfig,globalSettings,openEditor,openVariants,
  /** setMood(id) cambia el ánimo de los tokens seleccionados (para macros de la barra); setMood(id,token) el de uno concreto. */
  setMood:(id,token)=>Promise.all((token?[token]:canvas.tokens?.controlled??[]).map(t=>setMood(t,id))),startTutorial,installExample,converters:{trono:convertTrono}};
}
