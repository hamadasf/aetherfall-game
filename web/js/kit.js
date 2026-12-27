// Modelling kit: small helpers that build skinned, vertex-coloured geometry from code.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const C=new THREE.Color();

let D=1;export const setDetail=d=>{D=d};const dt=(n,m)=>n<=m?n:Math.max(m,Math.round(n*D));
/* surface from fn(u,v) */
export function surf(fn,nu=12,nv=8,flip=false){
  nu=dt(nu,5);nv=dt(nv,3);
  const p=[],ix=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv);p.push(q.x,q.y,q.z)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;flip?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
/* stacked rings: [y,rx,rz,cx,cz] ; optional arc a0..a1 (0 = front, + = her left) */
export function loft(rings,n=16,o={}){
  const a0=o.a0??-Math.PI,a1=o.a1??Math.PI,full=o.a0===undefined,e=o.pow||1;
  const m=rings.length-1;
  const at=v=>{const f=v*m,i=Math.min(m-1,Math.floor(f)),t=f-i,R=k=>rings[clamp(k,0,m)],r=[];
    for(let k=0;k<5;k++){const p0=R(i-1)[k]||0,p1=R(i)[k]||0,p2=R(i+1)[k]||0,p3=R(i+2)[k]||0;
      r[k]=o.lin?lerp(p1,p2,t):.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t)}return r};
  if(!o.lin&&D<1)n=dt(n,8);let nv=o.lin?m:Math.max(m,Math.round(m*(o.sub||2)*D));const K=D;D=1;
  const g=surf((u,v)=>{const r=at(v),a=lerp(a0,a1,u),s=Math.sin(a),c=Math.cos(a),w=o.wave?1+o.wave*v*Math.sin(a*(o.wn||9)):1;
    return V((r[3]||0)+Math.sign(s)*Math.abs(s)**e*r[1]*w,r[0],(r[4]||0)+Math.sign(c)*Math.abs(c)**e*r[2]*w)},n,nv,rings[0][0]<rings[m][0]);D=K;
  if(full){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(n+1),b=a+n;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}}
  return g}
export function tube(pts,r=.008,seg,rad=5,closed=false){return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),dt(seg||pts.length*2,4),r,D<1&&rad<=6?3:dt(rad,4),closed)}
/* tapered lock of hair / flame / horn. out = facing direction */
export function strand(pts,w,o={}){
  const c=new THREE.CatmullRomCurve3(pts),n=dt(o.seg||10,4),k=D<1?4:6,flat=o.flat??.35,out=o.out||V(0,0,1),p=[],ix=[];
  for(let i=0;i<=n;i++){const t=i/n,q=c.getPoint(t),T=c.getTangent(t),S=V().crossVectors(T,out).normalize(),N=V().crossVectors(S,T).normalize();
    const ww=w*(o.prof?o.prof(t):Math.pow(1-t,.7)*(t<.18?.55+t*2.5:1));
    for(let j=0;j<k;j++){const a=j/k*Math.PI*2;q.clone();p.push(q.x+S.x*Math.cos(a)*ww+N.x*Math.sin(a)*ww*flat,q.y+S.y*Math.cos(a)*ww+N.y*Math.sin(a)*ww*flat,q.z+S.z*Math.cos(a)*ww+N.z*Math.sin(a)*ww*flat)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k,d=a+k,e=b+k;ix.push(a,b,d,b,e,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
export const gemGeo=(w,h,d)=>{const g=new THREE.OctahedronGeometry(1,0);g.scale(w,h,d);return g};
export const ball=(r,a=1,b=1,c=1,s=14)=>{const g=new THREE.SphereGeometry(r,dt(s,6),Math.ceil(dt(s,6)*.7));g.scale(a,b,c);return g};
export const cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n);
export const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
export const ring=(R,r,n=20)=>new THREE.TorusGeometry(R,r,D<1?4:6,dt(n,8));
export function blade(pts,thick){ // flat outline in XY → faceted blade
  const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));
  const g=new THREE.ExtrudeGeometry(s,{depth:thick*.2,bevelEnabled:true,bevelThickness:thick*.4,bevelSize:thick*.9,bevelSegments:1,curveSegments:8});g.translate(0,0,-thick*.1);return g}
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(s)?V(...s):V(s,s,s));

