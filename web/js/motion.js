// Body motion for the sculpted heroes: feet that hold the ground, blows that land when the simulation says so,
// and turns blended between poses. Same skeleton and joint names as heroes.js; the simulation is not touched.
import * as THREE from 'three';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=t=>{t=clamp(t);return t*t*(3-2*t)};
/* lean: how far the body tips when running. lift: how high the free foot rises. A heavy hero does less of both */
const RUN={sword:[.24,.34],bow:[.17,.38],tank:[.17,.26],dual:[.42,.42],cast:[.12,.3],staff:[.13,.3],gun:[.18,.34]};
/* each hero's own gait: how much of the lean and the step height of his weapon he keeps, how the shoulders swing, how the hips sway, how he bounces */
const GAIT={aylin:[1.05,1.05,.9,1.25,1],azar:[1.1,1.05,1.15,.9,1.05],nyra:[.8,.8,.7,1.5,.7],borgan:[1.15,.85,1.25,1.3,1.35],zafir:[1.15,1.1,.8,.7,.75],cela:[1,1.1,.9,1.2,1],sidra:[.85,.9,.85,1.35,.8],dahham:[1.25,.9,1.3,1.4,1.3],sarmad:[.55,.75,.6,.8,.6],yazan:[1.3,1.35,1.4,1.1,1.4],nawara:[1.35,1.4,1.2,1.4,1.5],layal:[1.1,.9,.6,1,.7],kairn:[1.05,1,1,.8,.85],orun:[1.1,.9,1.1,1.1,1.2],ziren:[1.15,1.2,1.1,.9,1.05],liora:[1.1,1.25,1.05,1.2,1.2],lotara:[.75,.8,.75,1.6,.7],aldren:[1,.95,.85,.8,1.05],neris:[1.2,1.15,1.1,1.1,1]};
export const smoothOf=(id,st)=>{const[lean,lift]=RUN[st],[a,b,sw,sy,bo]=GAIT[id]||[1,1,1,1,1];return{lean:(id==='orun'||id==='borgan'?.2:lean)*a,lift:lift*b,sw,sy,bo}};
/* seconds from the press to the moment a skill lands or leaves the hand, as the simulation has it. null: many beats, keep the old timing */
const IMP={aylin:[.16,.12,.55],azar:[.2,.16,null],nyra:[.18,.6,.45],borgan:[.27,.14,.28],zafir:[.1,.14,null],sidra:[.2,.16,.4],dahham:[.22,.16,null],sarmad:[.26,.3,.2],yazan:[.16,.12,.2],nawara:[.18,.22,.3],layal:[.12,.1,null],kairn:[.18,.12,.2],orun:[.28,.16,.6],ziren:[.2,.1,null],liora:[.2,.12,.4],lotara:[.18,.16,.4],aldren:[.14,.14,.28],neris:[.14,.12,null]};
export const beat=(id,a,t,dur)=>{const h=IMP[id]?.[+a[1]-1];if(!h)return t;const k=Math.min(.8,h/dur);return t<k?t/k*.42:.42+(t-k)/(1-k)*.58};
const SC=2.02,DUTY=.38;
/* ground covered by one full stride (both legs), in world units */
export const stride=(v,size=1)=>(2.3+.34*v)*(.35+.65*size);
/* leg angles that put the ankle at (z forward, y up) from the hip joint; pitch is the lean already in the hips */
function leg(o,s,G,z,y,foot,pitch,out=0){const a=G.l1,b=G.l2,d=Math.min((a+b)*.998,Math.max(.22,Math.hypot(z,y)));
  const dir=Math.atan2(-z,-y),up=dir-Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),kn=PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1));
  o['hip'+s]=[up-pitch,0,(s==='L'?1:-1)*out];o['kn'+s]=[kn,0,0];o['an'+s]=[foot-up-kn,0,0]}
/* one leg over a stride, u in 0..1: on the ground it moves back exactly as fast as the body moves forward */
function footAt(u,step,lift){const f=step*.44,b=step*.56;
  if(u<DUTY){const k=u/DUTY,h=k>.62?((k-.62)/.38)**2:0;return{z:f-k*step,y:h*.075,p:k<.18?-.22*(1-k/.18):.62*h}}
  const w=(u-DUTY)/(1-DUTY),v=-step*(1-DUTY)/DUTY*.55,w2=w*w,w3=w2*w;
  return{z:(2*w3-3*w2+1)*-b+(w3-2*w2+w)*v+(-2*w3+3*w2)*f+(w3-w2)*v,y:.075*(1-w)**2+lift*sin(PI*w**.82)**1.25,p:lerp(.62,-.22,ss(w*1.15))+.55*sin(PI*w)*(1-w)}}
