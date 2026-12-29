// Finds each hero's fair strength. Every match nudges the winners down and the losers up, a little less each time.
// node tests/tune.mjs <matches> <seed> <step> <out.json> [start.json]    step 0 only measures
import './env.mjs';import {web} from './env.mjs';import {writeFileSync,readFileSync,existsSync} from 'node:fs';
const D=await web('data.js'),{Sim}=await web('sim.js'),{setLayout}=await web('world.js');setLayout('full');const{HEROES,IDS}=D;
const[,,N=20,S0=1,ST=0,OUT='/tmp/tune.json',IN]=process.argv;const base=structuredClone(HEROES),P=IN&&existsSync(IN)?JSON.parse(readFileSync(IN)).P:Object.fromEntries(IDS.map(h=>[h,1]));
const put=()=>{for(const h of IDS){const p=P[h],b=base[h],H=HEROES[h];for(const k of['hp','hpL','atk','atkL','ap','apL'])if(b[k])H[k]=b[k]*p}};
const rng=s=>()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x9e3779b9|0)>>>0)/4294967296;const W=Object.fromEntries(IDS.map(h=>[h,[0,0]])),T={n:0,t:0,blue:0,k:0,lo:0,hi:0,long:0,stuck:{}};
for(let g=0;g<+N;g++){const r=rng(+S0+g*977),L=[...IDS].map(h=>[r(),h]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);put();const sw=g&1;
 const s=new Sim({mode:'classic',custom:{},map:'forest',diff:2,demo:true,blue:sw?L.slice(5,10):L.slice(0,5),red:sw?L.slice(0,5):L.slice(5,10),seed:+S0+g*31},()=>{});let at8=0,i=0;const last=new Map();
 while(!s.over&&s.t<2400){s.tick(1/30);if(!at8&&s.t>=480){at8=1;const l=s.heroes.map(h=>h.lv);T.lo+=Math.min(...l);T.hi+=Math.max(...l)}
  if(++i%150===0)for(const h of s.heroes){const q=last.get(h);if(q&&!h.dead&&h.ai.m==='go'&&h.ai.p&&!h.recall&&Math.hypot(h.x-q.x,h.z-q.z)<.6&&Math.hypot(h.ai.p.x-h.x,h.ai.p.z-h.z)>4){const k=[h.x,h.z].map(v=>Math.round(v))+'>'+[h.ai.p.x,h.ai.p.z].map(v=>Math.round(v))+' '+h.hid;T.stuck[k]=(T.stuck[k]||0)+1}last.set(h,{x:h.x,z:h.z})}}
 T.n++;T.t+=s.t;T.blue+=s.over==='B';T.long+=!s.over;T.k+=s.kills.B+s.kills.R;const st=ST*(1-.7*g/N);for(const h of s.heroes){const w=s.over===h.team;W[h.hid][0]++;W[h.hid][1]+=w;P[h.hid]*=w?1-st:1+st}
 const m=IDS.reduce((a,h)=>a+Math.log(P[h]),0)/IDS.length;for(const h of IDS)P[h]/=Math.exp(m);writeFileSync(OUT,JSON.stringify({P,W,T}))}
console.log(`n ${T.n} mean ${T.t/T.n|0}s blue ${(100*T.blue/T.n).toFixed(0)}% kills ${(T.k/T.n).toFixed(1)} long ${T.long} lv8 ${(T.lo/T.n).toFixed(1)}-${(T.hi/T.n).toFixed(1)} stuck ${Object.values(T.stuck).reduce((a,b)=>a+b,0)}`);
console.log(IDS.map(h=>`${h} ${(100*W[h][1]/Math.max(1,W[h][0])).toFixed(0)}% p${P[h].toFixed(3)}`).join('  '));console.log(Object.entries(T.stuck).slice(0,20).map(x=>x.join(' x')).join(' | '));