/* contact shadows baked per vertex: voxelise the surface, then march short rays from each vertex */
function bakeAO(g){const P=g.attributes.position,Nn=g.attributes.normal,C=g.attributes.color,E=g.attributes.mre,ix=g.index.array,S=.022,O=[-1.7,-.3,-1.7],N=[155,115,155],vox=new Uint8Array(N[0]*N[1]*N[2]);
  const at=(x,y,z)=>{const i=(x-O[0])/S|0,j=(y-O[1])/S|0,k=(z-O[2])/S|0;return i<0||j<0||k<0||i>=N[0]||j>=N[1]||k>=N[2]?-1:(k*N[1]+j)*N[0]+i};
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2],ax=P.getX(a),ay=P.getY(a),az=P.getZ(a),bx=P.getX(b)-ax,by=P.getY(b)-ay,bz=P.getZ(b)-az,cx=P.getX(c)-ax,cy=P.getY(c)-ay,cz=P.getZ(c)-az;const n=Math.min(10,1+Math.ceil(Math.max(Math.hypot(bx,by,bz),Math.hypot(cx,cy,cz))/S));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,q=at(ax+bx*u+cx*v,ay+by*u+cy*v,az+bz*u+cz*v);if(q>=0)vox[q]=1}}
  const D=[];for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,r=Math.sqrt(1-y*y),a=i*2.39996;D.push([Math.cos(a)*r,y,Math.sin(a)*r])}
  for(let i=0;i<P.count;i++){if(E.getZ(i)>.4)continue;const nx=Nn.getX(i),ny=Nn.getY(i),nz=Nn.getZ(i),x=P.getX(i),y=P.getY(i),z=P.getZ(i);let o1=0,w1=0,o2=0,w2=0;for(const d of D){const k=d[0]*nx+d[1]*ny+d[2]*nz,q=Math.abs(k);if(q<.2)continue;let h=0;for(let s=2;s<8;s++){const v=at(x+d[0]*S*s,y+d[1]*S*s,z+d[2]*S*s);if(v>=0&&vox[v]){h=1-(s-2)/8;break}}if(k>0){o1+=h*q;w1+=q}else{o2+=h*q;w2+=q}}
    const o=Math.min(w1?o1/w1:0,w2?o2/w2:0)*.55+(w1?o1/w1:0)*.45,f=1-.62*Math.pow(o,.85);C.setXYZ(i,C.getX(i)*f,C.getY(i)*f*(.98+.02*f),C.getZ(i)*f)}}

export class Builder{
  constructor(bones){this.B={};this.list=[];this.parts=[];
    for(const [n,par,x,y,z] of bones){const b=new THREE.Bone();b.name=n;b.userData.abs=V(x,y,z);const P=this.B[par];
      b.position.copy(b.userData.abs);if(P){b.position.sub(P.userData.abs);P.add(b)}this.B[n]=b;b.userData.i=this.list.length;this.list.push(b)}}
  add(g,color,o={}){
    g=g.index?g:(()=>{const n=g.attributes.position.count;g.setIndex([...Array(n).keys()]);return g})();
    if(o.flat){g=g.toNonIndexed();g.computeVertexNormals();g.setIndex([...Array(g.attributes.position.count).keys()])}
    if(o.t)g.applyMatrix4(o.t);
    for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
    const n=g.attributes.position.count,P=g.attributes.position,c=new Float32Array(n*3),m=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
    C.set(color);const c2=o.c2?new THREE.Color(o.c2):null,cc=new THREE.Color();
    if(o.c2&&!o.g){g.computeBoundingBox()}
    const bb=g.boundingBox;
    for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);cc.copy(C);
      if(c2)cc.lerp(c2,o.g?clamp(o.g(x,y,z)):(bb.max.y-y)/(bb.max.y-bb.min.y||1));
      c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b;m[i*3]=o.m??0;m[i*3+1]=o.r??.7;m[i*3+2]=o.e??0;
      const W=o.w?o.w(x,y,z):[[o.b||'root',1]];
      for(let k=0;k<W.length&&k<4;k++){const b=this.B[W[k][0]];si[i*4+k]=b?b.userData.i:0;sw[i*4+k]=W[k][1]}}
    g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('mre',new THREE.BufferAttribute(m,3));
    g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
    this.parts.push(g);return this}
  geometry(ao=true){const g=mergeGeometries(this.parts,false);g.computeBoundingSphere();if(ao)bakeAO(g);return g}
  layout(){return this.list.map(b=>({n:b.name,p:b.parent?b.parent.name:null,x:b.position.toArray(),a:b.userData.abs.toArray()}))}
}
export function makeSkeleton(layout){
  const by={},bones=[],inv=[];for(const l of layout){const b=new THREE.Bone();b.name=l.n;b.position.fromArray(l.x);if(l.p)by[l.p].add(b);by[l.n]=b;bones.push(b);inv.push(new THREE.Matrix4().makeTranslation(-l.a[0],-l.a[1],-l.a[2]))}
  return{by,bones,skeleton:new THREE.Skeleton(bones,inv)}}

