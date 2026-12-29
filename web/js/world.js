// The arena: laid out from the painted map (1254 px square) and rebuilt in 3D.
import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {PK,GT,TR} from './assets.js';
import {V,M,surf,loft,strand,tube,gemGeo,ball,cyl,box,ring,lerp,clamp,smooth} from './kit.js';
export const S=130/1254,HALF=65,w=px=>(px-627)*S,px=x=>x/S+627,P=(x,y)=>({x:w(x),z:w(y)});
const PI=Math.PI;
export const CORE={B:P(160,1048),R:P(1094,166)},SPAWN={B:P(82,1140),R:P(1172,78)},BASE={B:P(143,1066),R:P(1108,140)};
export const LANES={ // blue → red, map pixels
 top:[[100,985],[110,350],[128,265],[165,200],[215,155],[290,126],[1010,106]].map(p=>P(...p)),
 mid:[[215,985],[1035,212]].map(p=>P(...p)),
 bot:[[244,1148],[964,1128],[1039,1099],[1089,1054],[1126,989],[1144,904],[1154,269]].map(p=>P(...p))};
export const RIVER=[[90,-120],[125,40],[185,200],[262,300],[370,385],[450,450],[560,520],[640,600],[720,680],[790,725],[880,785],[960,840],[1045,900],[1080,985],[1085,1060],[1160,1160],[1240,1260],[1330,1390]].map(p=>P(...p));
let LAY='full';const lanesOn=()=>LAY==='brawl'?['mid']:['top','mid','bot'];
const mir=L=>[...L,...L.map(l=>l.map(([x,y,...r])=>[1254-x,1254-y,...r]))];
/* worn earth in the open jungle: only colour, everything between the rocks can be walked on */
const TR0=mir([[[120,560],[255,525],[395,590],[470,640]],[[255,525],[262,400],[250,330],[160,300]],[[320,630],[395,760],[430,800]],[[255,650],[330,740],[290,850]],[[590,925],[480,870],[400,840]],[[590,925],[660,840],[640,745]],[[590,925],[540,1000],[420,1060]],[[640,1130],[668,1040],[757,1015],[840,1050]],[[668,1040],[590,925]]]).map(l=>l.map(p=>P(...p)));
/* the jungle: separate groups of rock on open ground. Each is a line of points with a half width in map pixels; the red half mirrors the blue one */
const ROCK=mir([[[200,322],[196,365],[212,398]],[[196,482],[200,545],[206,608]],[[325,563],[290,573],[264,612],[272,662],[304,688]],[[196,690],[206,730],[226,772]],[[442,652],[434,718]],[[318,792],[362,802]],[[312,468],[372,512]],
 [[498,838],[528,800],[572,780],[604,806]],[[438,886],[430,930],[462,944]],[[668,866],[648,912],[626,962],[584,984]],[[456,992],[468,1026]],[[520,1036],[566,1070],[616,1064]],[[706,1076],[772,1070]],[[712,992],[722,962],[760,950],[800,972]],[[864,1068],[912,1074],[944,1034],[908,1008]]]);
const RK0=[[20,20,20],[17,23,20],[11,13,12,14,11],[20,24,22],[24,25],[21,21],[14,14],[16,19,18,15],[23,22,16],[13,15,15,12],[17,18],[17,17,15],[13,13],[12,14,15,13],[18,16,18,16]],RKR=[...RK0,...RK0];
const ISLE=ROCK.map((l,i)=>({p:l.map(q=>P(...q)),r:RKR[i].map(v=>v*S)}));
/* low carved walls: the base gates, the stones by the river and the rings around the two lairs */
const arcP=(x,y,r,a,b,n=7)=>Array.from({length:n},(_,i)=>{const t=(a+(b-a)*i/(n-1))*PI/180;return[x+Math.cos(t)*r,y+Math.sin(t)*r]});
const CARVE=mir([[[172,846],[212,852],[250,876],[284,914]],[[344,984],[374,1014],[390,1048],[394,1086]],[[462,558],[490,580],[514,606],[530,640]],[[546,482],[574,494],[598,518],[614,552]],arcP(400,372,84,118,205,8),arcP(400,372,84,-136,-88,6)]).map(l=>l.map(q=>P(...q)));
/* tall grass: whoever stands in it is hidden from enemies outside it */
const BUSH0=mir([[[84,440,1.6,3]],[[316,248,2.6,1.9]],[[430,238,1.7,1.7]],[[262,436,2.6,1.7]],[[545,532,2.9,1.9]],[[234,640,1.5,2.1]],[[346,690,2.1,1.7]],[[404,610,1.7,1.7]],[[262,752,1.5,1.9]],[[486,905,1.7,2]],[[600,1022,2.4,1.5]],[[692,882,1.7,2.6]],[[826,1002,2,2.2]],[[750,1172,3,1.5]]]).map(([[x,y,a,b]])=>({...P(x,y),a,b}));
const BUSHB=[[330,960,2.3,2],[420,712,2.3,2.2],[505,798,2.4,2.2],[560,900,0,0],[745,398,2.4,2.2],[846,478,2.3,2.2],[905,240,2.3,2],[985,330,2.3,2]].filter(b=>b[2]).map(([x,y,a,b])=>({...P(x,y),a,b}));
let TRAILS=TR0;export let BUSH=BUSH0;
export const bushAt=(x,z)=>{for(let i=0;i<BUSH.length;i++){const b=BUSH[i];if(((x-b.x)/b.a)**2+((z-b.z)/b.b)**2<1)return i}return-1};
export const CAMPS=[['crystal','B',324,624],['treant','B',588,926],['toad','B',250,340],['wolf','B',252,524],['bird','B',757,1014],['golem','B',655,832],
 ['crystal','R',930,630],['treant','R',666,328],['toad','R',1004,914],['wolf','R',1002,730],['bird','R',497,240],['golem','R',599,422],['cobra','N',400,372],['dragon','N',854,882]].map(([k,t,x,y])=>({k,t,...P(x,y)}));
export const TOWERS=[];
const segD=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));return Math.hypot(a.x+dx*t-x,a.z+dz*t-z)};
export const lineD=(l,x,z)=>{let d=1e9;for(let i=0;i<l.length-1;i++)d=Math.min(d,segD(x,z,l[i],l[i+1]));return d};
export const laneD=(x,z)=>LAY==='brawl'?lineD(LANES.mid,x,z):Math.min(lineD(LANES.top,x,z),lineD(LANES.mid,x,z),lineD(LANES.bot,x,z));
export const laneLen=l=>{let s=0;for(let i=0;i<l.length-1;i++)s+=Math.hypot(l[i+1].x-l[i].x,l[i+1].z-l[i].z);return s};
export function along(l,d){for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],L=Math.hypot(b.x-a.x,b.z-a.z);if(d<=L||i===l.length-2){const t=d/L;return{x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),dx:(b.x-a.x)/L,dz:(b.z-a.z)/L}}d-=L}}
for(const k of['top','mid','bot']){const L=laneLen(LANES[k]),f=k==='mid'?[.06,.2,.335]:[.055,.24,.385];f.forEach((q,i)=>{for(const T of['B','R']){const p=along(LANES[k],T==='B'?q*L:L-q*L);TOWERS.push({t:T,lane:k,tier:2-i,x:p.x,z:p.z,nx:-p.dz,nz:p.dx})}})}
const baseD=(x,z)=>Math.min(Math.hypot(x-BASE.B.x,z-BASE.B.z),Math.hypot(x-BASE.R.x,z-BASE.R.z));
export const riverD=(x,z)=>lineD(RIVER,x,z);
/* three pools joined by narrow water; below zero is water */
const POOL=[[400,384,12],[627,627,9.4],[854,870,12]].map(([x,y,r])=>({...P(x,y),r})),smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return lerp(b,a,h)-k*h*(1-h)};
export const waterD=(x,z)=>{if(LAY==='brawl')return riverD(x,z)-RW(x,z);let d=lineD(POOL,x,z)-2.6;for(const p of POOL)d=smin(d,Math.hypot(x-p.x,(z-p.z)*1.06)-p.r,3);return d+wob(x,z)*.8};
const wob=(x,z)=>Math.sin(x*.55+z*.3)*.35+Math.sin(z*.9-x*.4)*.25;
const RW=(x,z)=>3.7+wob(x,z)+1.7*Math.max(0,1-Math.hypot(x-CAMPS[12].x,z-CAMPS[12].z)/9)+1.7*Math.max(0,1-Math.hypot(x-CAMPS[13].x,z-CAMPS[13].z)/9);
export function height(x,z){const r=waterD(x,z);if(r>1)return 0;if(LAY==='brawl')return -1.0*(1-smooth(-1.2,.6,r))*smooth(3.6,5,laneD(x,z));return -.62*(1-smooth(-2,.6,r))}
/* raised jungle walls: a distance field, positive inside the rock */
export const OBST=[];
const carveD=(x,z)=>{let d=1e9;for(const l of CARVE)d=Math.min(d,lineD(l,x,z));return d};
const isleD=(x,z)=>{let d=-1e9;for(const o of ISLE)for(let i=0;i<o.p.length-1;i++){const a=o.p[i],b=o.p[i+1],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));d=Math.max(d,lerp(o.r[i],o.r[i+1],t)-Math.hypot(a.x+dx*t-x,a.z+dz*t-z))}return d};
const openF=(x,z)=>{const n=.5*Math.sin(x*.7+z*.31)+.35*Math.sin(z*.93-x*.45+2)+.25*Math.sin(x*1.7-z*1.3);const out=Math.max(Math.abs(x),Math.abs(z))-61.6+n*.3,cn=(Math.abs(x+z)-101)*.707+n*.6;let d=isleD(x,z)+n*.3;d=Math.max(d,(x+z<0?1:-1)*(x+z<0?cn:-cn),out);return Math.min(d,baseD(x,z)-12.6,laneD(x,z)-4.2)};
const wallF=(x,z)=>{if(LAY!=='brawl')return openF(x,z);const n=.5*Math.sin(x*.7+z*.31)+.35*Math.sin(z*.93-x*.45+2)+.25*Math.sin(x*1.7-z*1.3);const out=Math.max(Math.abs(x),Math.abs(z))-61.6+n*.35;let d=laneD(x,z)-(LAY==='brawl'?8.2:5.5)+n*.45;if(LAY==='brawl'){for(const b of BUSH){const k=Math.hypot((x-b.x)/b.a,(z-b.z)/b.b);d=Math.min(d,(k-1.12)*Math.min(b.a,b.b))}const rr=riverD(x,z)-RW(x,z)-1.2+n*.3;d=Math.min(d,Math.max(rr,laneD(x,z)-13));d=Math.max(d,out);return Math.min(d,baseD(x,z)-12.9,laneD(x,z)-4.4)}for(const t of TRAILS)d=Math.min(d,lineD(t,x,z)-2.75+n*.3);d=Math.min(d,riverD(x,z)-RW(x,z)-1.5+n*.3);for(const c of CAMPS)d=Math.min(d,Math.hypot(c.x-x,c.z-z)-(c.t==='N'?6.4:5)+n*.3);
  for(const b of BUSH){const k=Math.hypot((x-b.x)/b.a,(z-b.z)/b.b);d=Math.min(d,(k-1.12)*Math.min(b.a,b.b))}d=Math.max(d,out);return Math.min(d,baseD(x,z)-12.6,riverD(x,z)-RW(x,z)-.6,laneD(x,z)-4.4)};
