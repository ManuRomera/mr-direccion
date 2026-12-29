/** A journal page is "on" only if its sheet is open and that page is visible.
 * Compatible with v13 JournalSheet and v14 JournalEntrySheet. */
export function readingVisible(sheet,pageId){
 if(!sheet?.rendered)return false;
 if(!pageId)return true;
 const visible=sheet.pagesInView;
 if(visible&&Array.from(visible).some(x=>x?.dataset?.pageId===pageId))return true;
 if(typeof sheet.pageId==='string')return sheet.pageId===pageId;
 const page=sheet._pages?.[sheet.pageIndex];
 if(page)return (page.id??page._id)===pageId;
 // Do not claim a specific page when the sheet implementation cannot confirm it.
 return false;
}
export function displayedImages(scene,scope){
 return new Set(Array.from(scene?.tiles??[]).filter(t=>t?.flags?.[scope]?.image!==undefined&&t.hidden!==true).map(t=>t.flags[scope].image));
}
