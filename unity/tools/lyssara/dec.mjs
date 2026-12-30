import {MeshoptSimplifier as MS} from 'meshoptimizer';import fs from 'fs';await MS.ready;
const [,,d,t0]=process.argv;const F=n=>{const b=fs.readFileSync(d+n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const P=new Float32Array(F('/P')),at=new Float32Array(F('/A'));let I=new Uint32Array(F('/I'));
const sim=(ix,t,e)=>MS.simplifyWithAttributes(ix,P,3,at,5,[.35,.35,.35,.8,.8],null,t*3,e,[])[0];
let L=sim(I,60000,.01);L=sim(L,+t0,.06);fs.writeFileSync(d+'/L',Buffer.from(L.buffer,L.byteOffset,L.byteLength));console.log(I.length/3,L.length/3)