const FS=.75,FN=228,FO=-FS*FN/2,FD=new Float32Array((FN+1)**2);
const FV=new Float32Array((FN+1)**2);
function buildField(){for(let j=0;j<=FN;j++)for(let i=0;i<=FN;i++)FD[j*(FN+1)+i]=wallF(FO+i*FS,FO+j*FS);
 // crumbs of rock too small to read as a wall are cleared
 const S=FN+1,seen=new Uint8Array(S*S);for(let q=0;q<S*S;q++){if(seen[q]||FD[q]<=0)continue;const st=[q],c=[];seen[q]=1;let mx=0;while(st.length){const a=st.pop();c.push(a);mx=Math.max(mx,FD[a]);const x=a%S;for(const b of[x?a-1:-1,x<S-1?a+1:-1,a-S,a+S])if(b>=0&&b<S*S&&!seen[b]&&FD[b]>0){seen[b]=1;st.push(b)}}if(c.length<(LAY==='brawl'?14:5)||mx<(LAY==='brawl'?.8:.3))for(const a of c)FD[a]=-.35}
 FV.set(FD);if(LAY!=='brawl')for(let j=0;j<=FN;j++)for(let i=0;i<=FN;i++){const k=j*S+i;FD[k]=Math.max(FD[k],1.05-carveD(FO+i*FS,FO+j*FS))}}
