// Smoother body motion, on trial for Kaelor and Cela: feet that hold the ground, swings with a clear path,
// and turns blended between poses. Same skeleton and joint names as heroes.js; the simulation is not touched.
import * as THREE from 'three';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=t=>{t=clamp(t);return t*t*(3-2*t)};
export const SMOOTH={azar:{lean:.24,lift:.34,arm:1},cela:{lean:.17,lift:.38,arm:.8}};
const SC=2.02,DUTY=.38;
/* ground covered by one full stride (both legs), in world units */
export const stride=v=>2.3+.34*v;
/* leg angles that put the ankle at (z forward, y up) from the hip joint; pitch is the lean already in the hips */
function leg(o,s,G,z,y,foot,pitch,out=0){const a=G.l1,b=G.l2,d=Math.min((a+b)*.998,Math.max(.22,Math.hypot(z,y)));
  const dir=Math.atan2(-z,-y),up=dir-Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),kn=PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  o['hip'+s]=[up-pitch,0,(s==='L'?1:-1)*out];o['kn'+s]=[kn,0,0];o['an'+s]=[foot-up-kn,0,0]}
/* one leg over a stride, u in 0..1: on the ground it moves back exactly as fast as the body moves forward */
function footAt(u,step,lift){const f=step*.44,b=step*.56;
  if(u<DUTY){const k=u/DUTY,h=k>.62?((k-.62)/.38)**2:0;return{z:f-k*step,y:h*.075,p:k<.18?-.22*(1-k/.18):.62*h}}
  const w=(u-DUTY)/(1-DUTY),v=-step*(1-DUTY)/DUTY*.55,w2=w*w,w3=w2*w;
  return{z:(2*w3-3*w2+1)*-b+(w3-2*w2+w)*v+(-2*w3+3*w2)*f+(w3-w2)*v,y:.075*(1-w)**2+lift*sin(PI*w**.82)**1.25,p:lerp(.62,-.22,ss(w*1.15))+.55*sin(PI*w)*(1-w)}}
export function runLegs(o,G,S,p,v,pitch){const k=clamp(v/7,.35,1.25),step=DUTY*stride(v)/SC,u=((p/(2*PI))%1+1)%1,L=footAt(u,step,S.lift*k),R=footAt((u+.5)%1,step,S.lift*k);
  const hy=-.035-.012*k-.028*k*cos(4*PI*(u-DUTY*.5)),y0=G.anY-(G.hipY+hy);leg(o,'L',G,L.z,y0+L.y,L.p,pitch,-.02);leg(o,'R',G,R.z,y0+R.y,R.p,pitch,-.02);o.hy=hy;return u}
/* both feet planted, zL and zR ahead of the hips, body sunk by hy */
export function plant(o,G,zL,zR,hy,pitch,out=.1){const y=G.anY-(G.hipY+hy);leg(o,'L',G,zL,y,0,pitch,out);leg(o,'R',G,zR,y+(zR<-.2?.03:0),zR<-.2?.35:0,pitch,out);o.hy=hy}
export function runBody(o,id,S,p,v){const k=clamp(v/7,.35,1.2),s=sin(p-.35),c=cos(p-.35);o.hr=[S.lean*k,.13*s*k,.035*c*k];o.spine=[.04,-.1*s*k,0];o.chest=[.03,-.2*s*k,-.03*c*k];o.head=[-S.lean*k-.02,.16*s*k,0];
  if(id==='azar'){o.shR=[.42+.2*s*k,0,-.42];o.elR=[-.5-.1*s*k,0,0];o.haR=[-.75,.2,-.15];o.shL=[.62*s*k-.05,0,.2];o.elL=[-1.05-.35*s*k,0,0]}
  else{o.shR=[-.62*s*k+.05,0,-.16];o.elR=[-1.1+.3*s*k,0,0];o.shL=[.1+.26*s*k,0,.3];o.elL=[-.75-.12*s*k,0,0];o.haL=[.1,0,0]}}
