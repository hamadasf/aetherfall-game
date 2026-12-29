// Draws a running match: turns simulation state into 3D views, bars, effects and sound.
import * as THREE from 'three';
import {Sim,XPN} from './sim.js';
import {HEROES,MON,ITEM,MODES} from './data.js';
import {buildWorld,setLayout,THEME,CORE,SPAWN,LANES,TOWERS,CAMPS,along,laneLen,path,height,px} from './world.js';
import {HeroModel} from './heroes.js';
import {Ribbon} from './motion.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tex} from './vfx.js';
import {HFX as FX,HC} from './vfx3.js';
import {sfx,voice,hush} from './audio.js';
import {note} from './diag.js';
import {tr} from './i18n.js';
import {Beast,Building} from './beasts.js';
import {V,M,Builder,loft,surf,strand,gemGeo,ball,cyl,box,ring,blade,charMaterial,lerp,clamp,setDetail} from './kit.js';
const PI=Math.PI,R=Math.random;
export const WAYC={top:'#ff9a4a',mid:'#c79bff',bot:'#ffd84a',jungle:'#6dff8a',roam:'#6fd8ff'};const wayO=new THREE.Object3D();
/* the streak behind everything that flies: one shape, one picture, shared by all */
let tG=null,tT=null;const tailG=()=>{if(!tG){const f=new THREE.PlaneGeometry(1,1);f.rotateX(-PI/2);f.translate(0,0,-.5);const h=f.clone();h.rotateZ(PI/2);tG=mergeGeometries([f,h]);tG.dispose=()=>{}}return tG};
const tailT=()=>{if(!tT){const c=document.createElement('canvas');c.width=32;c.height=128;const g=c.getContext('2d'),im=g.createImageData(32,128);for(let y=0;y<128;y++)for(let x=0;x<32;x++){const d=1-Math.abs(x-15.5)/15.5,a=(1-y/127)**1.7,w=d**(1.2+y/40),i=(y*32+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=255*Math.min(1,a*w*1.15)}g.putImageData(im,0,0);tT=new THREE.CanvasTexture(c);tT.flipY=false}return tT};
const BIG=h=>h==='borgan'||h==='dahham'||h==='orun'||h==='aldren';
/* what each close skill really hits: wedges by half-angle cosine and reach, Borgan's hammer as the circle it lands in */
const SHAPE={azar0:{cos:.35,l:4.9},kairn0:{cos:.2,l:4.9},ziren0:{cos:.25,l:4.7},lotara1:{cos:.45},layal1:{cos:.5},aldren2:{cos:.88,l:11.5},borgan0:{d:2.6,r:3.6}};
const BLADE=new Set(['azar','borgan','dahham','orun','aldren','zafir','kairn','ziren','neris']);
const TC={B:'#4fb0ff',R:'#ff4a4a',N:'#ffb03a'},ME='#5dff7a';
/* ---- soldiers ---- */
const mcache={};
function minionGeo(k,t){const key=k+t;if(mcache[key])return mcache[key];const c=t==='B'?'#2458c8':'#b81f2a',c2=t==='B'?'#8fc6ff':'#ff9a80',G='#dfa53f',gm={m:1,r:.28},me={m:.85,r:.4};const mk=()=>new Builder([['root',null,0,0,0]]);const b=mk(),w=mk(),a=(...q)=>b.add(...q),ww=(...q)=>w.add(...q);setDetail(.6);
 if(k==='s'){a(box(1.1,.5,1.5),'#4a3626',{r:.8,t:M(0,.75,0)});a(box(1.2,.14,1.6),G,{...gm,t:M(0,1.02,0)});for(const x of[-.7,.7])for(const z of[-.5,.5]){a(new THREE.CylinderGeometry(.42,.42,.18,14),'#5a4430',{r:.8,t:M(x,.42,z,0,0,PI/2)});a(ring(.42,.05,18),G,{...gm,t:M(x,.42,z,0,PI/2,0)})}a(box(1.0,.6,.12),c,{...me,t:M(0,1.25,.75,-.3)});a(gemGeo(.2,.28,.1),c2,{e:1,flat:1,t:M(0,1.25,.84,-.3)});
  ww(loft([[-.6,.24,.24],[-.3,.36,.36],[.4,.3,.3],[1.1,.24,.24],[1.2,.34,.34],[1.35,.34,.34]],14),'#4c5262',{...me,t:M(0,1.45,-.1,PI/2-.35)});for(const y of[-.1,.5,1.0])ww(cyl(.36-.05*y,.36-.05*y,.1),G,{...gm,t:M(0,1.45,-.1,PI/2-.35).multiply(M(0,y,0))});ww(ball(.24),c2,{e:1.6,t:M(0,1.45,-.1,PI/2-.35).multiply(M(0,1.28,0))})}
 else{for(const x of[-.16,.16]){a(loft([[.5,.12,.13,x],[.2,.11,.12,x],[.0,.12,.2,x,.05]],8),'#3c3b45',{r:.6})}
  a(loft([[.45,.3,.24],[.6,.34,.27],[.95,.38,.29],[1.15,.24,.2]],14),k==='r'?c:'#8f97a8',k==='r'?{r:.85}:me);a(loft([[.62,.36,.29],[.3,.42,.35]],14,{lin:1}),c,{r:.85});a(loft([[.66,.37,.3],[.6,.37,.3]],14,{lin:1}),G,gm);a(gemGeo(.1,.14,.08),c2,{e:1,flat:1,t:M(0,.88,.3)});
  for(const s of[-1,1]){a(ball(.17,1,.85,1),k==='r'?c:'#a9b1c2',{...me,t:M(s*.4,1.05,0)});a(ring(.16,.025),G,{...gm,t:M(s*.41,1.0,0,PI/2)})}
  if(k==='m'){a(ball(.27,1,1.08,1,16),'#a9b1c2',{...me,t:M(0,1.42,0)});a(box(.34,.09,.1),'#0c0f18',{t:M(0,1.42,.22)});a(box(.05,.26,.1),G,{...gm,t:M(0,1.36,.25)});a(ring(.27,.03),G,{...gm,t:M(0,1.52,0,PI/2)});for(let i=0;i<6;i++)a(strand([V(0,1.62-.02*i,.16-.07*i),V(0,1.86-.03*i,.1-.09*i),V(0,1.9-.07*i,-.08-.11*i)],.09,{flat:.5,out:V(1,0,0)}),c,{r:.8});
   a(surf((u,v)=>{const q=u*2*PI,r=v*.42*(1+.2*Math.max(0,-Math.cos(q))**4);return V(Math.sin(q)*r*.8,Math.cos(q)*r,-.1*v*v)},18,4),c,{...me,t:M(-.52,.85,.22,0,-.35,0)});a(gemGeo(.13,.18,.08),G,{...gm,t:M(-.52,.85,.26,0,-.35,0)});
   ww(cyl(.03,.03,1.5),'#5a3c26',{t:M(.5,.85,.1)});ww(blade([[-.09,1.55],[-.12,1.75],[0,2.1],[.12,1.75],[.09,1.55]],.03),'#dfe7f2',{...me,t:M(.5,0,.1)})}
  else{a(ball(.24,1,1.05,1,14),'#e0a884',{r:.6,t:M(0,1.4,.03)});for(const s of[-1,1])a(ball(.035),'#20242e',{t:M(s*.085,1.42,.255)});a(surf((u,v)=>{const q=lerp(.75,2*PI-.75,u),z=Math.sin(Math.min(1,.05+v*1.2)*PI/2);return V(Math.sin(q)*.33*z,1.85-.75*v,Math.cos(q)*.33*z-.06*(1-v))},16,6),c,{r:.85});
   ww(cyl(.03,.035,1.6),'#6a4a30',{t:M(.48,.85,.12)});ww(gemGeo(.14,.24,.14),c2,{e:1.5,flat:1,t:M(.48,1.85,.12)});for(const s of[-1,1])ww(strand([V(0,1.6,0),V(s*.16,1.7,0),V(s*.14,1.95,0)],.05),G,{...gm,t:M(.48,0,.12)})}}
 setDetail(1);return mcache[key]=[b.geometry(),w.geometry()]}
const mmat={};
/* one living copy of every hand-written shader. Without it three.js gives the same text a new number next time and builds it again */
const KEEP=new Map();export const forgetShaders=()=>KEEP.clear();
export class Match{
 constructor(r,o,ui){this.r=r;this.o=o;this.ui=ui;this.ev=[];this.views=new Map();this.nums=[];this.pv=new Map();this.acc=0;this.time=0;this.zoom=o.zoom||1;this.peek=null;this.cam=new THREE.PerspectiveCamera(35,16/9,1,260);this.low=o.low;this.paused=false}
 build(env){TC.R=this.o.set?.cb?'#ffb21e':'#ff4a4a';const th=this.th=THEME[this.o.map]||THEME.forest,MD={...(MODES[this.o.mode]||{}),...(this.o.custom||{})};setLayout(MD.brawl?'brawl':'full');this.set=this.o.set||{};const s=this.scene=new THREE.Scene();s.background=new THREE.Color(th.bg);s.environment=env;s.environmentIntensity=.72;
  const d=this.sun=new THREE.DirectionalLight(...th.sun);s.add(d,d.target,new THREE.HemisphereLight(...th.hem));if(!this.low&&this.set.shd!==0){d.castShadow=true;d.shadow.mapSize.set(this.set.gfx>2?2048:1536,this.set.gfx>2?2048:1536);const c=d.shadow.camera;c.left=-27;c.right=27;c.top=24;c.bottom=-24;c.near=4;c.far=80;d.shadow.bias=-.0008;d.shadow.normalBias=.05}
  this.world=buildWorld(s,{r:this.r,low:this.low,theme:this.o.map});this.fx=new FX(s,this.cam,this.low);this.setQuat();
  const T=tex();for(const t of['B','R']){const e=this.fx.mark('magic',TC[t],{x:SPAWN[t].x,z:SPAWN[t].z,s:9,l:1e9,a:.55,up:(m,k,e)=>{m.rotation.y=e.t*.3}})}
  const mm=(q,c,a)=>{const m=new THREE.Mesh(this.fx.plane,new THREE.MeshBasicMaterial({map:T[q],color:c,transparent:true,opacity:a,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}));m.renderOrder=-4;m.visible=false;s.add(m);return m};
  this.aRange=mm('ring','#7fe0ff',.5);this.aLine=mm('line','#6fe4ff',.95);this.aCirc=mm('magic','#6fe4ff',.95);this.aTgt=mm('ring','#ff5a4a',.95);this.aGo=mm('ring',ME,0);
  {const g=this.fan(.45);this.aCone=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#4fc8ff',transparent:true,opacity:.35,depthWrite:false,side:2,blending:THREE.AdditiveBlending,toneMapped:false}));this.aCone.renderOrder=-4;this.aCone.visible=false;s.add(this.aCone);
   // arrows running along a shot that leaves the screen
   const cv=new THREE.Shape();cv.moveTo(0,.9);cv.lineTo(1,-.35);cv.lineTo(1,-.9);cv.lineTo(0,.35);cv.lineTo(-1,-.9);cv.lineTo(-1,-.35);const cg=new THREE.ShapeGeometry(cv).rotateX(PI/2),cm=new THREE.MeshBasicMaterial({color:'#6fe4ff',transparent:true,opacity:.75,depthWrite:false,side:2,blending:THREE.AdditiveBlending,toneMapped:false});this.aFar=new THREE.Group();this.aFar.material=cm;for(let i=0;i<6;i++){const q=new THREE.Mesh(cg,cm);q.renderOrder=-3;this.aFar.add(q)}this.aFar.visible=false;s.add(this.aFar)}
  this.tr=new Map();this.beam=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5),new THREE.MeshBasicMaterial({color:'#ff4a3a',transparent:true,opacity:.8,depthWrite:false,side:2,toneMapped:false,blending:THREE.AdditiveBlending}));this.beam.renderOrder=16;this.beam.visible=false;s.add(this.beam);this.pings=[];
  this.fx.cap=[480,680,1100,1100][this.set.gfx??2];this.foc=this.fx.foc={x:0,z:0};if(this.o.shown)this.rehearse(this.o.shown);
  /* a fault in one picture must not stop the fight in the middle of a step */
  this.sim=new Sim(this.o,(t,d)=>{if(this.mute&&!this.hear(t,d))return;try{this.on(t,d)}catch(e){note('effect',e,t)}});this.me=this.sim.me||this.sim.heroes[0];this.foc=this.fx.foc={x:this.me.x,z:this.me.z};this.fx.cap=[480,680,1100,1100][this.set.gfx??2]}
 /* gives a body to everything that stands on the map now, and leaves the ruins of what fell before */
 enter(){for(const u of this.lost||[])if(!this.views.has(u.id)){this.view(u);this.drop(u.id)}this.lost=null;for(const u of this.sim.u)if(!this.views.has(u.id))this.view(u);this.foc=this.fx.foc={x:this.me.x,z:this.me.z}}
 /* steps played in a hurry: 2 makes nothing at all, 1 only keeps the bodies in order */
 hear(t,d){if(t==='tower'&&d.u.team==='R')this.tw=(this.tw||0)+1;if(this.mute===2){if(t==='tower')(this.lost||(this.lost=[])).push(d.u);return false}return['spawn','remove','projEnd','end'].includes(t)}
 setQuat(){const a=52*PI/180;this.cam.position.set(0,Math.sin(a),Math.cos(a));this.cam.lookAt(0,0,0);this.cq=this.cam.quaternion.clone()}
 blob(x,z,s,soft){const m=new THREE.Mesh(this.fx.plane,this.bm||(this.bm=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false})));if(soft)m.material=this.bm2||(this.bm2=Object.assign(this.bm.clone(),{opacity:.62}));m.scale.set(s,1,s*.8);m.position.set(x+.4,.03,z-.3);m.renderOrder=-6;this.scene.add(m);return m}
 /* A dress rehearsal behind the loading screen. Each hero of this match shows every skill once in a scratch fight that
    nobody sees or hears, so the phone prepares those effects now and not in the middle of the first real one. */
 rehearse(done){const o=this.o,all=[...o.blue,...o.red],key=h=>h+(this.low?'l':'h')+(this.sun.castShadow?'s':''),need=all.filter(h=>!done.has(key(h)));for(const t of Object.values(tex()))this.r.initTexture(t);
  if(!need.length){this.pin();return 0}
  const r=this.r,ui=this.ui,bars=this.bars,n0=this.fx.o.length,drawn={render(){}},O3=THREE.Object3D.prototype,add=O3.add;let news=[];const cam=this.cam;hush(1);
  O3.add=function(...q){news.push(...q);return add.apply(this,q)};
  const look=()=>{if(!news.length)return;const L=news.filter(q=>q?.isObject3D);news=[];for(const q of L)q.traverse(c=>{for(const m of[c.material].flat())if(m?.isShaderMaterial){const k=m.vertexShader+m.fragmentShader;if(!KEEP.has(k)){const h=new THREE.Mesh(this.fx.plane,m.clone());KEEP.set(k,h);L.push(h)}}});r.compile({traverse:f=>L.forEach(q=>q.traverse(f)),traverseVisible(){}},cam,this.scene)};
  this.ui=new Proxy({},{get:()=>()=>{}});this.bars=()=>{};this.r=drawn;
  try{cam.aspect=16/9;r.compile(this.scene,cam);
   const s=this.sim=new Sim({...o,demo:true,seed:7},(t,d)=>{try{this.on(t,d)}catch(e){note('rehearse',e,t)}});this.me=s.heroes[0];for(const u of s.u)if(!this.views.has(u.id))this.view(u);look();
   const set=()=>s.heroes.forEach((q,j)=>{q.dead=false;q.mhp=q.hp=9e4;q.sl=[5,5,3];q.st={};q.scd=[9e9,9e9,9e9];q.chan=q.dash=q.pull=q.hat=null;q.cd=9e9;q.ai={next:9e9,brave:1};const a=j*.63;q.x=q.px=Math.cos(a)*5;q.z=q.pz=Math.sin(a)*4});
   for(const h of s.heroes){if(!need.includes(h.hid))continue;for(const i of[0,1,2]){set();h.mp=9999;h.scd=[0,0,0];const e=s.heroes[(h.idx+(h.team==='B'?5:0))%10]||s.heroes[0];
     try{s.cast(h,i,{x:e.x-h.x,z:e.z-h.z})}catch(x){note('rehearse',x,h.hid+i)}for(let k=0;k<26;k++){this.frame(1/15,null,640,360);look()}}done.add(key(h.hid))}
   set();for(const h of s.heroes){const v=this.views.get(h.id);v.h.opacity(.4)}r.compile({traverse:f=>s.heroes.forEach(h=>this.views.get(h.id).g.traverse(f)),traverseVisible(){}},cam,this.scene);
   s.poly(s.heroes[0],1);s.heroes[1].st.fox=s.t+1;for(let k=0;k<3;k++)this.frame(1/30,null,640,360);r.compile({traverse:f=>s.heroes.slice(0,2).forEach(h=>this.views.get(h.id).g.traverse(f)),traverseVisible(){}},cam,this.scene);
  }catch(e){note('rehearse',e)}finally{O3.add=add}
  this.pin(r);
  // everything of the scratch fight leaves before the real one is made
  this.dead=1;for(const id of[...this.views.keys()])this.drop(id);delete this.dead;for(const v of this.pv.values())this.scene.remove(v.m);this.pv.clear();for(let i=n0;i<this.fx.o.length;i++)this.fx.o[i].dead=1;this.fx.p.length=0;this.fx.update(0);this.fx.shake=0;this.beam.visible=false;for(const q of this.tr.values())this.scene.remove(q);this.tr.clear();
  Object.assign(this,{r,ui,ev:[],nums:[],pings:[],acc:0,time:0,kick:0,stop:0,slow:0,sp:1,bz:0,bt:0,tgtT:0,tgt:null,goA:0,ended:undefined,done:undefined,_ambientCredit:0});delete this.bars;void bars;delete this.sim;delete this.me;hush(0);return need.length}
 /* three.js throws a program away with the last effect that used it and builds it again for the next one. Keep them */
 pin(r=this.r){for(const p of r.info.programs||[])if(!p.kept){p.kept=1;p.usedTimes++}}
 /* ---- views ---- */
 view(u){const v={u,g:null};const mine=u===this.me;if(u.kind==='hero'){const m=v.h=new HeroModel(u.hid,u.skin,{rim:u.team==='B'?'#7fc4ff':'#ff8a7a',rimP:this.set.ol?1:.42});v.g=m.group;m.group.scale.setScalar(2.02);v.y={borgan:4.55,dahham:4.6,yazan:3.65,sarmad:4.5,nawara:4.45,orun:4.75,aldren:4.5,lotara:4.45,kairn:4.4,ziren:4.35,liora:4.35,neris:4.4}[u.hid]||4.3;
   const c=mine?ME:TC[u.team];v.ring=new THREE.Mesh(this.fx.plane,new THREE.MeshBasicMaterial({map:tex().ring,color:c,transparent:true,opacity:.75,depthWrite:false,toneMapped:false}));v.ring.scale.setScalar(mine?2.9:2.5);v.ring.renderOrder=-5;this.scene.add(v.ring);this.scene.add(v.g);v.bl=this.blob(0,0,this.low?2.6:2.1,!this.low)}
  else if(u.kind==='min'&&!u.lord){const[g,w]=minionGeo(u.mt,u.team);const mt=mmat[u.team]||(mmat[u.team]=charMaterial({rim:TC[u.team],rimP:.55}));v.g=new THREE.Group();v.b=new THREE.Mesh(g,mt);v.w=new THREE.Mesh(w,mt);v.key=u.mt+u.team;v.g.add(v.b,v.w);const k=(u.mt==='s'?1.05:.98)*(u.cob?1.25:1);v.g.scale.setScalar(k);v.y=(u.mt==='s'?2.6:2.3)*k;v.ph=R()*6;this.batch(v.key,g,w,mt)}
  else{const mon=u.kind==='mon'||u.lord,m=v.m=mon?new Beast(u.mk,this.low):new Building(u.kind,u.team,this.low);v.g=m.group;v.y=m.h+(mon?.5:.7);v.h0=m.h;if(mon)v.r0=1;this.scene.add(v.g);if(this.low)v.bl=this.blob(u.x,u.z,u.kind==='core'?10.5:u.kind==='tower'?5.5:m.h*1.6);
   if(u.lord){v.ring=new THREE.Mesh(this.fx.plane,new THREE.MeshBasicMaterial({map:tex().ring,color:TC[u.team],transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));v.ring.scale.setScalar(6.4);v.ring.renderOrder=-5;this.scene.add(v.ring)}
   if(!mon){v.gl=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glow(),color:TC[u.team],transparent:true,opacity:.0,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));this.scene.add(v.gl)}
   if(u.kind==='mon'&&u.boss&&this.known(u)){this.fx.burst(u.x,1,u.z,u.mk==='dragon'?'#ff8a2a':'#d04aff',30,{v:10,s:1})}}
  v.r=v.r0?u.face:0;this.views.set(u.id,v);return v}
 /* soldiers of one kind and side are drawn together: their body in one call, their weapon in another */
 batch(k,g,w,mt){const B=this.bat||(this.bat=new Map());if(B.has(k))return;const L=[g,w].map((q,i)=>{const m=new THREE.InstancedMesh(q,mt,80);m.count=0;m.frustumCulled=false;m.castShadow=!this.low&&i===0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.scene.add(m);return m});B.set(k,L)}
 soldiers(){if(!this.bat)return;for(const L of this.bat.values())L[0].count=L[1].count=0;for(const v of this.views.values()){if(!v.key||!v.g.visible)continue;const[b,w]=this.bat.get(v.key),n=b.count;if(n>=80)continue;v.g.updateMatrixWorld(true);b.setMatrixAt(n,v.b.matrixWorld);w.setMatrixAt(n,v.w.matrixWorld);b.count=w.count=n+1}for(const L of this.bat.values())for(const m of L){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}}
 drop(id){const v=this.views.get(id);if(!v)return;const bd=v.u.kind==='tower'||v.u.kind==='core';if(bd&&!this.dead)v.m.ruin();else this.scene.remove(v.g);for(const k of['ring','bl','gl','bub','icb'])if(v[k])this.scene.remove(v[k]);if(v.icb)v.icb.material.dispose();if(v.bub){v.bub.geometry.dispose();v.bub.material.dispose()}if(v.rib){this.scene.remove(v.rib.m);v.rib.dispose()}v.h?.dispose();v.fb?.dispose();if(!bd||this.dead)v.m?.dispose();this.views.delete(id)}
 glow(){return this.glowT||(this.glowT=(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.8)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(k)})())}
 /* a flat wedge as wide as the hit test it stands for (cosine of the half angle) */
 fan(cos){const F=this.fans||(this.fans={});return F[cos]||(F[cos]=surf((u,v)=>{const w=Math.acos(cos),a=lerp(-w,w,u);return V(Math.sin(a)*v,0,Math.cos(a)*v)},18,3))}
 /* does a long shot pass through the part of the map on screen? */
 crosses(x,z,dx,dz,len){for(let s=0;s<=len;s+=4)if(this.near(x+dx*s,z+dz*s)>0)return true;return this.near(x+dx*len,z+dz*len)>0}
 /* may the player know about this? A unit by sight; an event by the ground it is on, or by being ours */
 known(u){const me=this.me,S=this.sim;if(!me||!u)return true;if(u.kind)return u.team===me.team||S.vis(u,me.team);const by=u.from||u.own||u.u;return by?.team===me.team||u.x===undefined||S.seesPoint(me.team,u.x,u.z)}
 /* marked ground: shown when any of it is on screen and in sight, even if whoever cast it is hidden */
 zoneKnown(z){const me=this.me;if(z.shape==='line'){for(let s=0;s<=z.len;s+=3){const x=z.x+z.dx*s,y=z.z+z.dz*s;if(this.near(x,y)>0&&(z.own?.team===me?.team||this.sim.seesPoint(me.team,x,y)))return true}return false}return this.near(z.x,z.z)>0&&(this.known(z)||this.sim.heroes.some(h=>h.team===me.team&&!h.dead&&Math.hypot(h.x-z.x,h.z-z.z)<(z.r||3)+3))}
 /* effects that stay on a unit vanish with it when it hides */
 tag(u,fn){const n=this.fx.o.length,q=fn();for(let i=n;i<this.fx.o.length;i++)this.fx.o[i].fo=u;return q}
 near(x,z){const d=Math.hypot(x-this.foc.x,(z-this.foc.z)*1.2);return d<17?1:d<34?1-(d-17)/17:0}
 snd(n,u,v=1){if(!this.known(u))return;const k=this.near(u.x,u.z);if(k>.05)sfx(n,k*v,(u.x-this.foc.x)/24)}
 num(u,t,c,s=1){if(this.set.num===0)return;if(this.set.mrg){const q=this.nums.find(n=>n.u===u&&n.c===c&&n.a<.45);if(q){const v=Math.abs(+q.t)+Math.abs(+t);q.t=String(t)[0]==='-'?'-'+v:String(t)[0]==='+'?'+'+v:v;q.a=Math.min(q.a,.12);q.s=Math.max(q.s,s);return}}this.nums.push({x:u.x+(R()-.5)*1.4,y:(this.views.get(u.id)?.y||3)*.8,z:u.z,u,t,c,s,a:0,vx:0,side:u===this.me?-1:1,row:(u._nr=((u._nr||0)+1)%3)})}
 on(t,d){const f=this.fx,me=this.me;const see=u=>this.near(u.x,u.z)>0&&this.known(u),tag=(u,fn)=>this.tag(u,fn);if(t==='hit'&&d.src!==me&&d.u!==me&&d.u.kind==='hero'&&d.v>d.u.mhp*.05){const v=this.views.get(d.u.id);if(v&&d.src){const dx=d.u.x-d.src.x,dz=d.u.z-d.src.z,l=Math.hypot(dx,dz)||1;v.rc={x:dx/l*.2,z:dz/l*.2}}}
  switch(t){
   case'mark':if(see(d.u))tag(d.u,()=>f.mark(d.u));break;
   case'step':{const v=this.views.get(d.u.id);if(see(d.u))f.step(d,v?.h);if(v){v.h.play('c1',.4);v.h.group.position.set(d.X,0,d.Z)}this.snd('flash',d,.8);break}
   case'wall':if(see(d.u))f.wall(d.u,d.dx,d.dz,d.t);break;
   case'wallHit':if(see(d)){f.wallHit(d);this.snd('hit',d,.4)}break;
   case'ward':if(see(d.u))tag(d.u,()=>f.ward(d.u,d.by));break;
   case'bolt':if(see(d.u))f.bolt2(d);break;
   case'chg':if(see(d.u)||d.u===me)tag(d.u,()=>f.charge(d.u));break;
   case'catch':if(see(d.u))f.catch(d.u);break;
   case'leap':{const v=this.views.get(d.u.id);if(v)v.lp=v.lp0=d.t;break}
   case'front':if(see(d))f.front(d);break;
   case'spawn':if(this.me)this.view(d);break;
   case'remove':this.drop(d.id);break;
   case'atk':{const v=this.views.get(d.u.id);if(d.u.kind==='hero'){v?.h.play(d.u.spin>this.sim.t?'spin':'atk',d.dur,d.wind/d.dur);const st=v?.h.st;if(st==='sword'||st==='dual'||st==='tank'){this.snd(d.u.hid+'_a',d.u,d.u===me?.75:.4);v.lu=.22}else if(v)v.lu=-.16;if(!d.t&&(st==='sword'||st==='tank'||st==='dual'))f.after(120,()=>{if(!d.u.dead&&see(d.u)&&!this.dead)this.arc(d.u)});
     // the blow draws its own arc when it lands; if the target fell first the swing still needs one
     else if(d.t&&v&&(st==='sword'||st==='tank'||st==='dual')){const k=v.owe=v.swn=(v.swn||0)+1;f.after(330,()=>{if(v.owe===k){v.owe=0;if(!d.u.dead&&see(d.u)&&!this.dead)this.arc(d.u)}})}}else if(v){v.at=.3;v.m?.atk?.();if(d.u.kind==='min'&&!d.u.ranged)this.snd('mini',d.u)}break}
   case'proj':this.mkProj(d);break;
   case'projEnd':{const p=this.pv.get(d.id);if(p){this.scene.remove(p.m);p.m.traverse(q=>{if(q.isMesh||q.isSprite)q.material.dispose()});this.pv.delete(d.id);if(see(d)&&!d.home)f.flash(d.x,1.6,d.z,p.c,2.4,.2)}break}
   case'hit':{
     if(d.src===me&&d.u.dum&&d.v>0){const S0=this.sim,q=this.dps&&S0.t-this.dps.last<3?this.dps:this.dps={from:S0.t,last:S0.t,sum:0,top:0,n:0};q.last=S0.t;q.sum+=d.v;q.n++;q.top=Math.max(q.top,d.v)}
     /* our tower or core is struck by a hero while we are somewhere else */
     if((d.u.kind==='tower'||d.u.kind==='core')&&d.u.team===me.team&&d.src?.kind==='hero'&&!(this.alT>this.time)&&Math.hypot(me.x-d.u.x,me.z-d.u.z)>16){this.alT=this.time+(d.u.kind==='core'?18:26);voice(d.u.kind==='core'?'core':'tdef',2);this.pings.push({k:'def',x:d.u.x,z:d.u.z,c:'#ff6a4a',t:this.time})}
     // Basic melee impacts are emitted by the simulation. A swing with no target uses FX time.
     if(d.basic&&d.src?.kind==='hero'&&!d.src.ranged&&!d.src.dead&&see(d.src)){
       const w=this.views.get(d.src.id),st=w?.h?.st;if(w)w.owe=0;
       if(st==='sword'||st==='dual'||st==='tank')this.arc(d.src);
     }
     const v=this.views.get(d.u.id);if(v?.h&&(d.v>12||d.src===me))v.h.flash(d.crit?'#fff0c8':d.type==='mag'?'#ff7ad8':'#ff5a48',d.src===me||d.u===me?.62:.45);if(v?.m)v.m.hit=1;if(!see(d.u))break;const hc=d.src?.kind==='hero'?HC[d.src.hid]:d.src?TC[d.src.team]:'#fff';if(d.src?.kind==='hero'||d.u.kind==='hero'||d.src?.kind==='tower')if(d.v>8){const S0=d.src,hx=S0&&S0.x!==undefined?d.u.x-S0.x:0,hz=S0&&S0.z!==undefined?d.u.z-S0.z:0,hl=Math.hypot(hx,hz)||1,k=d.u.kind==='hero'?.45:.2;/* the spark sits on the side the blow came from */f.hit(d.u.x-hx/hl*k,d.u.kind==='hero'?1.9:1.3,d.u.z-hz/hl*k,hc,d.crit,hx/hl,hz/hl)}
     if(d.src===me&&d.v>=1)this.num(d.u,Math.round(d.v),d.crit?'#ffb52e':d.type==='mag'?'#e07bff':d.u.kind==='hero'?'#ff5a4c':'#ffffff',d.crit?1.45:d.u.kind==='hero'?1.1:.9);else if(d.u===me&&d.v>=1)this.num(d.u,'-'+Math.round(d.v),'#ff9b8e',.8);
     if(d.src===me||d.u===me){const mine=d.src===me&&d.u.kind==='hero',big=mine&&(d.crit||d.v>d.u.mhp*.12);this.snd(d.crit||big?'crit':'hit',d.u,d.src?.kind==='min'?.3:.8);if(big||d.u===me&&d.v>me.mhp*.12)this.buzz(big?14:22);if(big&&this.set.shk!==0){/* a heavy blow: a short halt, a push of the camera along it and a deeper sound */const hs=!d.basic&&d.v>d.u.mhp*.16;this.stop=Math.max(this.stop||0,hs?.07:.045);f.shake=Math.max(f.shake,hs?.36:.3);const px=d.u.x-me.x,pz=d.u.z-me.z,pl=Math.hypot(px,pz)||1,P=this.pch||(this.pch={x:0,z:0}),pk=hs?.42:.24;P.x=px/pl*pk;P.z=pz/pl*pk;if(this.time-(this.thT||-9)>.18){this.thT=this.time;sfx('boom',hs?.42:.24)}}}if(v?.h&&d.src&&d.src.x!==undefined){const dx=d.u.x-d.src.x,dz=d.u.z-d.src.z,l=Math.hypot(dx,dz)||1,q=Math.min(.42,.08+d.v/d.u.mhp*2);v.rc={x:dx/l*q,z:dz/l*q};if(d.v>d.u.mhp*.045)v.h.flinch?.(.4+d.v/d.u.mhp*5,dx*Math.cos(v.r)-dz*Math.sin(v.r)>0?1:-1)}if(d.u===me){this.ui.hurt(d.v/me.mhp);if(d.v>me.mhp*.08)f.shake=Math.max(f.shake,.2)}break}
   case'heal':if(see(d.u)){f.burst(d.u.x,1,d.u.z,HC.heal,14,{v:3,up:2,g:-1,s:.55,l:.9,k:1});if(d.v>30)this.num(d.u,'+'+Math.round(d.v),'#6dff7a',1.1);if(d.v>30)this.snd('heal',d.u,.5)}break;
   case'cast':{const v=this.views.get(d.u.id);v?.h.play(['c1','c2','c3'][d.i],[.6,{nyra:.95}[d.u.hid]||.6,{nyra:1.05,aylin:1.05,layal:2.1,dahham:.4,kairn:.4,orun:.95,ziren:1,neris:.3}[d.u.hid]||.85][d.i]);if(!(d.u.hid==='aylin'&&d.i===2))this.snd(d.u.hid+'_'+(d.i+1),d.u,d.u===me?1:.62);if(d.i===2&&d.u===me){this.kick=1;if(this.time-(this.lv||-99)>16&&voice(me.hid+'3',2))this.lv=this.time}if(d.u===me)this.ui.used(d.i);if(see(d.u))f.cast(d,v?.h);break}
   case'boom':if(see(d)){f.boom(d);if(!/^(borgan|nyra|sidra|dahham|sarmad|nawara|orun|liora|lotara|aldren|neris)/.test(d.c||''))this.snd('boom',d,.7)}break;
   case'spike':if(see(d)){f.spike(d);}break;
   case'slash':if(see(d.u)){f.slash(d);if(d.c==='zafir')this.snd('zafir_a',d.u,.5)}break;
   case'claw':if(d.c==='neris'){if(see(d)){f.claw(d);this.snd('neris_a',d,.7);const v=this.views.get(d.u.id);if(v){v.h.group.position.set(d.u.x,0,d.u.z);v.h.group.rotation.y=d.u.face;f.ghost(v.h,'neris',.32,.6);v.h.play(d.i%2?'c1':'atk',.3)}}break}if(d.c==='dahham'){if(see(d)){f.slam(d);this.views.get(d.u.id)?.h.play('c3',.3);this.snd('hit',d,.7)}break}if(see(d)){f.claw(d);this.snd('zafir_a',d,.7);const v=this.views.get(d.u.id);if(v){v.h.group.position.set(d.u.x,0,d.u.z);v.h.group.rotation.y=d.u.face;f.ghost(v.h,'zafir',.34,.7)}}break;
   case'beam':if(this.crosses(d.u.x,d.u.z,d.dx,d.dz,d.len)){f.beam(d);this.snd('beam',d.u,d.u===me?1:.65)}break;
   case'zone':if(d.follow)tag(d.follow,()=>f.zone(d));else if(this.zoneKnown(d)){f.zone(d);if(d.own&&d.own.team!==me.team&&d.delay>.2)this.warn(d)}break;
   case'dash':{const v=this.views.get(d.u.id);if(see(d.u))f.dashFx(d.u,v?.h,d.time);break}
   case'flash':if(!see(d.u&&d.u!==me?d.u:d))break;f.flash(d.x,1.5,d.z,'#ffe9a0',5,.35);f.burst(d.x,1.4,d.z,'#ffe07a',18,{v:8,k:1});f.ring(d.x,d.z,2.4,'#ffe07a');this.snd('flash',d);break;
   case'shield':{const v=this.views.get(d.u.id);if(v&&!v.bub){v.bub=f.bubble({azar:'#ff7a24',borgan:'#58a8ff',nyra:'#b45cff',sidra:'#ff9db0',orun:'#ffc24a',lotara:'#ff6a94',aldren:'#8ac8ff'}[d.src?.hid||d.u.hid]||'#7fd0ff');v.bub.scale.setScalar(2);this.scene.add(v.bub)}break}
   case'shieldEnd':this.unbub(d);break;
   case'stealth':if(d.u.hid==='layal'&&see(d.u))f.mist(d.u,this.views.get(d.u.id)?.h);break;
   case'hook':if(d.u._hk)d.u._hk.q=d.q;if(see(d.q))f.bite(d.q);this.snd('crit',d.q,.7);break;
   case'feast':if(see(d.u))tag(d.u,()=>f.feast(d.u,d.t));break;
   case'hat':if(see(d))f.hat(d.u,d.x,d.z);break;
   case'hatEnd':break;
   case'ring':if(see(d.u))tag(d.u,()=>f.hoop(d.u,d.t));if(d.u===me)this.ui.toast('علقت بك حلقة النار!');break;
   case'lock':if(see(d.u)||see(d.T))tag(d.T,()=>f.lockOn(d.u,d.T,d.t));if(d.T===me)this.ui.toast('القنّاصة تصوّب نحوك!');break;
   case'fox':if(see(d.u))f.foxOn(d.u.x,d.u.z);this.snd('nawara_2',d.u);if(d.u===me)this.ui.toast('روح الثعلب أنقذتك!');break;
   case'cc':{const v=this.views.get(d.u.id);if(v){if(d.k==='up')v.up=.6;if(d.k!=='taunt'){v.h?.play('stun',d.t);v.cc=d.t}else v.ta=d.t;if(see(d.u)){if(d.k==='grip')tag(d.u,()=>f.grip(d.u,d.t));if(d.k==='poly')f.toad(d.u.x,d.u.z)}}if(d.u===me)this.ui.toast({taunt:'مُستفَز!',poly:'تحوّلت إلى ضفدع!',hook:'أمسك بك الخُطّاف!',grip:'أمسكت بك قبضة الأعماق!',ice:'تجمّدت!',petal:'أطبقت عليك البتلات!',orbit:'قيّدتك شفرات البرق!'}[d.k]||'مشلول!');break}
   case'level':if(see(d)){f.ring(d.x,d.z,3,'#ffd24a',.7);f.burst(d.x,.4,d.z,'#ffd24a',18,{v:4,up:3,g:-2,k:1,l:.9})}if(d===me){sfx('level',.9);this.ui.level(d)}break;
   case'gold':if(d.h===me){this.nums.push({x:d.u.x,y:2,z:d.u.z,t:'+'+Math.round(d.g),c:'#ffd24a',s:.9,a:0,vx:0,coin:1});sfx('gold',.7)}break;
   case'kill':this.ui.kill(d);if(d.u===me){sfx('dead',.9);if(!(this.dl>this.time)){this.dl=this.time+30;voice(me.hid+'5',3)}}else if(d.killer===me){sfx(me.multi>1?'multi':'kill',.9);this.kick=1;this.slow=me.multi>2?.75:.32;f.shake=Math.max(f.shake,.55)}else sfx('kill',.3);{const v=this.views.get(d.u.id);v?.h.play('die',.7);this.unbub(d.u);if(see(d.u))f.burst(d.u.x,1.2,d.u.z,TC[d.u.team],26,{v:7,g:-1,l:1.1})}break;
   case'respawn':{const v=this.views.get(d.id);if(v){v.h.dur=0;v.h.anim='idle';v.h.opacity(1);v.h.play('rise',.8)}if(see(d)){f.burst(d.x,1,d.z,TC[d.team],20,{v:5,up:2,g:-1});f.homeFx(d)}if(d===me){this.foc.x=d.x;this.foc.z=d.z;this.ui.respawn()}break}
   case'rez':if(!see(d))break;f.ring(d.x,d.z,4,'#ffd24a',.9);f.burst(d.x,1,d.z,'#ffe07a',40,{v:7,up:2,k:1,g:-1,l:1.2});sfx('level');break;
   case'die':{const u=d.u,v=this.views.get(u.id);if(v)v.dt=0;if(u.kind==='min'&&see(u))f.burst(u.x,.8,u.z,TC[u.team],7,{v:4,s:.4});if(u.kind==='mon'&&see(u))f.burst(u.x,1.2,u.z,'#ffd9a0',22,{v:7});if(u.kind==='tower'||u.kind==='core'){f.boom({x:u.x,z:u.z,r:u.kind==='core'?9:5,c:u.team});for(let i=0;i<26;i++)f.part({x:u.x+(R()-.5)*3,y:R()*6,z:u.z+(R()-.5)*3,vx:(R()-.5)*7,vz:(R()-.5)*7,vy:R()*6,c:'#c9bda6',s:1.4,s1:3,l:1.5,k:2,ad:0,a:.7,g:2});this.snd('towerFall',u);f.shake=Math.max(f.shake,.9*this.near(u.x,u.z))}break}
   case'tower':this.ui.tower(d);break;
   case'boss':this.ui.boss(d);sfx('roar',.7);if(d.T===me.team)for(const h of this.sim.heroes)if(h.team===d.T&&!h.dead&&see(h))f.ring(h.x,h.z,3.4,d.k==='dragon'?'#ff9a3c':'#c86aff',.9);break;
   case'bossSoon':this.ui.obj('soon',d);sfx('horn',.4);break;
   case'bossUp':this.ui.obj('up',d);sfx('roar',.5);break;
   case'lord':this.ui.obj('lord',d);if(see(d.u))f.boom({x:d.u.x,z:d.u.z,r:4,c:d.T});break;
   case'plate':if(see(d.u)){f.sparks(d.u.x,3,d.u.z,'azar',12,{v:7,s:.5});f.flash(d.u.x,3,d.u.z,'#ffd45e',4,.3);this.snd('plate',d.u,.9)}if(d.L.includes(me)){this.nums.push({x:d.u.x,y:3,z:d.u.z,t:'+'+Math.round(d.g*this.sim.mode.gold),c:'#ffd24a',s:1.1,a:0,vx:0,coin:1});sfx('gold',.8)}break;
   case'vote':this.ui.vote(d);break;
   case'platesOff':this.ui.obj('plates',d);break;
   case'item':{const v=this.views.get(d.u.id);if(d.u===me){sfx('click',.6);this.buzz(18)}if(!see(d.u))break;if(d.id==='stasis'){if(v&&!v.icb){v.icb=new THREE.Mesh(this.iceG||(this.iceG=gemGeo(1.5,1.5,5)),new THREE.MeshStandardMaterial({color:'#bfeaff',emissive:'#3fa8e8',emissiveIntensity:.5,transparent:true,opacity:.5,roughness:.12,metalness:.1,depthWrite:false}));this.scene.add(v.icb)}f.burst(d.u.x,1.4,d.u.z,'#bfeaff',26,{v:6,k:1});f.ring(d.u.x,d.u.z,3,'#8fdcff',.6);this.snd('stasis',d.u,1)}else{const c={bulwark:'#ffc24a',gale:'#5ff0d8',banner:'#ff7a4a'}[d.id];for(const h of d.L){f.ring(h.x,h.z,d.id==='banner'&&h===d.u?8:3.2,c,.6);f.burst(h.x,1.2,h.z,c,16,{v:5,up:2,k:1})}this.snd(d.id,d.u,1)}break}
   case'buff':if(d.u===me)this.ui.toast(d.b==='red'?'قوة النار: ضرباتك تحرق':'قوة البلور: طاقة أسرع');if(see(d.u))f.ring(d.u.x,d.u.z,3,d.b==='red'?'#ff5a2a':'#4fb0ff',.8);break;
   case'towerAim':this.ui.toast('البرج يستهدفك!');sfx('warn',.7);break;
   case'recall':{/* the effect itself starts in the frame loop, so it also shows on a hero who comes into view half way */if(d===me)this.ui.recall(d.recall-this.sim.t);break}
   case'spell':if(see(d.u)){tag(d.u,()=>f.spellFx(d));this.snd({smite:'smite',execute:'crit',petrify:'borgan_2',flame:'azar_1',aegis:'shield',vengeance:'azar_2',inspire:'level',arrival:'flash',sprint:'aylin_2',purify:'heal',regen:'heal'}[d.k]||'click',d.u,.8)}break;
   case'pas':if(see(d))f.pas(d);break;
   case'petals':if(see(d.u))f.petals('petal',d.u.x,1.2,d.u.z,14,{v:4,up:4,s:.5,l:1.1,c:['#ff9db0','#ffd0c4','#ffffff']});break;
   case'chain':if(see(d.a)){f.chain(d);this.snd('smite',d.a,.3)}break;
   case'recallStop':case'recalled':{if(t==='recalled'){const g=this.views.get(d.id)?.g?.position;if(g&&see({...d,x:g.x,z:g.z}))f.homeFx({hid:d.hid,x:g.x,z:g.z});if(see(d))f.homeFx(d);if(d===me){this.foc.x=d.x;this.foc.z=d.z;sfx('flash',.7)}}if(d===me)this.ui.recall(0);break}
   case'skillUp':case'buy':case'sell':if(d.u===me)this.ui.dirty();break;
   case'noTarget':this.ui.toast(d.k==='min'?'لا جنود قريبون':'لا مبنى قريب يمكن ضربه');break;
   case'aimAt':this.tgt=d;this.tgtT=.25;break;
   case'end':this.ended=0;break}}
 unbub(u){const v=this.views.get(u.id);if(v?.bub){this.scene.remove(v.bub);v.bub.geometry.dispose();v.bub.material.dispose();v.bub=null}}
 /* the exact ground an enemy is about to hit, in one colour for every hero */
 warn(z){const f=this.fx,c=this.set.cb?'#ffb21e':'#ff4436',line=z.shape==='line',up=(m,k)=>{m.material.opacity=.4+.45*k};if(line)f.mark('line',c,{x:z.x+z.dx*z.len/2,z:z.z+z.dz*z.len/2,s:[z.w,1,z.len],r:Math.atan2(z.dx,z.dz)+PI,l:z.delay,a:.4,up});else if(z.r)f.mark('ring',c,{x:z.x,z:z.z,s:z.r*2/.92,l:z.delay,a:.4,up})}
 buzz(n){if(this.set.vib&&!(this.bz>this.time)){this.bz=this.time+.25;navigator.vibrate?.(n)}}
 ribbon(a,b){const q=new Ribbon(a,b);this.scene.add(q.m);return q}
 arc(u){const vh=this.views.get(u.id)?.h;if(vh?.sw!==undefined)u.sw=vh.sw;const chop=vh?.st==='tank'&&vh.sw;const f=this.fx,x=u.rx??u.x,z=u.rz??u.z,h=u.hid,r=(u.range+.6)*1.02;u.sw=!u.sw;f.cres(h,x,BIG(h)?1.3:1.5,z,r,u.face,{l:.28,tilt:chop?1.25:(u.sw?1:-1)*(h==='zafir'||h==='neris'||h==='ziren'?.7:.28),flip:u.sw,in:BIG(h)?.45:.58});if(BIG(h))f.sparks(x+Math.sin(u.face)*r*.8,.5,z+Math.cos(u.face)*r*.8,h,5,{v:5,k:h==='borgan'?3:0,s:.28})}
 mkProj(p){const f=this.fx,G=new THREE.Group();let c=HC[p.fx]||TC[p.fx]||'#ffb050',s=.9;const spr=(col,z)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.glow(),color:col,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));m.scale.setScalar(z);G.add(m)};
  const shard=(col,w,h)=>{const m=new THREE.Mesh(this['g'+w+h]||(this['g'+w+h]=gemGeo(w,w,h)),new THREE.MeshBasicMaterial({color:col,toneMapped:false}));G.add(m)};const k=p.fx;
  if(k==='dahham1'){const v=this.views.get(p.from.id);p.from._hk=f.hook(p.from,v?.h,()=>this.pv.has(p.id)?G.position:null)}if(k==='layal3'){const v=this.views.get(p.from.id);if(v)v.lu=-.16}if(f.shell(k,G,p)){const big={aylin1:2.6,cela3:3.6,yazan3:3.2,layal3:1.6,sarmad3:1.5,kairn2:1.4,ziren3:1.3,liora1:1.9,lotara1:2.2,neris1:1.4}[k];c=HC[p.from.hid];if(big)spr(c,big);else spr(c,k==='nyra1'||k==='nyra'?1.1:.8);s={aylin1:1.1,cela3:1.7,cela1:.55,nyra1:.65,layal3:.75,yazan3:.9,nawara1:.6,dahham1:.01,kairn2:.75,ziren3:.5,liora1:.85,liora2:.55,lotara1:.7,neris1:.55}[k]||.42}else if(p.from?.kind==='tower'||p.from?.kind==='core'){spr(c,3.4);spr('#fff',1.6);s=1.5;this.snd('tower',p.from)}else if(k==='cobra'){c='#c04aff';spr(c,4);spr('#fff',1.5);s=1.8}else if(k==='flame'){c='#ff7a1e';spr(c,3);spr('#ffe0a0',1.4);s=1.5}else if(k==='dragon'){c='#ff7a1e';spr(c,4);spr('#ffe0a0',2);s=1.8}else{spr(c,1.2);s=.45}
  if(p.big&&p.from.kind==='hero')spr(c,3);if(p.from.kind==='hero'&&(k===p.from.hid))this.snd(k+'_a',p.from,p.from===this.me?.7:.38);
  const big=p.from?.kind==='tower'||p.from?.kind==='core'||p.big,tl=new THREE.Mesh(tailG(),new THREE.MeshBasicMaterial({map:tailT(),color:c,transparent:true,opacity:.85,depthWrite:false,side:2,blending:THREE.AdditiveBlending,toneMapped:false}));tl.renderOrder=14;G.add(tl);
  G.position.set(p.x,p.y,p.z);this.scene.add(G);this.pv.set(p.id,{m:G,c,s,p,y0:p.y,tl,tw:big?1.5:.62+.35*s,tn:big?5:3.2+1.2*s})}
 /* ---- frame ---- */
 frame(dt,ov,W,H){
  if(this.paused){
    this.cam.aspect=W/H;this.cam.updateProjectionMatrix();
    this.r.render(this.scene,this.cam);this.bars(ov,W,H,0);return;
  }
  dt=Math.min(dt,.1);if(!this.paused){if(this.kick>0)this.kick=Math.max(0,this.kick-dt*3.2);let sp=this.ended!==undefined?.35:1;if(this.stop>0){this.stop-=dt;sp=.04}else if(this.slow>0){this.slow-=dt;sp*=.45}this.sp=sp;this.time+=dt;this.acc+=dt*sp;let n=0;const F=this.fast||1;if(F>1)this.acc+=dt*sp*(F-1);while(this.acc>=1/30&&n++<4*F){if(this.rp)this.rp.step();else{this.sim.ctl=this.ctl;this.sim.tick(1/30)}this.acc-=1/30}if(n>4*F)this.acc=0;if(this.ended!==undefined){this.ended+=dt;if(this.ended>3.4&&!this.done){this.done=1;this.ui.end(this.sim);if(this.dead)return}}} // the match is gone: drawing it once more would bring its shapes back to the graphics chip
  const a=clamp(this.acc*30),S=this.sim,me=this.me,f=this.fx,pd=this.paused?0:dt*(this.ended!==undefined?1:this.sp??1);
  // Keep the 60 Hz art direction for continuous emitters. Gameplay stays at 30 Hz.
  const credit=(this._ambientCredit||0)+pd*60;
  const bursts=Math.min(6,Math.floor(credit+1e-8));
  this._ambientCredit=credit-bursts;
  for(const[id,v]of this.views){const u=v.u;let x=lerp(u.px,u.x,a),z=lerp(u.pz,u.z,a);if(Math.hypot(u.x-u.px,u.z-u.pz)>3){x=u.x;z=u.z}u.rx=x;u.rz=z;let y=height(x,z);if(v.h){const fl=u.recall&&!u.dead&&(u.hid==='nyra'||u.hid==='cela')?1.15:0;v.h.lift=(v.h.lift||0)+(fl-(v.h.lift||0))*Math.min(1,pd*2.2);y+=v.h.lift}const far=this.near(x,z)<=0||(u.kind==='min'||u.kind==='mon')&&!S.vis(u,me.team);
   if(v.lp>0){v.lp-=pd;y+=Math.sin(clamp(v.lp/v.lp0)*PI)*2.4}if(v.up>0){v.up-=pd;y+=Math.sin(clamp(v.up/.6)*PI)*2.2}v.wy=y;
   let da=u.face-v.r;da=Math.atan2(Math.sin(da),Math.cos(da));v.r+=da*Math.min(1,pd*16);if(v.h&&pd)v.h.turn=da*Math.min(1,pd*16)/pd;
   if(u===me&&pd&&v.h&&!u.dead){const n=Math.floor(v.h.ph/PI);if(u.moving&&n!==v.sn&&!u.dash&&!(v.h.lift>.3))sfx('step',.55+R()*.3);v.sn=n;/* a word on the road, when nothing else is going on */if(u.moving&&S.t-(u.combat||-99)>12&&S.t-(u.lastHit||-99)>12&&this.time>(this.wl||18)){this.wl=this.time+45+R()*25;voice(u.hid+'6',1)}}
   if(v.h){const stl=u.st.stealth>S.t,hid=u.team!==me.team&&!S.vis(u,me.team);v.g.visible=!hid&&!(u.dead&&S.t-u.deadT>2.6)&&!far;v.ring.visible=v.g.visible&&!u.dead;const vis=v.g.visible;{let ox=0,oz=0;if(v.lu>0){v.lu=Math.max(0,v.lu-pd);const q=Math.sin(v.lu/.22*PI)*.42;ox+=Math.sin(v.r)*q;oz+=Math.cos(v.r)*q}else if(v.lu<0){v.lu=Math.min(0,v.lu+pd);const q=Math.sin(v.lu/.16*PI)*.16;ox+=Math.sin(v.r)*q;oz+=Math.cos(v.r)*q}if(v.rc){ox+=v.rc.x;oz+=v.rc.z;const k=Math.exp(-pd*13);v.rc.x*=k;v.rc.z*=k;if(Math.abs(v.rc.x)+Math.abs(v.rc.z)<.01)v.rc=null}const sp=u.moving&&!u.dead&&!(u.spin>S.t)?1:0;v.ln=(v.ln||0)+((sp?clamp(-da*.5,-.2,.2):0)-(v.ln||0))*Math.min(1,pd*9);v.g.position.set(x+ox,y-(u.dead?Math.max(0,S.t-u.deadT-1.4)*1.2:0),z+oz);v.g.rotation.set(0,v.r,v.ln,'YXZ')}v.ring.position.set(x,y+.05,z);if(v.bl){v.bl.visible=vis;v.bl.position.set(x,.03,z)}
     if(vis&&u.recall&&!u.dead&&v.rcT!==u.recall){v.rcT=u.recall;this.fx.recallFx(u,v.h,Math.max(.4,u.recall-S.t))}
     if(vis){v.h.opacity(stl?.38:u.bush>=0?.72:1);const sp=u.moving&&!u.dead?Math.hypot(u.vx||0,u.vz||0):0;v.h.dsh=!!u.dash;const lo=u.spin>S.t?'spin':u.recall?'recall':S.over?S.over===u.team?'win':'lose':u.st.stun>S.t&&!u.dead?'stun':u.dash?'dash':sp>.6?'run':'idle';if(lo==='stun'&&v.h.anim==='atk')v.h.dur=0;if(u.spin>S.t)v.h.dur=0;v.h.update(u.st.ice>S.t?0:pd,Math.min(sp,11),lo);
       if(BLADE.has(u.hid)&&!stl){const q=v.rib||(v.rib=this.ribbon(...(u.hid==='azar'?['#ffb050','#ff4a08']:[new THREE.Color(HC[u.hid]).lerp(new THREE.Color('#fff'),.25),HC[u.hid]]))),A=this._ea||(this._ea=V(0,0,0)),B=this._eb||(this._eb=V(0,0,0));if(v.h.cutting&&pd)v.h.edge(A,B);if(pd)q.update(pd,v.h.cutting,A,B,x,z)}}else v.rib?.clear()
     const fm=u.st.fox>S.t?'wolf':u.st.poly>S.t?'toad':'';if(fm!==(v.fm||'')&&!u.dead||v.fm&&u.dead){if(v.fb){v.g.remove(v.fb.group);v.fb.dispose();v.fb=null;if(vis)f.wave(x,z,2,'nawara',.35)}v.fm=u.dead?'':fm;v.h.mesh.visible=!v.fm;if(v.h.head)v.h.head.visible=!v.fm;if(v.fm){const b=v.fb=new Beast(fm,this.low);b.group.scale.setScalar((fm==='toad'?.46:.62)/2.02);if(fm==='wolf'){b.mat.color.set('#ffb066');b.mat.emissive.set('#ff9a3c');b.mat.emissiveIntensity=1}v.g.add(b.group)}}
     if(v.fb&&vis){v.fb.update(pd,{mv:u.moving>0,at:0});if(fm==='wolf')for(let j=0;j<bursts;j++)f.part({x:x+(R()-.5)*1.4,y:.3+R()*1.6,z:z+(R()-.5)*1.4,vy:2,c:R()<.5?'#ffb04a':'#ff7a2a',s:.55,l:.4,g:-1})}
     if(v.trail>0){v.trail-=pd;if(vis)for(let i=0;i<2*bursts;i++)f.part({x:x+(R()-.5)*.8,y:.6+R()*2.6,z:z+(R()-.5)*.8,c:HC[u.hid],s:1.1,l:.35,dr:0})}
     if(vis&&!u.dead)for(let j=0;j<bursts;j++){if(u.hid==='azar'&&R()<.25)f.part({w:1,x:x+Math.sin(v.r+1)*1,y:1+R()*1.6,z:z+Math.cos(v.r+1),vy:1.6,c:'#ff8a2a',s:.4,l:.5,g:-1});if(u.st.burn>S.t&&R()<.5)f.part({x:x+(R()-.5),y:.6+R()*2,z:z+(R()-.5),vy:2.4,c:R()<.5?'#ffb03a':'#ff5a14',s:.6,l:.45,g:-2});if(u.st.slow>S.t&&R()<.25)f.part({x:x+(R()-.5)*1.4,y:.3,z:z+(R()-.5)*1.4,vy:1,c:'#9fd4ff',s:.4,l:.6,k:3,g:0});if(u.st.red>S.t&&R()<.3){const q=S.t*3;f.part({x:x+Math.cos(q)*1.1,y:.3,z:z+Math.sin(q)*1.1,c:'#ff5a2a',s:.7,l:.5,dr:0})}if(u.st.blue>S.t&&R()<.3){const q=S.t*3+PI;f.part({x:x+Math.cos(q)*1.1,y:.3,z:z+Math.sin(q)*1.1,c:'#4fb0ff',s:.7,l:.5,dr:0})}}
     if(v.icb){if(!(u.st.ice>S.t)||u.dead){this.scene.remove(v.icb);v.icb.material.dispose();v.icb=null;if(vis){f.burst(x,1.4,z,'#dff6ff',30,{v:8,k:1});this.snd('crit',u,.6)}}else{v.icb.visible=vis;v.icb.position.set(x,y+2.1,z);v.icb.rotation.y=.4}}
     if(v.bub&&!(u.sh>0)&&!u.dead){f.wave?.(x,z,1.9,u.hid,.3);this.unbub(u)}
     if(v.bub){v.bub.position.set(x,y+1.75,z);v.bub.scale.setScalar(2.1+.05*Math.sin(this.time*5));v.bub.material.uniforms.t.value=this.time;v.bub.visible=vis}
     if(v.cc>0)v.cc-=pd}
   else if(v.b){v.g.visible=!far;if(u.dead){v.dt=(v.dt||0)+pd;v.g.rotation.x=-Math.min(1.5,v.dt*6);v.g.position.y=y-Math.max(0,v.dt-.6)*1.6;continue}const mv=u.moving>0;v.ph+=pd*(mv?11:2);v.at=Math.max(0,(v.at||0)-pd);const k=v.at>0?Math.sin(v.at/.3*PI):0;v.g.position.set(x,y+(mv&&u.mt!=='s'?Math.abs(Math.sin(v.ph))*.13:0),z);v.g.rotation.set(k*.28,v.r,mv&&u.mt!=='s'?Math.sin(v.ph)*.07:0);v.w.position.set(0,0,k*.5);v.w.rotation.x=u.mt==='m'?.25+k*.9:u.mt==='s'?-k*.12:k*.4}
   else{v.g.position.set(x,y,z);v.at=Math.max(0,(v.at||0)-pd);v.g.visible=!far;if(v.bl){v.bl.position.set(x+.4,.03,z-.3);v.bl.visible=!far&&!u.dead}const mon=u.kind==='mon'||u.lord;if(mon)v.g.rotation.y=v.r;if(v.ring){v.ring.visible=!far&&!u.dead;v.ring.position.set(x,y+.06,z)}if(v.gl)v.gl.visible=!far&&!u.dead;if(far&&!u.dead)continue;v.m.update(pd,{mv:u.moving>0,dead:u.dead,at:v.at});
     if(mon){if((u.boss||u.lord)&&!u.dead)for(let j=0;j<bursts;j++)if(R()<.3)f.part({x:x+(R()-.5)*5,y:R()*4,z:z+(R()-.5)*3,vy:2,c:u.lord?TC[u.team]:u.mk==='dragon'?'#ff8a2a':'#c84aff',s:.6,l:.8,g:-1})}
     else if(!u.dead){const co=u.kind==='core',q=.5+.5*Math.sin(this.time*2.4+id);v.gl.scale.setScalar((co?5.6:2.9)*(1+.12*q));v.gl.material.opacity=(co?.16:.26)+.2*q+(v.at>0?.4:0);v.gl.position.set(x,y+v.h0*(co?.72:.88),z+(co?1.4:.6));for(let j=0;j<bursts;j++)if(R()<.12)f.part({w:1,x:x+(R()-.5)*(co?5:1.4),y:v.h0*.5+R()*3,z:z+1,vy:1.3,c:TC[u.team],s:.4,l:1,k:1,g:0})}
     else if(v.m.dt<1.1&&!far)for(let j=0;j<bursts;j++)if(R()<.7)f.part({x:x+(R()-.5)*5,y:R()*3,z:z+(R()-.5)*4,vx:(R()-.5)*3,vy:1.5,vz:(R()-.5)*3,c:'#b9ab92',s:1.4,s1:3.2,l:1.2,k:2,ad:0,a:.5,g:.4})}
  }
  for(const[id,v]of this.pv){const p=v.p,x=p.x,z=p.z;const ty=p.home&&p.to?(p.to.kind==='tower'||p.to.kind==='core'?3.2:p.to.boss||p.to.lord?3:1.7):v.y0;const d=p.home?Math.hypot(p.to.x-x,p.to.z-z):9;v.y=(v.y??p.y)+((ty-(v.y??p.y))*Math.min(1,pd*p.spd/Math.max(d,.6)));const o=v.m.position,dx=p.home?p.to.x-x:p.dx,dz=p.home?p.to.z-z:p.dz;v.m.position.set(lerp(p.px??x,x,a),v.y+height(x,z)*.5,lerp(p.pz??z,z,a));v.m.rotation.y=Math.atan2(dx,dz);if(v.tl){const o2=v.m.position;v.go=Math.min(1,(v.go||0)+pd*9);v.tl.scale.set(v.tw,1,v.go*v.tn)}if(pd)for(const c of v.m.children){if(c.userData.sp)c.rotation.z+=c.userData.sp*pd;if(c.userData.card){c.children[0].rotation.z+=c.userData.card*pd}if(c.userData.tail)c.scale.z=Math.min(c.userData.tail,(p.dist||0)/2.6+.01);if(c.userData.bat)f.flap(c,this.time+id);if(c.userData.flap)c.scale.x=1.5*(1+.14*Math.sin(this.time*16))}if(p.fx==='cela3')for(let j=0;j<bursts;j++)if(R()<.7)f.petals('feather',v.m.position.x,1.5,v.m.position.z,1,{v:2,s:.6,l:1});v.m.visible=this.near(x,z)>0&&(p.from.team===me.team||S.seesPoint(me.team,x,z));if(v.m.visible)for(let j=0;j<bursts;j++)if(v.s>.5||R()<.4)f.part({x:v.m.position.x+(R()-.5)*.25,y:v.y+(R()-.5)*.25,z:v.m.position.z+(R()-.5)*.25,c:v.c,s:v.s*1.05,l:.28,dr:0});if(p.fx==='cela3'&&v.m.visible)f.shake=Math.max(f.shake,.1)}
  // camera
  const eye=this.eye||me,fo=this.peek||{x:eye.rx??eye.x,z:eye.rz??eye.z},q=1-Math.exp(-dt*(this.peek?12:9));this.foc.x+=(fo.x-this.foc.x)*q;this.foc.z+=(fo.z-this.foc.z)*q;const asp=W/H,dist=31*(1-.045*(this.set.shk===0?0:this.kick||0))*this.zoom*(asp<1.55?1.1:1)*(this.ended!==undefined?1.15:1),an=52*PI/180;if(this.ended!==undefined){const c=CORE[S.over==='B'?'R':'B'];this.foc.x+=(c.x-this.foc.x)*.08;this.foc.z+=(c.z-this.foc.z)*.08}
  const sh=this.set.shk===0?0:f.shake**2*.9,cx=clamp(this.foc.x,-54,54)+(R()-.5)*sh+(this.pch?.x||0),cz=clamp(this.foc.z,-55,57)+(R()-.5)*sh-.6+(this.pch?.z||0);if(this.pch){const k=Math.exp(-dt*11);this.pch.x*=k;this.pch.z*=k}this.cam.aspect=asp;this.cam.position.set(cx,Math.sin(an)*dist,cz+Math.cos(an)*dist);this.cam.lookAt(cx,0,cz);this.cam.updateProjectionMatrix();this.cam.updateMatrixWorld();this.sun.position.set(cx-13,33,cz+15);this.sun.target.position.set(cx,0,cz);
  {const hp=this._hv||(this._hv=V(0,0,0));hp.set(me.rx??me.x,1.6,me.rz??me.z).applyMatrix4(this.cam.matrixWorldInverse);this.world.update(this.time,hp);if(pd)this.weather(pd);if(me.bush>=0&&!this.bt){this.bt=1;this.ui.toast('أنت مختبئ في العشب: الأعداء لا يرونك')}this.world.bushes.forEach((m,i)=>{const T=me.bush===i&&!me.dead?.42:1;m.opacity+=(T-m.opacity)*Math.min(1,dt*9);m.depthWrite=m.opacity>.7})}for(const e of f.o)if(e.fo)e.hid=!this.known(e.fo);f.update(pd);
  this.reach(dt);
  // aiming marks
  const A=this.aim;this.note='';this.aRange.visible=!!A;this.aLine.visible=this.aFar.visible=this.aCirc.visible=this.aCone.visible=false;let lock=null;
  if(A&&!me.dead){const k=HEROES[me.hid].sk[A.i],mx=me.rx,mz=me.rz,L=Math.hypot(A.x,A.z)||1,dx=A.x/L,dz=A.z/L,far=k.aim==='dir'&&k.rng>30,rg=far?34:k.rng||3,sh=SHAPE[me.hid+A.i];
   this.aRange.visible=!far;this.aRange.position.set(mx,.08,mz);this.aRange.scale.setScalar(rg*2.1);const early=me.scd[A.i]>S.t;if(k.aim==='unit'&&!A.cancel)lock=S.lockOf(me,A.i,A.auto?null:A);const none=k.aim==='unit'&&!lock;
   /* red: let go to cancel. grey: nobody it may hit. amber: not ready yet */
   const bad=A.cancel?'#ff4a4a':none?'#8f9bb5':early?'#ffb648':'#6fe4ff';this.note=A.cancel?'اترك للإلغاء':none?k.heroesOnly?'لا بطل عدو في المدى':'لا هدف في المدى':early?'لم تجهز بعد':'';this.noteC=bad;this.aRange.material.color.set(bad);for(const m of[this.aLine,this.aFar,this.aCirc,this.aCone])m.material.color.set(bad);
   if(sh?.r){this.aCirc.visible=true;this.aCirc.position.set(mx+dx*sh.d,.09,mz+dz*sh.d);this.aCirc.scale.setScalar(sh.r*2)}
   else if(k.cone){this.aCone.geometry=this.fan(sh?.cos??.45);this.aCone.visible=true;this.aCone.position.set(mx,.08,mz);this.aCone.scale.setScalar(sh?.l||rg);this.aCone.rotation.y=Math.atan2(dx,dz)}
   else if(k.aim==='dir'){this.aLine.visible=true;this.aLine.position.set(mx+dx*rg/2,.09,mz+dz*rg/2);this.aLine.scale.set(Math.max(1.2,k.w||1.5),1,rg);this.aLine.rotation.y=Math.atan2(dx,dz)+PI;
    if(far){this.aFar.visible=true;this.aFar.rotation.y=Math.atan2(dx,dz);const T=this.time*9%5;this.aFar.children.forEach((c,i)=>{c.position.z=4+i*5+T});this.aFar.position.set(mx,.1,mz)}}
   else if(k.aim==='point'){const l=Math.min(L,k.rng);this.aCirc.visible=true;this.aCirc.position.set(mx+dx*l,.09,mz+dz*l);this.aCirc.scale.setScalar(k.r*2)}
   else if(k.aim==='unit'){}
   else{this.aCirc.visible=true;this.aCirc.position.set(mx,.09,mz);this.aCirc.scale.setScalar((k.rng||2)*2)}}
  this.tgtT=(this.tgtT||0)-dt;const pin=S.pinned(me),T=lock||pin||(this.tgtT>0&&this.tgt&&!this.tgt.dead&&S.vis(this.tgt,me.team)?this.tgt:null);this.aTgt.material.color.set(T&&T===pin?'#ffc94a':'#ff5a4a');this.aTgt.visible=!!T;if(T){this.aTgt.position.set(T.rx??T.x,.07,T.rz??T.z);this.aTgt.scale.setScalar((T.r+.7)*(lock?2.9+.25*Math.sin(this.time*9):2.2))}
  this.wayTick(dt);this.goA=Math.max(0,(this.goA||0)-dt*2.4);this.aGo.visible=this.goA>0;this.aGo.material.opacity=this.goA;this.aGo.scale.setScalar(.6+this.goA*1.5);
  /* shadows are drawn anew at every other picture, or every third on a hot phone: half the work and no visible difference */
  this.shN=(this.shN||0)+1;if(this.r.shadowMap&&this.shN%(this.cool===2?3:2)===0||this.shN<3)if(this.r.shadowMap)this.r.shadowMap.needsUpdate=true;
  if(this.cool!==this._cool){this._cool=this.cool;this.fx.cap=[480,680,1100,1100][this.set.gfx??2]*(this.cool===2?.5:this.cool===1?.75:1)}
  this.soldiers();this.r.render(this.scene,this.cam);this.bars(ov,W,H,dt)}
 weather(dt=1/60){
  const credit=(this._weatherCredit||0)+Math.min(.1,Math.max(0,dt))*(this.low?30:60); // weather is the first thing to thin out on low graphics
  const n=Math.min(6,Math.floor(credit+1e-8));
  this._weatherCredit=credit-n;
  for(let i=0;i<n;i++)this.emitWeather();
 }
 emitWeather(){const m=this.o.map,f=this.fx,x=this.foc.x+(R()-.5)*44,z=this.foc.z+(R()-.5)*30;if(m==='ice'){for(let i=0;i<2;i++)f.part({w:1,x:x+(R()-.5)*20,y:11,z:z+(R()-.5)*14,vx:-1.6,vy:-3.4-R()*1.6,vz:.6,c:'#ffffff',s:.2+R()*.16,s1:.16,l:3,dr:0,k:0,ad:.3,a:.85})}else if(m==='desert'){if(R()<.35)f.part({w:1,x:x-14,y:.4+R()*3,z,vx:9+R()*5,vz:1.5,c:'#e8c48a',s:1.6+R()*1.6,s1:3,l:2,dr:0,k:2,ad:0,a:.1})}else if(m==='night'){if(R()<.3)f.part({w:1,x,y:.6+R()*2.4,z,vx:(R()-.5)*1.4,vy:.3,vz:(R()-.5)*1.4,c:R()<.6?'#d8ff7a':'#7fe0ff',s:.26,s1:.2,l:2.6,dr:0,k:0,a:.9})}else if(R()<.05)f.lit('petal',x,5,z,{c:'#c8e08a',s:.28,l:4,v:[-1.5,-.8,.6],g:.25})}
 /* how far each tower reaches: red for theirs, blue for ours, shown as you come near */
 reach(dt){const me=this.me;let hot=null;for(const u of this.sim.u){if(u.kind!=='tower'&&u.kind!=='core')continue;const ours=u.team===me.team,d=Math.hypot(u.x-me.x,u.z-me.z),R=u.range+me.r,on=!u.dead&&!me.dead&&(ours?d<R+1:d<R+6.5);let q=this.tr.get(u.id);if(!q){if(!on)continue;q=this.tr.set(u.id,this.reachRing(R)).get(u.id);q.position.set(u.x,.085,u.z);this.scene.add(q);q.userData.o=0}
   const aim=!ours&&u.tg===me&&d<R+.2;if(aim)hot=u;
   /* enemy tower: blue while our soldiers take its shots, red when none is left. Losing them while inside the ring is called out */
   const safe=!ours&&on&&!aim&&this.sim.covered(u);if(!ours&&d<R&&q.userData.safe&&!safe&&!aim&&!me.dead){this.ui.toast('لا جنود معك: ابتعد عن البرج');sfx('warn',.6)}q.userData.safe=safe;const o=q.userData.o+=((on?ours?.42:d<R?1:.45+.45*(1-(d-R)/6.5):0)-q.userData.o)*Math.min(1,dt*7);q.visible=o>.02;if(!q.visible)continue;const p=aim?.8+.2*Math.sin(this.time*14):1,c=ours||safe?'#4fb4ff':aim?'#ff2f22':'#ff4a34';q.children.forEach((m,i)=>{m.material.color.set(c);m.material.opacity=o*p*[.95,.12,.5][i]});q.children[2].rotation.y+=dt*(aim?.9:.16)}
  this.beam.visible=!!hot;if(hot){const x=me.rx??me.x,z=me.rz??me.z,h=(this.views.get(hot.id)?.h0||7)*.86,L=Math.hypot(x-hot.x,z-hot.z);this.beam.position.set(hot.x,h,hot.z);this.beam.rotation.order='YXZ';this.beam.rotation.y=Math.atan2(x-hot.x,z-hot.z);this.beam.rotation.x=Math.atan2(h-1.6,L);this.beam.scale.set(.2+.08*Math.sin(this.time*18),1,Math.hypot(L,h-1.6))}}
 reachRing(R){const G=new THREE.Group(),mk=(g,ro)=>{const m=new THREE.Mesh(g.rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,side:2}));m.renderOrder=ro;G.add(m)};mk(new THREE.RingGeometry(R-.24,R,120),-3);mk(new THREE.CircleGeometry(R-.16,72),-6);const D=[];for(let i=0;i<28;i++){const a=i/28*Math.PI*2;D.push(new THREE.RingGeometry(R-.62,R-.3,5,1,a,.115))}mk(mergeGeometries(D),-3);return G}
 /* words over a hero's head */
 say(u,t){const v=this.views.get(u.id);if(v)v.say={t:tr(t),a:this.time+3.6}}
 /* a mark the whole team sees, on the ground and on the small map */
 ping(k,at,c){this.pings.push({k,x:at.x,z:at.z,c,t:this.time});if(this.pings.length>5)this.pings.shift();const f=this.fx;f.rune('slot',at.x,at.z,6,3.4,{c,sp:1.6});for(let i=0;i<3;i++)f.after(i*420,()=>f.mark('ring',c,{x:at.x,z:at.z,s:.1,l:.75,up:(m,q)=>{m.scale.setScalar(.5+9*q);m.material.opacity=(1-q)}}));const P=f.pillar(at.x,at.z,.7,'azar',11,1.3,{top:1}).material.uniforms;P.c1.value.set(c);P.c2.value.set(c).multiplyScalar(.6)}
 /* ---- the way of every hero at the start: from the base to his lane, his first camps, or the lane he helps ---- */
 routes(){const o=[];if(this.sim.lab||this.sim.mode.lab)return o;for(const h of this.sim.heroes){if(h.team!==this.me.team)continue;const T=h.team,S=SPAWN[T],w=T==='B',P=[{x:S.x,z:S.z}],walk=q=>{const a=P[P.length-1];P.push(...path(a,q))};
   if(h.lane==='jungle'){const C=CAMPS.filter(c=>c.t===T).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,2);for(const c of C)walk({x:c.x,z:c.z})}
   else{const l=h.lane==='roam'?'bot':h.lane,L=laneLen(LANES[l]),f=TOWERS.find(t=>t.t===T&&t.lane===l&&t.tier===0),at=d=>along(LANES[l],w?d:L-d);let e=9,b=1e9;for(let d=9;d<L*.6;d+=1){const p=at(d),q=Math.hypot(p.x-f.x,p.z-f.z);if(q<b){b=q;e=d}}const s=h.lane==='roam'?-2.2:0,off=p=>({x:p.x-p.dz*s,z:p.z+p.dx*s});walk(off(at(10)));for(let d=11;d<=e+3;d+=1)P.push(off(at(d)))}
   const Q=[];let left=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.hypot(b.x-a.x,b.z-a.z);if(n<.01)continue;for(let d=left;d<n;d+=.5)Q.push({x:a.x+(b.x-a.x)*d/n,z:a.z+(b.z-a.z)*d/n});left=(Math.ceil((n-left)/.5)*.5+left)-n}
   for(const q of Q)for(const t of TOWERS){const x=q.x-t.x,z=q.z-t.z,m=Math.hypot(x,z);if(m<2.9){const k=2.9/(m||1);q.x=t.x+(m?x*k:2.9);q.z=t.z+z*k}}o.push({h,p:Q})}return o}
 wayMarks(){this.way=[];const sh=new THREE.Shape();sh.moveTo(-.62,-.5);sh.lineTo(0,.12);sh.lineTo(.62,-.5);sh.lineTo(.62,-.02);sh.lineTo(0,.6);sh.lineTo(-.62,-.02);sh.closePath();const G=new THREE.ShapeGeometry(sh);G.rotateX(PI/2);for(const r of this.routes()){if(r.p.length<12)continue;const mine=r.h===this.me,n=Math.floor(r.p.length/(mine?5:8)),m=new THREE.InstancedMesh(G,new THREE.MeshBasicMaterial({color:WAYC[r.h.lane],transparent:true,opacity:0,depthWrite:false,side:2,toneMapped:false}),n);m.frustumCulled=false;m.renderOrder=3;this.scene.add(m);this.way.push({...r,m,n,mine})}this.wayT=0}
 wayTick(dt){if(!this.way)return;const t=this.wayT+=dt,me=this.me,O=wayO;let on=0;for(const w of this.way){const e=w.p[w.p.length-1],u=w.h;if(!w.end&&(Math.hypot(u.x-e.x,u.z-e.z)<7||t>(w.mine?34:20)))w.end=t;const a=Math.min(1,t*1.4)*(w.end?Math.max(0,1-(t-w.end)*1.2):1);w.a=a;w.m.visible=a>0;if(!a)continue;on=1;w.m.material.opacity=a*(w.mine?.92:.42);const L=w.p.length-1,st=L/w.n;for(let i=0;i<w.n;i++){const d=(i*st+t*(w.mine?9:6))%L,k=d|0,p=w.p[k],q=w.p[Math.min(L,k+2)],f=d-k,x=p.x+(w.p[k+1].x-p.x)*f,z=p.z+(w.p[k+1].z-p.z)*f,s=(w.mine?1.15:.72)*Math.min(1,d/3,(L-d)/3);O.position.set(x,Math.max(height(x,z),0)+.13,z);O.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);O.scale.setScalar(Math.max(.001,s));O.updateMatrix();w.m.setMatrixAt(i,O.matrix)}w.m.instanceMatrix.needsUpdate=true}
  if(!on){for(const w of this.way){this.scene.remove(w.m);w.m.material.dispose();w.m.dispose();w.m.geometry.dispose()}this.way=null}}
 goMark(p){this.aGo.position.set(p.x,.08,p.z);this.goA=1}
 ground(sx,sy,W,H){const v=V(sx/W*2-1,1-sy/H*2,.5).unproject(this.cam).sub(this.cam.position).normalize(),t=-this.cam.position.y/v.y;return{x:this.cam.position.x+v.x*t,z:this.cam.position.z+v.z*t}}
 pickHero(p){const me=this.me,s=this.sim,f=u=>u.kind==='hero'&&u.team!==me.team&&s.canHit(u)&&s.vis(u,me.team);return s.closest(p,1.5,f)||s.closest({x:p.x,z:p.z+1.6},1.3,f)}
 pick(p){return this.sim.closest({x:p.x,z:p.z},1.3,u=>u.team!==this.me.team&&this.sim.canHit(u)&&this.sim.vis(u,this.me.team))||this.sim.closest({x:p.x,z:p.z+1.6},1.1,u=>u.team!==this.me.team&&this.sim.canHit(u)&&this.sim.vis(u,this.me.team))}
 bars(g,W,H,dt){const dpr=this.dpr||1,u0=H/36;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const P=this._p||(this._p=V(0,0,0)),me=this.me,S=this.sim;const pr=(x,y,z)=>{P.set(x,y,z).project(this.cam);return[(P.x*.5+.5)*W,(.5-P.y*.5)*H]};g.textAlign='center';g.textBaseline='middle';
  const list=[...this.views.values()].filter(v=>!v.u.dead&&v.g.visible).sort((a,b)=>(a.u.kind==='hero')-(b.u.kind==='hero')||a.u.z-b.u.z);
  for(const v of list){const u=v.u;if(u.kind==='mon'&&u.hp>=u.mhp&&!u.boss||u.kind==='min'&&this.set.mhp===0)continue;let[x,y]=pr(u.rx,(v.wy||0)+v.y,u.rz);/* the bar of a building or a boss stays under the score while its foot is on screen */if((u.kind==='tower'||u.kind==='core'||u.boss)&&y<3.5*u0){const F=pr(u.rx,0,u.rz);if(F[1]>4*u0&&F[1]<H)y=3.5*u0}if(x<-90||x>W+90||y<-40||y>H+40)continue;const h=u.hp/u.mhp;
   if(u.kind==='hero'){const w=4.9*u0,hh=.62*u0,X=x-w/2+.5*u0,Y=y-hh,c=u===me?'#4be04f':u.team===me.team?'#3f9dff':TC.R;g.fillStyle='rgba(6,9,18,.85)';g.fillRect(X-1.5,Y-1.5,w+3,hh+(u.team===me.team?.32*u0:0)+3);v.lh=v.lh===undefined?h:v.lh+(h-v.lh)*Math.min(1,dt*4);if(v.lh>h){g.fillStyle='#fff3c4';g.fillRect(X,Y,w*v.lh,hh)}g.fillStyle=c;g.fillRect(X,Y,w*h,hh);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(X,Y,w*h,hh*.35);if(u.sh>0){g.fillStyle='rgba(235,245,255,.9)';const sw=Math.min(w,w*u.sh/u.mhp);g.fillRect(Math.min(X+w*h,X+w-sw),Y,sw,hh)}
     g.fillStyle='rgba(0,0,0,.65)';const st=u.mhp/500;for(let i=1;i<st;i++)g.fillRect(X+w*i/st,Y,1,hh*.65);if(u.team===me.team){g.fillStyle='#3f8dff';g.fillRect(X,Y+hh+1,w*u.mp/u.mmp,.22*u0)}
     g.beginPath();g.arc(X-.42*u0,Y+.4*u0,.72*u0,0,7);g.fillStyle='#0d1428';g.fill();g.lineWidth=.16*u0;g.strokeStyle='rgba(90,100,130,.9)';g.stroke();if(u.team===me.team){g.beginPath();g.arc(X-.42*u0,Y+.4*u0,.72*u0,-PI/2,-PI/2+2*PI*(u.lv>=15?1:u.xp/XPN(u.lv)));g.strokeStyle='#ffc93a';g.stroke()}else{g.strokeStyle=c;g.stroke()}g.fillStyle='#ffe9b0';g.font=`700 ${.86*u0}px Changa,sans-serif`;g.fillText(u.lv,X-.42*u0,Y+.45*u0);
     g.font=`600 ${.82*u0}px Changa,Tahoma,sans-serif`;g.lineWidth=.2*u0;g.strokeStyle='rgba(0,0,0,.8)';const nm=tr(u.name);if(this.set.nm!==0||u===me){g.strokeText(nm,x+.2*u0,Y-.75*u0);g.fillStyle=u===me?'#c8ffb8':u.team===me.team?'#cfe6ff':'#ffc9c2';g.fillText(nm,x+.2*u0,Y-.75*u0)}if(v.say&&v.say.a>this.time){const k=Math.min(1,(v.say.a-this.time)*3,(3.6-(v.say.a-this.time))*8),fs=.98*u0;g.save();g.globalAlpha=k;g.font=`700 ${fs}px Changa,Tahoma,sans-serif`;const tw=g.measureText(v.say.t).width+1.5*u0,by=Y-2.95*u0,bh=1.75*u0,bx=x+.2*u0;g.fillStyle='rgba(10,20,52,.94)';g.strokeStyle=u===me?'#8dff9a':'#7fc0ff';g.lineWidth=.12*u0;g.beginPath();g.roundRect(bx-tw/2,by-bh/2,tw,bh,.55*u0);g.fill();g.stroke();g.beginPath();g.moveTo(bx-.4*u0,by+bh/2-.5);g.lineTo(bx,by+bh/2+.5*u0);g.lineTo(bx+.4*u0,by+bh/2-.5);g.fill();g.fillStyle='#fff';g.fillText(v.say.t,bx,by+.06*u0);g.restore()}if(v.cc>0){g.fillStyle='#ffe04a';g.font=`${1.1*u0}px sans-serif`;for(let i=0;i<3;i++){const a=this.time*5+i*2.1;g.fillText('✦',x+Math.cos(a)*1.3*u0,Y+1.6*u0+Math.sin(a)*.4*u0)}}}
   else{const big=u.kind==='tower'||u.kind==='core'||u.boss||u.lord,w=(big?6.8:u.kind==='mon'?3.6:2.3)*u0,hh=(big?.95:.34)*u0;g.fillStyle='rgba(6,9,18,.8)';g.fillRect(x-w/2-1,y-1,w+2,hh+2);g.fillStyle=u.team==='N'?'#ffa62e':u.team===me.team?'#3f9dff':TC.R;if(big&&u.team!=='N'&&!S.canHit(u))g.fillStyle='#8b93a6';g.fillRect(x-w/2,y,w*h,hh);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-w/2,y,w*h,hh*.35);if(u.pl>0)for(let i=0;i<5;i++){const X=x-w/2+w*(.25+.15*i),on=i<u.pl;g.fillStyle='rgba(6,9,18,.9)';g.fillRect(X-.5,y,1.5,hh);g.fillStyle=on?'#ffd45e':'rgba(120,130,150,.6)';g.fillRect(X+.08*u0,y+hh+.14*u0,w*.15-.16*u0,.24*u0)}if(big){g.font=`700 ${.84*u0}px Changa,sans-serif`;g.lineWidth=.18*u0;g.strokeStyle='rgba(6,9,18,.85)';const t=String(Math.ceil(u.hp));g.strokeText(t,x,y+hh*.56);g.fillStyle='#fff';g.fillText(t,x,y+hh*.56)}}}
  if(this.note&&!me.dead){const[x,y]=pr(me.rx??me.x,4.6,me.rz??me.z),t=tr(this.note);g.font=`700 ${1.15*u0}px Changa,Tahoma,sans-serif`;g.lineWidth=.28*u0;g.lineJoin='round';g.strokeStyle='rgba(6,9,18,.9)';g.strokeText(t,x,y-2.2*u0);g.fillStyle=this.noteC;g.fillText(t,x,y-2.2*u0)}
  /* numbers snap out big, settle small beside the hero and stay there to be read, each in its own row */
  this.nums=this.nums.filter(n=>(n.a+=dt)<.85);for(const n of this.nums){const U=n.u,ox=U&&U.rx!==undefined&&!U.dead?U.rx:n.x,oz=U&&U.rz!==undefined&&!U.dead?U.rz:n.z;if(U){n.x=ox;n.z=oz}const[x,y]=pr(ox,n.y,oz),k=n.a/.85,e=1-(1-Math.min(1,n.a/.2))**3,s=(n.a<.06?.9+n.a/.06*.75:n.a<.2?1.65-(n.a-.06)/.14*.7:.95-.18*k)*n.s*1.22*u0,sd=n.side||0;const X=x+sd*(1.3+1.7*e)*u0,Y=y+(sd?(1.5+((n.row||0)-1)*1.1)*u0:0)-(.2+.5*e+.35*k)*u0;g.direction='ltr';g.globalAlpha=k>.65?1-(k-.65)/.35:1;g.font=`800 ${Math.round(s)}px Changa,sans-serif`;g.lineWidth=s*.17;g.lineJoin='round';g.strokeStyle='rgba(20,4,10,.9)';g.strokeText(n.t,X,Y);g.fillStyle=n.c;g.fillText(n.t,X,Y)}g.globalAlpha=1}
 destroy(){this.dead=1;for(const id of[...this.views.keys()])this.drop(id);this.scene.traverse(o=>{if(o.isSkinnedMesh)o.skeleton?.dispose();if(o.isMesh||o.isInstancedMesh){o.geometry?.dispose();const m=o.material;if(m&&!Object.values(mmat).includes(m))m.dispose?.()}});// shapes and pictures made for this match alone: nothing of a match stays on the graphics chip after it
  const drop=g=>g?.dispose?.();for(const k in mcache){for(const g of[].concat(mcache[k]))drop(g);delete mcache[k]}for(const k in this)if(this[k]?.isBufferGeometry)drop(this[k]);for(const k in this.fans||{})drop(this.fans[k]);for(const c of[this.fx])for(const k in c||{})if(c[k]?.isBufferGeometry)drop(c[k]);this.fx.g?.dispose();
  this.bm?.map.dispose();this.bm?.dispose();this.bm2?.dispose();this.glowT?.dispose();for(const t of this.world.own||[])t.dispose();this.r.renderLists.dispose();this.sun.shadow?.map?.dispose();for(const L of this.bat?.values()||[])for(const m of L)m.dispose()}
}