export function runLegs(o,G,S,p,v,pitch,size=1){const k=clamp(v/7,.35,1.25),step=DUTY*stride(v,size)/(SC*size),u=((p/(2*PI))%1+1)%1,L=footAt(u,step,S.lift*k),R=footAt((u+.5)%1,step,S.lift*k);
  const hy=-.035-.012*k-.028*k*(S.bo??1)*cos(4*PI*(u-DUTY*.5)),y0=G.anY-(G.hipY+hy);leg(o,'L',G,L.z,y0+L.y,L.p,pitch,-.02);leg(o,'R',G,R.z,y0+R.y,R.p,pitch,-.02);o.hy=hy;return u}
/* both feet planted, zL and zR ahead of the hips, body sunk by hy */
export function plant(o,G,zL,zR,hy,pitch,out=.1){const y=G.anY-(G.hipY+hy);leg(o,'L',G,zL,y,0,pitch,out);leg(o,'R',G,zR,y+(zR<-.2?.03:0),zR<-.2?.35:0,pitch,out);o.hy=hy}
/* gun, staff and spell hands keep their own hold; only the trunk and the free arm move with the steps */
export function runBody(o,id,st,S,p,v){const k=clamp(v/7,.35,1.2),s=sin(p-.35)*(S.sw??1),c=cos(p-.35)*(S.sy??1);o.hr=[S.lean*k,.13*s*k,.035*c*k];o.spine=[.04,-.1*s*k,-.012*c*k];o.chest=[.03,-.2*s*k,-.03*c*k];o.head=[-S.lean*k-.02,.16*s*k,0];
  if(st==='sword'){o.shR=[.42+.2*s*k,0,-.42];o.elR=[-.5-.1*s*k,0,0];o.haR=[-.75,.2,-.15];o.shL=[.62*s*k-.05,0,.2];o.elL=[-1.05-.35*s*k,0,0]}
  else if(st==='bow'){o.shR=[-.62*s*k+.05,0,-.16];o.elR=[-1.1+.3*s*k,0,0];o.shL=[.1+.26*s*k,0,.3];o.elL=[-.75-.12*s*k,0,0];o.haL=[.1,0,0]}
  else if(st==='dual'){o.shR=[.95-.18*s*k,0,-.5];o.elR=[-.75,0,0];o.haR=[-.35,0,0];o.shL=[.95+.18*s*k,0,.5];o.elL=[-.75,0,0];o.haL=[-.35,0,0];o.chest[0]=.1;o.head[0]=-S.lean*k-.06}
  else if(st==='tank'){o.shR=[.34+.16*s*k,0,-.42];o.elR=[-.7,0,0];o.haR=[-.75,0,-.1];o.shL=[-.42+.1*s*k,0,.26];o.elL=[-1.1,0,0]}
  else if(st==='cast'){o.shR[0]+=.12*s*k;o.elR[0]+=.18;o.shL=[.42*s*k+.05,0,.3];o.elL=[-.75-.2*s*k,0,0]}
  else if(st==='staff'){o.shR[0]+=.1*s*k;o.shL=[.5*s*k,0,.26];o.elL=[-.8-.2*s*k,0,0]}}
/* ---- basic blows as three key poses: drawn back, landing, followed through. Two for each way of fighting, taken in turn.
   f: how far the left and right foot stand ahead, and how deep the body sinks ---- */
const CUT=[
 [{shR:[-.55,0,-1.5],elR:[-.95,0,0],haR:[.55,0,-.1],shL:[-.75,0,.05],elL:[-.7,0,0],chest:[-.04,-.62,0],spine:[0,-.18,0],head:[0,.6,0],hr:[.02,-.2,0],f:[.16,-.2,-.05]},
  {shR:[-1.18,0,-.35],elR:[-.12,0,0],haR:[1.38,0,-.1],shL:[.1,0,.5],elL:[-.8,0,0],chest:[.14,.02,0],spine:[.05,.05,0],head:[-.05,-.03,0],hr:[.16,.03,0],f:[.33,-.31,-.11]},
  {shR:[-1.0,0,.85],elR:[-.3,0,0],haR:[1.3,0,.15],shL:[.55,0,.62],elL:[-.7,0,0],chest:[.2,.62,0],spine:[.08,.2,0],head:[-.08,-.55,0],hr:[.2,.2,0],f:[.35,-.34,-.13]}],
 [{shR:[-1.0,0,1.0],elR:[-1.15,0,0],haR:[.75,0,.2],shL:[.35,0,.55],elL:[-.8,0,0],chest:[.08,.66,0],spine:[.04,.2,0],head:[0,-.6,0],hr:[.08,.2,0],f:[.1,-.18,-.07]},
  {shR:[-1.22,0,.05],elR:[-.12,0,0],haR:[1.38,0,.05],shL:[-.2,0,.45],elL:[-.8,0,0],chest:[.14,.1,0],spine:[.05,.03,0],head:[-.05,-.1,0],hr:[.16,.05,0],f:[.3,-.28,-.1]},
  {shR:[-1.02,0,-1.2],elR:[-.18,0,0],haR:[1.2,0,-.15],shL:[-.6,0,.3],elL:[-.85,0,0],chest:[.12,-.5,0],spine:[.04,-.15,0],head:[-.05,.5,0],hr:[.14,-.14,0],f:[.32,-.32,-.12]}]];
