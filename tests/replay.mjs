// The same match must come out of the written orders, step for step.
import './env.mjs';import {web} from './env.mjs';import test from 'node:test';import assert from 'node:assert/strict';
const {Sim}=await web('sim.js'),{setLayout}=await web('world.js'),{record,player,setup}=await web('replay.js'),{BUILD,ITEM}=await web('data.js');
const sum=s=>JSON.stringify([s.t,s.kills,s.over,s.heroes.map(h=>[h.x,h.z,h.hp,h.gold,h.xp,h.lv,h.k,h.d,h.items,h.dmg]),s.u.length,s.proj.length]);
const rnd=n=>()=>{n=Math.imul(n^n>>>15,0x2c1b3c6d)+0x9e3779b9|0;return(n>>>0)/4294967296};
/* a restless player: walks, casts, buys, taps, chases, recalls, calls the team, changes settings */
function hands(s,r,me){const c=s.ctl;if(r()<.06){const a=r()*6.283,m=r();c.mx=m<.25?0:Math.sin(a)*m;c.mz=m<.25?0:Math.cos(a)*m}
 if(r()<.05)c.atk=!c.atk;if(r()<.03)c.tap={k:r()<.3?'min':'',t:s.t+.25};if(r()<.05){const i=r()*3|0,v=r()<.5?null:{x:(r()-.5)*20,z:(r()-.5)*20};s.cast(me,i,v)||s.wait(me,i,v)}
 if(r()<.01)s.spell(me,r()*2|0,null);if(r()<.02)for(const id of BUILD[me.hid])if(s.buy(me,id))break;if(r()<.02)for(const i of[2,0,1])s.levelSkill(me,i);
 if(r()<.004)s.startRecall(me);if(r()<.004){me.go={x:(r()-.5)*60,z:(r()-.5)*60};me.way=null;me.chase=null}if(r()<.006){const T=s.heroes[5+(r()*5|0)];if(!T.dead&&s.vis(T,'B'))s.toggleFocus(me,T)}
 if(r()<.004){const T=s.closest(me,20,u=>u.team==='R'&&s.vis(u,'B'));if(T){me.chase=T;me.go=null}}if(r()<.002)s.order(['help','gather','push','lord','back','def'][r()*6|0],me);
 if(r()<.001)s.o.set={...s.o.set,tp:r()<.5?'low':''};if(r()<.002){me.chase=null;me.go=null;me.want=null}if(r()<.1){s.aim(me,0);s.lockOf(me,2,null)}for(const id of me.items)if(ITEM[id].act&&r()<.01)s.useItem(me,id)}
for(const[mode,hero,seed]of[['classic','aylin',11],['classic','yazan',12],['brawl','layal',13],['rank','zafir',14],['classic','liora',15],['brawl','neris',16],['arcade','dahham',17],['classic','lotara',18],['rank','kairn',19],['arcade','azar',20]])test(`${mode} ${hero}: played again from its orders`,()=>{
 setLayout(mode==='brawl'?'brawl':'full');const L=['azar','nyra','borgan','cela','liora','orun','ziren','sarmad','neris'];const o={mode,custom:{},map:'forest',diff:2,blue:[hero,...L.slice(0,4)],red:L.slice(4),name:'x',skin:0,seed,set:{tp:''},autoLv:false};
 const s=new Sim(o,()=>{});s.ctl={mx:0,mz:0};const rec=record(s),r=rnd(seed),marks=[];for(let i=0;i<30*240&&!s.over;i++){hands(s,r,s.me);s.tick(1/30);if(i%900===0)marks.push([i+1,sum(s)])}
 const log=JSON.parse(JSON.stringify(rec.log)),q=new Sim({...setup(o),set:{tp:''}},()=>{}),p=player(q,log);let m=0;while(p.n<rec.n){p.step();if(marks[m]?.[0]===p.n){assert.equal(sum(q),marks[m][1],'step '+p.n);m++}}assert.equal(sum(q),sum(s));
 console.log(`# ${mode} orders ${log.length}, ${JSON.stringify(log).length} bytes for ${s.t|0} s`)});
