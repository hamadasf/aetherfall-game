// A match is its settings, its seed and what the player did. The simulation plays the same from them every time,
// so a match cut short can be brought back and an old one can be watched again. Everything stays on this phone.
const ACTS=['cast','wait','spell','useItem','buy','sell','levelSkill','startRecall','toggleFocus','surrender'];
const DIRS=128,r2=v=>Math.round(v*100)/100,vec=a=>a?{x:r2(a.x),z:r2(a.z)}:null;
export const snap=(x,z)=>{if(!x&&!z)return-1;return((Math.round(Math.atan2(x,z)/(2*Math.PI)*DIRS)%DIRS)+DIRS)%DIRS};
export const dirOf=n=>n<0?[0,0]:[Math.sin(n/DIRS*2*Math.PI),Math.cos(n/DIRS*2*Math.PI)];
/* the part of the settings the fight depends on */
export const setup=o=>({mode:o.mode,custom:o.custom,map:o.map,lane:o.lane,spell:o.spell,em:o.em,diff:o.diff,blue:o.blue,red:o.red,name:o.name,skin:o.skin,autoLv:o.autoLv,seed:o.seed,plain:o.plain});
const uid=u=>u?u.id:0;
/* writes down every order of the player with the step it was given in */
export function record(sim,log=[],n=0){
 const me=sim.me,rec={log,n,on:true};let busy=0,last={d:-1,a:0,f:'',c:0,g:null,tp:sim.o.set?.tp||'',al:me.autoLv?1:0,rc:me.recall||0},tap=null;
 const put=(...e)=>{if(rec.on)log.push([rec.n,...e])};
 for(const k of ACTS){const f=sim[k].bind(sim);sim[k]=(u,...a)=>{if(busy||u!==me)return f(u,...a);
   if(k==='cast'||k==='wait'||k==='spell')a[1]=vec(a[1]);busy++;try{const r=f(u,...a);/* letting go of a target answers false too, so it is always written */if(r!==false||k==='spell'||k==='toggleFocus')put(k,...a.map(v=>v&&v.kind?{u:v.id}:v));return r}finally{busy--}}}
 {const f=sim.order.bind(sim);sim.order=(k,by)=>{if(busy||by!==me)return f(k,by);busy++;try{const r=f(k,by);put('order',k);return r}finally{busy--}}}
 const tick=sim.tick.bind(sim);
 sim.tick=dt=>{const c=sim.ctl||(sim.ctl={mx:0,mz:0}),d=snap(c.mx,c.mz);[c.mx,c.mz]=dirOf(d);const a=c.atk?1:0,f=c.focusKind||'',tp=sim.o.set?.tp||'',al=me.autoLv?1:0;
  if(c.tap&&c.tap!==tap)put('T',c.tap.k,c.tap.t);if(!c.tap&&tap)put('T');
  if(d!==last.d)put('D',last.d=d);if(a!==last.a||f!==last.f)put('A',last.a=a,last.f=f);if(tp!==last.tp)put('P',last.tp=tp);if(al!==last.al)put('L',last.al=al);
  /* two orders between two steps: the way was dropped by the first, though only the second is left to see */if(!me.way&&last.way)put('N');if(uid(me.chase)!==last.c)put('C',uid(me.chase));if(me.go!==last.g){if(me.go){me.go={x:r2(me.go.x),z:r2(me.go.z)};me.way=null}put('G',me.go)}if((me.recall||0)!==last.rc&&!me.recall)put('R');if(last.w&&!me.want)put('W');
  busy++;try{tick(dt)}finally{busy--}rec.n++;tap=c.tap||null;last.c=uid(me.chase);last.g=me.go;last.rc=me.recall||0;last.w=me.want||null;last.way=!!me.way};
 /* an order given outside a step may set these too; what it left is what counts */
 return rec}
/* gives the written orders back, step by step */
export function player(sim,log){const me=sim.me,by=i=>i?sim.u.find(u=>u.id===i)||null:null;let i=0,n=0;const c=sim.ctl={mx:0,mz:0,atk:false,focusKind:''};
 const set={T(k,t){c.tap=k===undefined?null:{k,t}},D(d){[c.mx,c.mz]=dirOf(d)},A(a,f){c.atk=!!a;c.focusKind=f},P(t){sim.o.set={...sim.o.set,tp:t}},L(v){me.autoLv=!!v},C(u){me.chase=by(u)},G(g){me.go=g&&{...g};if(g)me.way=null},N(){me.way=null},R(){me.recall=0},W(){me.want=null},order(k){sim.order(k,me)}};
 const P={get n(){return n},step(dt=1/30){sim.ctl=c;while(i<log.length&&log[i][0]<=n){const[,k,...a]=log[i++];if(set[k])set[k](...a);else if(ACTS.includes(k))sim[k](me,...a.map(v=>v&&v.u?by(v.u):v))}sim.tick(dt);n++},ctl:c};return P}
/* ---- keeping them on the phone ---- */
const RUN='aetherfall_run',REP='aetherfall_rep',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export const run={get:()=>read(RUN),put:v=>write(RUN,v),clear:()=>write(RUN,null)};
export const reps={list:()=>read(REP)||[],get:id=>(read(REP)||[]).find(r=>r.id===id),
 /* the newest five. When the phone gives no more room the oldest go first; the player's save is never touched */
 add(r){let L=[r,...(read(REP)||[])].slice(0,5);while(L.length&&!write(REP,L))L.pop();return L.length>0}};
