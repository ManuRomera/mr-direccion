/** Divisiones de motivos: lista ordenada `motifGroups` [{id,label}] y cada motivo con `group` (id o ''). El orden dentro de una
 *  división es el orden de la lista de motivos; los motivos sin división (o con una que ya no existe) van primero, sin cabecera. */
export function groupMotifs(motifs,groups=[]){
 const ids=new Set(groups.map(g=>g.id)),loose=motifs.filter(m=>!ids.has(m.group));
 return [{id:'',label:'',motifs:loose},...groups.map(g=>({...g,motifs:motifs.filter(m=>m.group===g.id)}))];
}
/** Lleva el motivo `id` a la división `group`, delante de `before` (o al final de esa división). Devuelve una lista nueva. */
export function moveMotif(motifs,id,group,before=null){
 const m=motifs.find(x=>x.id===id);if(!m||before===id)return motifs;
 const rest=motifs.filter(x=>x.id!==id),moved={...m,group:group||''};
 let at=before?rest.findIndex(x=>x.id===before):-1;
 if(at<0){const last=rest.map(x=>(x.group||'')===(group||'')).lastIndexOf(true);at=last<0?rest.length:last+1;}
 return [...rest.slice(0,at),moved,...rest.slice(at)];
}
/** Lleva la división `id` delante de `before` (o al final). */
export function moveGroup(groups,id,before=null){
 const g=groups.find(x=>x.id===id);if(!g||before===id)return groups;
 const rest=groups.filter(x=>x.id!==id),at=before?rest.findIndex(x=>x.id===before):-1;
 return at<0?[...rest,g]:[...rest.slice(0,at),g,...rest.slice(at)];
}
/** Borra una división: sus motivos pasan a «sin división», en el mismo orden. */
export const deleteGroup=(s,id)=>({...s,motifGroups:s.motifGroups.filter(g=>g.id!==id),motifs:s.motifs.map(m=>m.group===id?{...m,group:''}:m)});
