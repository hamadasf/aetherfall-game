// Recorded effects, voices and music. Everything is fetched early and decoded on the first touch.
import {SFX,VOX,LOOP} from './snd.js';
import {SFX2,VOX2,VOXE} from './snd2.js';
import {isEn} from './i18n.js';
let C=null,out,fxG,muG,voG,amG,rev,duck,B={},want=null,cur=null,amb=null;export const vol={fx:.8,mu:.45,vo:.9};
const raw={};const get=n=>raw[n]||(raw[n]=fetch(`a/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(()=>{raw[n]=null;return null}));
const buf=n=>B[n]||(B[n]=get(n).then(a=>a?C.decodeAudioData(a.slice(0)):null).catch(()=>null).then(b=>{if(!b)delete B[n];else B[n].v=b;return b}));
get('sfx');get('vox');get('m_lobby');get('sfx2');get('vox2');
/* the announcer speaks the language of the game; his English file is fetched only when it is needed */
export const tongue=()=>{if(isEn()&&C)buf('voxe')};
export function unlock(){if(C){if(C.state==='suspended'&&!document.hidden)C.resume();return}try{C=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}catch{return}
  out=C.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=4;out.attack.value=.004;out.release.value=.16;out.connect(C.destination);
  const g=(v,d)=>{const q=C.createGain();q.gain.value=v;q.connect(d);return q};duck=g(1,out);fxG=g(vol.fx,out);voG=g(vol.vo,out);muG=g(vol.mu,duck);amG=g(vol.fx,duck);
  const L=C.sampleRate*1.3|0,ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.4)}rev=C.createConvolver();rev.buffer=ir;rev.connect(g(.16,out));
  buf('sfx');buf('vox');buf('sfx2');buf('vox2');tongue();if(want)music(want)}
export function setVol(k,v){vol[k]=v;if(!C)return;const t=C.currentTime;if(k==='fx'){fxG.gain.setTargetAtTime(v,t,.05);amG.gain.setTargetAtTime(v,t,.05)}else(k==='mu'?muG:voG).gain.setTargetAtTime(v,t,.05)}
/* per-sound level, and the shortest gap before the same sound may play again */
const LV={mini:.5,hit:.6,gold:.7,click:.8,open:.7,heal:.7,crit:.85,tower:.7,horn:.75,roar:.9,multi:.95},GAP={step:.2,plate:.1,hit:.07,mini:.14,gold:.12,heal:.7,shield:.3,crit:.09,boom:.12,tower:.12,towerFall:.5,back:.05};
const ALIAS={back:'open',beam:'aylin_3'},last={};let live=0;
let quiet=0;export const hush=v=>{quiet=v};
export function sfx(n,v=1,pan=0){if(quiet)return;n=ALIAS[n]||n;const L=SFX[n]||SFX2[n],b=B[SFX[n]?'sfx':'sfx2']?.v;if(!L||!b||!C||C.state!=='running'||v<.05)return;const t=C.currentTime;if(t-(last[n]||0)<(GAP[n]||.05)||live>22&&v<.6)return;last[n]=t;
  const[o,d]=L[Math.random()*L.length|0],s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=n==='win'||n==='lose'||n==='horn'||n==='multi'?1:.95+Math.random()*.1;g.gain.value=v*(LV[n]??1);s.connect(g);let e=g;if(pan&&C.createStereoPanner){const p=C.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,pan));g.connect(p);e=p}e.connect(fxG);if(d>.9)e.connect(rev);live++;s.onended=()=>live--;s.start(t,o,d)}
/* voices: one at a time, the important line wins, one line may wait */
let vs=null,vp=0,vend=0,wait_=null;
export function voice(n,p=1){if(quiet)return false;const E=isEn()&&VOXE[n]&&B.voxe?.v,L=E?VOXE[n]:VOX[n]||VOX2[n],b=E||B[VOX[n]?'vox':'vox2']?.v;if(!L||!b||!C||C.state!=='running'||vol.vo<.02)return false;const t=C.currentTime;if(t<vend-.08){if(p>vp){try{vs.stop()}catch{}}else{if(p>=2)wait_=[n,p,t];return false}}
  const[o,d]=L[0],s=C.createBufferSource();s.buffer=b;s.connect(voG);s.connect(rev);s.start(t,o,d);vs=s;vp=p;vend=t+d;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.42,t,.06);duck.gain.setTargetAtTime(1,t+d,.35);s.onended=()=>{if(vs===s){vs=null;vp=0;const w=wait_;wait_=null;if(w&&C.currentTime-w[2]<2.5)voice(w[0],w[1])}};return true}
function loop(b,k,g,fade){const s=C.createBufferSource(),q=C.createGain(),t=C.currentTime;s.buffer=b;s.loop=true;[s.loopStart,s.loopEnd]=LOOP[k];q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(1,t+fade);s.connect(q);q.connect(g);s.start(t,LOOP[k][0]);return{s,q,k}}
const stop=(m,f)=>{if(!m)return;const t=C.currentTime;m.q.gain.cancelScheduledValues(t);m.q.gain.setTargetAtTime(0,t,f/3);m.s.stop(t+f+.1)};
export async function music(k){want=k;if(!C)return;if(cur?.k===k)return;stop(cur,.9);cur=null;stop(amb,.9);amb=null;if(!k)return;const n='m_'+k,b=await buf(n);if(want!==k||cur)return;for(const q of['m_lobby','m_battle'])if(q!==n&&B[q])delete B[q];if(b)cur=loop(b,k,muG,1.2);if(k==='battle'){const a=await buf('m_amb');if(want===k&&a&&!amb)amb=loop(a,'amb',amG,2)}}
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.suspend():C.resume()});