buildField();
/* full map or the single-lane brawl map */
export function setLayout(k){if(k===LAY)return;LAY=k;TRAILS=k==='brawl'?[]:TR0;BUSH=k==='brawl'?BUSHB:BUSH0;buildField()}
const samp=(FD,x,z)=>{const u=clamp((x-FO)/FS,0,FN-.001),v=clamp((z-FO)/FS,0,FN-.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*(FN+1)+i;return(FD[o]*(1-a)+FD[o+1]*a)*(1-b)+(FD[o+FN+1]*(1-a)+FD[o+FN+2]*a)*b};
export const wallD=(x,z)=>samp(FD,x,z);
/* a tower stands in the middle of its road, with the same room to pass on both sides */
for(const t of TOWERS){const room=s=>{let r=0;while(r<8.6&&Math.max(Math.abs(t.x+t.nx*s*r),Math.abs(t.z+t.nz*s*r))<60.6&&wallD(t.x+t.nx*s*r,t.z+t.nz*s*r)<0)r+=.1;return r};const k=clamp((room(1)-room(-1))/2,-1.6,1.6);t.x+=t.nx*k;t.z+=t.nz*k}
/* rock that is drawn as rock, without the carved walls */
const rockD=(x,z)=>samp(FV,x,z);
/* pushes a point out of the rock, keeping r away from the edge */
export function outWall(p,r){for(let k=0;k<3;k++){const d=wallD(p.x,p.z)+r;if(d<=0)return p;const e=.4,gx=wallD(p.x+e,p.z)-wallD(p.x-e,p.z),gz=wallD(p.x,p.z+e)-wallD(p.x,p.z-e),l=Math.hypot(gx,gz);if(l<1e-4)return p;p.x-=gx/l*Math.min(d,1.5);p.z-=gz/l*Math.min(d,1.5)}return p}

function canvasTex(n,fn){const c=document.createElement('canvas');c.width=c.height=n;fn(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=6;return t}
let seed=7;export const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
function maskTex(){const N=512,SP=200,d=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*SP,z=((j+.5)/N-.5)*SP,o=(j*N+i)*4;
  const e=v=>clamp((v+4)/16)*255;const lm=lineD(LANES.mid,x,z),ls=LAY==='brawl'?99:Math.min(lineD(LANES.top,x,z),lineD(LANES.bot,x,z));let tr=1e9;for(const t of TRAILS)tr=Math.min(tr,lineD(t,x,z));if(LAY!=='brawl')for(const c of CAMPS)if(c.t!=='N')tr=Math.min(tr,Math.hypot(c.x-x,c.z-z)-2.8);
  d[o]=e(Math.min(lm,ls)-3.45);d[o+1]=e(waterD(x,z));d[o+2]=e(tr-.7);d[o+3]=clamp(-wallD(x,z)/6)*255}
  const t=new THREE.DataTexture(d,N,N);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

/* painted sprite standing in the 3D world, always parallel to the camera; base = share of the picture below the ground point */

const vc=(g,fn)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const p=g.attributes.position,q=g.attributes.normal,c=new Float32Array(p.count*3),C=new THREE.Color();for(let i=0;i<p.count;i++){fn(C,p.getX(i),p.getY(i),p.getZ(i),q.getY(i));C.toArray(c,i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
const col=(g,c)=>vc(g,C=>C.set(c));
const A=(g,m)=>{g.applyMatrix4(m);return g};
const STONE='#d8d0bf',STN2='#b9b09c',GOLD='#d9a648';
function pillar(h,r,broken){const a=[col(A(box(r*3,.35,r*3),M(0,.17,0)),STN2),col(A(cyl(r*.95,r*1.1,h,12),M(0,h/2+.3,0)),STONE)];if(!broken)a.push(col(A(box(r*2.8,.3,r*2.8),M(0,h+.4,0)),STONE),col(A(ring(r*1.12,.07,14),M(0,h*.9,0,PI/2)),GOLD));return mergeGeometries(a)}
function arch(R,h){const a=[pillar(h,.42),pillar(h,.42)];a[0].translate(-R,0,0);a[1].translate(R,0,0);const g=new THREE.TorusGeometry(R,.46,6,16,PI);g.scale(1,.8,1.2);g.translate(0,h+.5,0);a.push(col(g,STONE));for(let i=0;i<6;i++){const t=rnd()*PI;a.push(col(A(ball(.4+rnd()*.25,1.2,.7,1,6),M(Math.cos(t)*R,h+.6+Math.sin(t)*R*.8+.35,.2)),i%2?'#4f8a2c':'#6fa534'))}return mergeGeometries(a)}

function stoneMat(U){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:0,envMapIntensity:1.1});m.onBeforeCompile=s=>{s.uniforms.uStone=U.uStone;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN2;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vN2=normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN2;uniform sampler2D uStone;').replace('#include <color_fragment>',`#include <color_fragment>
float au=smoothstep(.55,.75,(vColor.r-vColor.b)/max(vColor.r,.01))*step(vColor.g,vColor.r)*smoothstep(.25,.35,vColor.g/max(vColor.r,.01));vec3 an=abs(vN2);vec2 tu=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);float tl=dot(texture2D(uStone,tu/4.5).rgb,vec3(.33));diffuseColor.rgb*=mix(.16+tl*1.3,1.1,au);diffuseColor.rgb*=mix(.55,1.05,smoothstep(-.1,1.6,vW.y));`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.34,au);').replace('#include <metalnessmap_fragment>','float metalnessFactor=au*.7;')};return m}
const c3=(a,b,c)=>new THREE.Vector3(a,b,c);
/* tint to (rgb) by amount, ground light, water, trees, sun, sky */
export const THEME={
 forest:{g:[1,1,1,0],d:[1,1,1,0],s:[1,1,1],w1:[1,1,1],tr:[1,1,1,0],cl:'#f4f2ea',sun:['#fff0d2',2.6],hem:['#cfe4ff','#5d6b3e',1.2],bg:'#0e2a22',spr:[1,1,1]},
 desert:{g:[2.6,1.75,.92,.86],d:[1.5,1.12,.72,.55],s:[1.16,1.02,.82],w1:[.75,1.25,1.1],tr:[1.55,1.45,.5,.55],cl:'#ffdfae',sun:['#ffe2ae',3.1],hem:['#ffe9c4','#a87d4a',1.25],bg:'#3a2612',spr:[1.04,1,.93]},
 ice:{g:[3.5,3.85,4.3,.93],d:[1.7,1.95,2.3,.75],s:[1.0,1.08,1.2],w1:[1.25,1.35,1.5],tr:[2.1,2.35,2.6,.72],cl:'#e2eefc',sun:['#eaf2ff',2.3],hem:['#dcebff','#8ea6c4',1.35],bg:'#1a2c44',spr:[.97,1,1.05]},
 night:{g:[.5,.78,1.25,.5],d:[.62,.62,.95,.45],s:[.6,.68,.98],w1:[.55,.6,1.25],tr:[.42,.72,1.2,.55],cl:'#8f9fcf',sun:['#a9c2ff',1.75],hem:['#7f9cff','#2c3358',1.15],bg:'#070b20',spr:[.8,.86,1.08]}};
export const this_n={};
/* one large mesh cut into squares that share its points: only the squares on screen are drawn */
function tiles(scene,mesh,cell,pick){const g=mesh.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,by=new Map();for(let i=0;i<n;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2,k=Math.floor((P.getX(a)+P.getX(b)+P.getX(c))/3/cell+.5)+'_'+Math.floor((P.getZ(a)+P.getZ(b)+P.getZ(c))/3/cell+.5);let L=by.get(k);if(!L)by.set(k,L=[]);L.push(a,b,c)}
 for(const L of by.values()){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(P.count>65535?new THREE.Uint32BufferAttribute(L,1):new THREE.Uint16BufferAttribute(L,1));const bx=new THREE.Box3(),v=new THREE.Vector3();for(const i of L)bx.expandByPoint(v.fromBufferAttribute(P,i));q.boundingBox=bx;q.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(q,pick?pick(bx):mesh.material);m.castShadow=mesh.castShadow;m.receiveShadow=mesh.receiveShadow;m.renderOrder=mesh.renderOrder;scene.add(m)}}
export function buildWorld(scene,q={}){
  seed=7;const TH=THEME[q.theme]||THEME.forest,v4=a=>new THREE.Vector4(...a);const U={uGT:{value:v4(TH.g)},uDT:{value:v4(TH.d)},uST:{value:c3(...TH.s)},uWT:{value:c3(...TH.w1)},uTT:{value:v4(TH.tr)},uT:{value:0},uMask:{value:maskTex()},uGrass:{value:GT.grass},uStone:{value:GT.stone},uDirt:{value:GT.dirt},uHero:{value:new THREE.Vector3(0,0,1e3)},uB:{value:new THREE.Vector4(BASE.B.x,BASE.B.z,BASE.R.x,BASE.R.z)},uOp:{value:LAY==='brawl'?0:1}};const OPN=LAY!=='brawl';
  const own2=[];const g=new THREE.PlaneGeometry(200,200,q.low?160:240,q.low?160:240);g.rotateX(-PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));g.computeVertexNormals()}
  const gm=new THREE.MeshLambertMaterial({color:'#fff',depthWrite:false});
  /* the ground is worked out once, into one soft picture, and only read from it while playing: the phone used to do all of this for every dot of every frame. The bases keep the full drawing, their fine gold lines need it */
  const GA=`uniform sampler2D uMask,uGrass,uStone,uDirt;uniform vec4 uGT,uDT;uniform vec3 uST;vec3 tn(vec3 c,vec4 t){return mix(c,(dot(c,vec3(.25,.6,.15))*.75+.018)*t.rgb,t.a);}uniform vec4 uB;uniform float uT,uOp;
float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 toL(vec3 c){return pow(c,vec3(2.2));}`,GB=`
vec4 k=texture2D(uMask,p/200.+.5);float n=vn(p*1.7)*.6+vn(p*4.3)*.4;
float ld=k.r*16.-4.,rd=k.g*16.-4.+(n-.5)*.7,td=k.b*16.-4.+(n-.5)*1.5;bool mid=abs(p.x+p.y)<11.5&&max(abs(p.x),abs(p.y))<46.;float wd=k.a*6.;
float bd=min(distance(p,uB.xy),distance(p,uB.zw));
float big=vn(p*.13)*.6+vn(p*.31+7.)*.4;vec2 rp=mat2(.8,.6,-.6,.8)*p;
vec3 g1=texture2D(uGrass,p/7.5,3.2).rgb,g2=texture2D(uGrass,rp/11.+.37,3.2).rgb;vec3 gr=mix(g1,g2,smoothstep(.35,.65,vn(p*.45+3.)));
gr=pow(gr,vec3(.8))*vec3(1.75,1.42,1.05);gr*=mix(.86,1.12,big);gr=mix(gr,gr*vec3(.62,.95,1.1),smoothstep(.62,.3,big)*.5);gr=mix(gr,gr*vec3(1.35,1.14,.8),smoothstep(.6,.88,vn(p*.21+9.))*.4);
vec3 dt=mix(texture2D(uDirt,p/8.,2.6).rgb,texture2D(uDirt,rp/12.+.2,2.6).rgb,.45);dt=mix(vec3(dot(dt,vec3(.4,.45,.15))),dt,.62)*vec3(1.42,1.36,1.22);dt*=mix(.8,1.18,vn(p*.4+5.));dt=tn(dt,uDT);gr=tn(gr,uGT);
gr=mix(gr,dt,(1.-smoothstep(-.7,1.15,td))*.93);
gr=mix(gr,dt*vec3(.72,.76,.72),1.-smoothstep(.15,1.2,rd));
gr=mix(gr,toL(vec3(.12,.36,.40))*mix(.6,1.35,vn(p*1.1)),1.-smoothstep(-1.6,-.1,rd));
float ed=ld+(n-.5)*.34;gr*=mix(.6,1.,smoothstep(0.,1.3,ed));
vec2 s=p;if(mid&&ld<1.)s=mat2(.7276,.686,-.686,.7276)*p;else if(abs(p.x)>50.&&abs(p.y)<49.5)s=p.yx;
vec3 st=texture2D(uStone,s/7.2).rgb;float sl=dot(st,vec3(.33));st=mix(vec3(sl),st,1.-.75*smoothstep(1.7,2.6,st.r/max(st.b,.02)));st=mix(st,vec3(dot(st,vec3(.3,.5,.2)))*vec3(1.1,1.0,.86),.45)*1.42;
st*=mix(.82,1.14,vn(p*.4))*mix(.9,1.08,vn(p*2.1));st=mix(st,dt*1.1,smoothstep(.6,.9,vn(p*.7+20.))*.4);
st=mix(st,gr*1.15,smoothstep(.55,.8,vn(p*2.3+4.))*smoothstep(-1.7,-.05,ed)*.9);
st*=uST;float cb=smoothstep(-.78,-.7,ed)*smoothstep(-.02,-.12,ed);vec3 kb=toL(vec3(.80,.75,.66))*mix(.75,1.15,vn(p*3.))*mix(.55,1.,smoothstep(.0,.07,abs(fract((s.x)*.55)-.5)));st=mix(st,kb*uST,cb*.8);
st*=1.-.4*smoothstep(.1,.02,abs(ed+.8));
vec3 c;if(uOp<.5)c=mix(st,gr,smoothstep(-.1,.08,ed));else{
 /* open map: lanes of trodden earth with grass creeping in from the sides, and slabs near the gates */
 float w1=vn(p*.9+11.),lw=1.-smoothstep(-1.9,1.5,ld+(w1-.5)*2.6);vec3 er=dt*vec3(1.16,1.13,1.);er=mix(er,vec3(dot(er,vec3(.33)))*vec3(1.1,1.08,.95),.45);er=mix(er,gr*1.1,smoothstep(.6,.85,n)*.5);
 gr*=1.16;c=mix(gr,er,lw*.82*smoothstep(-.2,1.1,rd));c=mix(c,gr,1.-smoothstep(-.2,1.,rd));float cl=dot(c,vec3(.25,.6,.15));c=mix(vec3(cl)*vec3(1.02,1.03,.92),c,.72)*1.16;}
c*=mix(.46,1.,smoothstep(-.1,1.7,wd+(n-.5)*.5));
if(uOp>.5){ // the wide floor of the bases: smooth slabs cut by ripples, worn away at its edge
 vec2 bc=distance(p,uB.xy)<distance(p,uB.zw)?uB.xy:uB.zw;float e1=bd+(vn(p*.35)-.5)*5.+(n-.5)*1.4,fl=1.-smoothstep(18.6,20.6,e1);if(fl>.0){
 vec3 f=texture2D(uStone,p/13.).rgb;f=mix(vec3(dot(f,vec3(.33))),f,.45)*vec3(1.2,1.22,1.18);f=mix(f,vec3(dot(f,vec3(.33))),.3)*mix(.85,1.12,vn(p*.3+2.));
 float wv=bd+sin(atan(p.y-bc.y,p.x-bc.x)*3.+bd*.35)*.7*smoothstep(9.,14.,bd);float rp1=abs(fract(wv/2.6)-.5)*2.6;f*=1.-.42*smoothstep(.16,.05,rp1)*smoothstep(10.6,12.,bd);f*=1.+.25*smoothstep(.32,.2,rp1)*smoothstep(.1,.2,rp1)*smoothstep(10.6,12.,bd);
 vec3 tc=distance(p,uB.xy)<distance(p,uB.zw)?vec3(.72,.95,1.25):vec3(1.25,.85,.78);f*=mix(vec3(1.),tc,.55);c=mix(c,f*uST,fl*.93);}}
if(bd<11.5){vec2 bc=distance(p,uB.xy)<12.?uB.xy:uB.zw;float a=atan(p.y-bc.y,p.x-bc.x);vec2 pu=bd<6.6?vec2(a*3.1831*1.0,bd)/8.5*1.0:vec2(a*6.3662*1.0,bd)/8.5;pu.x=a/6.28318*(bd<6.6?3.:6.);vec3 f=textureGrad(uStone,pu,dFdx(p)/8.5,dFdy(p)/8.5).rgb;f=mix(vec3(dot(f,vec3(.33))),f,.4)*vec3(1.42,1.36,1.26);f*=mix(.85,1.1,vn(p*.5));if(bd<2.4)f=texture2D(uStone,p/8.5+.13).rgb*1.2;
 vec3 go=toL(vec3(.93,.72,.36))*mix(.7,1.25,vn(p*3.));float r=smoothstep(.12,.07,abs(bd-6.5))+smoothstep(.07,.03,abs(bd-6.85))+smoothstep(.12,.07,abs(bd-10.6))+smoothstep(.1,.05,abs(bd-2.4));f*=mix(1.,.8,step(6.9,bd)*step(bd,10.4));f*=1.-.35*(smoothstep(.35,.1,abs(bd-6.7))+smoothstep(.3,.1,abs(bd-10.6)));
 float q8=abs(fract(a*1.27324+.5)-.5)/1.27324*bd;r+=smoothstep((9.9-bd)*.16,(9.9-bd)*.16-.05,q8)*step(7.3,bd)*step(bd,9.9);f=mix(f,go,clamp(r,0.,1.)*.9);f*=uST;c=mix(f,c,smoothstep(10.75,10.95,bd));}
float edge=max(max(abs(p.x),abs(p.y)),(abs(p.x+p.y)-101.)*.707+61.5);if(uOp<.5)c*=mix(1.,.34,smoothstep(63.,84.,edge));else{float o=smoothstep(63.,72.,edge);c=mix(c,mix(vec3(.012,.05,.16),vec3(.15,.012,.02),smoothstep(-26.,26.,p.x-p.y))*(.6+n*.6),o*.94);}
`;
  const vs=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;')};
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);vs(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;'+GA).replace('#include <map_fragment>','vec2 p=vW.xz;'+GB+'diffuseColor.rgb=c;')};
  let gFar=gm,paint=null;if(q.r){const n=q.low?1024:2048,rt=new THREE.WebGLRenderTarget(n,n,{depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter});rt.texture.anisotropy=4;
   paint=()=>{const m=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 vP;void main(){vP=position.xy*76.;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'#include <common>\nvarying vec2 vP;'+GA+'void main(){vec2 p=vP;'+GB+'gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}'}),qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),sc=new THREE.Scene(),cm=new THREE.Camera(),was=q.r.getRenderTarget(),sh=q.r.shadowMap.autoUpdate;qd.frustumCulled=false;sc.add(qd);q.r.setRenderTarget(rt);q.r.render(sc,cm);q.r.setRenderTarget(was);qd.geometry.dispose();m.dispose()};
   gFar=new THREE.MeshLambertMaterial({color:'#fff',depthWrite:false});gFar.onBeforeCompile=s=>{s.uniforms.uBk={value:rt.texture};s.uniforms.uGrass=U.uGrass;vs(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D uBk,uGrass;').replace('#include <map_fragment>','vec3 c=texture2D(uBk,vW.xz/152.+.5).rgb;c*=c;float e=dot(texture2D(uGrass,vW.xz/5.5).rgb,vec3(.33)),e0=dot(texture2D(uGrass,vW.xz/5.5,9.).rgb,vec3(.33));c*=1.+clamp(e/max(e0,.01)-1.,-.8,.8)*.2;diffuseColor.rgb=c;')};gFar.customProgramCacheKey=()=>'gfar';own2.push(rt);paint()}
  const ground=new THREE.Mesh(g,gm);ground.receiveShadow=true;ground.renderOrder=-10;tiles(scene,ground,34,b=>gFar===gm||['B','R'].some(t=>Math.hypot(BASE[t].x-clamp(BASE[t].x,b.min.x,b.max.x),BASE[t].z-clamp(BASE[t].z,b.min.z,b.max.z))<13)?gm:gFar);
  // water
  const wm=new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:'varying vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}',
   fragmentShader:`varying vec3 vW;uniform sampler2D uMask;uniform float uT,uOp;uniform vec3 uWT;
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float cell(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+.45*sin(uT*.9+6.28*h2(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){vec2 p=vW.xz;vec4 k=texture2D(uMask,p/200.+.5);float ld=k.r*16.-4.,rd=k.g*16.-4.;if((ld<.45&&uOp<.5)||rd>.35)discard;
vec2 q=p+vec2(-uT*.35,-uT*.3);float c=1.-smoothstep(.0,.14,cell(q*.42));
vec3 col=mix(vec3(.012,.17,.27),vec3(.05,.42,.47),smoothstep(-3.6,-.2,rd));float wv=sin(p.x*.5+p.y*.3-uT*.6)*.5+.5;col*=mix(.8,1.2,wv);col+=vec3(.35,.8,.85)*c*.07;col=mix(vec3(dot(col,vec3(.33))),col,.8);
float fo=smoothstep(-.75,.1,rd+.25*sin(uT*1.4+p.x*1.3+p.y));col=mix(col,vec3(.85,.98,.97),fo*.55);
col*=uWT;
gl_FragColor=vec4(col,mix(.86,.7,fo)*smoothstep(.35,.1,rd));
#include <colorspace_fragment>
}`});
  const wg=new THREE.PlaneGeometry(170,170);wg.rotateX(-PI/2);const water=new THREE.Mesh(wg,wm);water.position.y=-.34;water.renderOrder=-9;scene.add(water);
  // instanced nature, split into tiles so only what the camera sees is drawn
  const chunks=[];const inst=(geo,list,mat,sh=true,cell=15)=>{const by={};for(const l of list)(by[Math.floor(l.x/cell)+'_'+Math.floor(l.z/cell)]||=[]).push(l);const o=new THREE.Object3D(),c=new THREE.Color();for(const q in by){const L=by[q],m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((l,i)=>{o.position.set(l.x,l.y??0,l.z);o.rotation.set(l.rx||0,l.a??rnd()*6.28,l.rz||0);const s=l.s;Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,l.c?.isColor?c.copy(l.c):c.set(l.c||'#fff'))});m.castShadow=sh&&!q0.low;m.receiveShadow=!q0.low;m.computeBoundingSphere();scene.add(m);chunks.push(m)}};const q0=q;
  /* leaves and rocks in front of the player's hero turn see-through */
  const nat=(o,fade,wind)=>{const m=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.8,...o});m.onBeforeCompile=s=>{s.uniforms.uHero=U.uHero;s.uniforms.uT=U.uT;s.uniforms.uTT=U.uTT;if(o.map&&TH.tr[3])s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uTT;').replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.25,.6,.15)),gg=smoothstep(.0,.03,diffuseColor.g-diffuseColor.b*1.25);diffuseColor.rgb=mix(diffuseColor.rgb,(l*1.5+.03)*uTT.rgb*.6,uTT.a*gg);}');if(wind)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>',`#include <begin_vertex>
vec3 wp0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;transformed.xz+=vec2(sin(uT*1.7+wp0.x*.9+wp0.z*.6),cos(uT*1.3+wp0.z*.8))*${wind}*position.y*position.y;`);
   if(fade)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uHero;').replace('#include <map_fragment>',`#include <map_fragment>
{vec3 vp=-vViewPosition;vec2 a=vp.xy/-vp.z,b=uHero.xy/-uHero.z;float d=length((a-b)*vec2(.85,1.))*-uHero.z;if(vp.z>uHero.z+.6){float k=smoothstep(${fade}.,${fade}.*.55,d)*.82;vec2 q=mod(gl_FragCoord.xy,4.);float t=mod(q.x*5.+q.y*3.+floor(q.y)*2.,16.)/16.;if(t<k)discard;}}`)};m.customProgramCacheKey=()=>'nat'+(fade||0)+(wind||0)+(o.map?1:0)+(TH.tr[3]?1:0);return m};
  // walls: top plate cut along the field, with a bevelled rock face under its rim
  const WH=(x,z)=>(OPN?1.25:1.75)+.35*Math.sin(x*.21+z*.13)+.3*Math.sin(z*.27-x*.11+1)+.55*clamp((rockD(x,z)-2)/4);
  {const C=q.low?1.1:.85,n=Math.ceil(168/C),pos=[],uv=[],cl=[],E=[];const val=new Float32Array((n+1)**2);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++)val[j*(n+1)+i]=rockD(-84+i*C,-84+j*C);const col=new THREE.Color();
   const put=(x,y,z,k)=>{pos.push(x,y,z);cl.push(k,k,k)};
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]].map(([a,b])=>({x:-84+a*C,z:-84+b*C,v:val[b*(n+1)+a]}));if(q.every(p=>p.v<=0))continue;const o=[];let e=[];for(let k=0;k<4;k++){const a=q[k],b=q[(k+1)%4];if(a.v>0)o.push(a);if(a.v>0!==b.v>0){const t=a.v/(a.v-b.v),r={x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),v:0};o.push(r);e.push([r,a.v>0])}}
    for(let k=1;k<o.length-1;k++)for(const r of[o[0],o[k],o[k+1]]){const d=rockD(r.x,r.z);put(r.x,WH(r.x,r.z)-.5*(1-clamp(d/.9))**2,r.z,lerp(.8,1,clamp(d/2)))}
    if(e.length>=2){const a=e.find(q=>q[1])[0],b=e.find(q=>!q[1])[0];E.push([a,b])}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));
   const m0=mergeVertices(g,.01);m0.computeVertexNormals();
   const topM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.6});topM.onBeforeCompile=s=>{s.uniforms.uGrass=U.uGrass;s.uniforms.uGT=U.uGT;s.uniforms.uOp=U.uOp;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D uGrass;uniform vec4 uGT;uniform float uOp;').replace('#include <map_fragment>',`vec3 g=pow(texture2D(uGrass,vW.xz/7.).rgb,vec3(.8));g=mix(g,pow(texture2D(uGrass,vW.zx/12.+.3).rgb,vec3(.8)),.4);float nn=sin(vW.x*.33+sin(vW.z*.21)*2.)*.5+.5;g*=mix(vec3(1.05,1.1,.95),vec3(1.65,1.4,.95),nn);g=mix(g,(dot(g,vec3(.25,.6,.15))*.75+.018)*uGT.rgb,uGT.a);if(uOp>.5){float ee=max(max(abs(vW.x),abs(vW.z)),(abs(vW.x+vW.z)-101.)*.707+61.5);g=mix(g,mix(vec3(.02,.07,.2),vec3(.2,.02,.03),smoothstep(-26.,26.,vW.x-vW.z))*(.45+dot(g,vec3(1.2))),smoothstep(62.2,68.,ee)*.92);}g=mix(vec3(dot(g,vec3(.25,.6,.15))),g,.7)*.93;diffuseColor.rgb*=g;`)};
   const top=new THREE.Mesh(m0,topM);top.receiveShadow=!q.low;scene.add(top);
   // rock face
   const sp=[],sc=[],rk=[];const at=(p,r,nx,nz)=>{const h=WH(p.x,p.z)-.5,w=.5+.5*Math.sin(p.x*2.1+p.z*1.7);const L=[[.2,-.1],[.1+.14*w,h*.35],[-.05+.18*w,h*.72],[.1,h]][r];return[p.x+nx*L[0],L[1],p.z+nz*L[0]]};const nm=p=>{const e=.5,gx=rockD(p.x+e,p.z)-rockD(p.x-e,p.z),gz=rockD(p.x,p.z+e)-rockD(p.x,p.z-e),l=Math.hypot(gx,gz)||1;return[-gx/l,-gz/l]};
   for(const[a,b]of E){const na=nm(a),nb=nm(b);for(let r=0;r<3;r++){const A0=at(a,r,...na),B0=at(b,r,...nb),A1=at(a,r+1,...na),B1=at(b,r+1,...nb);const k=[.5,.72,.95,1.1];for(const[v,t]of[[A0,r],[B1,r+1],[B0,r],[A0,r],[A1,r+1],[B1,r+1]]){sp.push(...v);sc.push(k[t]*.2,k[t]*.195,k[t]*.165)}}}
   const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));sg.computeVertexNormals();const sm=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:2}));sm.receiveShadow=!q.low;scene.add(sm);
   // sculpted cliff blocks along the rim
   const CL=[],used=new Set(),B=PK.cliff,bw=1.9;const key=(x,z)=>Math.round(x/1.0)+'_'+Math.round(z/1.0);const grid={};for(const[a,b]of E){const x=(a.x+b.x)/2,z=(a.z+b.z)/2;if(Math.max(Math.abs(x),Math.abs(z))>66)continue;const kx=Math.floor(x/2),kz=Math.floor(z/2);let ok=true;for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1&&ok;j++)for(const o of grid[(kx+i)+'_'+(kz+j)]||[])if(Math.hypot(o[0]-x,o[1]-z)<bw){ok=false;break}if(!ok)continue;(grid[kx+'_'+kz]||=[]).push([x,z]);const[nx,nz]=nm({x,z}),h=WH(x,z);const sy=(h+.22)/.71*(.92+rnd()*.16),sw=2.5+rnd()*.5;const f=rnd()<.5?PI:0;
     CL.push({x:x-nx*.5,z:z-nz*.5,y:sy*.36-.12,a:Math.atan2(nx,nz)+PI/2+f+(rnd()-.5)*.35,s:[sw*.95,sy,sw],c:new THREE.Color().setHSL(.12+rnd()*.12,.12,.8+rnd()*.2)})}
   const c0=chunks.length;inst(B.geo[q.low?1:0],CL,nat({map:B.tex,side:2,color:TH.cl}));
   /* the shadow of a cliff needs half its triangles: same points, shorter list */
   if(!q.low){const I0=B.geo[0].index,I1=B.geo[1].index;for(let i=c0;i<chunks.length;i++){const m=chunks[i];m.onBeforeShadow=()=>{m.geometry.index=I1};m.onAfterShadow=()=>{m.geometry.index=I0}}}
   this_n.cliffs=CL.length}
  // trees on the high ground; none where their crown would hang over a path behind them
  const TT=[],GR=[],FL=[],SH=[];const far=(L,x,z,d)=>!L.some(o=>Math.abs(o.x-x)<d&&Math.abs(o.z-z)<d&&Math.hypot(o.x-x,o.z-z)<d);
  if(OPN){ // blossoming trees on the rocks and along the edge, coloured by whose woods they stand in
   const tint=(x,z)=>{const side=x-z;if(Math.abs(x)<61&&Math.abs(z)<61){const warm=side*(x+z<0?-1:1)>0?0:0;void warm;const u=rnd(),q=(x+z)<0?side<0:side<0;const o=(z>-x)?side<0:side>0;return u<.62?(o?new THREE.Color(1.9,.86,.3):new THREE.Color(1.75,.8,1.6)):new THREE.Color(.95,1.02,1);}return rnd()<.3?(side<0?new THREE.Color(1.5,.75,1.75):new THREE.Color(1.95,.7,.75)):side<0?new THREE.Color(.42,.75,1.15):new THREE.Color(1.1,.5,.62)};
   for(const o of ISLE)for(let i=0;i<o.p.length;i++){if(rnd()<.45)continue;const x=o.p[i].x+(rnd()-.5)*.8,z=o.p[i].z+(rnd()-.5)*.8;if(rockD(x,z)<.5||!far(TT,x,z,3.4))continue;const s=3.7+rnd()*1.3;TT.push({x,z,y:WH(x,z)+s*.5-.1,s,c:tint(x,z)})}
   for(let i=0;i<2600;i++){const x=(rnd()-.5)*160,z=(rnd()-.5)*160,e=Math.max(Math.abs(x),Math.abs(z),(Math.abs(x+z)-101)*.707+61.5);if(e<64.6||e>76||baseD(x,z)<15||z>60&&e<67)continue;const s=4.2+rnd()*1.8;if(!far(TT,x,z,3.2))continue;TT.push({x,z,y:WH(x,z)+s*.5-.2,s,c:tint(x,z)})}}
  else for(let i=0;i<9000;i++){const ou=i>5200,x=(rnd()-.5)*(ou?168:126),z=(rnd()-.5)*(ou?160:126);const inn=Math.max(Math.abs(x),Math.abs(z))<61;if(ou===inn)continue;const d=rockD(x,z);if(d<(inn?1.25:1.7))continue;if(inn&&(rockD(x,z-2.6)<-.2||rockD(x,z-4.2)<-1.6))continue;if(!inn&&z>58&&z<64&&rnd()<.6)continue;const s=(inn?4.6:5.4)+rnd()*1.7;if(!far(TT,x,z,inn?2.5:2.9))continue;const u=rnd();TT.push({x,z,y:WH(x,z)+s*.5-.12,s,c:u<.07?new THREE.Color(1.75,1.12,.5):u<.45?new THREE.Color(.82,1,1.05):u<.75?new THREE.Color(1,1,1):new THREE.Color(1.22,1.12,.8)})}
  // each tree is drawn from a detailed render of the sculpted model; the model itself only casts the shadow
  {const g=new THREE.PlaneGeometry(1.12,1.12,1,3);g.translate(0,.56-.225*1.12,0);g.rotateX(-52*PI/180);const m=new THREE.MeshBasicMaterial({map:TR.t,alphaTest:.42,side:2,toneMapped:false});m.onBeforeCompile=s=>{s.uniforms.uTT=U.uTT;s.uniforms.uHero=U.uHero;s.uniforms.uT=U.uT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cell;uniform float uT;varying vec3 vVP;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(uv.x+cell.x,1.-uv.y+cell.y)/vec2(3.,2.);').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 wp0=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;transformed.x+=sin(uT*1.1+wp0.x*.7+wp0.z*.5)*.016*max(0.,position.y);').replace('#include <project_vertex>','#include <project_vertex>\nvVP=mvPosition.xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vVP;uniform vec3 uHero;uniform vec4 uTT;').replace('#include <map_fragment>',`#include <map_fragment>
{float l=dot(diffuseColor.rgb,vec3(.25,.6,.15)),gg=smoothstep(-.01,.05,diffuseColor.g-diffuseColor.r);float fw=smoothstep(1.35,1.5,max(vColor.r,vColor.b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*1.15),fw*gg);if(fw>.5)diffuseColor.rgb=mix(diffuseColor.rgb/max(vColor.rgb,vec3(.3)),diffuseColor.rgb,gg);diffuseColor.rgb=mix(diffuseColor.rgb,l*uTT.rgb,uTT.a*mix(.35,1.,gg));vec2 a=vVP.xy/-vVP.z,b=uHero.xy/-uHero.z;float d=length((a-b)*vec2(.85,1.))*-uHero.z;if(vVP.z>uHero.z-.5){float k=smoothstep(3.4,1.8,d)*.8;vec2 q=mod(gl_FragCoord.xy,4.);float t=mod(q.x*5.+q.y*3.+floor(q.y)*2.,16.)/16.;if(t<k)discard;}}`).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.25,.6,.15))),diffuseColor.rgb,.58)*.94;')};
   const by={};for(const t of TT)(by[Math.floor(t.x/15)+'_'+Math.floor(t.z/15)]||=[]).push(t);const o=new THREE.Object3D();const sh=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
   for(const k in by){const L=by[k].sort((a,b)=>b.z-a.z),G=g.clone(),ce=new Float32Array(L.length*2),im=new THREE.InstancedMesh(G,m,L.length);L.forEach((t,i)=>{t.v=rnd()*6|0;ce[i*2]=t.v%3;ce[i*2+1]=t.v/3|0;o.position.set(t.x,t.y-t.s*.5+.1,t.z);o.rotation.set(0,0,0);o.scale.set(t.s*(rnd()<.5?-1:1),t.s,t.s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,t.c)});G.setAttribute('cell',new THREE.InstancedBufferAttribute(ce,2));im.computeBoundingSphere();scene.add(im);
    if(!q.low){const S=new THREE.InstancedMesh(PK.tree.geo[1],sh,L.length);L.forEach((t,i)=>{o.position.set(t.x,t.y,t.z);o.rotation.set(0,1.35,0);o.scale.setScalar(t.s*.95);o.updateMatrix();S.setMatrixAt(i,o.matrix)});S.castShadow=true;S.computeBoundingSphere();scene.add(S)}}}
  this_n.trees=TT.length;
  // leaf clumps: hiding bushes, undergrowth and flowers
  const LT=(h,s,l)=>{const c=new THREE.Color().setHSL(h,s,l),t=TH.tr,k=c.r*.25+c.g*.6+c.b*.15,a=t[3]*.8;return c.setRGB(lerp(c.r,k*t[0],a),lerp(c.g,k*t[1],a),lerp(c.b,k*t[2],a))};const leaf=(L,W,bend,seg=4)=>{const p=[],ix=[],c=[];for(let i=0;i<=seg;i++){const t=i/seg,w=W*Math.sin(PI*Math.min(1,.16+t*.84))**.8*(t===1?0:1),y=L*(t-.32*bend*t*t),z=L*bend*t*t*.75;p.push(-w,y,z,0,y-.12*w,z+.32*w,w,y,z);const k=.32+t*.68;for(let j=0;j<3;j++)c.push(k*(j===1?.8:1),k*(j===1?.8:1),k*.9);if(i<seg){const o=i*3;ix.push(o,o+1,o+3,o+1,o+4,o+3,o+1,o+2,o+4,o+2,o+5,o+4)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,n.getX(i)*.35,1,n.getZ(i)*.35);return g};
  const clump=(k,L,W,b)=>{const a=[];for(let i=0;i<k;i++){const g=leaf(L*(.75+rnd()*.5),W,b*(.6+rnd()*.7));g.applyMatrix4(M(Math.sin(i*2.4)*.16,0,Math.cos(i*2.4)*.16,0,i*2.4,0));a.push(g)}return mergeGeometries(a)};
  const bG=clump(q.low?7:10,1.75,.17,.75),uG=clump(6,.62,.055,.8),bushes=[];
  BUSH.forEach((b,bi)=>{const L=[];for(let i=0;i<(q.low?26:44);i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*.98,x=b.x+Math.cos(a)*r*b.a,z=b.z+Math.sin(a)*r*b.b;L.push({x,z,s:.92+rnd()*.4,c:LT(.235+rnd()*.05,.5,.27+rnd()*.1)})}const m=nat({vertexColors:true,side:2,transparent:true,roughness:.8},0,'.045');m.customProgramCacheKey=()=>'bush';inst(bG,L,m,true,1e4);bushes.push(m)});
  for(let i=0;i<(q.low?900:2600);i++){const x=(rnd()-.5)*126,z=(rnd()-.5)*126,d=rockD(x,z);if(baseD(x,z)<11.6||laneD(x,z)<3.9||waterD(x,z)<.5)continue;let td=9;for(const t of TRAILS)td=Math.min(td,lineD(t,x,z));if(d<0&&td<1.7)continue;const y=d>0?WH(x,z)-.5*(1-clamp(d/.9))**2:0;if(i%6===0){const n=3+rnd()*5,c=i%18===0?'#ffffff':i%12===0?'#ff9ad0':'#ffd21f';if(d>-1&&d<0)for(let k=0;k<n;k++)FL.push({x:x+(rnd()-.5)*1.2,z:z+(rnd()-.5)*1,s:.8+rnd()*.6,c})}else GR.push({x,z,y,s:.7+rnd()*(d>0?1.1:.6),c:LT(.24+rnd()*.05,.42,.23+rnd()*.09)})}
  inst(uG,GR,nat({vertexColors:true,side:2},0,'.08'),false);
  inst(mergeGeometries([col(A(new THREE.CircleGeometry(.15,6),M(0,.24,0,-PI/2.6)),'#fff'),col(A(new THREE.CircleGeometry(.055,5),M(0,.26,.01,-PI/2.6)),'#e8862a')]),FL,new THREE.MeshLambertMaterial({vertexColors:true,side:2}),false);
  // small rocks along the banks and beside the paths
  if(OPN){const RR=[],put=(x,z,k,y=0)=>RR.push({x,z,y,a:rnd()*6.28,rx:(rnd()-.5)*.5,rz:(rnd()-.5)*.5,s:[k*(.75+rnd()*.4),k*(.85+rnd()*.5),k],c:new THREE.Color().setHSL(.1+rnd()*.5,.06,.85+rnd()*.15)});
   for(const o of ISLE)o.p.forEach((q,i)=>{const x=q.x+(rnd()-.5)*.6,z=q.z+(rnd()-.5)*.6;if(rockD(x,z)>.4&&far(TT,x,z,2))put(x,z,2.7+rnd()*1.5,WH(x,z)-.1)});
   for(let i=0;i<5200&&RR.length<260;i++){const x=(rnd()-.5)*122,z=(rnd()-.5)*122,a=waterD(x,z),b=rockD(x,z);if(laneD(x,z)<4.6||baseD(x,z)<19||wallD(x,z)>-.1&&b<=0)continue;if(a>-.2&&a<.7||b<-.05&&b>-.5)put(x,z,.8+rnd()*1.2,.02)}
   inst(PK.cliff.geo[1],RR,nat({map:PK.cliff.tex,side:2,color:TH.cl}))}
  else{const RR=[];for(let i=0;i<150;i++){const t=rnd()*(laneLen(RIVER)-40)+18,p=along(RIVER,t),s=i%2?1:-1,d=RW(p.x,p.z)+.1+rnd()*.5;const x=p.x-p.dz*d*s,z=p.z+p.dx*d*s;let td=9;for(const t of TRAILS)td=Math.min(td,lineD(t,x,z));if(laneD(x,z)>4.4&&td>2.2){const k=1.1+rnd()*1.5;RR.push({x,z,y:-.02+k*.1,a:rnd()*6.28,rx:(rnd()-.5)*.5,rz:(rnd()-.5)*.5,s:[k*(.7+rnd()*.4),k*(.7+rnd()*.4),k],c:new THREE.Color().setHSL(.12+rnd()*.1,.1,.85+rnd()*.15)})}}
   inst(PK.cliff.geo[1],RR,nat({map:PK.cliff.tex,side:2,color:TH.cl}))}
  // stonework
  const gems=[];const st=[];const put=(g,x,y,z,ry=0,s=1)=>st.push(A(g,M(w(x),y,w(y===undefined?0:z),0,ry,0,s)));const at=(g,X,Y,y=0,ry=0,s=1)=>st.push(A(g,M(w(X),y,w(Y),0,ry,0,s)));
  const onW=(X,Y)=>rockD(w(X),w(Y))>.7;
  if(!OPN)for(const[x,y,h]of[[165,735,1.6],[362,700,2],[437,905,2.6],[560,870,2.4],[630,262,2.6],[806,282,2.2],[1100,495,2.4],[950,500,1.4],[468,540,2.4],[700,880,2.2],[960,640,2.2],[300,860,2],[930,370,2]])for(let k=0;k<30;k++){const a=k*2.4,r=k*4,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(onW(X,Y)){at(pillar(h,.42,1),X,Y,1.7,rnd());break}}
  if(OPN){ // carved walls: a curved plinth with a thick cap, a gold line and a stone of the side's colour
   const run=(l,h,wd,t,every)=>{const n=Math.max(2,Math.round(laneLen(l)/.95)),Lg=laneLen(l);for(let i=0;i<n;i++){const d=(i+.5)/n*Lg,q=along(l,d),e=Math.min(1,.55+Math.min(i,n-1-i)*.24),yaw=Math.atan2(-q.dz,q.dx),W1=Lg/n+.12;
     st.push(A(mergeGeometries([col(A(box(W1,h*e,wd),M(0,h*e/2,0)),i%2?STN2:'#aea591'),col(A(box(W1+.06,.3,wd+.42),M(0,h*e+.12,0)),STONE),col(A(box(W1,.07,wd+.5),M(0,h*e-.08,0)),GOLD),col(A(box(W1,.28,wd+.5),M(0,.14,0)),STN2)]),M(q.x,0,q.z,0,yaw,0)));
     if(every&&i%every===(every>>1)){st.push(A(mergeGeometries([col(A(box(.8,h*e+.95,wd+.55),M(0,(h*e+.95)/2,0)),STONE),col(A(box(.95,.12,wd+.7),M(0,h*e+.95,0)),GOLD)]),M(q.x,0,q.z,0,yaw,0)));gems.push([q.x,h*e+1.4,q.z,t])}}
    for(const e of[0,1]){const q=along(l,e?Lg:0),dir=e?1:-1;st.push(A(col(tube([V(0,.1,0),V(.5,.75*h,0),V(.35,h*1.35,0),V(-.35,h*1.5,0),V(-.62,h*1.15,0)],.27,12,7),STONE),M(q.x,0,q.z,0,Math.atan2(-q.dz*dir,q.dx*dir),0)))}};
   CARVE.forEach((l,i)=>{const t=i<CARVE.length/2?'B':'R',k=i%(CARVE.length/2);run(l,k<2?1.5:k<4?.95:1.1,k<2?1.1:.85,t,k<2?4:k<4?0:5)});
   // the rim of the arena: a parapet with an arch every few steps
   const c0=61.9,cut=(101+61.9*0)-0;void cut;const K=101-61.9+1.1;const rim=[[[-c0,40],[-c0,-K]],[[-c0,-K],[-K,-c0]],[[-K,-c0],[44,-c0]],[[c0,-40],[c0,K]],[[c0,K],[K,c0]],[[K,c0],[-44,c0]]];
   for(const[[ax,az],[bx,bz]]of rim){const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/8.4),yaw=Math.atan2(-(bz-az),bx-ax);for(let i=0;i<n;i++){const t=(i+.5)/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,T=x-z<0?'B':'R',w1=L/n;if(baseD(x,z)<13)continue;const low=z>50?.62:1;
     const a=[col(A(box(w1,1.1*low,.9),M(0,.55*low,0)),'#a9a08c'),col(A(box(w1,.26,1.25),M(0,1.2*low,0)),STONE),col(A(box(w1,.07,1.32),M(0,1.03*low,0)),GOLD),col(A(box(1.25,2.1*low,1.35),M(-w1/2,1.05*low,0)),STONE),col(A(box(1.45,.22,1.55),M(-w1/2,2.15*low,0)),STN2)];const tr=new THREE.TorusGeometry(2.1,.3,6,14,PI);tr.scale(1,.62*low,1);tr.translate(0,1.2*low,0);a.push(col(tr,STONE));
     st.push(A(mergeGeometries(a.map(g=>g.index?g.toNonIndexed():g)),M(x,0,z,0,yaw,0)));gems.push([x-Math.cos(yaw)*w1/2,2.55*low,z+Math.sin(yaw)*w1/2,T])}}
   // behind each core: three tall fins, like folded wings, around the back of the base
   for(const t of['B','R']){const b=BASE[t],o=t==='B'?1:-1;for(let i=0;i<7;i++){const a=(135+(i-3)*17)*PI/180*1,dx=Math.cos(a)*o,dz=Math.sin(a)*o,x=b.x+dx*14.2,z=b.z+dz*14.2,h=5.4-Math.abs(i-3)*.75;if(dz>.35)continue;const yaw=Math.atan2(-dz,dx);
     const fin=(k,wd,c)=>{const g=new THREE.CylinderGeometry(.06,.95*wd,h*k,4,5);g.translate(0,h*k/2,0);const P=g.attributes.position;for(let q=0;q<P.count;q++){const y=P.getY(q)/h;P.setXYZ(q,P.getX(q)*1.5-y*y*2.1+y*.9,P.getY(q),P.getZ(q)*.45)}g.computeVertexNormals();return col(g,c)};
     st.push(A(mergeGeometries([fin(1.15,1,STN2),fin(1.2,.55,GOLD),col(A(box(3,.6,1.5),M(0,.3,0)),STONE),col(A(box(2.4,.35,1.2),M(0,.75,0)),STN2)].map(g=>g.index?g.toNonIndexed():g)),M(x,0,z,0,yaw,0)));gems.push([x-dx*1.2,1.5,z-dz*1.2,t])}}}
  // bridge
  if(!OPN){const c=P(630,572),dx=.7276,dz=-.686,yaw=Math.atan2(-dz,dx);const nx=-dz,nz=dx;for(const s of[1,-1]){for(let i=-6;i<=6;i++){const t=i*1.15,q=1-(i/6)**2;st.push(A(col(box(1.18,.55+.75*q,.6),i%2?STONE:'#cbc2ae'),M(c.x+dx*t+nx*s*3.75,.2+.38*q,c.z+dz*t+nz*s*3.75,0,yaw,0)))}
    st.push(A(col(tube([-6,-3,0,3,6].map(i=>V(i*1.15,.5+.75*(1-(i/6)**2),0)),.1,24,5),GOLD),M(c.x+nx*s*3.75,.02,c.z+nz*s*3.75,0,yaw,0)));
    for(const e of[1,-1])lamp(c.x+dx*7.6*e+nx*s*3.8,c.z+dz*7.6*e+nz*s*3.8,GOLD)}}
  function lamp(x,z,c,h=1.7){st.push(A(mergeGeometries([col(A(box(1.3,.4,1.3),M(0,.2,0)),STN2),col(A(box(.85,h,.85),M(0,h/2+.3,0)),STONE),col(A(box(1.12,.22,1.12),M(0,h+.4,0)),STONE),col(A(box(1.18,.07,1.18),M(0,h+.28,0)),GOLD)]),M(x,0,z)));gems.push([x,h+1.0,z,'B'])}
  // bases
  const flags=[];for(const t of['B','R']){const b=BASE[t],c=t==='B'?'#1f6fe0':'#c8202c',o=t==='B'?-1:1;for(let i=0;i<10;i++){const a=i/10*2*PI+.31,x=b.x+Math.cos(a)*10.9,z=b.z+Math.sin(a)*10.9;if(laneD(x,z)<4.6||OPN&&(x-z)*(t==='B'?1:-1)>(b.x-b.z)*(t==='B'?1:-1)-6)continue;
     st.push(A(mergeGeometries([col(A(box(1.8,.5,1.8),M(0,.25,0)),STN2),col(A(box(1.4,.25,1.4),M(0,.6,0)),STONE),col(A(cyl(.46,.62,2.6,10),M(0,1.95,0)),STONE),col(A(ring(.56,.07,16),M(0,.86,0,PI/2)),GOLD),col(A(ring(.5,.07,16),M(0,2.95,0,PI/2)),GOLD),col(A(cyl(.66,.48,.34,10),M(0,3.3,0)),STONE),...[0,1,2,3].map(i=>col(A(strand([V(.5,0,0),V(.62,.42,0),V(.34,.9,0)],.1,{seg:5}),M(0,3.4,0,0,i*PI/2+.78,0)),GOLD))]),M(x,0,z)));gems.push([x,3.95,z,t]);
     const fg=surf((u,v)=>V((u-.5)*1.1,-v*2.4-(1-Math.abs(2*u-1))*.45*v,Math.sin(v*3+u*2)*.1),6,6);flags.push(A(vc(fg,(C,X,Y)=>C.set(Math.abs(X)>.44||Y>-.12?GOLD:c)),M(x,3.2,z+.72)))}
   for(let i=0;i<14;i++){const a=i/14*2*PI,x=b.x+Math.cos(a)*10.9,z=b.z+Math.sin(a)*10.9;if(OPN||laneD(x,z)<4.9)continue;st.push(A(col(box(3.5,.7,.7),STN2),M(x,.3,z,0,-a+PI/2,0)),A(col(box(3.6,.16,.86),STONE),M(x,.72,z,0,-a+PI/2,0)),A(col(box(3.4,.05,.12),GOLD),M(x,.82,z,0,-a+PI/2,0)))}}
  // lane star inlays
  const star=(x,z,s=1,ry=0)=>{const pts=[];for(let i=0;i<8;i++){const a=i/8*2*PI,r=i%2?.26:1.05;pts.push(V(Math.sin(a)*r,0,Math.cos(a)*r))}const p=[];for(let i=0;i<8;i++){const a=pts[i],b=pts[(i+1)%8];p.push(0,.1,0,a.x,0,a.z,b.x,0,b.z)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();st.push(A(col(g,GOLD),M(x,.03,z,0,ry,0,s)))};
  if(!OPN)for(const k of lanesOn()){const L=laneLen(LANES[k]);for(let d=13;d<L-8;d+=16.5){const p=along(LANES[k],d);star(p.x,p.z,.72,k==='mid'?PI/4:0)}}
  const SM=new THREE.Mesh(mergeGeometries(st.map(g=>g.index?g.toNonIndexed():g)),stoneMat(U));SM.castShadow=SM.receiveShadow=!q.low;tiles(scene,SM,22);
  for(const t of['B','R']){const g=mergeGeometries(gems.filter(q=>q[3]===t).map(q=>A(gemGeo(.3,.62,.3),M(q[0],q[1],q[2]))));scene.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:t==='B'?'#2f8dff':'#ff3b3b',emissive:t==='B'?'#0a55d8':'#c01414',emissiveIntensity:.9,roughness:.15,flatShading:true})))}
  scene.add(new THREE.Mesh(mergeGeometries(flags),new THREE.MeshLambertMaterial({vertexColors:true,side:2})));
  return{bushes,repaint:()=>paint?.(),own:[U.uMask.value,...own2],update(t,hero){U.uT.value=t;if(hero)U.uHero.value.copy(hero)}}
}
/* ---------- navigation grid + A* ---------- */
const N=130,grid=new Uint8Array(N*N);
export const blocked=(x,z,r=.55)=>{if(Math.abs(x)>62.6||Math.abs(z)>62.6||LAY!=='brawl'&&Math.abs(x+z)>103-r&&baseD(x,z)>11||wallD(x,z)>-r)return true;for(const o of OBST){const d=o.r+r;if((o.x-x)**2+(o.z-z)**2<d*d)return true}return false};
const inside=(x,z)=>{const p=60.6;if(Math.abs(x)<p&&Math.abs(z)<p)return true;return baseD(x,z)<11};
export function initNav(){for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i+.5-HALF,z=j+.5-HALF;grid[j*N+i]=(!inside(x,z)||blocked(x,z,.6)||Math.hypot(x-CORE.B.x,z-CORE.B.z)<3.4||Math.hypot(x-CORE.R.x,z-CORE.R.z)<3.4)?1:0}
 for(const t of TOWERS){if(LAY==='brawl'&&t.lane!=='mid')continue;/* the way leads round a tower, not into it */for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(Math.hypot(i+.5-HALF-t.x,j+.5-HALF-t.z)<2.3)grid[j*N+i]=1}}
export const okPos=(x,z)=>inside(x,z);
/* a push or a dash may carry a unit over the edge, where every step is refused: the nearest place inside the map */
export const keepIn=(x,z)=>{if(inside(x,z))return null;const c=60.5,q={x:Math.max(-c,Math.min(c,x)),z:Math.max(-c,Math.min(c,z))};let d=Math.hypot(q.x-x,q.z-z);for(const t of['B','R']){const b=BASE[t],l=Math.hypot(x-b.x,z-b.z)||1,e=l-10.9;if(e<d){d=e;q.x=b.x+(x-b.x)/l*10.9;q.z=b.z+(z-b.z)/l*10.9}}return q};
const G=new Float32Array(N*N),F=new Int32Array(N*N),ST=new Int32Array(N*N);let stamp=0;
const los=(a,b)=>{const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.5);for(let i=1;i<n;i++){const t=i/n;const x=Math.floor(lerp(a.x,b.x,t)+HALF),z=Math.floor(lerp(a.z,b.z,t)+HALF);if(grid[z*N+x])return false}return true};
function free(p){let i=clamp(Math.floor(p.x+HALF),0,N-1),j=clamp(Math.floor(p.z+HALF),0,N-1);if(!grid[j*N+i])return j*N+i;for(let r=1;r<9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const x=i+a,y=j+b;if(x>=0&&y>=0&&x<N&&y<N&&!grid[y*N+x])return y*N+x}return j*N+i}
export function path(a,b){if(los(a,b))return[{x:b.x,z:b.z}];const s=free(a),e=free(b);stamp++;const H=[],hp=[];const ex=e%N,ez=e/N|0,h=i=>Math.hypot(i%N-ex,(i/N|0)-ez);
  const push=(i,f)=>{let k=H.length;H.push(i);hp.push(f);while(k){const p=k-1>>1;if(hp[p]<=f)break;H[k]=H[p];hp[k]=hp[p];k=p}H[k]=i;hp[k]=f};
  const pop=()=>{const r=H[0],i=H.pop(),f=hp.pop(),n=H.length;if(n){let k=0;for(;;){let c=2*k+1;if(c>=n)break;if(c+1<n&&hp[c+1]<hp[c])c++;if(hp[c]>=f)break;H[k]=H[c];hp[k]=hp[c];k=c}H[k]=i;hp[k]=f}return r};
  G[s]=0;ST[s]=stamp;F[s]=-1;push(s,h(s));let it=0,ok=false;while(H.length&&it++<9000){const c=pop();if(c===e){ok=true;break}const x=c%N,z=c/N|0;for(let q=0;q<8;q++){const dx=[1,-1,0,0,1,1,-1,-1][q],dz=[0,0,1,-1,1,-1,1,-1][q],X=x+dx,Z=z+dz;if(X<0||Z<0||X>=N||Z>=N)continue;const n=Z*N+X;if(grid[n]||(q>3&&(grid[z*N+X]||grid[Z*N+x])))continue;const g=G[c]+(q>3?1.414:1);if(ST[n]!==stamp||g<G[n]-1e-4){ST[n]=stamp;G[n]=g;F[n]=c;push(n,g+h(n))}}}
  if(!ok)return[{x:b.x,z:b.z}];const r=[];for(let c=e;c!==-1;c=F[c])r.push({x:c%N+.5-HALF,z:(c/N|0)+.5-HALF});r.reverse();
  const o=[];let i=0;while(i<r.length-1){let j=Math.min(r.length-1,i+26);while(j>i+1&&!los(r[i],r[j]))j--;o.push(r[j]);i=j}return o.length?o:[{x:b.x,z:b.z}]}
