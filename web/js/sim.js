// Match simulation (no graphics). Fixed 30 Hz step; talks to the outside through emit().
import {HEROES,IDS,ITEM,ITEMS,BUILD,MON,MODES,SPELLS,MYSPELL,BASIC,priceOf,emStats,TAL,TALLV,TALDEF} from './data.js';
import {CORE,SPAWN,LANES,TOWERS,CAMPS,OBST,along,laneLen,path,okPos,keepIn,initNav,outWall,bushAt,wallD,BUSH} from './world.js';
const D=(a,b)=>{const x=a.x-b.x,z=a.z-b.z;return Math.sqrt(x*x+z*z)},clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,foe=t=>t==='B'?'R':'B';
/* the fight has its own random stream: effects on screen cannot change it, and a seed plays the same match again */
let rs=0;const R=()=>{rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* how far each unit sees, on the ground plane. Rocks and walls do not block it */
export const SIGHT=Object.freeze({hero:15,min:8.5,tower:12.5,core:14});
const LL={top:laneLen(LANES.top),mid:laneLen(LANES.mid),bot:laneLen(LANES.bot)};
export const NAMES=['ShadowX','NightFox','Luna','IronKing','Vexa','StormRider','Mira','Blaze','Echo','Titan'];
export const XPN=l=>80+l*62;
export const HVH=.8;
export class Sim{
 constructor(o,emit){rs=(o.seed??Math.random()*4294967296)|0;this.emit=emit;this.o=o;this.mode={...(MODES[o.mode]||MODES.classic),...(o.custom||{})};this.ln=this.mode.brawl?['mid']:['top','mid','bot'];this.t=0;this.id=1;this.u=[];this.proj=[];this.zones=[];this.later=[];this.wave=0;this.nextWave=6;this.over=null;this.kills={B:0,R:0};this.first=false;this.dragons={B:0,R:0};this.cobra={B:0,R:0};this.plan={B:null,R:null};this.diff=this.mode.diff??o.diff??1;
  initNav();this.nT=0;this.heroes=[];
  const mk=(ids,t)=>{const L=lanesFor(ids,t==='B'&&o.lane&&!this.mode.brawl?o.lane:null);if(this.mode.brawl)L.fill('mid');ids.forEach((id,i)=>this.hero(id,t,i,L[i]))};
  mk(o.blue,'B');mk(o.red,'R');this.me=o.demo?null:this.heroes[0];if(this.me){this.me.human=1;this.me.name=o.name||'أنت';this.me.skin=o.skin||0;this.me.autoLv=!!o.autoLv;this.me.spell=o.spell||this.me.spell}
  for(const h of this.heroes){const me=h===this.me,id=me&&o.em?o.em.id:HEROES[h.hid].rk,lv=me&&o.em?o.em.lv:[1,5,10][this.diff]||1;h.em={id,lv,t:me&&o.em?o.em.t:TALDEF[id]};h.tal=lv>=TALLV[2]?TAL[2][h.em.t[2]]?.k:null;h.lastMhp=0;this.stats(h);h.hp=h.mhp;h.mp=h.mmp}
  const k=this.mode.k;for(const w of TOWERS)if(this.ln.includes(w.lane))this.add({kind:'tower',team:w.t,x:w.x,z:w.z,r:1.6,lane:w.lane,tier:w.tier,hp:[3400,4100,4900][w.tier]*k,atk:[225,255,290][w.tier],arm:45,range:9.6,as:.85,ranged:1,ramp:0,pl:w.tier===0&&this.mode.plate?5:0});
  for(const t of['B','R'])this.core=this.add({kind:'core',team:t,x:CORE[t].x,z:CORE[t].z,r:2.5,hp:7600*k,atk:240,arm:50,range:10.5,as:1,ranged:1,ramp:0});
  {const f=this.mode.gold>1.3?.55:Math.min(1,Math.max(.6,k/1.9));this.bossAt={dragon:Math.round(120*f),cobra:Math.round(480*f)};this.bossGap=Math.round(130*f)}
  if(this.mode.lab)this.labStart();
  if(!this.mode.brawl&&!this.mode.lab)CAMPS.forEach((c,i)=>this.later.push({t:MON[c.k].boss?this.bossAt[c.k]:16,boss:MON[c.k].boss,k:c.k,f:()=>{this.monster(c,i);if(MON[c.k].boss)this.emit('bossUp',{k:c.k})}}))}
 add(u){u.id=this.id++;u.mhp=u.hp;u.px=u.x;u.pz=u.z;u.face=u.face??(u.team==='B'?Math.PI*.75:-Math.PI*.25);u.cd=0;u.arm=u.arm||0;u.st={};if(u.kind==='tower'||u.kind==='core')this.stale=true;this.u.push(u);this.emit('spawn',u);return u}
 hero(id,team,i,lane){const h=HEROES[id],s=SPAWN[team],a=i*1.26;const u=this.add({kind:'hero',hid:id,team,x:s.x+Math.cos(a)*2,z:s.z+Math.sin(a)*2,r:.75,hp:h.hp,ranged:h.ranged,range:h.range,lane,idx:i,skin:0,name:NAMES[(team==='B'?0:5)+i],lv:1,xp:0,gold:400,net:400,items:[],sl:[0,0,0],pts:1,scd:[0,0,0],sp:[0,0],mp:400,mmp:400,k:0,d:0,a:0,dmg:0,tkn:0,hld:0,bd:0,fb:0,mm:[0,0,0,0,0,0],cs:0,streak:0,multi:0,multiT:-99,hitBy:{},ai:{next:R()*.3,brave:.85+R()*.3},rez:0,skinSet:0,spell:lane==='jungle'?'smite':MYSPELL[id]==='smite'?'execute':MYSPELL[id],pn:0,mk:null});this.heroes.push(u);if(this.mode.brawl||this.mode.may||this.mode.lv4){u.lv=4;u.pts=4;u.gold=1300;u.net=1300}this.stats(u);u.hp=u.mhp;return u}
 monster(c,i){const m=MON[c.k],g=1+this.t/600;return this.add({face:.35*((i%3)-1),kind:'mon',mk:c.k,team:'N',camp:i,x:c.x,z:c.z,hx:c.x,hz:c.z,r:m.r,hp:m.hp*g*(m.boss?this.mode.k:1),atk:m.atk*g,arm:m.boss?40:20,range:m.r+(m.boss?4:1.9),as:.75,spd:4.2,boss:m.boss,ranged:m.boss})}
 stats(u){const h=HEROES[u.hid],L=u.lv-1,s={atk:h.atk+h.atkL*L,ap:(h.ap||0)+(h.apL||0)*L,hp:h.hp+h.hpL*L,mp:400+45*L,arm:h.arm+h.armL*L,spd:h.spd,as:h.as*(1+L*.022),crit:0,cdr:0,ls:0,reg:5+L*.9,pen:0,mpen:0,thorn:0,rez:0,apk:0,hunt:0,exe:0,wind:0,dusk:0,bolt:0,frost:0,healk:0,wings:0,aura:0,roam:0,jg:0};
  for(const i of u.items)for(const[k,v]of Object.entries(ITEM[i].s))k==='as'?s.as+=h.as*v:s[k]+=v;
  if(u.em){const ad=v=>{if(s.ap>s.atk*.4||h.rk==='mage'||h.rk==='sup')s.ap+=v*1.7;else s.atk+=v},P=(k,v)=>k==='as'?s.as+=h.as*v:k==='ad'?ad(v):s[k]+=v;for(const[k,v]of emStats(u.em.id,u.em.lv))P(k,v);for(const i of[0,1]){const T=u.em.lv>=TALLV[i]&&TAL[i][u.em.t[i]];if(T)for(const k in T.s)P(k,T.s[k])}}
  if(u.cup)s.ap+=u.cup*2.5;
  const d=1+.04*this.dragons[u.team];s.atk*=d;s.ap*=d*(1+Math.min(.22,s.apk));s.cdr=Math.min(.4,s.cdr+(u.st.blue>this.t?.1:0));s.as=Math.min(2.4,s.as);const rh=u.hp/u.mhp||1;u.mhp=s.hp;u.hp=Math.min(s.hp,u.hp||s.hp);if(u.lastMhp&&s.hp>u.lastMhp)u.hp+=(s.hp-u.lastMhp);u.lastMhp=s.hp;u.mmp=s.mp;u.arm=s.arm;u.s=s;u.atk=s.atk}
 /* ---- queries ---- */
 sightRadius(u){return u&&!u.dead&&u.team!=='N'?SIGHT[u.kind]||0:0}
 observers(team){
  if(this._eyeTime!==this.t||this._eyeN!==this.u.length){
   this._eyeTime=this.t;this._eyeN=this.u.length;
   const groups=this._eyes||{B:[],R:[]};groups.B.length=groups.R.length=0;
   for(const p of this.u)if(groups[p.team]&&SIGHT[p.kind])groups[p.team].push(p);
   this._eyes=groups;
  }
  return this._eyes[team]||[];
 }
 seesPoint(by,x,z){
  for(const eye of this.observers(by)){
   if(eye.dead||eye.team!==by)continue;
   const dx=eye.x-x,dz=eye.z-z,r=SIGHT[eye.kind];
   if(dx*dx+dz*dz<=r*r)return true;
  }
  return false;
 }
 vis(u,by){
  if(!u)return false;
  if(u.team===by)return true;
  if(u.st?.stealth>this.t||u.bush>=0&&!(u.shown>this.t)&&!u.seen?.[by])return false;
  // Neutral monsters keep their existing perception. Fixed buildings remain landmarks.
  if(by!=='B'&&by!=='R'||u.kind==='tower'||u.kind==='core')return true;
  return this.seesPoint(by,u.x,u.z);
 }
 pinned(u){
  const p=u?.focusHero;
  if(!p)return null;
  if(u.dead||p.dead||p.kind!=='hero'||p.team===u.team||!this.vis(p,u.team)||!this.canHit(p)){
   u.focusHero=null;return null;
  }
  return p;
 }
 toggleFocus(u,target){
  if(!u?.human||u.dead)return false;
  u.focusHero=u.focusHero===target?null:target||null;
  return !!this.pinned(u);
 }
 focusBasic(u,kind){
  const f=q=>q.team!==u.team&&q.team!=='N'&&this.canHit(q)&&this.vis(q,u.team);
  if(kind==='tower')return this.closest(u,u.range+5,q=>(q.kind==='tower'||q.kind==='core')&&f(q));
  if(kind==='min')return this.closest(u,u.range+5,q=>q.kind==='min'&&f(q));
  return null;
 }
 near(x,z,r,team,f){const o=[];for(const u of this.u)if(!u.dead&&u.team!==team&&(u.x-x)**2+(u.z-z)**2<(r+u.r)**2&&(!f||f(u)))o.push(u);return o}
 closest(p,r,f){let b=null,d=r;for(const u of this.u){if(u.dead)continue;const q=D(u,p)-u.r;if(q<d&&f(u)){d=q;b=u}}return b}
 canHit(u){if(u.dead||u.st.ice>this.t)return false;if(u.kind==='tower')return u.tier===0||!this.u.some(t=>t.kind==='tower'&&!t.dead&&t.team===u.team&&t.lane===u.lane&&t.tier<u.tier);
  if(u.kind==='core'){for(const l of this.ln)if(!this.u.some(t=>t.kind==='tower'&&!t.dead&&t.team===u.team&&t.lane===l))return true;return false}return true}
 /* ---- damage ---- */
 hurt(src,u,v,o={}){if(!u||u.dead||this.over||u.st.fox>this.t||!this.canHit(u))return 0;const S=src?.s;let arm=Math.max(0,u.arm-(u.shT4>this.t?u.shN*3:0))*(1-Math.min(.7,(S?.pen||0)+(src?.st?.insp>this.t?.5:0)));if(o.type==='true')arm=0;if(o.type==='mag')arm=(u.arm*.55+12)*(1-(S?.mpen||0));v*=100/(100+arm);if((u.kind==='tower'||u.kind==='core')&&src)v*=1+Math.max(0,this.t-(this.mode.late||(this.mode.brawl?420:780)))/90;
  const st=u.kind==='tower'||u.kind==='core';if(st&&src){/* the outer towers are stronger in the first minutes, so one early kill does not open a lane */if(this.mode.plate&&u.tier===0)v*=this.t<this.mode.plate?.55:1;if(src.kind==='hero'){v*=o.basic?1:.35;if(!this.u.some(m=>m.kind==='min'&&!m.dead&&m.team===src.team&&D(m,u)<11))v*=.35}}
  if(src?.kind==='hero'&&u.kind==='mon')v*=(src.spell==='smite'?1.35:.8)*(1+S.jg);
  if(src?.kind==='hero'){v*=this.pasDmg(src,u,o);if(S.exe&&u.hp<u.mhp*.5&&!st)v*=1.25;if(src.st.roamA>this.t)v*=1.08}
  if(u.kind==='hero'){if(u.s.wings&&u.hp<u.mhp*.4)v*=.7;if(u.st.veng>this.t){v*=.65;if(src?.kind==='hero'&&!o.refl)this.hurt(u,src,v*.45,{type:'mag',refl:1})}}
  if(!this.mode.fair&&src?.kind==='hero'&&!src.human&&u.human)v*=[.55,.82,1.05][this.diff];if(!this.mode.fair&&src?.human&&u.kind==='hero')v*=[1.2,1.05,1][this.diff];
  /* a fight between heroes lasts long enough to answer it */
  if(!this.mode.brawl&&src?.kind==='hero'&&u.kind==='hero')v*=HVH;
  if(this.mode.brawl&&src?.kind==='hero'&&u.kind==='hero'){const d=this.kills[u.team]-this.kills[src.team];v*=1+Math.max(-.3,Math.min(.45,d*.035))}
  if(u.kind==='hero'&&src&&v>0){if(u.wall?.end>this.t&&(src.x-u.x)*u.wall.dx+(src.z-u.z)*u.wall.dz>0)v*=.6;
   if(u.hid==='aldren'&&src.kind==='hero'&&!o.pas&&!o.refl){u.gd=(u.gd||0)+1;if(u.gd>=5){u.gd=0;v*=.2;this.emit('block',{u,g:1})}}
   if(u.hid==='orun'){u.oath=(u.oath||0)+v;if(u.oath>u.mhp*.12&&!(u.oaT>this.t)){const m=this.heroes.filter(q=>q!==u&&q.team===u.team&&!q.dead&&D(q,u)<9).sort((a,b)=>D(a,u)-D(b,u))[0];if(m){u.oath=0;u.oaT=this.t+6;this.shield(m,150+u.lv*34,3,u);this.emit('ward',{u:m,by:u})}else u.oath=u.mhp*.12}}}
  if(u.sh>0){const a=Math.min(u.sh,v);u.sh-=a;v-=a;if(a>0&&v<=0){this.emit('block',{u});}}
  if(u.ring&&src===u.ring.by&&!o.ring)u.ring.v+=v;
  u.hp-=v;u.lastHit=this.t;if(u.pl>0&&this.t<this.mode.plate)this.plates(u,src);if(u.kind==='hero'){if(src?.kind==='hero')u.hitBy[src.id]=this.t;if(u.recall){u.recall=0;this.emit('recallStop',u)}}
  if(st&&src?.kind==='hero')src.bd+=Math.min(v,u.hp+v);if(u.kind==='hero')u.tkn+=v;if(src?.kind==='hero'){src.combat=this.t;if(u.kind==='hero'){src.dmg+=v;src.aggro=this.t;src.aggroOn=u}const ls=(o.basic||u.kind==='hero')?(S.ls+(src.st.gale>this.t?.25:0))*(o.basic?1:.7):0;if(ls)this.heal(src,v*ls,1);if(!o.refl&&!o.pas&&v>0)this.onHit(src,u,v,o)}
  if(o.basic&&u.kind==='hero'&&u.s.thorn&&src&&src.kind!=='tower')this.hurt(u,src,v*u.s.thorn,{type:'mag'});
  if(u.kind==='mon'&&src&&!u.target)u.target=src;
  this.emit('hit',{u,src,v,crit:o.crit,type:o.type,basic:o.basic});
  if(u.kind==='hero'&&!o.refl){const t=this.t;if(src?.kind==='hero'&&!o.pas&&v>0){if(src.tal==='burst'&&!(src.tbT>t)&&u.hp>0){src.tbT=t+12;this.emit('chain',{a:src,L:[u],c:'#ffe27a'});this.hurt(src,u,60+src.lv*12,{type:'true',pas:1})}if(src.tal==='chase'&&!(src.tcT>t)){src.tcT=t+8;src.st.hasteK=src.st.haste>t?Math.max(src.st.hasteK||0,.18):.18;src.st.haste=Math.max(src.st.haste||0,t+2)}}if(u.tal==='guard'&&u.hp>0&&u.hp<u.mhp*.3&&!(u.tgT>t)){u.tgT=t+45;this.shield(u,170+u.lv*32,4)}}
  if(u.hp<=0&&!u.dead&&u.hid==='nawara'&&!(u.foxT>this.t)){u.foxT=this.t+110;u.hp=1;u.st={fox:this.t+2,haste:this.t+2,hasteK:.4};u.chan=null;this.heal(u,u.mhp*.12);this.emit('fox',{u})}
  if(u.hp<=0&&!u.dead)this.die(u,src);return v}
 dew(u){if(u.dewT>this.t)return;const m=this.heroes.filter(q=>q.team===u.team&&!q.dead&&D(q,u)<11&&q.hp<q.mhp).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(m){u.dewT=this.t+1;this.heal(m,m.mhp*.04)}}
 /* hero passives: damage multiplier, then what follows a landed hit */
 pasDmg(u,q,o){if(o.pas||o.refl)return 1;if(u.hid==='neris')return u.preyU===q&&u.preyT>this.t?1+.05*u.preyN:1;if(u.hid==='azar')return 1+.3*(1-u.hp/u.mhp);if(u.hid==='zafir'&&q.face!==undefined&&q.kind!=='tower'&&q.kind!=='core'){const a=Math.atan2(q.x-u.x,q.z-u.z);if(Math.cos(a-q.face)>.35)return 1.25}return 1}
 onHit(u,q,v,o){const t=this.t,S=u.s,h=u.hid,bl=q.kind==='tower'||q.kind==='core';if(h==='neris'&&!bl){u.preyN=Math.min(4,(u.preyU===q&&u.preyT>t?u.preyN:0)+1);u.preyU=q;u.preyT=t+4;const k=.05*u.preyN;if(!(u.st.haste>t&&u.st.hasteK>k)){u.st.haste=t+2;u.st.hasteK=k}}
  if(o.basic){u.pn=(u.pn||0)+1;
   if(h==='aylin'&&u.pn%4===0&&!bl){this.emit('pas',{u,x:q.x,z:q.z,h});this.near(q.x,q.z,2.8,u.team).forEach(w=>this.hurt(u,w,u.atk*.55,{pas:1}))}
   if(h==='ziren'&&u.pn%3===0)chg(this,u);if(h==='kairn')ecl(this,u,q);
   if(h==='cela'){u.fk=Math.min(6,(u.ft>t?u.fk:0)+1);u.ft=t+4}
   if(h==='azar'&&u.hp<u.mhp*.5)this.heal(u,v*.12,1);
   if(S.wind&&u.pn%3===0){const L=this.near(q.x,q.z,5.5,u.team,w=>w!==q&&w.kind!=='tower'&&w.kind!=='core').slice(0,3);if(L.length){this.emit('chain',{a:q,L,c:'#7dffd0'});for(const w of L)this.hurt(u,w,40+u.atk*.35,{pas:1,type:'mag'})}}
   if(q.hid==='borgan'&&!u.ranged)this.slow(u,.2,1)}
  else if(!bl){if(q.kind==='hero'&&S.hunt){u.st.haste=t+2;u.st.hasteK=Math.max(u.st.haste>t?u.st.hasteK||0:0,.25)}if(S.frost)this.slow(q,.22,1.5);
   if(S.bolt&&!(u.boltT>t)){u.boltT=t+6;const L=[q,...this.near(q.x,q.z,5,u.team,w=>w!==q&&w.kind!=='tower'&&w.kind!=='core')].slice(0,3);this.emit('chain',{a:u,L,c:'#7ab8ff'});for(const w of L)this.hurt(u,w,110+S.ap*.35,{pas:1,type:'mag'})}
   if(h==='sidra')this.dew(u);
   if(h==='nyra'){if(q.mT>t)q.mN=(q.mN||0)+1;else q.mN=1;q.mT=t+5;if(q.mN>=3){q.mN=0;this.emit('pas',{u,x:q.x,z:q.z,h});this.hurt(u,q,Math.min(q.mhp*.06,300)+S.ap*.15,{pas:1,type:'mag'})}}}}
 heal(u,v,q){if(u.dead)return;if(u.s?.healk)v*=1+u.s.healk;const a=Math.min(v,u.mhp-u.hp);u.hp+=a;if(u.hld!==undefined&&a>0)u.hld+=a;if(!q&&a>5)this.emit('heal',{u,v:a})}
 shield(u,v,t,src){if(u.s?.healk)v*=1+u.s.healk;u.sh=Math.max(u.sh||0,v);u.shT=this.t+t;this.emit('shield',{u,t,src})}
 stun(u,t,k='stun'){if(u.dead||u.st.free>this.t||u.kind==='tower'||u.kind==='core'||u.boss||u.lord)return;u.st.stun=Math.max(u.st.stun||0,this.t+t);if(u.dash)u.dash=null;if(u.recall){u.recall=0;this.emit('recallStop',u)}this.emit('cc',{u,t,k})}
 poly(u,t){if(u.dead||u.st.free>this.t||u.kind!=='hero')return;u.st.poly=this.t+t;u.st.slow=this.t+t;u.st.slowK=.5;if(u.dash)u.dash=null;if(u.recall){u.recall=0;this.emit('recallStop',u)}this.emit('cc',{u,t,k:'poly'})}
 slow(u,k,t){if(u.st.free>this.t||u.kind==='tower'||u.kind==='core')return;u.st.slow=this.t+t;u.st.slowK=k}
 burn(src,u,v,t){if(u.kind==='tower'||u.kind==='core')return;u.st.burn=this.t+t;u.burnV=v;u.burnS=src;u.burnN=this.t+.5}
 gold(h,g){g*=this.mode.gold;h.gold+=g;h.net+=g}
 /* whoever fell behind the rest learns faster, so no hero stays small for the whole match */
 xp(h,x){if(h.lv>=15)return;let m=0;for(const q of this.heroes)m+=q.lv;m=m/this.heroes.length-h.lv;h.xp+=x*(1+clamp(m*.22,-.2,.9))*(this.mode.xp||(this.mode.gold>1.3?2.1:1.55));while(h.lv<15&&h.xp>=XPN(h.lv)){h.xp-=XPN(h.lv);h.lv++;h.pts++;this.stats(h);this.emit('level',h)}}
 die(u,src){if(u.kind==='tower'||u.kind==='core')this.stale=true;u.hp=0;u.dead=true;u.deadT=this.t;let killer=src?.kind==='hero'?src:null;
  if(u.kind==='hero'){
   if(u.s.rez&&!(u.rezT>this.t)){u.rezT=this.t+180;u.dead=false;u.hp=u.mhp*.45;u.st={stun:this.t+1.2};this.emit('rez',u);return}
   const as=Object.entries(u.hitBy).filter(([i,t])=>this.t-t<10).map(([i])=>this.heroes.find(h=>h.id==i)).filter(h=>h&&h.team!==u.team);if(!killer&&as.length)killer=as.sort((a,b)=>u.hitBy[b.id]-u.hitBy[a.id])[0];
   u.d++;const net=T=>this.heroes.reduce((s,h)=>s+(h.team===T?h.net:0),0),nU=net(u.team),nF=net(foe(u.team)),lead=(nU-nF)/(nU+nF||1);const bounty=(200+Math.min(420,u.streak*70)+u.lv*8)*(1+clamp(lead*3.5,-.25,.6))*(u.d-u.k>4&&u.streak<2?.8:1);const sd=u.streak;u.streak=0;u.st={};u.want=null;u.sh=0;u.recall=0;u.dash=null;u.chan=null;u.respawn=this.t+(5+u.lv*1.5+this.t/60+Math.max(0,this.t-600)/45)*(this.mode.gold>1.3?.7:1);if(this.lab)u.respawn=this.t+2;u.hitBy={};
   if(killer){killer.k++;killer.streak++;this.kills[killer.team]++;this.gold(killer,bounty);this.xp(killer,110+u.lv*32);killer.multi=this.t-killer.multiT<11?killer.multi+1:1;killer.multiT=this.t;if(killer.multi>1)killer.mm[Math.min(5,killer.multi)]++;if(killer.streak===8)killer.mm[0]++;if(!this.first)killer.fb=1;const A=as.filter(h=>h!==killer);for(const a of A){a.a++;this.gold(a,bounty*.4);this.xp(a,60+u.lv*18)}for(const f of[killer,...A])if(f.tal==='feast'&&!f.dead){this.heal(f,f.mhp*.14);f.mp=Math.min(f.mmp,f.mp+f.mmp*.14)}if(killer.hid==='zafir'){killer.scd[0]=0;this.heal(killer,killer.mhp*.15)}if(killer.exT>this.t)killer.sp[0]-=SPELLS.execute.cd*.4;this.emit('kill',{u,killer,as:A,first:!this.first,shut:sd>=3});this.first=true}else{this.kills[foe(u.team)]++;this.emit('kill',{u,killer:null,as:[]})}
   return}
  this.emit('die',{u,killer});
  if(u.kind==='min'||u.kind==='mon'){let g=u.kind==='min'?u.g:MON[u.mk].g,x=u.kind==='min'?u.xp:MON[u.mk].x;const T=killer?killer.team:u.team==='N'?src?.team:foe(u.team);if(killer){if(u.kind==='min'&&u.lane==='bot'&&killer.lane==='bot')g*=1.25;this.gold(killer,g);killer.cs++;this.emit('gold',{u,h:killer,g:g*this.mode.gold})}const N=this.heroes.filter(h=>!h.dead&&h.team===T&&D(h,u)<13);for(const h of N){this.xp(h,x*(u.kind==='min'&&u.lane==='top'&&h.lane==='top'?1.25:1)/(N.length>1?1.25+.25*(N.length-2):1));if(!killer)this.gold(h,g*.45)}}
  if(u.kind==='mon'){const m=MON[u.mk],T=(killer||src)?.team;if(killer&&m.buff){killer.st[m.buff]=this.t+75;this.emit('buff',{u:killer,b:m.buff})}
   if(m.boss&&T&&T!=='N'){if(u.mk==='dragon'){this.dragons[T]++;for(const h of this.heroes)if(h.team===T){this.gold(h,m.g);this.stats(h);if(!h.dead)this.shield(h,260+h.lv*45,20)}}else{this.cobra[T]=this.t+70;for(const h of this.heroes)if(h.team===T)this.gold(h,m.g);this.lord(T)}(this.evs||(this.evs=[])).push([Math.round(this.t),u.mk,T]);this.emit('boss',{T,k:u.mk,by:killer})}
   /* the dragon stops coming back once the lord is due */
   if(!(u.mk==='dragon'&&this.t+this.bossGap>this.bossAt.cobra))this.later.push({t:this.t+(m.boss?this.bossGap:62*(this.mode.gold>1.3?.7:1)),boss:m.boss,k:u.mk,f:()=>{this.monster(CAMPS[u.camp],u.camp);if(m.boss)this.emit('bossUp',{k:u.mk})}})}
  if(u.kind==='tower'){for(const h of this.heroes)if(h.team!==u.team)this.gold(h,h===killer?250:130);(this.evs||(this.evs=[])).push([Math.round(this.t),'tower',foe(u.team)]);this.emit('tower',{u,by:killer})}
  if(u.kind==='core'){this.over=foe(u.team);this.emit('end',{win:this.over})}}
 /* the beaten lord comes back for the winners and walks down a lane until he falls */
 lord(T){const l=[...this.ln].sort((a,b)=>(this.gap(T,a)-this.gap(T,b))*3+this.far(T,b)-this.far(T,a))[0],L=LL[l],d=T==='B'?L*.4:L*.6,p=along(LANES[l],d),g=1+this.t/900,up=this.t>this.bossAt.cobra*1.6?1.3:1;
  const u=this.add({kind:'min',mt:'lord',lord:1,mk:'cobra',up:up>1,team:T,lane:l,d,off:0,x:p.x,z:p.z,r:1.9,hp:9600*g*up*this.mode.k/2.6,atk:210*g*up,arm:40,range:5.2,ranged:1,as:.8,spd:2.9,g:260,xp:300,cob:0});this.emit('lord',{u,T,l,up:up>1});return u}
 /* when each boss is due, for the small map and the team: 0 = already there */
 due(k){if(this.mode.brawl)return null;if(this.u.some(u=>u.kind==='mon'&&u.mk===k&&!u.dead))return 0;const L=this.later.filter(l=>l.k===k);return L.length?Math.max(0,Math.min(...L.map(l=>l.t))-this.t):null}
 /* the outer towers wear plates in the first minutes: every one that breaks pays whoever stands by */
 plates(u,src){const n=Math.max(0,Math.ceil((u.hp/u.mhp-.25)/.15));while(u.pl>n){u.pl--;const L=this.heroes.filter(h=>h.team!==u.team&&!h.dead&&D(h,u)<13);for(const h of L)this.gold(h,130/Math.max(1,L.length));this.emit('plate',{u,L,g:130/Math.max(1,L.length),src})}}
 /* ---- spawn waves ---- */
 /* ---- the free training ground: no soldiers, no fight back, only targets and one hero to try ---- */
 labStart(){this.nextWave=1e9;this.lab={cd:1,inf:1,move:1};const L=LL.mid,at=f=>along(LANES.mid,L*f),m=this.heroes[0],a=at(.36);m.x=m.px=a.x;m.z=m.pz=a.z;m.face=Math.PI*.75;this.labLevel(m,4);m.gold=20000;
  this.heroes.slice(1).forEach((h,i)=>{const p=at(.45),o=(i-1)*3.4,q=outWall({x:p.x-p.dz*o,z:p.z+p.dx*o},.7);h.dum=i===2?2:1;h.name=h.dum===2?'هدف متحرك':'هدف ثابت';h.x=h.px=h.hx=q.x;h.z=h.pz=h.hz=q.z;h.ax=p.dx;h.az=p.dz;this.labLevel(h,8)})}
 labLevel(u,l){u.lv=clamp(Math.round(l),1,15);u.xp=0;let n=u.sl.reduce((a,b)=>a+b,0);while(n>u.lv||u.sl.some((s,i)=>i===2?s>Math.floor(u.lv/4):s>Math.ceil(u.lv/2))){const i=u.sl.findIndex((s,i)=>i===2?s>Math.floor(u.lv/4):s>Math.ceil(u.lv/2)),k=i<0?u.sl.indexOf(Math.max(...u.sl)):i;u.sl[k]--;n--}u.pts=u.lv-n;this.stats(u);u.hp=u.mhp;u.mp=u.mmp}
 /* a target heals once it is left alone; the moving one walks up and down */
 dummy(u,dt){const t=this.t;if(t-(u.lastHit||-9)>2.5)u.hp=Math.min(u.mhp,u.hp+u.mhp*dt);if(u.dash){const d=u.dash;this.place(u,u.x+d.dx*d.v*dt,u.z+d.dz*d.v*dt);u.moving=2;if(t>=d.end)u.dash=null;return}
  if(u.st.stun>t)return;const k=u.dum===2&&this.lab.move?Math.sin(t*.55)*7:0,x=u.hx+u.ax*k,z=u.hz+u.az*k;if(Math.hypot(x-u.x,z-u.z)>.35)this.step(u,x-u.x,z-u.z,dt,Math.min(this.speed(u),4))}
 waves(){if(this.t<this.nextWave)return;this.wave++;this.nextWave=this.t+this.mode.wave;const g=1+this.t/420;
  for(const t of['B','R'])for(const l of this.ln){const q=['m','m','m','r'];if(this.wave%3===0)q.push('s');const cob=this.cobra[t]>this.t;
   q.forEach((k,i)=>this.later.push({t:this.t+i*.75,f:()=>{const L=LL[l],d=l==='mid'?9:6,p=along(LANES[l],t==='B'?d:L-d);const b={m:[430,24,1.9,42,.7,20],r:[300,34,7,44,.65,22],s:[850,60,7.5,80,.5,38]}[k];
     this.add({kind:'min',mt:k,team:t,lane:l,d:t==='B'?d:L-d,off:((i%3)-1)*1.15,x:p.x,z:p.z,r:k==='s'?.85:.55,hp:b[0]*g*(cob?1.25:1),atk:b[1]*g*(cob?1.3:1),range:b[2],ranged:k!=='m',as:b[4],spd:3.7,g:b[3]+Math.floor(this.t/60),xp:b[5]*1.5,cob})}}))}}
 /* ---- movement ---- */
 speed(u){let s=u.kind==='hero'?u.s.spd:u.spd||0;const t=this.t;if(u.st.haste>t)s*=1+u.st.hasteK;if(u.st.slow>t&&!(u.st.free>t))s*=1-u.st.slowK;return s}
 step(u,dx,dz,dt,s){const L=Math.hypot(dx,dz);if(L<1e-4)return;dx/=L;dz/=L;const v=(s??this.speed(u))*dt;
  /* a tower or a round rock in the way: go on along its edge at full speed, on the side already leaned to */
  const by=(ox,oz,r)=>{const a=ox-u.x,b=oz-u.z,m=r+u.r*.75,d=Math.hypot(a,b);if(d>m+v+.05||d<1e-3||a*dx+b*dz<=0)return false;const n=dx*b-dz*a;let k;if(Math.abs(n)>d*.12){k=n>0?1:-1;u.sdT=this.t+.6;u.sdK=k}else if(u.sdT>this.t){k=u.sdK;u.sdT=this.t+.6}else{const f=q=>wallD(ox+b/d*q*(m+1),oz-a/d*q*(m+1));k=f(1)<=f(-1)?1:-1;u.sdT=this.t+.6;u.sdK=k}dx=b/d*k-a/d*.02;dz=-a/d*k-b/d*.02;return true};
  let hit=0;for(const t of this.solid)if(by(t.x,t.z,t.r)){hit=1;break}if(!hit&&u.kind==='hero')for(const o of OBST)if(by(o.x,o.z,o.r))break;
  let x=u.x+dx*v,z=u.z+dz*v;u.face=Math.atan2(dx,dz);u.moving=2;this.place(u,x,z)}
 place(u,x,z){if(!okPos(x,z)){if(okPos(x,u.z))z=u.z;else if(okPos(u.x,z))x=u.x;else{x=u.x;z=u.z}}
  const push=(ox,oz,r)=>{const a=x-ox,b=z-oz,q=a*a+b*b,m=r+u.r*.75;if(q<m*m&&q>1e-6){const d=Math.sqrt(q);x=ox+a/d*m;z=oz+b/d*m}};
  if(u.kind!=='min'){for(const o of OBST)push(o.x,o.z,o.r);const q=outWall({x,z},u.r*.8);x=q.x;z=q.z}for(const t of this.solid)push(t.x,t.z,t.r);const k=keepIn(x,z);u.x=k?k.x:x;u.z=k?k.z:z}
 /* walking but not getting anywhere for half a second: slide off the wall for a moment and look for the way again */
 free(u,p,dt){const t=this.t;if(!(t-(u.gL||-9)<.1)){u.gx=u.x;u.gz=u.z;u.gT=t+.5;u.sg=0}u.gL=t;if(u.sg>t){this.step(u,u.sx,u.sz,dt);return true}if(t<u.gT)return false;const m=Math.hypot(u.x-u.gx,u.z-u.gz);u.gx=u.x;u.gz=u.z;u.gT=t+.5;if(m>.35||this.speed(u)<1.5)return false;const e=.6,w=wallD(u.x,u.z);let ax=wallD(u.x-e,u.z)-wallD(u.x+e,u.z),az=wallD(u.x,u.z-e)-wallD(u.x,u.z+e);u.sS=-(u.sS||1);const l=Math.hypot(p.x-u.x,p.z-u.z)||1;if(w<-3||Math.hypot(ax,az)<.05){ax=0;az=0}const n=Math.hypot(ax,az)||1;u.sx=ax/n*1.2-(p.z-u.z)/l*u.sS;u.sz=az/n*1.2+(p.x-u.x)/l*u.sS;u.sg=t+.4;u.way=null;return true}
 goTo(u,p,dt,stop=.4){const d=D(u,p);if(d<stop)return true;if(this.free(u,p,dt))return false;if(!u.way||u.wayT<this.t||Math.hypot(u.wx-p.x,u.wz-p.z)>2.2){u.way=path(u,p);u.wx=p.x;u.wz=p.z;u.wayT=this.t+1.6+R()*.6}
  let q=u.way[0];while(q&&u.way.length>1&&D(u,q)<.7){u.way.shift();q=u.way[0]}if(!q)return true;this.step(u,q.x-u.x,q.z-u.z,dt);return false}
 /* ---- attacks ---- */
 attack(u,t){if(u.st.poly>this.t||u.st.fox>this.t)return false;if(u.cd>this.t||u.st.stun>this.t)return false;const as=(u.kind==='hero'?u.s.as*(1+(u.st.asT>this.t?u.st.asK:0)+(u.st.insp>this.t?.6:0)+(u.ft>this.t?.05*u.fk:0)):u.as)*(u.st.chill>this.t?.75:1);u.cd=this.t+1/as;u.face=Math.atan2(t.x-u.x,t.z-u.z);const wind=u.kind==='hero'?u.ranged?.16:.2:u.ranged?.2:.26;/* a hero is held only until the blow lands: the way back of the swing is free to walk */u.lock=this.t+(u.kind==='hero'?wind/Math.max(1,as)+.02:Math.min(.34,.5/as));u.st.stealth=0;u.shown=this.t+1.1;this.emit('atk',{u,t,dur:Math.min(.75,.95/as),wind:wind/Math.max(1,as)});
  this.later.push({t:this.t+wind/Math.max(1,as),f:()=>{if(u.dead||t.dead)return;const hit=()=>{let v=u.atk,o={basic:1};if(u.kind==='hero'){if(u.s.crit&&R()<u.s.crit){v*=2;o.crit=1}if(HEROES[u.hid].magic){v+=u.s.ap*.45;o.type='mag'}if(u.emp>this.t){v+=u.empV;u.emp=0;o.crit=1}if(u.still){u.still=0;u.stT=this.t;v*=1.4;o.crit=1}if(u.sil){u.sil=0;v*=1.8;o.crit=1;u.silT=this.t+5}if(u.duskT>this.t){v+=u.atk*.7;u.duskT=0}if(u.st.red>this.t){this.burn(u,t,16+u.lv*3,2);this.slow(t,.15,1)}}
     if(u.kind==='tower'||u.kind==='core'){if(t.kind==='hero'){u.ramp=u.rampOn===t.id?Math.min(4,u.ramp+1):0;u.rampOn=t.id;v*=1+u.ramp*.3}else if(!t.lord)v=Math.max(v,t.mhp*(t.mt==='s'?.2:.38))}
     if(u.kind==='min'&&t.kind==='hero'&&!u.lord)v*=.55;if(u.kind==='min'&&(t.kind==='tower'||t.kind==='core'))v*=u.lord?3.4:1.5;this.hurt(u,t,v,o)};
    if(u.ranged)this.proj.push({id:this.id++,x:u.x,z:u.z,y:u.kind==='tower'?5.9:u.kind==='core'?6.8:u.boss||u.lord?4:1.8,from:u,to:t,spd:u.kind==='tower'||u.kind==='core'?20:u.kind==='min'?15:24,on:hit,fx:u.kind==='hero'?u.hid:u.kind==='mon'||u.lord?u.mk:u.team,home:1,big:u.emp>this.t||u.kind==='tower'||u.kind==='core'}),this.emit('proj',this.proj.at(-1));else hit()}});return true}
 shot(o){const p={id:this.id++,y:1.5,r:.7,spd:22,dist:0,hits:new Set(),...o};this.proj.push(p);this.emit('proj',p);return p}
 projs(dt){const W=this.heroes.filter(h=>h.wall?.end>this.t&&!h.dead);for(const p of this.proj){p.px=p.x;p.pz=p.z;if(W.length&&!p.end&&p.from.kind!=='tower'&&p.from.kind!=='core'&&!p.from.boss)for(const h of W){if(h.team===p.from.team||p.to===h&&D(p,h)>3)continue;const w=h.wall,a=(p.x-h.x)*w.dx+(p.z-h.z)*w.dz,b=(p.x-h.x)*w.dz-(p.z-h.z)*w.dx;const vx=p.home?p.to.x-p.x:p.dx,vz=p.home?p.to.z-p.z:p.dz;if(a>.4&&a<2.6&&Math.abs(b)<2.9&&vx*w.dx+vz*w.dz<0){p.end=1;this.emit('wallHit',{x:p.x,z:p.z,u:h});break}}if(p.end)continue;if(p.home){if(p.to.dead&&!p.to.boss){p.end=1;continue}const d=D(p,p.to),v=p.spd*dt;if(d<=v+.3){p.end=1;p.x=p.to.x;p.z=p.to.z;p.on();continue}p.x+=(p.to.x-p.x)/d*v;p.z+=(p.to.z-p.z)/d*v}
   else{const v=p.spd*dt;p.x+=p.dx*v;p.z+=p.dz*v;p.dist+=v;for(const u of this.near(p.x,p.z,p.r,p.from.team,p.f))if(!p.hits.has(u.id)&&!p.end){p.hits.add(u.id);if(p.hit(u,p)!==true){p.end=1}}if(p.dist>=p.rng&&!p.end){p.end=1;p.fin?.(p)}}}
  for(const p of this.proj)if(p.end)this.emit('projEnd',p);this.proj=this.proj.filter(p=>!p.end)}
 /* ---- skills ---- */
 ready(u,i){return!(u.st.poly>this.t)&&!(i===1&&u.hat&&!u.human&&!u.hatGo)&&!u.dead&&u.sl[i]>0&&u.scd[i]<=this.t&&(this.mode.may||i===1&&u.hat||u.mp>=HEROES[u.hid].sk[i].mp)&&!(u.st.stun>this.t)&&!u.chan}
 dmgOf(u,i){const k=HEROES[u.hid].sk[i],l=u.sl[i];return k.b+k.l*(l-1)+(k.atk||0)*u.s.atk+(k.ap||0)*u.s.ap+(k.hpk||0)*u.mhp}
 /* the hero a heroes-only skill takes: in range, alive and seen. With a drag (a) it follows the finger.
    No such hero means no cast, so neither mana nor cooldown is spent */
 heroLock(u,k,a){let win=null,best=1/0;const len=a?Math.hypot(a.x,a.z):0;for(const q of this.heroes){if(q.team===u.team||q.dead||!this.canHit(q)||!this.vis(q,u.team))continue;const d=D(q,u);if(d>k.rng)continue;const x=q.x-u.x,z=q.z-u.z,s=!len?d:k.rng>20?-(x*a.x+z*a.z)/(len*(d||1)):Math.hypot(x-a.x*.6,z-a.z*.6);if(s<best){best=s;win=q}}return win}
 /* who a locked skill would take right now; the aiming marks ask the same question as the cast */
 lockOf(u,i,a){const k=HEROES[u.hid].sk[i];if(k.heroesOnly)return this.heroLock(u,k,a);const T=a?null:this.aim(u,i);if(T)return T;return this.closest({x:u.x+(a?a.x*.6:0),z:u.z+(a?a.z*.6:0),r:0},k.rng,q=>q.team!==u.team&&this.vis(q,u.team)&&q.kind!=='tower'&&q.kind!=='core'&&D(q,u)<k.rng+2)}
 aim(u,i){const k=HEROES[u.hid].sk[i],pin=u.human&&this.pinned(u);if(pin&&k.aim!=='self'&&D(u,pin)<=k.rng)return pin;if(k.heroesOnly)return this.heroLock(u,k,null);const rg=(k.aim==='self'?k.rng+1:Math.min(k.rng,26))+(k.r||0)*.5;const f=q=>q.team!==u.team&&this.vis(q,u.team)&&this.canHit(q)&&q.kind!=='tower'&&q.kind!=='core';if(u.human){if(u.stk&&u.stkT>this.t&&!u.stk.dead&&f(u.stk)&&D(u,u.stk)<=rg)return u.stk;if(this.o.set?.tp==='low'){const L=this.near(u.x,u.z,rg,u.team,q=>f(q)&&q.kind==='hero').sort((a,b)=>a.hp-b.hp);if(L[0])return L[0]}}return this.closest(u,rg,q=>f(q)&&q.kind==='hero')||this.closest(u,Math.min(rg,14),f)}
 cast(u,i,a){if(!this.ready(u,i))return false;const k=HEROES[u.hid].sk[i];let T=null,x,z;if(a){x=a.x;z=a.z}else{T=this.aim(u,i);if(T){const lead=T.moving&&k.aim!=='self'&&k.aim!=='unit'?Math.min(.45,D(u,T)/24):0;x=T.x-u.x+(T.vx||0)*lead;z=T.z-u.z+(T.vz||0)*lead}else{x=Math.sin(u.face)*k.rng;z=Math.cos(u.face)*k.rng}}
  if(k.aim==='unit'){T=this.lockOf(u,i,a);if(!T)return false;x=T.x-u.x;z=T.z-u.z}
  let L=Math.hypot(x,z)||1;const dx=x/L,dz=z/L;L=Math.min(L,k.rng);if(!this.mode.may)u.mp-=k.mp;u.scd[i]=this.t+k.cd[u.sl[i]-1]*(1-u.s.cdr)*(this.mode.may?.4:1);if(k.aim!=='self')u.face=Math.atan2(dx,dz);if(u.recall){u.recall=0;this.emit('recallStop',u)}if(!(u.hid==='zafir'&&i===1))u.st.stealth=0;
  const c={u,i,dx,dz,px:u.x+dx*L,pz:u.z+dz*L,T,v:this.dmgOf(u,i),k};u.shown=this.t+1.1;if(u.s.dusk)u.duskT=this.t+5;u.want=null;this.emit('cast',c);SK[u.hid][i](this,c);/* short skills give the feet back early; a dash or a basic skill also readies the next blow */if(!u.chan&&!(u.spin>this.t)){const m=this.t+(i===2?.38:.24);if(u.lock>m)u.lock=m}if(k.dash&&i<2&&u.cd>this.t+.18)u.cd=this.t+.18;return true}
 zone(o){o.id=this.id++;o.t0=this.t;o.n=this.t+(o.delay||0);this.zones.push(o);this.emit('zone',o);return o}
 zoneTick(){for(const z of this.zones){if(z.follow){z.x=z.follow.x;z.z=z.follow.z;if(z.follow.dead)z.end=1}while(!z.end&&this.t>=z.n){z.f(z);z.c=(z.c||0)+1;if(!z.every||z.c>=z.count)z.end=1;else z.n+=z.every}}for(const z of this.zones)if(z.end)this.emit('zoneEnd',z);this.zones=this.zones.filter(z=>!z.end)}
 dash(u,dx,dz,dist,time,on){u.dash={dx,dz,v:dist/time,end:this.t+time,on};u.lock=0;this.emit('dash',{u,time})}
 /* slot 0: the chosen battle spell. slot 1: a potion every hero carries */
 spell(u,i,a){const t=this.t,k=i?'regen':u.spell;if(u.dead||u.sp[i]>t||(u.st.stun>t&&k!=='purify'))return false;const foeH=(r)=>this.closest(u,r,q=>q.kind==='hero'&&q.team!==u.team&&this.vis(q,u.team));const D0={u,k};
  if(k==='regen'){if(u.hp>=u.mhp&&u.mp>=u.mmp)return false;u.st.reg=t+5;u.sp[1]=t+45;this.emit('spell',D0);return true}
  if(k==='flash'){const dx=a?a.x:Math.sin(u.face),dz=a?a.z:Math.cos(u.face),l=Math.hypot(dx,dz)||1;this.emit('flash',{x:u.x,z:u.z,u});for(let d=6;d>1;d-=.5){const x=u.x+dx/l*d,z=u.z+dz/l*d;if(okPos(x,z)&&wallD(x,z)<-.5&&!OBST.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.4)){u.x=x;u.z=z;break}}u.px=u.x;u.pz=u.z;u.way=null;this.emit('flash',{x:u.x,z:u.z,u})}
  else if(k==='sprint'){u.st.haste=t+6;u.st.hasteK=.5;u.st.free=0;u.st.slow=0;u.st.noslow=t+6}
  else if(k==='heal'){for(const h of this.heroes)if(!h.dead&&h.team===u.team&&(h===u||D(h,u)<7))this.heal(h,h===u?h.mhp*.22+80:h.mhp*.12)}
  else if(k==='smite'){const m=this.closest(u,6,q=>q.kind==='mon')||this.closest(u,5,q=>q.kind==='min'&&q.team!==u.team)||foeH(5);if(!m)return false;D0.T=m;const v=(m.kind==='hero'?120+u.lv*22:650+u.lv*85);if(m.kind==='hero')this.slow(m,.5,2);this.hurt(u,m,v,{type:'true',pas:1});if(m.kind==='mon')this.heal(u,u.mhp*.08,1)}
  else if(k==='execute'){const m=foeH(6.5);if(!m)return false;D0.T=m;u.exT=t+.1;u.sp[0]=t+SPELLS.execute.cd;this.emit('spell',D0);this.hurt(u,m,180+u.lv*24+(m.mhp-m.hp)*.16,{type:'true',pas:1});return true}
  else if(k==='aegis'){const v=520+u.lv*75;this.shield(u,v,5);const m=this.closest(u,8,q=>q.kind==='hero'&&q.team===u.team&&q!==u);if(m)this.shield(m,v*.7,5)}
  else if(k==='purify'){u.st.stun=0;u.st.slow=0;u.st.burn=0;u.st.taunt=0;u.st.chill=0;u.st.free=t+1.5;u.st.haste=t+1.5;u.st.hasteK=.2}
  else if(k==='petrify'){this.near(u.x,u.z,4.6,u.team,q=>q.kind==='hero'||q.kind==='min').forEach(q=>{this.hurt(u,q,90+u.lv*14,{type:'mag',pas:1});this.stun(q,.9);this.slow(q,.4,1.9)})}
  else if(k==='inspire')u.st.insp=t+5;
  else if(k==='vengeance')u.st.veng=t+4;
  else if(k==='flame'){const T=a?null:foeH(12);const x=a?a.x:T?T.x-u.x:Math.sin(u.face),z=a?a.z:T?T.z-u.z:Math.cos(u.face),l=Math.hypot(x,z)||1,dx=x/l,dz=z/l;this.shot({from:u,x:u.x+dx,z:u.z+dz,dx,dz,spd:24,rng:12,r:.9,fx:'flame',f:q=>q.kind==='hero'||q.kind==='mon',hit:q=>{this.hurt(u,q,170+u.lv*24+(u.s.ap||0)*.4+u.atk*.35,{type:'mag',pas:1});this.burn(u,q,20+u.lv*4,3);if(q.kind==='hero')this.dash(q,dx,dz,2.4,.18)}})}
  else if(k==='arrival'){const L=u.lane in LL?u.lane:'mid',W=this.u.filter(q=>q.kind==='tower'&&!q.dead&&q.team===u.team),T=W.filter(q=>q.lane===L).sort((p,q)=>p.tier-q.tier)[0]||W.sort((p,q)=>p.tier-q.tier)[0];if(!T||D(T,u)<8||u.recall)return false;const S=SPAWN[u.team],l=D(T,S)||1;u.tp={x:T.x+(S.x-T.x)/l*3,z:T.z+(S.z-T.z)/l*3};u.recall=t+3;u.way=null;this.emit('recall',Object.assign(u,{tpT:t+3}))}
  u.sp[0]=t+SPELLS[k].cd;this.emit('spell',D0);return true}
 /* weapons with a button */
 useItem(u,id){const it=ITEM[id],t=this.t;if(!it?.act||u.dead||!u.items.includes(id)||(u.ia?.[id]||0)>t||u.st.stun>t||u.st.poly>t||u.chan)return false;(u.ia??={})[id]=t+it.act;
  if(u.recall){u.recall=0;this.emit('recallStop',u)}let L=[u];
  if(id==='stasis'){u.st.burn=0;u.st.slow=0;u.dash=null;u.want=null;u.st.ice=t+2;u.st.stun=t+2}
  else if(id==='bulwark')this.shield(u,260+u.mhp*.16,3);
  else if(id==='gale'){u.st.slow=0;u.st.noslow=t+4;u.st.haste=t+4;u.st.hasteK=.35;u.st.gale=t+4}
  else if(id==='banner'){L=this.heroes.filter(h=>h.team===u.team&&!h.dead&&D(h,u)<8);for(const h of L){this.shield(h,180+u.lv*32,3);h.st.haste=t+3;h.st.hasteK=Math.max(h.st.haste>t?h.st.hasteK||0:0,.25)}}
  this.emit('item',{u,id,L});return true}
 /* the computer presses them at the right moment too */
 botItem(u,why,e){for(const id of u.items){if(!ITEM[id].act||(u.ia?.[id]||0)>this.t)continue;const hp=u.hp/u.mhp,near=e&&D(e,u)<8;let ok=false;if(id==='stasis')ok=hp<.32&&near&&this.t-(u.lastHit||-9)<1&&this.heroes.some(h=>h!==u&&h.team===u.team&&!h.dead&&D(h,u)<13);else if(id==='bulwark')ok=hp<.6&&near;else if(id==='gale')ok=near&&(why==='fight'?hp<.75:hp<.5);else if(id==='banner')ok=near&&(hp<.7||this.heroes.filter(h=>h.team===u.team&&!h.dead&&D(h,u)<8).length>2);if(ok&&R()<[.3,.65,.95][this.diff]){this.useItem(u,id);return}}}
 startRecall(u){if(u.dead||u.recall||this.mode.brawl||this.t-(u.lastHit||-9)<1)return;u.recall=this.t+5;u.tp=null;u.tpT=0;u.way=null;this.emit('recall',u)}
 levelSkill(u,i){const l=u.sl[i];if(u.pts<=0)return false;if(i===2?(l>=3||u.lv<4+l*4):(l>=5||l>=Math.ceil(u.lv/2)))return false;u.pts--;u.sl[i]++;this.emit('skillUp',{u,i});return true}
 canLevel(u,i){const l=u.sl[i];return u.pts>0&&(i===2?(l<3&&u.lv>=4+l*4):(l<5&&l<Math.ceil(u.lv/2)))}
 inShop(u){return u.dead||this.lab||D(u,SPAWN[u.team])<9}
 cost(u,id){return priceOf(id,u.items).c}
 canBuy(u,id){const it=ITEM[id],p=priceOf(id,u.items);if(u.gold<p.c)return'gold';if(u.items.length-p.use.length>=6)return'full';if(it.need&&u.spell!==it.need)return'need';if(it.cat==='move'&&u.items.some(x=>ITEM[x].cat==='move'&&!p.use.includes(x)))return'move';if(u.items.includes(id)&&!BASIC.includes(id))return'have';return''}
 buy(u,id){if(this.canBuy(u,id))return false;const p=priceOf(id,u.items);for(const k of p.use)u.items.splice(u.items.indexOf(k),1);u.gold-=p.c;u.items.push(id);this.stats(u);this.emit('buy',{u,id});return true}
 sell(u,k){const id=u.items[k];if(!id)return;u.items.splice(k,1);u.gold+=Math.round(ITEM[id].c*.6);this.stats(u);this.emit('sell',{u,id})}
 /* ---- main step ---- */
 tick(dt){this.t+=dt;const t=this.t;if(this.over)return;
  /* the story of the match for the last screen: how far ahead in gold the blue side was, every ten seconds */
  if(t>=(this.tlT||0)){this.tlT=t+10;let n=0;for(const h of this.heroes)n+=h.team==='B'?h.net:-h.net;(this.tl||(this.tl=[])).push(Math.round(n))}this.waves();if(!this.plOff&&this.mode.plate&&t>=this.mode.plate){this.plOff=1;let n=0;for(const u of this.u)if(u.pl>0){u.pl=0;n++}if(n)this.emit('platesOff',{})}
  if(!this.mode.brawl)for(const k of['dragon','cobra']){const q=this.due(k);if(q>0&&q<=30&&!(this.wrn?.[k]>t)){(this.wrn??={})[k]=t+40;this.emit('bossSoon',{k,s:Math.ceil(q)})}}
  const L=this.later;for(let i=L.length-1;i>=0;i--)if(L[i].t<=t){const f=L[i].f;L.splice(i,1);f()}
  if(!this.solid||this.stale){this.stale=false;this.solid=this.u.filter(u=>!u.dead&&(u.kind==='tower'||u.kind==='core'))}
  /* the order turns round every step, so neither side always strikes first */
  this.turn=!this.turn;const Q=this.u,n0=Q.length;for(let i=0;i<n0;i++){const u=Q[this.turn?i:n0-1-i];if(u.kind!=='tower'&&u.kind!=='core'){const k=keepIn(u.x,u.z);if(k){u.x=k.x;u.z=k.z;u.way=null}}u.px=u.x;u.pz=u.z;if(u.moving)u.moving--;if(u.dead){if(u.kind==='hero'&&t>=u.respawn){const s=u.dum?{x:u.hx,z:u.hz}:SPAWN[u.team];u.dead=false;u.x=u.px=s.x+R()*2-1;u.z=u.pz=s.z+R()*2-1;u.hp=u.mhp;u.mp=u.mmp;u.way=null;this.emit('respawn',u)}continue}
   if(u.sh>0&&u.shT<t){u.sh=0;this.emit('shieldEnd',u)}if(u.st.burn>t&&t>=u.burnN){u.burnN+=.5;this.hurt(u.burnS,u,u.burnV,{type:'mag'});if(u.dead)continue}
   if(u.kind==='hero')this.heroTick(u,dt);else if(u.kind==='min')this.minTick(u,dt);else if(u.kind==='mon')this.monTick(u,dt);else this.towTick(u);
   u.vx=(u.x-u.px)/dt;u.vz=(u.z-u.pz)/dt}
  this.hide();if(this.me?.focusHero)this.pinned(this.me);
  this.sep(dt);this.projs(dt);this.zoneTick();let gone=false;for(const u of this.u)if(u.dead&&u.kind!=='hero'&&t-u.deadT>=1.6){gone=true;break}if(gone)this.u=this.u.filter(u=>!u.dead||u.kind==='hero'||t-u.deadT<1.6||(this.emit('remove',u),false))}
 sep(){const m=this.u.filter(u=>!u.dead&&(u.kind==='min'||u.kind==='hero'));for(let i=0;i<m.length;i++)for(let j=i+1;j<m.length;j++){const a=m[i],b=m[j],dx=b.x-a.x,dz=b.z-a.z,r=(a.r+b.r)*.85,q=dx*dx+dz*dz;if(q<r*r&&q>1e-6){const d=Math.sqrt(q),p=(r-d)*.25/d;const ka=a.kind==='hero'&&b.kind==='min'?.25:1,kb=b.kind==='hero'&&a.kind==='min'?.25:1;if(!a.dash){a.x-=dx*p*ka;a.z-=dz*p*ka}if(!b.dash){b.x+=dx*p*kb;b.z+=dz*p*kb}}}
  for(const u of this.heroes)if(!u.dead&&wallD(u.x,u.z)+u.r*.8>0){const q=outWall({x:u.x,z:u.z},u.r*.8);if(okPos(q.x,q.z)){u.x=q.x;u.z=q.z}}}
 /* tall grass: a hero inside is seen only by foes in the same bush, right beside it, or for a moment after striking */
 hide(){for(const u of this.heroes){u.bush=u.dead?-1:bushAt(u.x,u.z);u.seen=null;if(u.bush>=0)for(const o of this.u)if(!o.dead&&o.team!==u.team&&o.team!=='N'&&(o.kind==='hero'?D(o,u)<2.4||o.bush===u.bush:o.kind==='tower'?D(o,u)<6:D(o,u)<1.8)){u.seen={[o.team]:1};break}}}
 /* soldiers of the other side stand within reach of this tower, so it shoots them first */
 covered(u){for(const m of this.u)if(m.kind==='min'&&!m.dead&&m.team!==u.team&&D(m,u)-m.r<u.range)return true;return false}
 towTick(u){let T=u.tg&&!u.tg.dead&&D(u,u.tg)-u.tg.r<u.range&&this.vis(u.tg,u.team)?u.tg:null;const ag=this.closest(u,u.range,q=>q.kind==='hero'&&q.team!==u.team&&this.vis(q,u.team)&&t_(q,this.t)&&q.aggroOn?.team===u.team&&D(q.aggroOn,u)<u.range+2);if(ag)T=ag;
  if(!T)T=this.closest(u,u.range,q=>q.kind==='min'&&q.team!==u.team)||this.closest(u,u.range,q=>q.kind==='hero'&&q.team!==u.team&&this.vis(q,u.team));if(T!==u.tg){u.tg=T;if(T?.human)this.emit('towerAim',{u,T})}if(T)this.attack(u,T);if(u.kind==='core'&&this.t-(u.lastHit||0)>8)u.hp=Math.min(u.mhp,u.hp+.6)}
 minTick(u,dt){if(u.st.stun>this.t)return;if(!(u.scan>this.t)){u.scan=this.t+.3+R()*.1;const e=q=>q.team!==u.team&&q.team!=='N'&&this.canHit(q);u.tg=this.closest(u,7.5,q=>e(q)&&q.kind==='min')||this.closest(u,8.5,q=>e(q)&&(q.kind==='tower'||q.kind==='core'))||this.closest(u,6,q=>e(q)&&q.kind==='hero'&&this.vis(q,u.team))}
  const T=u.tg;if(T&&!T.dead){if(D(u,T)-T.r<=u.range){this.attack(u,T);return}if(u.lock>this.t)return;this.step(u,T.x-u.x,T.z-u.z,dt);return}
  if(u.lock>this.t)return;const L=LL[u.lane],s=u.team==='B'?1:-1;u.d=clamp(u.d,0,L);let p=along(LANES[u.lane],u.d);const c=D(u,p);if(c<4.5)u.d+=s*5*dt*1.2;if((s>0&&u.d>=L-1)||(s<0&&u.d<=1)){const k=CORE[foe(u.team)];this.step(u,k.x-u.x,k.z-u.z,dt);return}
  const x=p.x-p.dz*u.off,z=p.z+p.dx*u.off;this.step(u,x-u.x+p.dx*s*1.5,z-u.z+p.dz*s*1.5,dt)}
 monTick(u,dt){const home={x:u.hx,z:u.hz};if(u.st.stun>this.t)return;let T=u.target;if(T&&(T.dead||D(T,home)>(u.boss?12:9)||!this.vis(T,'N'))){T=u.target=this.near(u.hx,u.hz,7,'N',q=>q.kind==='hero')[0]&&this.t-(u.lastHit||0)<3?this.near(u.hx,u.hz,7,'N',q=>q.kind==='hero')[0]:null}
  if(T){if(D(u,T)-T.r<=u.range)this.attack(u,T);else if(!u.boss)this.step(u,T.x-u.x,T.z-u.z,dt)}else{if(D(u,home)>.5)this.step(u,home.x-u.x,home.z-u.z,dt,7);if(this.t-(u.lastHit||-9)>3)u.hp=Math.min(u.mhp,u.hp+u.mhp*.12*dt)}}
 heroTick(u,dt){const t=this.t,sp=SPAWN[u.team];if(u.hid==='layal'){if(!u.sil&&t-(u.cd-1/u.s.as)>5&&!(u.silT>t))u.sil=1;u.range=HEROES.layal.range+(u.sil?2.4:0)}if(u.hid==='dahham'&&t-(u.lastHit||-9)>4){u.st.haste=Math.max(u.st.haste||0,t+.2);if(!(u.st.hasteK>.14))u.st.hasteK=.14;u.hp=Math.min(u.mhp,u.hp+u.mhp*.008*dt)}if(u.hid==='liora'){const s=u.moving||u.dash?0:t-(u.stT||t);if(u.moving||u.dash||!u.stT)u.stT=t;u.still=s>.8?1:0;u.range=HEROES.liora.range+(u.still?1.6:0)}if(u.hat&&(t>u.hat.end||u.dead)){u.scd[1]=u.hat.cd;this.emit('hatEnd',u);u.hat=null}if(u.pull){const P=u.pull;if(P.by.dead||t>P.end){u.pull=null}else{const d=D(u,P.by);if(d<1.9)u.pull=null;else{const k=Math.min(1,30*dt/d);this.place(u,u.x+(P.by.x-u.x)*k,u.z+(P.by.z-u.z)*k);u.moving=2}}}u.hp=Math.min(u.mhp,u.hp+u.s.reg*dt);u.mp=Math.min(u.mmp,u.mp+(6+u.lv*.7+(u.st.blue>t?14:0))*dt);const inB=D(u,sp)<8.5;if(inB){u.hp=Math.min(u.mhp,u.hp+u.mhp*.2*dt);u.mp=Math.min(u.mmp,u.mp+u.mmp*.25*dt)}if(!(u.st.ice>t)&&D(u,SPAWN[foe(u.team)])<8.5)this.hurt(null,u,900*dt,{type:'true'});
  if(this.lab){if(u.dum){if(!u.dead)this.dummy(u,dt);return}if(this.lab.inf){u.mp=u.mmp;u.gold=Math.max(u.gold,20000)}if(this.lab.cd){for(const i of[0,1,2])u.scd[i]=Math.min(u.scd[i],t+.4);for(const i of[0,1])u.sp[i]=Math.min(u.sp[i],t+1);for(const k in u.ia||{})u.ia[k]=Math.min(u.ia[k],t+1)}}
  if(t>10||this.mode.gold>1.3)this.gold(u,2.1*dt);if(u.dead)return;
  if(u.lane==='roam'&&u.s.roam)this.gold(u,1.9*dt);if(u.st.reg>t){u.hp=Math.min(u.mhp,u.hp+u.mhp*.05*(1+u.s.healk)*dt);u.mp=Math.min(u.mmp,u.mp+u.mmp*.04*dt)}if(u.st.noslow>t)u.st.slow=0;
  if((u.s.aura||u.s.roam)&&!(u.auT>t)){u.auT=t+.5;if(u.s.aura)this.near(u.x,u.z,6,u.team).forEach(q=>{if(q.kind!=='core')q.st.chill=t+.7});if(u.s.roam)for(const h of this.heroes)if(h.team===u.team&&!h.dead&&D(h,u)<8)h.st.roamA=t+.7}
  if(u.hid==='borgan'&&t-(u.lastHit||-9)>9&&!(u.sh>0)&&!(u.icT>t)){u.icT=t+9;this.shield(u,u.mhp*.09,12)}
  if(u.recall&&t>=u.recall){u.recall=0;const P=u.tp||sp;u.tp=null;const q=outWall({x:P.x,z:P.z},.7);u.x=u.px=q.x;u.z=u.pz=q.z;u.way=null;this.emit('recalled',u)}
  if(u.want)this.wanted(u);
  if(u.dash){const d=u.dash;const x=u.x,z=u.z;this.place(u,u.x+d.dx*d.v*dt,u.z+d.dz*d.v*dt);u.moving=2;if(t>=d.end){u.dash=null;d.on?.()}return}
  if(u.st.stun>t)return;
  if(u.st.taunt>t&&u.tauntBy&&!u.tauntBy.dead){const T=u.tauntBy;if(D(u,T)-T.r<=u.range)this.attack(u,T);else this.step(u,T.x-u.x,T.z-u.z,dt);return}
  if(u.pts>0&&(!u.human||u.autoLv))for(const i of[2,0,1])if(this.canLevel(u,i)){this.levelSkill(u,i);break}
  if(u.human)this.human(u,dt);else this.bot(u,dt)}
 human(u,dt){const c=this.ctl||{},t=this.t;const mv=c.mx||c.mz;if(mv){if(u.recall){u.recall=0;this.emit('recallStop',u)}u.go=null;if(!(u.lock>t)||u.ranged===undefined&&0){this.step(u,c.mx,c.mz,dt)}}
  if(u.recall)return;
  if(u.chase&&(u.chase.dead||!this.vis(u.chase,u.team)))u.chase=null;
  // a tap shorter than one step still counts: it stays wanted for a moment, until the blow starts
  if(c.tap&&(c.tap.t<t||u.cd>t+.2))c.tap=null;const tap=c.tap,atk=c.atk||!!tap,kind=c.atk?c.focusKind:tap?.k||'';const strike=T=>{const ok=this.attack(u,T);if(ok)c.tap=null;return ok};
  const pin=this.pinned(u);
  if(atk&&(kind==='min'||kind==='tower')){const T=this.focusBasic(u,kind);if(T){this.emit('aimAt',T);if(D(u,T)-T.r<=u.range)strike(T);else if(!mv&&!(u.lock>t))this.goTo(u,T,dt)}else if(!c.nof||c.nof<t){c.nof=t+1.2;this.emit('noTarget',{u,k:kind})}return}
  if(atk||u.chase){const f=q=>q.team!==u.team&&this.vis(q,u.team)&&this.canHit(q);let T=u.chase;/* stay on the hero being fought instead of jumping to whoever steps closer */if(atk&&!T&&u.stk&&!u.stk.dead&&u.stkT>t&&f(u.stk)&&D(u,u.stk)-u.stk.r<=u.range+.8)T=u.stk;if(atk&&pin&&D(u,pin)-pin.r<=u.range+5)T=pin;if(atk&&!T){if(this.o.set?.tp==='low')T=this.near(u.x,u.z,u.range+.8,u.team,q=>f(q)&&q.kind==='hero').sort((a,b)=>a.hp-b.hp)[0];if(!T)T=this.closest(u,u.range+.6,q=>f(q)&&q.kind==='hero')||this.closest(u,u.range+.6,f)||this.closest(u,u.range+5,q=>f(q)&&q.kind!=='tower')||this.closest(u,u.range+5,f)}
    if(T){this.emit('aimAt',T);if(T.kind==='hero'){u.stk=T;u.stkT=t+1.6}if(D(u,T)-T.r<=u.range){strike(T);if(!mv)return}else if(!mv&&!(u.lock>t)){this.goTo(u,T,dt);return}}else{u.chase=null;if(atk&&u.cd<t){u.cd=t+.7;c.tap=null;this.emit('atk',{u,t:null,dur:.5,wind:.16})}}}
  if(!mv&&u.go&&!(u.lock>t)){if(this.goTo(u,u.go,dt,.5))u.go=null}
  else if(!mv&&!atk&&!u.go&&!u.chase&&this.o.auto!==false){const T=pin&&D(u,pin)-pin.r<=u.range+.3?pin:this.closest(u,u.range+.3,q=>q.team!==u.team&&q.team!=='N'&&this.vis(q,u.team)&&this.canHit(q));if(T&&!(u.st.stealth>t))this.attack(u,T)}}
 /* one skill pressed a hair too early waits up to .3 s for its cooldown, a stun or a channel to end. A new order,
    death, or another target than the one shown drops it. Nothing is spent until it really goes off */
 wait(u,i,a){const t=this.t;if(u.dead||u.sl[i]<1||this.ready(u,i))return false;const k=HEROES[u.hid].sk[i];if(!this.mode.may&&u.mp<k.mp||u.st.poly>t)return false;const left=Math.max(u.scd[i]-t,(u.st.stun||0)-t,0);if(left>.3)return false;const T=k.aim==='unit'?this.lockOf(u,i,a):null;if(k.aim==='unit'&&!T)return false;u.want={i,a,T,end:t+.34};return true}
 wanted(u){const w=u.want;if(!w)return;if(u.dead||w.end<this.t){u.want=null;return}if(!this.ready(u,w.i))return;u.want=null;if(w.T&&this.lockOf(u,w.i,w.a)!==w.T)return;this.cast(u,w.i,w.a)}
 /* ---- computer heroes ---- */
 power(h){return(h.hp+(h.sh||0))*(1+h.lv*.11)*(1+h.items.length*.13)}
 /* how cunning a side plays: 0 plain, 1 normal, 2 hard (o.plain switches one side off for tests) */
 wit(T){return this.o.plain===T?0:this.diff}
 /* calls from the player: the computer team answers and acts. Returns who agreed and who could not */
 order(k,by){const T=by.team,t=this.t,L=this.heroes.filter(h=>h.team===T&&h!==by&&!h.human),ok=[],no=[];let g=null;const can=h=>!h.dead&&h.hp>h.mhp*.3&&!(h.ai.m==='flee'&&h.hp<h.mhp*.5);
  if(k==='lord'){const b=this.u.filter(u=>u.boss&&!u.dead).sort((a,c)=>D(a,by)-D(c,by))[0];if(!b){const n=this.later.filter(l=>l.boss).sort((a,c)=>a.t-c.t)[0];return{ok,no,none:1,wait:n?Math.max(1,Math.ceil(n.t-t)):0}}g={x:b.x,z:b.z};this.plan[T]={k:'boss',u:b,until:t+45,o:1}}
  else if(k==='push'){const l=[...this.ln].sort((a,c)=>{const f=q=>{const P=along(LANES[q],0);let m=1e9;for(let d=0;d<LL[q];d+=4){const p=along(LANES[q],d);m=Math.min(m,Math.hypot(p.x-by.x,p.z-by.z))}return m};return f(a)-f(c)})[0];this.plan[T]={k:'push',l,until:t+32,o:1};const f=this.front(T,l);g=f?{x:f.x,z:f.z}:{x:by.x,z:by.z}}
  else if(k==='def'){const c=CORE[T];const w=this.u.filter(q=>!q.dead&&q.team===T&&(q.kind==='tower'||q.kind==='core')&&t-(q.lastHit||-99)<6).sort((a,b)=>b.lastHit-a.lastHit)[0]||c;g={x:w.x,z:w.z}}
  else g={x:by.x,z:by.z};
  const near=[...L].sort((a,b)=>D(a,by)-D(b,by));for(const h of near){if(!can(h)){no.push(h);continue}if(k==='help'&&ok.length>=2)continue;ok.push(h);if(h.recall&&k!=='back'){h.recall=0;this.emit('recallStop',h)}h.ai.lk=null;h.ai.next=t+.15+R()*.4;h.ai.ord=k==='push'?null:{k,by,x:g.x,z:g.z,end:t+({lord:45,gather:16,help:11,back:8,def:18}[k]||10)}}
  return{ok,no,at:g}}
 /* giving up: four and a half minutes in at the earliest, once every two minutes. Each of the team votes by how the match stands; three of five end it */
 canSurrender(){return this.t<270?Math.ceil(270-this.t):this.svT>this.t?Math.ceil(this.svT-this.t):0}
 surrender(by){if(this.over||this.canSurrender())return false;const T=by.team,F=foe(T),sum=(t,f)=>this.heroes.reduce((a,h)=>a+(h.team===t?f(h):0),0),tw=t=>this.u.filter(u=>u.kind==='tower'&&!u.dead&&u.team===t).length;this.svT=this.t+120;
  const g=(sum(F,h=>h.net)-sum(T,h=>h.net))/Math.max(1,sum(F,h=>h.net)),s=g*4+(this.kills[F]-this.kills[T])*.05+(tw(F)-tw(T))*.22,V=this.heroes.filter(h=>h.team===T).map(h=>({u:h,yes:h===by||s+(h.d-h.k)*.06>.8+(h.idx%3)*.22})),yes=V.filter(v=>v.yes).length,ok=yes>V.length/2;
  this.emit('vote',{T,V,ok});if(ok){this.gaveUp=T;this.over=F;this.emit('end',{win:F})}return true}
 /* carry out a call. True when it decided this moment */
 obey(u,en){const A=u.ai,O=A.ord,T=u.team,S=SPAWN[T];if(!O||O.end<this.t||O.by.dead&&(O.k==='gather'||O.k==='help')){A.ord=null;return false}
  if(O.k==='lord'){const b=this.plan[T]?.u;if(!b||b.dead){A.ord=null;return false}if(en.length&&D(en[0],u)<9&&this.heroes.filter(h=>h.team===T&&!h.dead&&D(h,u)<12).length>=en.length)return false;if(D(u,b)<15){const w=this.heroes.filter(h=>h.team===T&&!h.dead&&h!==O.by&&h.ai?.ord?.k==='lord'),g=this.heroes.filter(h=>h.team===T&&!h.dead&&D(h,b)<15).length;if(g>=Math.max(2,Math.min(4,w.length))||b.hp<b.mhp*.5||O.end-this.t<26&&g>1){A.m='fight';A.tg=b;if(R()<.6)this.useSkills(u,b,1);this.botSpell(u,'mon',b);if(u.hp<u.mhp*.5)this.spell(u,1);return true}}A.m='go';A.tg=null;A.p={x:b.x+(S.x-b.x)*.09+(u.idx-2)*1.2,z:b.z+(S.z-b.z)*.09};A.stop=1.5;return true}
  if(O.k==='back'){const w=this.closest(u,200,q=>q.kind==='tower'&&q.team===T&&D(q,S)<D(u,S)+4)||S;A.m='flee';A.tg=null;A.p={x:w.x+(S.x-w.x)*.08+(u.idx-2),z:w.z+(S.z-w.z)*.08};if(D(u,A.p)<3)A.m='go';return true}
  if(O.k==='gather'||O.k==='help'){O.x=O.by.x;O.z=O.by.z}
  const d=D(u,O),r=O.k==='def'?11:7;if(O.k==='help'){const e=this.heroes.filter(h=>h.team!==T&&!h.dead&&this.vis(h,T)&&D(h,O)<11).sort((a,b)=>D(a,O)-D(b,O))[0];if(e&&D(u,e)<(u.ranged?14:11)){A.m='fight';A.tg=e;this.useSkills(u,e,1);this.botSpell(u,'fight',e);return true}}
  if(d<r)return O.k==='gather'&&!en.length&&!this.near(u.x,u.z,u.range+3,T,q=>q.kind!=='mon').length&&(A.m='go',A.tg=null,A.p={x:O.x+Math.cos(u.idx*1.7)*2.6,z:O.z+Math.sin(u.idx*1.7)*2.6},A.stop=1,true);
  if(en.length&&D(en[0],u)<6&&d<18)return false;A.m='go';A.tg=null;A.p={x:O.x+Math.cos(u.idx*1.7)*2.4,z:O.z+Math.sin(u.idx*1.7)*2.4};A.stop=1.6;return true}
 /* swift reads of the map that cut the current plan short */
 react(T){const w=this.wit(T);if(!w||this.t<(this.rc?.[T]||0))return;(this.rc??={B:0,R:0})[T]=this.t+1;const mine=this.heroes.filter(h=>h.team===T&&!h.dead),his=this.heroes.filter(h=>h.team!==T&&!h.dead),P=this.plan[T];if(P?.o&&P.until>this.t)return;
  const boss=this.u.find(u=>u.boss&&!u.dead&&this.t-(u.lastHit||-9)<2&&u.target?.kind==='hero'&&u.target.team!==T&&this.vis(u,T));if(boss&&P?.k!=='boss'&&mine.length>=his.length-(w>1?1:0)&&!(this.ct?.[T]>this.t)){(this.ct??={B:0,R:0})[T]=this.t+40;if(R()<[0,.5,.9][w]){this.plan[T]={k:'boss',u:boss,until:this.t+18};return}}
  if(mine.length-his.length>=2&&this.t>60&&!P?.pp){const b=w>1&&mine.length>=4&&this.u.find(u=>u.boss&&!u.dead),l=[...this.ln].sort((a,b)=>this.gap(T,a)*20-this.gap(T,b)*20+this.far(T,b)-this.far(T,a))[0];this.plan[T]=b&&R()<.5?{k:'boss',u:b,until:this.t+20,pp:1}:{k:'push',l,until:this.t+16,pp:1}}}
 /* how deep our wave stands in a lane, 0..10 */
 far(T,l){const f=this.front(T,l);return f?(T==='B'?f.d:LL[l]-f.d)/LL[l]*10:0}
 gap(T,l){return this.u.filter(t=>t.kind==='tower'&&!t.dead&&t.team!==T&&t.lane===l).length}
 /* own tower or core being hit by heroes: the closest few answer, just enough to match them */
 guard(u){const T=u.team;let b=null,n=0;for(const q of this.u){if(q.dead||q.team!==T||q.kind!=='tower'&&q.kind!=='core'||!this.canHit(q))continue;const c=this.heroes.filter(h=>h.team!==T&&!h.dead&&D(h,q)<25&&this.vis(h,T)),e=Math.max(c.filter(h=>D(h,q)<13).length,c.length>1?c.length:0);if(this.t-(q.lastHit||-9)>4&&c.length<2&&!(e&&this.u.some(m=>m.kind==='min'&&!m.dead&&m.team!==T&&D(m,q)<12)))continue;if(e&&(q.kind==='core'||e>n)){b=q;n=q.kind==='core'?5:e;if(n===5)break}}if(!b){let W=null,m=2;for(const q of this.u){if(q.dead||q.team!==T||q.kind!=='tower'&&q.kind!=='core')continue;const c=this.u.reduce((n,z)=>n+(z.kind==='min'&&!z.dead&&z.team!==T&&D(z,q)<(z.lord?22:11)?z.lord?6:1:0),0);if(c>m&&!this.heroes.some(h=>h!==u&&h.team===T&&!h.dead&&D(h,q)<14)){m=c;W=q}}if(!W)return null;const o=this.heroes.filter(h=>h.team===T&&!h.dead&&!h.recall).sort((p,q)=>D(p,W)-D(q,W)).slice(0,m>=6?4:1);return o.includes(u)&&D(u,W)<(m>=6?90:55)?W:null}const L=this.heroes.filter(h=>h.team===T&&!h.dead&&h.hp>h.mhp*.42&&!h.recall).sort((p,q)=>D(p,b)-D(q,b));return L.indexOf(u)>-1&&L.indexOf(u)<=n&&D(u,b)<(b.kind==='core'?200:n>1||b.hp<b.mhp*.7?135:75)?b:null}
 /* wait in tall grass next to a foe who walked too far, strike when he comes close */
 lurk(u){const A=u.ai,t=this.t,T=u.team,S=SPAWN[T],E=SPAWN[foe(T)];if(A.lk){const L=A.lk,h=L.h;if(this.vis(h,T))L.seen=t;if(t>L.end||t-(L.seen||t)>2.5||h.dead||u.hp<u.mhp*.55||u.seen?.[foe(T)]||t-(u.lastHit||-9)<1.5||D(h,L)>17){A.lk=null;A.lkT=t+14}else{if(D(h,u)<(u.ranged?u.range+.5:6.5)&&this.vis(h,T)){A.lk=null;A.lkT=t+22;A.m='fight';A.tg=h;A.strafe=0;this.useSkills(u,h,1);this.botSpell(u,'fight',h);return true}A.m='go';A.tg=null;A.p={x:L.x,z:L.z};A.stop=.5;return true}}
  if(A.lkT>t||t<50||u.hp<u.mhp*.7)return false;A.lkT=t+3;let best=null,bd=30;for(const h of this.heroes){if(h.team===T||h.dead||!this.vis(h,T)||D(h,S)>D(h,E)+6||this.heroes.filter(q=>q.team===h.team&&!q.dead&&D(q,h)<12).length>2)continue;for(const b of BUSH){const d=Math.hypot(b.x-h.x,b.z-h.z),m=D(u,b);if(d<13&&d>4.5&&m<bd&&D(b,S)<D(h,S)+5){bd=m;best={x:b.x,z:b.z,h,end:t+m/5+9}}}}
  if(best&&R()<[0,.45,.8][this.wit(T)]){A.lk=best;return true}return false}
 /* step out of the way of aimed shots and marked ground. Each threat is judged once, after a human-like delay */
 dodge(u,dt){const A=u.ai,t=this.t,w=this.wit(u.team);if(!w||u.dash||u.chan)return false;if(A.dv&&A.dv.end>t){if(u.lock>t)return false;this.step(u,A.dv.x,A.dv.z,dt);u.way=null;return true}
  const see=(o,near)=>{const M=A.dg??=new Map();let v=M.get(o.id);if(!v){if(M.size>40)M.clear();v={ok:R()<[0,.3,.62][w],at:t+[0,.2,.11][w]+R()*.08};M.set(o.id,v)}return v.ok&&t>=v.at&&!v.used&&(v.used=1)};
  for(const p of this.proj){if(p.home||p.from.team===u.team||p.end)continue;const x=u.x-p.x,z=u.z-p.z,a=x*p.dx+z*p.dz,b=x*p.dz-z*p.dx,m=p.r+u.r+.25;if(a<.5||a>Math.min(14,p.rng-p.dist+1)||Math.abs(b)>m||!see(p))continue;const s=b>=0?1:-1;A.dv={x:p.dz*s,z:-p.dx*s,end:t+Math.min(.42,(m-Math.abs(b))/this.speed(u)+.05)};return true}
  for(const q of this.zones){if(q.own?.team===u.team||q.follow||q.end)continue;const x=u.x-q.x,z=u.z-q.z;if(q.shape==='line'){const a=x*q.dx+z*q.dz,b=x*q.dz-z*q.dx,m=q.w/2+u.r+.3;if(a<0||a>q.len||Math.abs(b)>m||!see(q))continue;const s=b>=0?1:-1;A.dv={x:q.dz*s,z:-q.dx*s,end:t+Math.min(.6,(m-Math.abs(b))/this.speed(u)+.05)};return true}
   const d=Math.hypot(x,z),m=q.r+u.r+.2;if(d>m||!see(q))continue;const l=d||1;A.dv={x:d?x/l:1,z:d?z/l:0,end:t+Math.min(1,(m-d)/this.speed(u)+.05)};return true}
  return false}
 planTeam(T){this.react(T);const P=this.plan[T];if(P&&P.until>this.t)return;const alive=this.heroes.filter(h=>h.team===T&&!h.dead).length,en=this.heroes.filter(h=>h.team!==T&&!h.dead).length;const late=this.t>(this.mode.gold>1.3?60:this.wit(T)?96:240);if(!late){this.plan[T]={until:this.t+10};return}
  if(this.wit(T)&&!this.mode.brawl){const mine=this.u.find(u=>u.lord&&!u.dead&&u.team===T);if(mine){this.plan[T]={k:'push',l:mine.lane,until:this.t+14};return}
   for(const k of['cobra','dragon']){const q=this.due(k);if(q>0&&q<22&&alive>=en-1){const c=CAMPS.find(c=>c.k===k),S=SPAWN[T],b=BUSH.filter(b=>Math.hypot(b.x-c.x,b.z-c.z)<19&&Math.hypot(b.x-c.x,b.z-c.z)>5&&D(b,S)<D(c,S)+4).sort((a,b)=>D(a,c)-D(b,c)).slice(0,3),v=S.x-c.x,w=S.z-c.z,l=Math.hypot(v,w)||1;this.plan[T]={k:'setup',boss:k,x:c.x+v/l*8,z:c.z+w/l*8,b,n:k==='cobra'?5:3,near:k==='cobra'?'top':'bot',until:this.t+q+.4};return}}}
  const boss=this.u.find(u=>u.boss&&!u.dead);const r=R();if(boss&&alive>=en&&r<(this.wit(T)?P?.k==='setup'?.9:boss.mk==='cobra'?.75:.55:.35))this.plan[T]={k:'boss',u:boss,until:this.t+32};else{const S=this.ln.map(l=>({l,n:this.u.filter(t=>t.kind==='tower'&&!t.dead&&t.team!==T&&t.lane===l).length})).sort((a,b)=>a.n-b.n+(this.wit(T)?(this.far(T,b.l)-this.far(T,a.l))*.12:0)+(R()-.5)*1.6);this.plan[T]={k:'push',l:S[0].l,until:this.t+38}}}
 front(T,l){let b=null,s=T==='B'?1:-1,m=null;for(const u of this.u)if(u.kind==='min'&&!u.dead&&u.team===T&&u.lane===l&&(m===null||u.d*s>m)){m=u.d*s;b=u}return b}
 bot(u,dt){if(u.hat?.k){const h=u.hat,g=u.ai.tg,S0=SPAWN[u.team];if(!u.hatGo&&this.t>h.t0+.1){const flee=u.ai.m==='flee'&&D(h,S0)<D(u,S0)-3,hunt=u.ai.m==='fight'&&g&&!g.dead&&g.kind==='hero'&&u.hp>u.mhp*.35&&D(h,g)<3.4&&D(u,g)>2.8;if(flee||hunt){u.hatGo=1;this.cast(u,1,{x:0,z:1});u.hatGo=0}}}else if(u.hat&&!u.hatGo&&(u.hp<u.mhp*.4||this.t>u.hat.end-.4&&u.hp<u.mhp*.65)){u.hatGo=1;if(D(u.hat,SPAWN[u.team])<D(u,SPAWN[u.team])+2)this.cast(u,1,{x:0,z:1});u.hatGo=0}const A=u.ai,t=this.t,T=u.team,E=foe(T),S=SPAWN[T];
  if(t>=A.next){A.next=t+[.55,.34,.2][this.diff]+R()*.12;this.think(u)}
  if(u.recall)return;if(this.dodge(u,dt))return;if(u.lock>t)return;
  const g=A.tg;if(g&&A.m==='fight'&&g.kind==='hero'){if(!g.dead&&this.vis(g,T)){A.lx=g.x;A.lz=g.z}else{A.tg=null;A.m='go';A.p=g.dead||A.lx===undefined?null:{x:A.lx,z:A.lz};A.stop=1.2;A.lx=undefined;if(A.p)A.next=Math.max(A.next,t+.5);return}}
  if(g&&!g.dead&&this.vis(g,T)&&A.m==='fight'){const d=D(u,g)-g.r;if(u.ranged&&g.kind==='hero'&&!g.ranged&&d<u.range*.45&&u.cd>t+.15){this.step(u,u.x-g.x,u.z-g.z,dt);return}if(d<=u.range){if(!this.attack(u,g)&&u.ranged&&g.kind==='hero'&&d<u.range-1.2&&A.strafe){this.step(u,-(g.z-u.z)*A.strafe,(g.x-u.x)*A.strafe,dt)}}else this.goTo(u,g,dt,u.range*.8);return}
  if(A.p)this.goTo(u,A.p,dt,A.stop||.8)}
 shopBot(u){for(let id of BUILD[u.hid]){if(id==='jungle'&&u.spell!=='smite')id=u.ranged?'boots2':'boots4';if(id==='roam'&&u.lane!=='roam')id='boots3';if(u.items.includes(id))continue;if(this.buy(u,id))continue;const parts=[];const walk=k=>{for(const q of ITEM[k].from||[]){parts.push(q);walk(q)}};walk(id);const own=[...u.items];for(const q of parts){const i=own.indexOf(q);if(i>=0){own.splice(i,1);continue}if(u.items.length<6&&priceOf(id,[...u.items,q]).use.length>priceOf(id,u.items).use.length&&this.buy(u,q))break}break}}
 sup(u){const m=this.heroes.filter(q=>q!==u&&q.team===u.team&&!q.dead&&D(q,u)<9).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];const foe1=q=>this.closest(q,9,w=>w.kind==='hero'&&w.team!==u.team&&this.vis(w,u.team));const t=m||u,e=foe1(t);if(this.ready(u,1)&&e&&(t.hp<t.mhp*.75||u.hp<u.mhp*.7))return this.cast(u,1);if(m&&this.ready(u,0)&&m.hp<m.mhp*.7)return this.cast(u,0,{x:m.x-u.x,z:m.z-u.z});if(this.ready(u,2)&&e){const N=this.heroes.filter(q=>q.team===u.team&&!q.dead&&D(q,u)<9&&q.hp<q.mhp*.6).length;if(N>=2||t.hp<t.mhp*.35)return this.cast(u,2,{x:(t.x+e.x)/2-u.x,z:(t.z+e.z)/2-u.z})}}
 botSpell(u,why,T){if(u.sp[0]>this.t||u.dead)return;const k=u.spell,p=[.35,.7,.95][this.diff];if(R()>p)return;const away={x:SPAWN[u.team].x-u.x,z:SPAWN[u.team].z-u.z};if(why==='flee'){if(['flash','sprint','heal','aegis','purify','vengeance','petrify'].includes(k))this.spell(u,0,k==='flash'?away:null)}else if(why==='fight'&&T){const d=D(u,T);if(k==='execute'&&d<6.5&&T.hp<240+u.lv*24+(T.mhp-T.hp)*.16)this.spell(u,0);if(['inspire','vengeance'].includes(k)&&d<u.range+2)this.spell(u,0);if(k==='petrify'&&d<4)this.spell(u,0);if(k==='flame'&&d<9)this.spell(u,0,{x:T.x-u.x,z:T.z-u.z});if(k==='aegis'&&u.hp<u.mhp*.6)this.spell(u,0);if(k==='smite'&&d<4.5&&T.hp<T.mhp*.5)this.spell(u,0);if(k==='purify'&&u.st.stun>this.t)this.spell(u,0)}else if(why==='mon'&&k==='smite'&&T.hp<(650+u.lv*85)*1.05&&D(u,T)<6)this.spell(u,0)}
 think(u){const A=u.ai,t=this.t,T=u.team,S=SPAWN[T],hp=u.hp/u.mhp;if(u.hid==='sidra')this.sup(u);if(u.hid==='aldren'&&this.ready(u,1)&&u.hp>u.mhp*.3){const m=this.heroes.filter(q=>q!==u&&q.team===u.team&&!q.dead&&D(q,u)<11&&q.hp<q.mhp*.7).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(m&&this.closest(m,8,q=>q.kind==='hero'&&q.team!==u.team&&this.vis(q,u.team)))this.cast(u,1)}if(u.hid==='layal'&&u.sl[2]&&this.ready(u,2)&&u.hp>u.mhp*.4){const q=this.heroes.filter(h=>h.team!==u.team&&!h.dead&&this.vis(h,u.team)&&D(h,u)<24&&D(h,u)>6&&h.hp<h.mhp*.45)[0];if(q)this.cast(u,2,{x:q.x-u.x,z:q.z-u.z})}this.planTeam(T);
  const home=D(u,S)<8.5;if(this.inShop(u))this.shopBot(u);
  if(home&&(hp<.92||u.mp<u.mmp*.7)&&t>8){A.m='go';A.p={x:S.x,z:S.z};A.tg=null;return}
  const en=this.heroes.filter(h=>h.team!==T&&!h.dead&&this.vis(h,T)&&D(h,u)<14),al=this.heroes.filter(h=>h.team===T&&!h.dead&&D(h,u)<13);const tow=this.closest(u,12.5,q=>q.kind==='tower'&&q.team!==T||q.kind==='core'&&q.team!==T);const inT=tow&&D(tow,u)<tow.range+1.2;const mt=tow?this.u.filter(m=>m.kind==='min'&&!m.dead&&m.team===T&&D(m,tow)<tow.range).length:0;
  const pa=al.reduce((s,h)=>s+this.power(h),0),pe=en.reduce((s,h)=>s+this.power(h),0)+(inT&&mt<2?4500:0);
  const e0=en[0]&&[...en].sort((a,b)=>D(a,u)-D(b,u))[0];if(e0)this.botItem(u,A.m==='flee'?'flee':'fight',e0);/* a runner turns round once his team has the upper hand */const low=hp<(A.m==='flee'&&!(al.length>1&&hp>.33&&pa>pe*1.35)?.55:.27);const lose=en.length&&pe>pa*1.5*A.brave&&hp<.7;
  if(low||lose){A.m='flee';A.tg=null;const near=this.closest(u,200,q=>q.kind==='tower'&&q.team===T&&D(q,S)<D(u,S));A.p=near&&low&&D(near,u)>3&&D(near,u)<30&&en.length?{x:near.x+(S.x-near.x)*.12,z:near.z+(S.z-near.z)*.12}:{x:S.x,z:S.z};
   if(en.length&&D(en[0],u)<8){if(HEROES[u.hid].sk[1].dash)this.cast(u,1,{x:A.p.x-u.x,z:A.p.z-u.z});else if(this.ready(u,1)&&u.hid!=='nyra')this.cast(u,1);else if(u.hid==='nyra')this.cast(u,1);if(hp<.2&&D(en[0],u)<5){this.botSpell(u,'flee')}if(hp<.45)this.spell(u,1)}
   if(low&&!en.length&&!inT&&!home&&t-(u.lastHit||-9)>1.6)this.startRecall(u);return}
  if(u.recall)return;
  if(!home&&!en.length&&!inT&&!A.ord&&t-(u.lastHit||-9)>3.5&&(hp<.42||u.mp<u.mmp*.12&&hp<.7)&&!this.near(u.x,u.z,9,T).length&&!this.mode.brawl){A.m='go';A.tg=null;A.p=null;this.startRecall(u);if(u.recall)return}
  // a tower with no soldiers of ours in front of it is no place to stay, unless one more blow ends it
  if(inT&&mt<1&&(tow.tg===u||hp<.6)&&!en.some(e=>e.hp<e.mhp*.14&&D(e,u)<u.range+1.5)){const d=D(tow,u)||1,k=(tow.range+4)/d;A.m='go';A.tg=null;A.p={x:tow.x+(u.x-tow.x)*k,z:tow.z+(u.z-tow.z)*k};if(D(A.p,S)>D(u,S)+4)A.p={x:u.x+(S.x-u.x)*.15,z:u.z+(S.z-u.z)*.15};A.stop=.8;return}
  if(this.obey(u,en))return;
  const w=this.wit(T);if(w&&(u.lane==='jungle'||u.lane==='roam')&&!this.mode.brawl&&this.lurk(u))return;
  const rk=HEROES[u.hid].rk,front=rk==='tank'||rk==='fight'&&!u.ranged;
  /* a guard turns on whoever is on top of his marksman or mage */
  if(w&&rk==='tank'&&al.length>1&&hp>.3){const c=al.filter(h=>h!==u&&(HEROES[h.hid].rk==='mm'||HEROES[h.hid].rk==='mage')&&D(h,u)<11);for(const q of c){const e=en.filter(h=>D(h,q)<4.6).sort((a,b)=>D(a,q)-D(b,q))[0];if(e&&!(inT&&mt<2)){A.m='fight';A.tg=e;A.strafe=0;this.useSkills(u,e,1);this.botSpell(u,'fight',e);return}}}
  const hot=en.map(h=>({h,s:(1-h.hp/h.mhp)*1.6+(w?al.filter(q=>q!==u&&q.ai.tg===h).length*.18*w:0)+(h.ranged?.3:0)-D(h,u)*.06-(h.human&&this.diff===0?.5:0)})).sort((a,b)=>b.s-a.s)[0]?.h;
  /* in a group fight the soft heroes let the front line go in first */
  if(w&&hot&&!front&&en.length>1&&al.length>2&&hot.hp>hot.mhp*.35&&t-(u.lastHit||-9)>1){const F=al.filter(h=>h!==u&&!h.dead&&h.hp>h.mhp*.35&&(HEROES[h.hid].rk==='tank'||HEROES[h.hid].rk==='fight')).sort((a,b)=>D(a,hot)-D(b,hot))[0];const d=D(hot,u);if(F&&d<13&&D(F,hot)>d-1.5&&D(F,hot)>4.5&&!(A.hold>t+2.6)){if(!(A.hold>t))A.hold=t+3.2;if(A.hold>t+.4){A.m='go';A.tg=null;const b=Math.hypot(S.x-F.x,S.z-F.z)||1;A.p={x:F.x+(S.x-F.x)/b*3.2+(u.idx-2)*.8,z:F.z+(S.z-F.z)/b*3.2};A.stop=1;if(R()<.35)this.useSkills(u,hot,0);return}}}
  if(hot&&(pa*A.brave>pe*.8||hot.hp/hot.mhp<.25)&&!(inT&&mt<2&&hot.hp/hot.mhp>.2)&&(!tow||D(tow,hot)>tow.range||mt>1||hot.hp/hot.mhp<.2)&&D(hot,u)<(u.ranged?14:12)){A.m='fight';A.tg=hot;A.strafe=R()<.4?(R()<.5?1:-1):0;this.useSkills(u,hot,1);this.botSpell(u,'fight',hot);if(hp<.6)this.spell(u,1);return}
  if(hot&&D(hot,u)<9&&R()<[.12,.3,.5][this.diff]&&u.mp>u.mmp*.45)this.useSkills(u,hot,0);
  if(w&&en.length>al.length&&pe>pa*1.5&&D(en[0],u)<11&&!inT){const b=this.closest(u,60,q=>q.team===T&&(q.kind==='tower'||q.kind==='hero'&&q!==u&&D(q,u)>6)&&D(q,S)<D(u,S)+2)||S;A.m='go';A.tg=null;A.p={x:b.x+(S.x-b.x)*.05,z:b.z+(S.z-b.z)*.05};A.stop=1.5;return}
  if(!this.plan[T]?.o&&!(en.length&&D(e0,u)<10)){const g=this.guard(u);if(g){A.m='go';A.tg=null;/* far away: the way home by recall is shorter than the walk */if(D(u,g)>62&&D(S,g)<D(u,g)-32&&!en.length&&!inT&&!this.near(u.x,u.z,8,T).length){A.p=null;this.startRecall(u);if(u.recall)return}A.p={x:g.x+(S.x-g.x)*.06,z:g.z+(S.z-g.z)*.06};A.stop=2;if(D(u,g)>9)return;const z=this.near(u.x,u.z,u.range+7,T,q=>q.kind==='min').sort((a,b)=>a.hp-b.hp)[0];if(z){A.m='fight';A.tg=z;if(u.mp>u.mmp*.3)this.useSkills(u,z,0,1)}return}}
  // jungle route
  const P=this.plan[T];const early=!P?.k;/* one throw of the dice for each plan: thrown again at every thought, a hero turned back and forth between two lanes */if(A.pp!==P){A.pp=P;A.pr=R()}
  /* the boss is due: be there early, out of sight in the grass on our side of the pit */
  if(P?.k==='setup'&&hp>.5&&!en.length){const who=P.n>=5?1:u.lane==='jungle'||u.lane==='roam'||u.lane==='mid'||u.lane===P.near;if(who&&D(u,P)<80){const b=P.b?.[u.idx%Math.max(1,P.b.length)]||P;A.m='go';A.tg=null;A.p={x:b.x+(P.b?.length?0:(u.idx-2)*1.3),z:b.z};A.stop=P.b?.length?.9:1.6;return}}
  if(P?.k==='boss'&&!P.u.dead&&D(u,P.u)<70){const grp=this.heroes.filter(h=>h.team===T&&!h.dead&&D(h,P.u)<13).length;if(D(u,P.u)<11&&(grp>=3||P.u.hp<P.u.mhp*.4)){A.m='fight';A.tg=P.u;if(R()<.5)this.useSkills(u,P.u,1);this.botSpell(u,'mon',P.u)}else{A.m='go';A.tg=null;A.p={x:P.u.x+(S.x-P.u.x)*.09+(u.idx-2)*1.2,z:P.u.z+(S.z-P.u.z)*.09};A.stop=1.5}return}
  if(u.lane==='jungle'&&(early||!P.pp&&!P.o&&A.pr<.6)){const c=this.u.filter(m=>m.kind==='mon'&&!m.boss&&!m.dead&&D(m,S)<D(m,SPAWN[foe(T)])+6).sort((a,b)=>D(a,u)-D(b,u))[0];const gank=this.heroes.filter(h=>h.team!==T&&!h.dead&&this.vis(h,T)&&h.hp/h.mhp<.6&&D(h,u)<38&&D(h,S)<D(h,SPAWN[foe(T)])+14)[0];if(gank&&hp>.6){A.m='go';A.p={x:gank.x,z:gank.z};A.tg=null;return}if(c&&hp>.38){A.m='fight';A.tg=c;A.p={x:c.x,z:c.z};A.stop=1;if(D(c,u)<5){this.useSkills(u,c,1,1);this.botSpell(u,'mon',c)}return}}
  if(u.lane==='roam'&&!(A.rt>t)){A.rt=t+16+R()*10;const c=this.heroes.filter(h=>h!==u&&h.team===T&&!h.dead&&h.lane in LL).map(h=>({l:h.lane,s:(1-h.hp/h.mhp)*1.4+(this.closest(h,13,q=>q.kind==='hero'&&q.team!==T&&this.vis(q,T))?.8:0)+(h.lane==='bot'?.5:0)+R()*.7})).sort((a,b)=>b.s-a.s)[0];A.rl=t<40?'bot':c?.l||'mid'}
  let l=P?.k==='push'?P.l:u.lane==='jungle'?'mid':u.lane==='roam'?A.rl||'bot':u.lane;if(P?.k==='push'){const th=this.closest(CORE[T],34,q=>q.kind==='min'&&q.team!==T);if(th&&u.idx===4)l=th.lane;/* the side lanes are kept: the fighter holds his for ten minutes and the marksman for seven, while the others move together. Later one of them still splits off now and then */if(!P.pp&&!P.o&&u.lane!==P.l&&(u.lane==='top'||u.lane==='bot')&&(t<(u.lane==='top'?600:420)||u.lane==='top'&&A.pr<.6))l=u.lane}
  const f=this.front(T,l),s=T==='B'?1:-1,Ln=LL[l];
  const tw=this.closest(u,u.range+4,q=>(q.kind==='tower'||q.kind==='core')&&q.team!==T&&this.canHit(q));if(tw&&mt>=1&&(!en.some(e=>D(e,u)<7)||w&&pa>pe*(w>1?1.15:1.4)&&hp>.4&&tw.hp<tw.mhp*(w>1?.7:.4))){const targeted=tw.tg===u;if(targeted&&hp<.7){A.m='go';A.tg=null;A.p={x:u.x+(S.x-u.x)*.2,z:u.z+(S.z-u.z)*.2};return}A.m='fight';A.tg=tw;return}
  const mins=u.lane==='roam'&&al.length>1&&R()<.7?[]:this.near(u.x,u.z,u.range+3.5,T,q=>q.kind==='min'&&(!tow||D(q,tow)>3||mt>1)).sort((a,b)=>a.hp-b.hp);
  if(mins.length&&f){A.m='fight';A.tg=mins[0];if(mins.length>2&&u.mp>u.mmp*.5&&R()<.3)this.useSkills(u,mins[0],0,1);return}
  A.m='go';A.tg=null;let d;if(f)d=f.d-s*(u.ranged?5:2.4);else{const tt=this.u.filter(q=>q.kind==='tower'&&!q.dead&&q.team===T&&q.lane===l).sort((a,b)=>a.tier-b.tier)[0];if(tt){A.p={x:tt.x+(S.x-tt.x)*.05,z:tt.z+(S.z-tt.z)*.05};A.stop=2.5;return}d=s>0?14:Ln-14}
  const p=along(LANES[l],clamp(d,3,Ln-3)),o=((u.idx*37)%5-2)*.9;A.p={x:p.x-p.dz*o,z:p.z+p.dx*o};A.stop=1;
  /* arrived with nothing to do: strike a soldier in reach, clear a camp close by, or keep moving about */
  if(D(u,A.p)<1.8&&!en.length){const z=this.near(u.x,u.z,u.range+6,T,q=>q.kind==='min'&&(!tow||D(q,tow)>tow.range-2||mt>1)).sort((a,b)=>D(a,u)-D(b,u))[0];if(z){A.m='fight';A.tg=z;return}
   const c=hp>.5&&(u.lane==='roam'||u.lane==='mid'||u.lane==='jungle')&&this.closest(u,20,q=>q.kind==='mon'&&!q.boss&&D(q,S)<D(q,SPAWN[foe(T)]));if(c&&(!f||t%14<7)){A.m='fight';A.tg=c;A.p={x:c.x,z:c.z};return}
   const q=along(LANES[l],clamp(d-s*(1.5+2*Math.sin(t*.9+u.idx)),3,Ln-3)),y=Math.sin(t*.7+u.idx*2)*2.6;A.p={x:q.x-q.dz*y,z:q.z+q.dx*y};A.stop=.4}}
 useSkills(u,T,all,noUlt){const d=D(u,T);for(const i of noUlt?[0,1]:[2,0,1]){if(!this.ready(u,i))continue;const k=HEROES[u.hid].sk[i];if(R()>[.45,.75,.95][this.diff])continue;let ok=d<=(k.aim==='self'?Math.max(k.rng,3):Math.min(k.rng,20))+T.r*.6;if(i===2){ok=ok&&T.kind==='hero'&&(T.hp<T.mhp*.72||this.near(T.x,T.z,5,u.team,q=>q.kind==='hero'&&this.vis(q,u.team)).length>1);if(!all)ok=false}
   if(k.dash&&i===1){ok=all&&T.kind==='hero'&&(u.ranged?d<5||d>u.range:d<k.rng+3&&d>(u.hid==='kairn'?2.5:1.5));if(ok){const away=u.ranged&&d<5.5;const q=away?{x:u.x-T.x,z:u.z-T.z}:{x:T.x-u.x,z:T.z-u.z};this.cast(u,1,q);return}continue}
   if(u.hid==='layal'&&i===0)ok=T.kind==='hero'&&d<13;if(u.hid==='dahham'&&i===0)ok=T.kind==='hero'&&d>3&&d<12;if(u.hid==='layal'&&i===2)ok=T.kind==='hero'&&(T.hp<T.mhp*.65);if(u.hid==='sarmad'&&i===2)ok=T.kind==='hero'&&d<8;if(u.hid==='orun'&&i===1)ok=T.kind==='hero'&&(T.ranged?d<11:d<5&&u.hp<u.mhp*.7);if(u.hid==='aldren'){if(i===0)ok=T.kind==='hero'&&d<6.5;if(i===1)ok=u.hp<u.mhp*.6&&d<6}
   if(u.hid==='zafir'&&i===1)ok=T.kind==='hero'&&d<13&&d>3;if(!all&&k.dash)ok=false;if(ok){const sp=[1.6,.7,.2][this.diff],lead=T.moving?Math.min(.5,d/24):0;this.cast(u,i,{x:T.x-u.x+(T.vx||0)*lead+(R()-.5)*sp*2,z:T.z-u.z+(T.vz||0)*lead+(R()-.5)*sp*2});return}}}
}
/* who goes where: gold lane for the marksman, exp lane for the fighter, middle for the mage, jungle for the assassin, and the guard or healer roams. The best fit for the whole team, with the player's own choice kept */
const FIT={mm:{bot:0,mid:2,top:3,jungle:4,roam:5},fight:{top:0,jungle:1.5,roam:2,mid:3,bot:4},mage:{mid:0,roam:2,bot:2.5,top:3.5,jungle:5},tank:{roam:0,top:1,jungle:3,mid:4,bot:5},ass:{jungle:0,mid:1.5,top:2,bot:3,roam:4},sup:{roam:0,mid:3,bot:4,top:4.5,jungle:6}},GAP={mid:6,bot:5,top:4,jungle:1,roam:0};
export function lanesFor(ids,own){let best=null,bc=1e9;const L=[],go=(i,c,left)=>{if(c>=bc)return;if(i===ids.length){for(const l of left)c+=GAP[l];if(c<bc){bc=c;best=[...L]}return}const h=HEROES[ids[i]];for(const l of i||!own?left:[own]){L[i]=l;go(i+1,c+(FIT[h.rk]?.[l]??3)-(h.lane===l?.6:0),left.filter(k=>k!==l))}};go(0,0,['top','mid','bot','jungle','roam']);return best||ids.map(()=>'mid')}
const t_=(q,t)=>t-(q.aggro||-99)<1.4;
const inCone=(s,u,dx,dz,rng,cosA,f)=>s.near(u.x,u.z,rng,u.team).filter(q=>{const x=q.x-u.x,z=q.z-u.z,l=Math.hypot(x,z)||1;return l<q.r+1||(x*dx+z*dz)/l>cosA}).forEach(f);
const inLine=(s,u,dx,dz,len,wd,f)=>s.near(u.x+dx*len/2,u.z+dz*len/2,len/2+2,u.team).filter(q=>{const x=q.x-u.x,z=q.z-u.z,a=x*dx+z*dz;return a>-q.r&&a<len+q.r&&Math.abs(x*dz-z*dx)<wd/2+q.r}).forEach(f);
const rot=(x,z,a)=>({dx:x*Math.cos(a)+z*Math.sin(a),dz:-x*Math.sin(a)+z*Math.cos(a)});
const after=(s,t,f)=>s.later.push({t:s.t+t,f});
const cup=(s,u,q)=>{if(q.kind==='hero'&&(u.cup||0)<60){u.cup=(u.cup||0)+1;s.stats(u)}};
const ecl=(s,u,q)=>{if(q.kind==='tower'||q.kind==='core'||q.dead)return;if(!(q.eclT>s.t))s.emit('mark',{u:q,by:u});q.eclT=s.t+4;q.eclB=u};
const eclPop=(s,u,q)=>{if(!(q.eclT>s.t)||q.eclB!==u||q.dead)return;q.eclT=0;s.emit('pas',{u,x:q.x,z:q.z,h:'kairn'});s.hurt(u,q,40+u.lv*10+u.atk*.35,{pas:1,crit:1});u.st.hasteK=u.st.haste>s.t?Math.max(u.st.hasteK||0,.3):.3;u.st.haste=s.t+2};
const chg=(s,u)=>{if((u.chg||0)>=3)return;u.chg=(u.chg||0)+1;s.emit('chg',{u})};
const heals=(k,l,u)=>k.hb+k.hl*(l-1)+k.hap*u.s.ap;
const SK={
 kairn:[(s,c)=>{const{u,v}=c;u.lock=s.t+.32;after(s,.18,()=>{if(u.dead)return;s.emit('slash',{u,dx:c.dx,dz:c.dz,r:5,c:'kairn'});inCone(s,u,c.dx,c.dz,4.9,.2,q=>{s.hurt(u,q,v);ecl(s,u,q)})})},
  (s,c)=>{const{u,v,k}=c;if(u.hat){const h=u.hat;u.hat=null;u.hatGo=0;u.mp=Math.min(u.mmp,u.mp+k.mp);u.scd[1]=h.cd;s.emit('step',{u,x:u.x,z:u.z,X:h.x,Z:h.z});u.x=u.px=h.x;u.z=u.pz=h.z;u.way=null;s.emit('hatEnd',u);return}
   const cd=u.scd[1];const land=p=>{if(u.dead)return;let x=p.x,z=p.z;for(let d=0;d<6;d+=.5){x=p.x-c.dx*d;z=p.z-c.dz*d;if(okPos(x,z)&&wallD(x,z)<-.5&&!OBST.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.4))break}u.hat={x,z,end:s.t+2.5,cd,k:'kairn',t0:s.t};u.scd[1]=s.t+.05;s.emit('hat',{u,x,z})};
   after(s,.12,()=>{if(u.dead)return;s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:27,rng:k.rng,r:.65,fx:'kairn2',f:q=>q.kind!=='tower'&&q.kind!=='core',hit:(q,p)=>{s.hurt(u,q,v);eclPop(s,u,q);land(p)},fin:land})})},
  (s,c)=>{const{u,v}=c;u.spin=s.t+1.7;s.zone({x:u.x,z:u.z,r:4.6,follow:u,k:'eclipse',own:u,every:.5,count:3,delay:.4,f:()=>s.near(u.x,u.z,4.6,u.team).forEach(q=>{const e=D(u,q)>2.4;s.hurt(u,q,v*(e?1.3:1),{crit:e&&q.kind==='hero'});eclPop(s,u,q)})})}],
 orun:[(s,c)=>{const{u,v,k}=c;u.lock=s.t+.45;after(s,.28,()=>{if(u.dead)return;s.emit('boom',{x:c.px,z:c.pz,r:k.r,c:'orun'});s.near(c.px,c.pz,k.r,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,k.slow,1.6)})})},
  (s,c)=>{const{u}=c;u.lock=s.t+.25;u.wall={dx:c.dx,dz:c.dz,end:s.t+2.5};u.st.slow=0;s.emit('wall',{u,dx:c.dx,dz:c.dz,t:2.5})},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.6;s.zone({x:u.x,z:u.z,r:k.rng,follow:u,k:'dawn',own:u,delay:.6,f:()=>{s.emit('boom',{x:u.x,z:u.z,r:k.rng,c:'orun3'});s.near(u.x,u.z,k.rng,u.team).forEach(q=>{s.hurt(u,q,v,{type:'mag'});if(!q.dead&&!q.boss&&q.kind!=='tower'&&q.kind!=='core'){const x=q.x-u.x,z=q.z-u.z,l=Math.hypot(x,z)||1;if(q.kind==='hero'&&!(q.st.free>s.t))s.dash(q,x/l,z/l,3.2,.22,()=>s.stun(q,.45));s.slow(q,.4,1.5)}});const S=k.sh+k.shL*(u.sl[2]-1)+u.mhp*k.shHp;for(const h of s.heroes)if(h.team===u.team&&!h.dead&&D(h,u)<k.rng+1.5)s.shield(h,S,4,u)}})}],
 ziren:[(s,c)=>{const{u,v}=c;u.lock=s.t+.4;for(let i=0;i<2;i++)after(s,.14+i*.17,()=>{if(u.dead||u.st.stun>s.t)return;const ch=i&&u.chg?1:0;if(ch){u.chg--;s.emit('chg',{u})}s.emit('slash',{u,dx:c.dx,dz:c.dz,r:4.8,c:'ziren',i,ch});inCone(s,u,c.dx,c.dz,4.7,.25,q=>s.hurt(u,q,v+(ch?45+u.lv*9+u.atk*.25:0),{crit:ch}))})},
  (s,c)=>{const{u,v,k}=c,x=u.x,z=u.z;s.dash(u,c.dx,c.dz,k.rng,.17);s.emit('bolt',{u,x,z,dx:c.dx,dz:c.dz,len:k.rng});after(s,.09,()=>{let h=0;for(const q of s.near(x+c.dx*k.rng/2,z+c.dz*k.rng/2,k.rng/2+2,u.team)){const a=(q.x-x)*c.dx+(q.z-z)*c.dz,b=Math.abs((q.x-x)*c.dz-(q.z-z)*c.dx);if(a<-q.r||a>k.rng+q.r+.6||b>1.1+q.r)continue;s.hurt(u,q,v);if(q.kind==='hero')h=1}if(h)chg(s,u)})},
  (s,c)=>{const{u,v,k,T}=c,full=u.chg>=3;if(full){u.chg=0;s.emit('chg',{u})}for(let i=0;i<6;i++)after(s,.12+i*.13,()=>{if(u.dead||T.dead)return;const p={id:s.id++,x:u.x-c.dx*.8+(i%2?1:-1)*c.dz*1.1,z:u.z-c.dz*.8-(i%2?1:-1)*c.dx*1.1,y:2.4,from:u,to:T,spd:30,home:1,fx:'ziren3',on:()=>{s.hurt(u,T,v,{crit:i===5&&full});if(i===5&&full&&!T.dead)s.stun(T,k.stun,'orbit')}};s.proj.push(p);s.emit('proj',p)})}],
 liora:[(s,c)=>{const{u,v}=c;u.lock=s.t+.25;after(s,.2,()=>{if(u.dead)return;let n=0;const p=s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:28,rng:13,r:.65,fx:'liora1',hit:(q,p)=>{s.hurt(u,q,v);if(q.kind==='min'&&n++<2)return true;const hit=p.hits;for(const a of[.3,-.3]){const r=rot(c.dx,c.dz,a);const w=s.shot({from:u,x:p.x,z:p.z,...r,spd:26,rng:7.5,r:.55,fx:'liora2',hit:q=>{s.hurt(u,q,v*.5);return q.kind==='min'}});hit.forEach(h=>w.hits.add(h))}}})})},
  (s,c)=>{const{u,v}=c;s.dash(u,c.dx,c.dz,5.4,.22);u.st.asT=s.t+3;u.st.asK=.25+.07*u.sl[1];u.emp=s.t+4;u.empV=v},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.4;s.zone({x:c.px,z:c.pz,r:k.r,k:'arrows',own:u,delay:.6,every:.5,count:3,f:z=>{s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'liora'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,.35,1)})}})}],
 lotara:[(s,c)=>{const{u,v,k}=c;after(s,.18,()=>{if(u.dead)return;const go=(x,z,dx,dz,rng,back)=>s.shot({from:u,x,z,dx,dz,spd:back?20:17,rng,r:1.05,fx:'lotara1',back,hit:q=>{s.hurt(u,q,v*(back?.85:1),{type:'mag'});return true},fin:p=>{if(back){if(!u.dead&&D(u,p)<4.5){u.scd[0]-=1.5;s.shield(u,45+u.lv*11+u.s.ap*.25,2.5);s.emit('catch',{u})}return}const a=u.x-p.x,b=u.z-p.z,l=Math.hypot(a,b)||1;go(p.x,p.z,a/l,b/l,l,1)}});go(u.x+c.dx,u.z+c.dz,c.dx,c.dz,k.rng)})},
  (s,c)=>{const{u,v,k}=c;s.emit('slash',{u,dx:c.dx,dz:c.dz,r:k.rng,c:'lotara'});inCone(s,u,c.dx,c.dz,k.rng,.45,q=>{s.hurt(u,q,v,{type:'mag'});if(q.kind==='hero'&&!q.dead&&!(q.st.free>s.t))s.dash(q,c.dx,c.dz,3.4,.22)});u.st.haste=s.t+2;u.st.hasteK=.3},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.45;s.zone({x:c.px,z:c.pz,r:k.r,k:'garden',own:u,delay:.62,every:.5,count:7,f:z=>{if(!z.c)s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'lotara'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{if(!z.c){s.hurt(u,q,v,{type:'mag'});s.stun(q,k.stun,'petal')}else{s.hurt(u,q,v*.13,{type:'mag'});s.slow(q,.3,.6)}})}})}],
 aldren:[(s,c)=>{const{u,v,k}=c,hit=new Set();const bump=()=>{if(u.dead)return;s.near(u.x+c.dx*1.1,u.z+c.dz*1.1,1.7,u.team).forEach(q=>{if(hit.has(q.id))return;hit.add(q.id);s.hurt(u,q,v);if(q.dead||q.kind==='tower'||q.kind==='core'||q.boss)return;if(q.kind==='hero'&&!(q.st.free>s.t))s.dash(q,c.dx,c.dz,2.4,.16,()=>s.stun(q,k.stun));else s.stun(q,k.stun)})};s.dash(u,c.dx,c.dz,6,.24,()=>{bump();s.emit('boom',{x:u.x+c.dx,z:u.z+c.dz,r:2.2,c:'aldren'})});for(let i=1;i<5;i++)after(s,i*.05,bump)},
  (s,c)=>{const{u,k}=c,v=k.sh+k.shL*(u.sl[1]-1)+u.mhp*k.shHp;const m=s.heroes.filter(q=>q!==u&&q.team===u.team&&!q.dead&&D(q,u)<k.rng+1).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];if(!m){s.shield(u,v,4);return}const x=m.x-u.x,z=m.z-u.z,l=Math.hypot(x,z)||1,d=Math.max(0,l-1.4);u.face=Math.atan2(x,z);const on=()=>{s.shield(u,v*.8,4);s.shield(m,v,4,u);s.emit('ward',{u:m,by:u})};if(d>1)s.dash(u,x/l,z/l,d,Math.max(.12,d/32),on);else on()},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.5;const hit=new Set(),x0=u.x,z0=u.z;for(let i=0;i<6;i++)after(s,.28+i*.08,()=>{const d=1.8+i*1.75,w=1.2+i*.62,x=x0+c.dx*d,z=z0+c.dz*d;s.emit('front',{x,z,dx:c.dx,dz:c.dz,w,i});s.near(x,z,w+1,u.team).forEach(q=>{if(hit.has(q.id))return;const a=(q.x-x)*c.dx+(q.z-z)*c.dz;if(Math.abs(a)>1.2+q.r)return;hit.add(q.id);s.hurt(u,q,v,{type:'mag'});s.slow(q,.6,2);if(i<3)s.stun(q,k.stun,'ice')})})}],
 neris:[(s,c)=>{const{u,v,k}=c;after(s,.14,()=>{if(u.dead)return;const go=(x,z,dx,dz,rng,back)=>s.shot({from:u,x,z,dx,dz,spd:back?24:21,rng,r:.75,fx:'neris1',back,hit:q=>{s.hurt(u,q,v*(back?.75:1));return true},fin:p=>{if(back)return;const a=u.x-p.x,b=u.z-p.z,l=Math.hypot(a,b)||1;go(p.x,p.z,a/l,b/l,l,1)}});go(u.x+c.dx,u.z+c.dz,c.dx,c.dz,k.rng)})},
  (s,c)=>{const{u,v,k}=c;const L=Math.max(2.5,Math.min(k.rng,Math.hypot(c.px-u.x,c.pz-u.z)));s.emit('leap',{u,t:.3});s.dash(u,c.dx,c.dz,L,.3,()=>{s.emit('boom',{x:u.x,z:u.z,r:2.6,c:'neris'});s.near(u.x,u.z,2.6,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,.4,1.5)})})},
  (s,c)=>{const{u,v,T}=c;u.chan=1;u.lock=s.t+.85;for(let i=0;i<4;i++)after(s,.12+i*.17,()=>{if(u.dead||T.dead)return;const a=Math.atan2(u.x-T.x,u.z-T.z)+(i?1.9:0);const x=T.x+Math.sin(a)*(T.r+1),z=T.z+Math.cos(a)*(T.r+1);if(okPos(x,z)){u.x=x;u.z=z}u.face=Math.atan2(T.x-u.x,T.z-u.z);s.emit('claw',{u,x:T.x,z:T.z,i,c:'neris'});s.hurt(u,T,v)});after(s,.85,()=>{u.chan=null;if(!u.dead)s.heal(u,(u.mhp-u.hp)*.22)})}],
 dahham:[(s,c)=>{const{u,v,k}=c;u.lock=s.t+.5;after(s,.22,()=>{if(u.dead)return;s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:24,rng:12,r:.75,fx:'dahham1',f:q=>q.kind!=='tower'&&q.kind!=='core',hit:q=>{s.hurt(u,q,v);if(q.boss||q.dead)return;const d=D(u,q);s.stun(q,k.stun,'hook');if(q.kind==='hero')q.pull={by:u,end:s.t+.7};else{const a=Math.max(0,d-1.8)/(d||1);for(let i=1;i<=8;i++)after(s,i*.04,()=>{q.x+=(u.x-q.x)*a/(9-i);q.z+=(u.z-q.z)*a/(9-i)})}s.emit('hook',{u,q})}})})},
  (s,c)=>{const{u,v,k}=c;s.emit('boom',{x:u.x,z:u.z,r:4,c:'dahham'});s.near(u.x,u.z,4,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,k.slow,1.6)})},
  (s,c)=>{const{u,v,k,T}=c;u.lock=s.t+1.75;u.chan=1;s.stun(T,k.stun,'grip');T.st.free=0;for(let i=0;i<6;i++)after(s,.15+i*.28,()=>{if(u.dead||T.dead||u.st.stun>s.t)return;s.hurt(u,T,v);s.emit('claw',{u,x:T.x,z:T.z,i,c:'dahham'})});after(s,1.8,()=>{u.chan=null})}],
 sarmad:[(s,c)=>{const{u,v,k}=c;s.zone({x:c.px,z:c.pz,r:k.r,k:'bats',own:u,delay:.55,f:z=>{s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'sarmad'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{s.hurt(u,q,v*(D(q,z)<1.2?1.25:1),{type:'mag'});cup(s,u,q)})}})},
  (s,c)=>{const{u,v,k}=c;s.zone({x:c.px,z:c.pz,r:k.r,k:'talon',own:u,delay:.65,f:z=>{s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'sarmad'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{s.hurt(u,q,v,{type:'mag'});s.stun(q,k.stun);cup(s,u,q)})}})},
  (s,c)=>{const{u,v,k}=c;u.st.haste=s.t+6;u.st.hasteK=.3;s.emit('feast',{u,t:6});for(let i=0;i<17;i++)after(s,.2+i*.35,()=>{if(u.dead)return;const L=s.near(u.x,u.z,k.rng,u.team,q=>q.kind==='hero'&&s.vis(q,u.team)).slice(0,2);if(!L.length){const m=s.closest(u,k.rng,q=>q.team!==u.team&&(q.kind==='min'||q.kind==='mon'));if(m)L.push(m)}for(const q of L){const p={id:s.id++,x:u.x,z:u.z,y:2,from:u,to:q,spd:18,home:1,fx:'sarmad3',on:()=>{const d=s.hurt(u,q,v,{type:'mag'});s.heal(u,d*.35+u.lv*2,1);if(i%4===0)cup(s,u,q)}};s.proj.push(p);s.emit('proj',p)}})}],
 yazan:[(s,c)=>{const{u,v}=c;for(let i=0;i<8;i++)after(s,.08+i*.085,()=>{if(u.dead)return;const r=rot(c.dx,c.dz,(i%4-1.5)*.07);s.shot({from:u,x:u.x+r.dx,z:u.z+r.dz,...r,spd:25,rng:11,r:.6,fx:'yazan1',hit:q=>{s.hurt(u,q,v,{type:'mag'});q.shN=Math.min(8,(q.shT4>s.t?q.shN:0)+1);q.shT4=s.t+4}})})},
  (s,c)=>{const{u,v,k}=c;if(u.hat){const h=u.hat;u.hat=null;u.hatGo=0;u.mp=Math.min(u.mmp,u.mp+k.mp);u.scd[1]=h.cd;s.emit('flash',{x:u.x,z:u.z,u});u.x=u.px=h.x;u.z=u.pz=h.z;u.way=null;s.emit('flash',{x:u.x,z:u.z,u});s.emit('hatEnd',u);return}
   const x0=u.x,z0=u.z;for(let d=k.rng;d>1;d-=.5){const x=x0+c.dx*d,z=z0+c.dz*d;if(okPos(x,z)&&wallD(x,z)<-.5&&!OBST.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+.4)){u.x=u.px=x;u.z=u.pz=z;break}}u.way=null;u.hat={x:x0,z:z0,end:s.t+4,cd:u.scd[1]};u.scd[1]=s.t+.45;u.st.haste=s.t+2;u.st.hasteK=.3;s.emit('flash',{x:x0,z:z0,u});s.emit('hat',{u,x:x0,z:z0});s.near(u.x,u.z,2.6,u.team).forEach(q=>s.hurt(u,q,v,{type:'mag'}))},
  (s,c)=>{const{u,v}=c;after(s,.2,()=>{if(u.dead)return;s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:26,rng:13,r:.8,fx:'yazan3',f:q=>q.kind==='hero',hit:q=>{s.hurt(u,q,v*.4,{type:'mag'});if(q.dead)return;const g=q.ring={by:u,v:0};s.slow(q,.35,1.2);s.emit('ring',{u:q,t:3});after(s,3,()=>{if(q.ring!==g)return;q.ring=null;if(q.dead)return;s.emit('boom',{x:q.x,z:q.z,r:3,c:'yazan'});s.hurt(u,q,v+g.v*.35,{type:'mag',ring:1,crit:1})})}})})}],
 nawara:[(s,c)=>{const{u,v,k}=c;after(s,.18,()=>{if(u.dead)return;const go=(x,z,dx,dz,rng,back)=>s.shot({from:u,x,z,dx,dz,spd:back?20:17,rng,r:.95,fx:'nawara1',back,hit:q=>{s.hurt(u,q,v*(back?.8:1),{type:'mag'});return true},fin:p=>{if(back)return;const a=u.x-p.x,b=u.z-p.z,l=Math.hypot(a,b)||1;go(p.x,p.z,a/l,b/l,l,1)}});go(u.x+c.dx,u.z+c.dz,c.dx,c.dz,k.rng)})},
  (s,c)=>{const{u,v,k}=c;let T=null;const Z=s.zone({x:c.px,z:c.pz,r:.9,rr:k.r,k:'pal',own:u,delay:.4,every:1/15,count:15*7,f:z=>{if(!T||T.dead||!s.vis(T,u.team)){T=s.closest(z,k.r,q=>q.kind==='hero'&&q.team!==u.team&&s.vis(q,u.team));if(!T)return}z.go=1;const d=D(z,T),m=9.5/15;if(d<m+T.r){z.end=1;s.hurt(u,T,v,{type:'mag'});if(!T.dead)s.poly(T,1.5);return}z.x+=(T.x-z.x)/d*m;z.z+=(T.z-z.z)/d*m}})},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.35;s.zone({x:c.px,z:c.pz,r:k.r,k:'rain',own:u,delay:.55,every:.65,count:3,f:z=>{s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'nawara'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{s.hurt(u,q,v,{type:'mag'});if(z.c===2)s.stun(q,k.stun);else s.slow(q,.45,.9)})}})}],
 layal:[(s,c)=>{const{u}=c;u.st.stealth=s.t+3;u.st.haste=s.t+3;u.st.hasteK=.3;u.sil=1;s.emit('stealth',{u})},
  (s,c)=>{const{u,v}=c;u.sil=1;s.emit('slash',{u,dx:c.dx,dz:c.dz,r:5.5,c:'layal'});inCone(s,u,c.dx,c.dz,5.5,.5,q=>{s.hurt(u,q,v);if(q.kind==='hero'&&!q.dead)s.dash(q,c.dx,c.dz,3.4,.2)});s.dash(u,-c.dx,-c.dz,2.6,.18)},
  (s,c)=>{const{u,v,T}=c;u.sil=1;u.lock=s.t+2.1;u.chan=1;s.emit('lock',{u,T,t:2.1});for(let i=0;i<4;i++)after(s,.55+i*.45,()=>{if(u.dead||T.dead||u.st.stun>s.t)return;const x=T.x-u.x,z=T.z-u.z,l=Math.hypot(x,z)||1;u.face=Math.atan2(x,z);s.shot({from:u,x:u.x+x/l,z:u.z+z/l,dx:x/l,dz:z/l,spd:44,rng:34,r:.6,fx:'layal3',f:q=>q.kind==='hero',hit:q=>{s.hurt(u,q,v*(1+(1-q.hp/q.mhp)*.35))}})});after(s,2.1,()=>{u.chan=null})}],
 sidra:[(s,c)=>{const{u,v,k}=c,H=heals(k,u.sl[0],u),got=new Set();after(s,.2,()=>{if(u.dead)return;const p=s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:17,rng:12,r:1.25,fx:'sidra1',hit:q=>{s.hurt(u,q,v,{type:'mag'});return true}});for(let i=0;i<12;i++)after(s,i*.06,()=>{for(const h of s.heroes)if(h!==u&&h.team===u.team&&!h.dead&&!got.has(h.id)&&Math.hypot(h.x-p.x,h.z-p.z)<2){got.add(h.id);s.heal(h,H);s.dew(u)}})})},
  (s,c)=>{const{u,k}=c,v=k.sh+k.shL*(u.sl[1]-1)+k.shAp*u.s.ap;const m=s.heroes.filter(q=>q!==u&&q.team===u.team&&!q.dead&&D(q,u)<k.rng+1).sort((a,b)=>a.hp/a.mhp-b.hp/b.mhp)[0];for(const q of m?[u,m]:[u]){s.shield(q,q===u&&m?v*.7:v,4,u);q.st.haste=s.t+2;q.st.hasteK=.3}if(m){s.emit('petals',{u:m});s.dew(u)}},
  (s,c)=>{const{u,v,k}=c,H=heals(k,u.sl[2],u);u.lock=s.t+.45;s.zone({x:c.px,z:c.pz,r:k.r,k:'bloom',own:u,delay:.4,every:.5,count:10,f:z=>{if(!z.c)s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'sidra'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{if(!z.c){s.hurt(u,q,v,{type:'mag'});s.stun(q,k.stun)}else s.slow(q,.35,.7)});for(const h of s.heroes)if(h.team===u.team&&!h.dead&&Math.hypot(h.x-z.x,h.z-z.z)<k.r+.5)s.heal(h,H,z.c%2)}})}],
 aylin:[(s,c)=>{const{u,v}=c;after(s,.16,()=>{if(u.dead)return;const boom=p=>{s.emit('boom',{x:p.x,z:p.z,r:2.6,c:'aylin'});s.near(p.x,p.z,2.6,u.team).forEach(q=>s.hurt(u,q,v))};s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:25,rng:12.5,r:.75,fx:'aylin1',hit:(q,p)=>{boom(p)},fin:boom})})},
  (s,c)=>{const{u,v}=c;s.dash(u,c.dx,c.dz,5.8,.2);u.emp=s.t+4;u.empV=v;u.st.asT=s.t+3;u.st.asK=.35},
  (s,c)=>{const{u,v}=c;u.chan=1;u.lock=s.t+.85;s.zone({x:u.x,z:u.z,dx:c.dx,dz:c.dz,len:23,w:2.4,shape:'line',delay:.5,k:'beam',own:u,f:()=>{u.chan=null;if(u.dead)return;s.emit('beam',{u,dx:c.dx,dz:c.dz,len:23});inLine(s,u,c.dx,c.dz,23,2.4,q=>s.hurt(u,q,v))}});after(s,.55,()=>{u.chan=null})}],
 azar:[(s,c)=>{const{u,v}=c;u.lock=s.t+.35;after(s,.2,()=>{if(u.dead)return;s.emit('slash',{u,dx:c.dx,dz:c.dz,r:5.2,c:'azar'});inCone(s,u,c.dx,c.dz,4.9,.35,q=>{s.hurt(u,q,v);s.burn(u,q,12+u.lv*3,3)})})},
  (s,c)=>{const{u,v,k}=c;s.shield(u,k.sh+k.shL*(u.sl[1]-1)+u.mhp*k.shHp,4.5);s.zone({x:u.x,z:u.z,r:3.6,follow:u,k:'ember',own:u,every:.5,count:9,delay:.2,f:z=>s.near(u.x,u.z,3.4,u.team).forEach(q=>s.hurt(u,q,v,{type:'mag'}))})},
  (s,c)=>{const{u,v}=c;u.spin=s.t+2.7;u.st.haste=s.t+2.7;u.st.hasteK=.15;s.zone({x:u.x,z:u.z,r:4.4,follow:u,k:'tornado',own:u,every:.38,count:7,delay:.15,f:()=>s.near(u.x,u.z,4.2,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,.2,.5)})})}],
 nyra:[(s,c)=>{const{u,v}=c;after(s,.18,()=>{if(u.dead)return;const hit={};for(let i=-2;i<=2;i++){const r=rot(c.dx,c.dz,i*.13);s.shot({from:u,x:u.x+r.dx,z:u.z+r.dz,...r,spd:21,rng:12,r:.45,fx:'nyra1',hit:(q,p)=>{const n=hit[q.id]=(hit[q.id]||0)+1;s.hurt(u,q,v*(n>1?.4:1),{type:'mag'});return q.kind==='min'}})}})},
  (s,c)=>{const{u,v,k}=c;s.shield(u,k.sh+k.shL*(u.sl[1]-1)+u.s.ap*.35,3);s.zone({x:c.px,z:c.pz,r:k.r,k:'moon',own:u,delay:.6,f:z=>{s.emit('boom',{x:z.x,z:z.z,r:k.r,c:'nyra'});s.near(z.x,z.z,k.r,u.team).forEach(q=>{s.hurt(u,q,v,{type:'mag'});s.stun(q,k.stun)})}})},
  (s,c)=>{const{u,v,k}=c;s.zone({x:c.px,z:c.pz,r:k.r,k:'hole',own:u,delay:.45,every:.2,count:14,f:z=>{s.near(z.x,z.z,k.r,u.team).forEach(q=>{if(q.kind!=='tower'&&q.kind!=='core'&&!q.boss){const d=Math.hypot(z.x-q.x,z.z-q.z);if(d>.6){q.x+=(z.x-q.x)/d*Math.min(d,.62);q.z+=(z.z-q.z)/d*Math.min(d,.62)}s.slow(q,.5,.4)}if((z.c||0)%2===0)s.hurt(u,q,v,{type:'mag'})})}})}],
 borgan:[(s,c)=>{const{u,v,k}=c;u.lock=s.t+.45;after(s,.27,()=>{if(u.dead)return;const x=u.x+c.dx*2.6,z=u.z+c.dz*2.6;s.emit('boom',{x,z,r:3.7,c:'borgan'});s.near(x,z,3.6,u.team).forEach(q=>{s.hurt(u,q,v);s.slow(q,k.slow,2)})})},
  (s,c)=>{const{u,v,k}=c;s.shield(u,k.sh+k.shL*(u.sl[1]-1)+u.mhp*k.shHp,4.5);s.emit('boom',{x:u.x,z:u.z,r:5.2,c:'borgan2'});s.near(u.x,u.z,5.2,u.team).forEach(q=>{s.hurt(u,q,v,{type:'mag'});if(q.kind==='hero'){q.st.taunt=s.t+1.2;q.tauntBy=u;q.recall=0;s.emit('cc',{u:q,t:1.2,k:'taunt'})}else if(q.kind==='min'){q.tg=u;q.scan=s.t+2}})},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.5;const hit=new Set(),x0=u.x,z0=u.z;for(let i=0;i<7;i++)after(s,.28+i*.07,()=>{const x=x0+c.dx*(2+i*2.05),z=z0+c.dz*(2+i*2.05);s.emit('spike',{x,z,i});s.near(x,z,1.75,u.team).forEach(q=>{if(hit.has(q.id))return;hit.add(q.id);s.hurt(u,q,v);s.stun(q,k.stun,'up')})})}],
 zafir:[(s,c)=>{const{u,v}=c;const T=s.closest({x:u.x+c.dx*4,z:u.z+c.dz*4},4,q=>q.team!==u.team&&s.vis(q,u.team)&&q.kind!=='tower'&&q.kind!=='core');let dx=c.dx,dz=c.dz,d=6.4;if(T){const x=T.x-u.x,z=T.z-u.z,l=Math.hypot(x,z)||1;dx=x/l;dz=z/l;d=Math.min(7.5,Math.max(1,l-.7))}s.dash(u,dx,dz,d,Math.max(.1,d/38),()=>{s.emit('slash',{u,dx,dz,r:3.2,c:'zafir'});s.near(u.x,u.z,2.3,u.team).forEach(q=>s.hurt(u,q,v))})},
  (s,c)=>{const{u,v}=c;u.st.stealth=s.t+2.5;u.st.haste=s.t+2.5;u.st.hasteK=.4;u.emp=s.t+6;u.empV=v;s.emit('stealth',{u})},
  (s,c)=>{const{u,v,T}=c;u.chan=1;for(let i=0;i<6;i++)after(s,.1+i*.13,()=>{if(u.dead||T.dead&&i<1){return}const a=i*2.3+R();const q=T.dead?s.closest(u,5,q=>q.team!==u.team&&q.kind!=='tower'&&q.kind!=='core'):T;if(!q)return;u.x=q.x+Math.cos(a)*(q.r+.9);u.z=q.z+Math.sin(a)*(q.r+.9);u.face=Math.atan2(q.x-u.x,q.z-u.z);s.emit('claw',{u,x:q.x,z:q.z,i});s.near(q.x,q.z,2.6,u.team).forEach(w=>s.hurt(u,w,v*(w===q?1+(1-w.hp/w.mhp)*.7:.5)))});after(s,.95,()=>{u.chan=null});u.lock=s.t+.95}],
 cela:[(s,c)=>{const{u,v}=c;after(s,.2,()=>{if(u.dead)return;const hit={};for(let i=-1;i<=1;i++){const r=rot(c.dx,c.dz,i*.12);s.shot({from:u,x:u.x+r.dx,z:u.z+r.dz,...r,spd:27,rng:13,r:.5,fx:'cela1',hit:(q,p)=>{const n=hit[q.id]=(hit[q.id]||0)+1;s.hurt(u,q,v*(n>1?.45:1));return q.kind==='min'}})}})},
  (s,c)=>{const{u}=c;s.dash(u,c.dx,c.dz,5.6,.24);u.st.asT=s.t+3;u.st.asK=.3+.08*u.sl[1];u.st.haste=s.t+2;u.st.hasteK=.3},
  (s,c)=>{const{u,v,k}=c;u.lock=s.t+.55;after(s,.42,()=>{if(u.dead)return;s.shot({from:u,x:u.x+c.dx,z:u.z+c.dz,dx:c.dx,dz:c.dz,spd:32,rng:120,r:1.3,fx:'cela3',f:q=>q.kind==='hero'||q.kind==='mon'||q.kind==='min',hit:(q,p)=>{if(q.kind==='min'){s.hurt(u,q,v*.6);return true}s.emit('boom',{x:p.x,z:p.z,r:3.2,c:'cela'});s.near(p.x,p.z,3,u.team).forEach(w=>s.hurt(u,w,w===q?v:v*.5));s.stun(q,k.stun+Math.min(1,p.dist/45))}})})}]};