/* the same blow with the other hand */
const flip=P=>{const o={};for(const n in P){const q=P[n];if(n==='f')o.f=[q[1],q[0],q[2]];else{const m=/[LR]$/.test(n)?n.slice(0,-1)+(n.endsWith('L')?'R':'L'):n;o[m]=[q[0],-q[1],-q[2]]}}return o};
const both=S=>[S,S.map(flip)],guard={shL:[-.5,0,.22],elL:[-1.05,0,0]};
const K={sword:CUT,
 tank:[[{shR:[-2.6,0,-.3],elR:[-.8,0,0],haR:[.75,0,0],...guard,chest:[-.2,-.34,0],spine:[-.04,-.1,0],head:[.12,.3,0],hr:[-.07,-.08,0],f:[.06,-.16,-.02]},
   {shR:[-1.1,0,.12],elR:[-.12,0,0],haR:[.95,0,0],...guard,chest:[.3,.14,0],spine:[.1,.05,0],head:[-.22,-.1,0],hr:[.2,.05,0],f:[.34,-.3,-.13]},
   {shR:[-.74,0,.2],elR:[-.14,0,0],haR:[.72,0,0],...guard,chest:[.4,.22,0],spine:[.12,.06,0],head:[-.3,-.2,0],hr:[.25,.07,0],f:[.36,-.32,-.17]}],
  CUT[0].map(P=>({...P,...guard}))],
 dual:both([{shR:[-.9,0,-1.15],elR:[-1.3,0,0],haR:[.9,0,-.1],shL:[.3,0,.45],elL:[-1.1,0,0],haL:[.2,0,0],chest:[.1,-.55,0],spine:[0,-.15,0],head:[0,.52,0],hr:[.12,-.15,0],f:[.12,-.22,-.08]},
   {shR:[-1.25,0,-.1],elR:[-.25,0,0],haR:[1.3,0,0],shL:[.55,0,.4],elL:[-1.1,0,0],haL:[.1,0,0],chest:[.2,.1,0],spine:[.05,.04,0],head:[-.1,-.08,0],hr:[.24,.05,0],f:[.34,-.34,-.15]},
   {shR:[-1,0,.85],elR:[-.5,0,0],haR:[1.2,0,.1],shL:[.7,0,.35],elL:[-1.1,0,0],haL:[.1,0,0],chest:[.25,.6,0],spine:[.06,.16,0],head:[-.12,-.55,0],hr:[.26,.15,0],f:[.36,-.36,-.17]}]),
 cast:both([{shR:[.3,0,-.4],elR:[-1.6,0,0],haR:[-.5,0,0],shL:[-.5,0,.35],elL:[-.5,0,0],haL:[-.2,0,0],chest:[-.04,-.36,0],spine:[0,-.1,0],head:[0,.36,0],hr:[0,-.12,0],f:[.05,-.12,-.02]},
   {shR:[-1.45,0,.02],elR:[-.12,0,0],haR:[-.7,0,0],shL:[.35,0,.4],elL:[-.9,0,0],haL:[.1,0,0],chest:[.12,.34,0],spine:[.03,.1,0],head:[-.04,-.32,0],hr:[.08,.1,0],f:[.24,-.22,-.05]},
   {shR:[-1.3,0,.22],elR:[-.3,0,0],haR:[-.5,0,0],shL:[.4,0,.4],elL:[-.9,0,0],haL:[.1,0,0],chest:[.13,.4,0],spine:[.03,.12,0],head:[-.04,-.38,0],hr:[.08,.11,0],f:[.24,-.22,-.05]}]),
 staff:[[{shR:[-1.35,0,-.5],elR:[-1.1,0,0],haR:[-.6,-.35,0],shL:[-.5,0,.45],elL:[-.7,0,0],chest:[-.05,-.4,0],spine:[0,-.1,0],head:[0,.42,0],hr:[0,-.1,0],f:[.04,-.16,-.02]},
   {shR:[-1.3,0,-.1],elR:[-.25,0,0],haR:[.2,-.3,0],shL:[.2,0,.45],elL:[-.8,0,0],chest:[.13,.34,0],spine:[.04,.1,0],head:[-.05,-.34,0],hr:[.1,.08,0],f:[.26,-.24,-.07]},
   {shR:[-1.05,0,.18],elR:[-.3,0,0],haR:[.3,-.3,0],shL:[.35,0,.45],elL:[-.8,0,0],chest:[.18,.45,0],spine:[.05,.12,0],head:[-.06,-.45,0],hr:[.12,.1,0],f:[.27,-.25,-.08]}],
  [{shR:[.25,0,-.75],elR:[-.45,0,0],haR:[-.55,-.35,0],shL:[-.8,0,.3],elL:[-.5,0,0],chest:[.06,-.45,0],spine:[0,-.12,0],head:[0,.48,0],hr:[.03,-.12,0],f:[.12,-.14,-.05]},
   {shR:[-1.15,0,-.3],elR:[-.4,0,0],haR:[-.35,-.35,0],shL:[-.2,0,.5],elL:[-.7,0,0],chest:[0,.15,0],spine:[0,.05,0],head:[0,-.15,0],hr:[.03,.03,0],f:[.22,-.2,-.03]},
   {shR:[-1.95,0,-.25],elR:[-.4,0,0],haR:[-.5,-.35,0],shL:[.1,0,.55],elL:[-.7,0,0],chest:[-.1,.3,0],spine:[-.03,.08,0],head:[.05,-.3,0],hr:[-.02,.06,0],f:[.2,-.2,0]}]]};