/* one shared look for every character: metal / cloth / glow come from vertex data */
export function charMaterial(o={}){
  const u={uRim:{value:new THREE.Color(o.rim||'#8fb8ff')},uFlash:{value:0},uFlashC:{value:new THREE.Color('#fff')},uPulse:{value:1},uRimP:{value:o.rimP??.5}};
  const m=new THREE.MeshStandardMaterial({vertexColors:!o.map,map:o.map||null,metalness:o.map?0:1,roughness:o.map?.62:1,side:o.map?THREE.FrontSide:THREE.DoubleSide,envMapIntensity:o.env??1});
  m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+(o.map?'':'attribute vec3 mre;')+'varying vec3 vMre;varying vec3 vBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBind=position;'+(o.map?'vMre=vec3(0.);':'vMre=mre;'));
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vMre;varying vec3 vBind;uniform vec3 uRim,uFlashC;uniform float uFlash,uPulse,uRimP;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <roughnessmap_fragment>',o.map?'#include <roughnessmap_fragment>':`float nn=n3(vBind*26.)*.6+n3(vBind*90.)*.4;
float isM=smoothstep(.3,.7,vMre.x),isC=(1.-isM)*smoothstep(.78,.86,vMre.y);
float fold=n3(vec3(vBind.x*19.+n3(vBind*5.)*2.,vBind.y*2.6,vBind.z*19.))*.7+n3(vec3(vBind.x*43.,vBind.y*5.,vBind.z*43.))*.3;
float weave=.5+.5*sin(vBind.y*900.)*sin((vBind.x+vBind.z)*900.);
float scr=smoothstep(.72,.8,n3(vec3(vBind.x*150.,vBind.y*22.,vBind.z*150.)));
float bh=mix(nn*.35,fold*1.5,isC)+isM*nn*.1;
diffuseColor.rgb*=mix(mix(.82,1.1,nn),mix(.5,1.22,fold)*mix(.96,1.04,weave),isC);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.35+.02,isM*scr*.5);
float roughnessFactor=clamp(vMre.y+(nn-.5)*.3*vMre.x-scr*.1*isM,.12,1.);`)
    .replace('#include <normal_fragment_maps>',o.map?'#include <normal_fragment_maps>':`{vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(bh),hy=dFdy(bh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);det*=faceDirection;vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal+gr*mix(.003,.014,isC));}`)
    .replace('#include <metalnessmap_fragment>',o.map?'#include <metalnessmap_fragment>':'float metalnessFactor=vMre.x;')
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance+=diffuseColor.rgb*vMre.z*uPulse*.62;`)
    .replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);
outgoingLight+=uRim*fr*uRimP*(gl_FrontFacing?1.:.0);outgoingLight=mix(outgoingLight,uFlashC,uFlash);
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>o.map?'cm':'cv';
  return m}