/* ---- Kaelor's two cuts: 0 sweeps from his right to his left, 1 comes back ---- */
const K=[
 [{shR:[-.55,0,-1.5],elR:[-.95,0,0],haR:[.55,0,-.1],shL:[-.75,0,.05],elL:[-.7,0,0],chest:[-.04,-.62,0],spine:[0,-.18,0],head:[0,.6,0],hr:[.02,-.2,0],f:[.16,-.2,-.05]},
  {shR:[-1.18,0,-.35],elR:[-.12,0,0],haR:[1.38,0,-.1],shL:[.1,0,.5],elL:[-.8,0,0],chest:[.14,.02,0],spine:[.05,.05,0],head:[-.05,-.03,0],hr:[.16,.03,0],f:[.33,-.31,-.11]},
  {shR:[-1.0,0,.85],elR:[-.3,0,0],haR:[1.3,0,.15],shL:[.55,0,.62],elL:[-.7,0,0],chest:[.2,.62,0],spine:[.08,.2,0],head:[-.08,-.55,0],hr:[.2,.2,0],f:[.35,-.34,-.13]}],
 [{shR:[-1.0,0,1.0],elR:[-1.15,0,0],haR:[.75,0,.2],shL:[.35,0,.55],elL:[-.8,0,0],chest:[.08,.66,0],spine:[.04,.2,0],head:[0,-.6,0],hr:[.08,.2,0],f:[.1,-.18,-.07]},
  {shR:[-1.22,0,.05],elR:[-.12,0,0],haR:[1.38,0,.05],shL:[-.2,0,.45],elL:[-.8,0,0],chest:[.14,.1,0],spine:[.05,.03,0],head:[-.05,-.1,0],hr:[.16,.05,0],f:[.3,-.28,-.1]},
  {shR:[-1.02,0,-1.2],elR:[-.18,0,0],haR:[1.2,0,-.15],shL:[-.6,0,.3],elL:[-.85,0,0],chest:[.12,-.5,0],spine:[.04,-.15,0],head:[-.05,.5,0],hr:[.14,-.14,0],f:[.32,-.32,-.12]}]];
const mix=(a,b,k)=>{const o={};for(const n in a)o[n]=a[n].map((v,i)=>lerp(v,(b[n]||a[n])[i],k));return o};
/* t runs 0..1 over the attack and hit is the moment the simulation lands the blow; the blade crosses the front then */
export function cut(o,G,n,t,hit,rest){const[A,B,C]=K[n&1],t0=hit*.52,t1=hit,t2=hit+.13,t3=hit+.27;let P;
  if(t<t0)P=mix(rest,A,1-(1-t/t0)**2.2);else if(t<t1)P=mix(A,B,((t-t0)/(t1-t0))**1.9);else if(t<t2)P=mix(B,C,1-(1-(t-t1)/(t2-t1))**2.4);else if(t<t3)P=C;else P=mix(C,rest,ss((t-t3)/(1-t3)));
  for(const k in P)if(k!=='f')o[k]=P[k];plant(o,G,P.f[0],P.f[1],P.f[2],P.hr[0]);return t>t0+(t1-t0)*.55&&t<t2+.02}
/* ---- blending: a change of state starts from the pose on screen and turns each joint the short way ---- */
const qe=new THREE.Euler(),qa=new THREE.Quaternion();
export class Blend{constructor(){this.key='';this.t=1;this.d=1;this.from={};this.hy=0}
  start(key,b,names,d,hy=0){if(key===this.key)return;const first=!this.key;this.key=key;this.d=first?.001:d;this.t=0;this.hy=hy;for(const n of names)(this.from[n]||(this.from[n]=new THREE.Quaternion())).copy(b[n].quaternion)}
  step(dt){this.t=Math.min(1,this.t+dt/this.d);this.k=ss(this.t)}
  put(b,n,r){qa.setFromEuler(qe.set(r[0],r[1],r[2],'XYZ'));if(this.k<1)b[n].quaternion.slerpQuaternions(this.from[n],qa,this.k);else b[n].quaternion.copy(qa)}
  val(v){return lerp(this.hy,v,this.k)}}
