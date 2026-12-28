// Runs the game's own modules in Node (22.15 or newer), with stand-ins for images. No network.
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
const W=new URL('../web/',import.meta.url);
const map=JSON.parse(readFileSync(new URL('index.html',W),'utf8').match(/type="importmap">(.+?)<\/script>/)[1]).imports;
registerHooks({resolve(id,c,next){if(Object.hasOwn(map,id))return{url:new URL(map[id],W).href,shortCircuit:true};const r=next(id,c);return r.url.startsWith(W.href)&&r.url.endsWith('.js')?{...r,format:'module'}:r}});
globalThis.fetch=async p=>{if(!/^a\/[\w.-]+$/.test(p))throw Error(p);return new Response(readFileSync(new URL(p,W)))};
globalThis.createImageBitmap=async()=>({width:512,height:512,close(){}});
export const web=p=>import(new URL('js/'+p,W).href);
export const src=p=>readFileSync(new URL('js/'+p,W),'utf8');
