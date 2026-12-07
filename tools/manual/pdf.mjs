// node pdf.mjs <html> <pdf> : imprime con Chrome (CDP_PORT, 9333) con marcadores del PDF y enlaces internos.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const [src,out]=process.argv.slice(2),PORT=process.env.CDP_PORT||9333;
const t=await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`,{method:'PUT'})).json();
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.addEventListener('open',r));
let id=0;const pend=new Map();ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);}});
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
await send('Page.enable');await send('Page.navigate',{url:pathToFileURL(src).href});await new Promise(r=>setTimeout(r,3500));
const r=await send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,generateDocumentOutline:true,generateTaggedPDF:true,marginTop:0,marginBottom:0,marginLeft:0,marginRight:0});
if(!r.result)throw new Error(JSON.stringify(r.error));fs.writeFileSync(out,Buffer.from(r.result.data,'base64'));ws.close();
await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`);process.exit(0);