export const hasCut=st=>!!K[st];export const cutHand=(st,n)=>st==='dual'&&(n&1)?'L':'R';
const Z0=[0,0,0];
/* a blow starts from the pose the hero stands in; joints that a pose leaves out stay where they rest */
const mix=(a,b,k)=>{const o={};for(const n of new Set([...Object.keys(a),...Object.keys(b)])){const p=a[n]||Z0,q=b[n]||Z0;o[n]=[lerp(p[0],q[0],k),lerp(p[1],q[1],k),lerp(p[2],q[2],k)]}return o};
/* t runs 0..1 over the attack and hit is the moment the simulation lands the blow; the weapon crosses the front then */
export function cut(o,G,st,n,t,hit,rest){const[A,B,C]=K[st][n&1],heavy=st==='tank',t0=hit*(heavy?.62:.52),t1=hit,t2=hit+.13,t3=hit+(heavy?.33:.27);let P;
  if(t<t0)P=mix(rest,A,1-(1-t/t0)**2.2);else if(t<t1)P=mix(A,B,((t-t0)/(t1-t0))**(heavy?2.4:1.9));else if(t<t2)P=mix(B,C,1-(1-(t-t1)/(t2-t1))**2.4);else if(t<t3)P=C;else P=mix(C,rest,ss((t-t3)/(1-t3)));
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
/* ---- Lyssara's rifle: butt to the shoulder, eye behind the sight, a short kick for every bullet ---- */
export function snipe(P,G,loc,t,shots,rest){const k=ss(t/(shots[0]*.7))*(1-ss((t-shots.at(-1)-.14)/(.86-shots.at(-1))));let kick=0;for(const s of shots)if(t>=s)kick=Math.max(kick,1-(t-s)/.12);kick=Math.max(0,kick);
  const o={hr:[.03-.05*kick,-.16*k,0],spine:[0,-.1*k,0],chest:[.04-.12*kick,-.4*k,0],head:[.12*k,.62*k,-.12*k]};for(const n in o)P[n]=o[n];plant(P,G,lerp(.05,.22,k),lerp(-.05,-.26,k),lerp(-.012,-.06,k),P.hr[0],.1);
  const F=chestFrame(P,loc),q=arm(P,'R',F,loc,VV(-.1,1.27+.03*kick,.2-.07*kick),VV(-.7,-1,-.2));P.haR=toE(q.invert().multiply(E3([-.14*kick,0,0])));arm(P,'L',F,loc,VV(-.04,1.27+.03*kick,.56-.07*kick),VV(.4,-1,0));P.haL=[0,0,0];
  for(const n of['shL','elL','haL','shR','elR','haR'])P[n]=toE(E3(rest[n]||[0,0,0]).slerp(E3(P[n]),k))}
