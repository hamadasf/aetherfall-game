// Sculpted props (weapons, trees, cliffs): compact geometry + texture, two levels of detail each.
import * as THREE from 'three';
export const PK={};export const PROPS=['sword','hammer','dagger','bow','cannon','shield','staff','tree','cliff','anchor','scepter','boom','rifle','cards','sickle','sunham','sunsh','saber','tbow','lotus','icesh','fang','fan'];
export async function texImg(url,o={}){const r=await fetch(url);if(!r.ok)throw new Error(url);const b=await createImageBitmap(await r.blob(),{imageOrientation:'none'});const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=o.an||6;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t}
export async function loadProp(id,tick){const f=async()=>{const r=await fetch(`a/g_${id}.json`);if(!r.ok)throw new Error(id);const j=await r.json();tick?.();return j};const[h,tex]=await Promise.all([f(),texImg(`a/y_${id}.webp`).then(t=>(tick?.(),t))]);
 const s=atob(h.data),by=new Uint8Array(s.length);for(let i=0;i<s.length;i++)by[i]=s.charCodeAt(i);let o=0;const take=(T,n)=>{const a=new T(by.buffer,o,n);o+=Math.ceil(a.byteLength/4)*4;return a},n=h.n;const P=take(Uint16Array,n*4),N=take(Int8Array,n*4),U=take(Uint16Array,n*2),I0=take(Uint16Array,h.i0),I1=take(Uint16Array,h.i1);
 const p=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)p[i*3+j]=P[i*4+j]/65535*h.sc+h.mn[j];const at=[new THREE.BufferAttribute(p,3),new THREE.BufferAttribute(N,4,true),new THREE.BufferAttribute(U,2,true)];
 PK[id]={mn:h.mn,mx:h.mx,tex,geo:[I0,I1].map(ix=>{const g=new THREE.BufferGeometry();g.setAttribute('position',at[0]);g.setAttribute('normal',at[1]);g.setAttribute('uv',at[2]);g.setIndex(new THREE.BufferAttribute(ix,1));return g})}}
export const GT={};export const GROUND=['grass','stone','dirt'];
export const loadGround=(n,tick)=>texImg(`a/z_${n}.webp`,{rep:1,an:8}).then(t=>{GT[n]=t;tick?.()});
export const TR={};export const loadTrees=tick=>texImg('a/y_trees.webp',{an:4}).then(t=>{t.generateMipmaps=true;TR.t=t;tick?.()});