/* ---- the light a blade leaves: a strip through where the edge really was ---- */
const RN=30;
export class Ribbon{constructor(c1,c2){const g=this.g=new THREE.BufferGeometry();this.pos=new THREE.BufferAttribute(new Float32Array(RN*6),3);this.col=new THREE.BufferAttribute(new Float32Array(RN*8),4);g.setAttribute('position',this.pos);g.setAttribute('color',this.col);const ix=[];for(let i=0;i<RN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);this.c1=new THREE.Color(c1);this.c2=new THREE.Color(c2);
    this.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,toneMapped:false}));this.m.frustumCulled=false;this.m.renderOrder=15;this.m.visible=false;this.s=[];this.T=0}
  /* on: the blade is cutting. base and tip are world positions; the strip bends around the hero at x, z, so it stays a clean arc at any frame rate */
  update(dt,on,base,tip,x,z){this.T+=dt;const S=this.s;if(on){const L=S.at(-1),P=(p,l)=>{let a=Math.atan2(p.x-x,p.z-z);if(l!==undefined)a=l+Math.atan2(sin(a-l),cos(a-l));return{a,r:Math.hypot(p.x-x,p.z-z),y:p.y}};S.push({b:P(base,L?.b.a),t:P(tip,L?.t.a),at:this.T})}
    while(S.length&&this.T-S[0].at>.17)S.shift();const n=S.length;this.m.visible=n>1;if(n<2)return;
    for(let i=0;i<RN;i++){const f=i/(RN-1),q=f*(n-1),k=Math.min(n-2,Math.floor(q)),u=q-k,A=S[k],B=S[k+1],o=clamp(1-(this.T-lerp(A.at,B.at,u))/.17)*ss(f*1.6);
      ['b','t'].forEach((e,j)=>{const a=lerp(A[e].a,B[e].a,u),r=lerp(A[e].r,B[e].r,u);this.pos.setXYZ(i*2+j,x+sin(a)*r,lerp(A[e].y,B[e].y,u),z+cos(a)*r)});
      this.col.setXYZW(i*2,this.c2.r,this.c2.g,this.c2.b,o*.1);this.col.setXYZW(i*2+1,this.c1.r,this.c1.g,this.c1.b,o*.55)}
    this.pos.needsUpdate=this.col.needsUpdate=true}
  clear(){this.s=[];this.m.visible=false}
  dispose(){this.g.dispose();this.m.material.dispose()}}
/* ---- Cela's shot: she turns side-on, raises the bow, draws to the jaw and lets go ---- */
const E3=r=>new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0],r[1],r[2],'XYZ')),VV=(x,y,z)=>new THREE.Vector3(x,y,z);
const toE=q=>{const e=new THREE.Euler().setFromQuaternion(q,'XYZ');return[e.x,e.y,e.z]};
function chestFrame(P,loc){const p=VV(0,1+(P.hy||0),0),q=E3(P.hr);for(const n of['spine','chest']){p.add(VV(...loc[n]).applyQuaternion(q));q.multiply(E3(P[n]||[0,0,0]))}return{p,q}}
/* two-bone arm: the hand goes to a point, the elbow leans toward a hint; both in hero space */
function arm(P,s,F,loc,to,hint){const a=VV(...loc['el'+s]).length(),b=VV(...loc['ha'+s]).length(),sh=VV(...loc['sh'+s]).applyQuaternion(F.q).add(F.p),d=to.clone().sub(sh),L=clamp(d.length(),.06,(a+b)*.998);d.normalize();
  const h=hint.clone().addScaledVector(d,-hint.dot(d)).normalize(),A=Math.acos(clamp((a*a+L*L-b*b)/(2*a*L),-1,1)),up=d.clone().multiplyScalar(cos(A)).addScaledVector(h,sin(A)),e=PI-Math.acos(clamp((a*a+b*b-L*L)/(2*a*b),-1,1));
  const fore=d.clone().multiplyScalar(L).addScaledVector(up,-a).normalize(),y=up.clone().negate(),z=fore.addScaledVector(up,-fore.dot(up));if(z.lengthSq()<1e-6)z.copy(h).negate();z.normalize();const x=y.clone().cross(z);
  const w=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));P['sh'+s]=toE(F.q.clone().invert().multiply(w));P['el'+s]=[-e,0,0];return w.multiply(E3([-e,0,0]))}
export function shot(P,G,loc,t,hit,rest,up=0){const draw=ss(t/(hit*.78)),go=clamp((t-hit)/.1),end=ss((t-hit-.2)/(1-hit-.2)),k=ss(t/(hit*.5))*(1-end);
  const o={hr:[.02,-.34*k,0],spine:[0,-.16*k,0],chest:[-.03*k,-.5*k,0],head:[.02,1.0*k,0]};for(const n in o)P[n]=o[n];plant(P,G,lerp(.05,.24,k),lerp(-.05,-.24,k),lerp(-.012,-.055,k),P.hr[0],.12);
  const F=chestFrame(P,loc),lift=up*k,w=arm(P,'L',F,loc,VV(.06,1.36+.5*lift-.05*go,.75),VV(.5,-1,0));
  // the bow stands upright and faces the target whatever the elbow does
  P.haL=toE(w.invert().multiply(E3([-PI/2-lift*.7+.12*go,0,-.12])));
  const jaw=VV(-.1,1.42,.06),nock=VV(.03,1.36+.4*lift,.5),hand=nock.lerp(jaw,draw).add(VV(-.1*go,.02*go,-.16*go));arm(P,'R',F,loc,hand,VV(-1,.35,-.5));P.haR=[-.15*draw,0,0];
  for(const n of['shL','elL','haL','shR','elR','haR']){const r=rest[n]||[0,0,0];const q=E3(r).slerp(E3(P[n]),k);P[n]=toE(q)}}
