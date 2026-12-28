// Diagnostics: errors and match speed are kept on this phone only. Nothing is sent anywhere.
const K='aetherfall_log',MAX=40;
const L=(()=>{try{const q=JSON.parse(localStorage.getItem(K));if(q&&Array.isArray(q.err)&&Array.isArray(q.perf))return q}catch{}return{err:[],perf:[]}})();
let ctx=()=>'',timer=0;
const save=()=>{if(timer)return;timer=setTimeout(()=>{timer=0;try{localStorage.setItem(K,JSON.stringify(L))}catch{}},400)};
export const setCtx=f=>{ctx=f};
/* the same error again only raises its count, so a fault in every frame cannot fill the storage */
export function note(kind,e,where=''){
 const m=String(e?.message??e??'').slice(0,240),at=String(e?.stack||'').split('\n').filter(l=>/\.js/.test(l)).slice(0,3).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^/]+\//,'')).join(' < ').slice(0,260);
 const o=L.err.find(q=>q.m===m&&q.w===where&&q.k===kind);let c='';try{c=ctx()}catch{}
 if(o){o.n++;o.t=Date.now();if(o.n>50&&o.n%50)return;save();return}
 L.err.unshift({k:kind,m,w:where,at,c,n:1,t:Date.now()});if(L.err.length>MAX)L.err.length=MAX;save()}
globalThis.addEventListener?.('error',e=>{if(e.error||e.message)note('error',e.error||e.message,e.filename?e.filename.split('/').pop()+':'+e.lineno:'')});
globalThis.addEventListener?.('unhandledrejection',e=>note('promise',e.reason));
for(const k of['error','warn']){const f=console[k].bind(console);console[k]=(...a)=>{f(...a);const s=a.map(x=>x instanceof Error?x.message:typeof x==='string'?x:'').join(' ').trim();if(s&&!/deprecat/i.test(s))note('console.'+k,a.find(x=>x instanceof Error)||s,a.some(x=>x instanceof Error)?s.slice(0,60):'')}}
/* frame times of one match: 1 ms steps up to 200 ms, so a long match costs no memory */
const H=new Uint32Array(201);let n=0,sum=0,max=0,calls=0,tris=0,parts=0;
export function perfStart(){H.fill(0);n=sum=max=calls=tris=parts=0}
export function perfFrame(ms,c,t,p){H[Math.min(200,Math.round(ms))]++;n++;sum+=ms;if(ms>max)max=ms;if(c>calls)calls=c;if(t>tris)tris=t;if(p>parts)parts=p}
const pct=q=>{let k=0;for(let i=0;i<=200;i++){k+=H[i];if(k>=n*q)return i}return 200};
export function perfEnd(x){if(n<300)return null;let late=0;for(let i=51;i<=200;i++)late+=H[i];const r={t:Date.now(),fps:+(1000*n/sum).toFixed(1),p50:pct(.5),p95:pct(.95),p99:pct(.99),max:Math.round(max),late,sec:Math.round(sum/1000),calls,tris,parts,...x};L.perf.unshift(r);if(L.perf.length>12)L.perf.length=12;save();n=0;return r}
export const log=()=>L;
export function clear(){L.err.length=0;L.perf.length=0;save()}
export function report(info){const d=t=>new Date(t).toISOString().replace('T',' ').slice(0,16);
 return['Aetherfall '+info.v,...Object.entries(info).filter(([k])=>k!=='v').map(([k,v])=>k+': '+v),'','matches:',...L.perf.map(p=>`${d(p.t)} ${p.mode} ${p.map} gfx${p.gfx} ${p.sec}s fps ${p.fps} p50 ${p.p50} p95 ${p.p95} p99 ${p.p99} max ${p.max} >50ms ${p.late} calls ${p.calls} tris ${p.tris} parts ${p.parts} tex ${p.tex} geo ${p.geo} prog ${p.prog} heap ${p.heap}MB res ${p.res}%`),'','errors:',...L.err.map(e=>`${d(e.t)} x${e.n} [${e.k}] ${e.m}${e.w?' @'+e.w:''}${e.at?' | '+e.at:''}${e.c?' | '+e.c:''}`)].join('\n')}
