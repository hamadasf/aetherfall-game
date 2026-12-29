// The six heroes: every body, costume and weapon is modelled here in code; faces come from the painted portraits.
import {note} from './diag.js';
import * as THREE from 'three';
import {smoothOf,beat,stride,runLegs,runBody,plant,cut,hasCut,cutHand,shot,snipe,Blend} from './motion.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {V,M,Builder,setDetail,loft,surf,strand,tube,gemGeo,ball,cyl,box,ring,blade,lerp,clamp,smooth,makeSkeleton,charMaterial} from './kit.js';
import {PK,texImg} from './assets.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const GOLD='#e0a53c';
const SKIN={cela:'#e2ab99',azar:'#a86b45',nyra:'#d9a096',borgan:'#ac6e4e',aylin:'#ab6e52',zafir:'#a86b45'};

/* palettes: [default, skin 2, skin 3] */
export const PAL={
 aylin:[{arm:'#ece6da',suit:'#1b2140',cloth:'#1b2a9e',gem:'#22e6dc',hair:'#eceaf0',gold:GOLD},{arm:'#2a2433',suit:'#120f1c',cloth:'#a3183f',gem:'#ff4a6e',hair:'#f4c9d2',gold:'#d9b27a'},{arm:'#f6f0ff',suit:'#5b3aa8',cloth:'#0d9c8c',gem:'#ffd84a',hair:'#ffd9a0',gold:'#f5c85a'}],
 azar:[{arm:'#3b3532',suit:'#2a1d18',cloth:'#a5141a',gem:'#ff5a14',hair:'#1d1514',gold:GOLD},{arm:'#1f2c44',suit:'#141a2a',cloth:'#1d56b8',gem:'#38b6ff',hair:'#d8dfe8',gold:'#cfd6e2'},{arm:'#e9dfc8',suit:'#5c3a1c',cloth:'#0f7a53',gem:'#9dff4a',hair:'#3a2416',gold:'#f0c050'}],
 nyra:[{arm:'#2a1748',suit:'#241238',cloth:'#4b2191',gem:'#b04dff',hair:'#1a1024',gold:'#d9a860'},{arm:'#5a0f22',suit:'#2b0812',cloth:'#a81636',gem:'#ff5a4a',hair:'#e9dfe6',gold:'#e8b860'},{arm:'#dfeaf6',suit:'#31507a',cloth:'#5fa9e0',gem:'#6be8ff',hair:'#23365e',gold:'#e6d28a'}],
 borgan:[{arm:'#8ea3bf',suit:'#23262f',cloth:'#17337f',gem:'#2f86ff',hair:'#ebe6df',gold:GOLD},{arm:'#5a3b2c',suit:'#241913',cloth:'#8c1f14',gem:'#ff7a1e',hair:'#b5521c',gold:'#e8a83c'},{arm:'#4d5a4a',suit:'#1d241c',cloth:'#2f6b34',gem:'#6dff6a',hair:'#3a2c20',gold:'#d8b45a'}],
 zafir:[{arm:'#1d5a3b',suit:'#2b211b',cloth:'#16603a',gem:'#25e070',hair:'#1c1614',gold:GOLD},{arm:'#2a2a38',suit:'#16151d',cloth:'#2b2f45',gem:'#9fd2ff',hair:'#dfe4ee',gold:'#b9c4d6'},{arm:'#7a4a12',suit:'#2e1d12',cloth:'#b5761a',gem:'#ffc52e',hair:'#120d0a',gold:'#ffd676'}],
 cela:[{arm:'#f1f3fb',suit:'#22407f',cloth:'#2f62d8',gem:'#5ab8ff',hair:'#e6e4ec',gold:'#e6b45a'},{arm:'#3a2f56',suit:'#1d1733',cloth:'#7a3bd0',gem:'#e07bff',hair:'#ffb3d9',gold:'#e8c78a'},{arm:'#fff2d8',suit:'#7a2c18',cloth:'#e0651c',gem:'#ffb02e',hair:'#7a2a16',gold:'#f3c45c'}],
 sidra:[{arm:'#f7ead9',suit:'#5a2f2c',cloth:'#f07a72',gem:'#ff6f9c',hair:'#c9745e',gold:'#e6b45a'},{arm:'#e6f2ff',suit:'#23345c',cloth:'#4aa7d8',gem:'#7fe6ff',hair:'#c9745e',gold:'#d8dfe8'},{arm:'#f3ffe6',suit:'#2c4a26',cloth:'#8a56d8',gem:'#c79bff',hair:'#c9745e',gold:'#f3c45c'}],
 dahham:[{arm:'#8a6a3a',suit:'#24303a',cloth:'#4f8f86',gem:'#3df0d8',hair:'#1c1614',gold:'#c9973f'},{arm:'#8a6a3a',suit:'#24303a',cloth:'#9c2f22',gem:'#ff7a3a',hair:'#1c1614',gold:'#c9973f'},{arm:'#8a6a3a',suit:'#24303a',cloth:'#4650b8',gem:'#8fb0ff',hair:'#1c1614',gold:'#c9973f'}],
 sarmad:[{arm:'#3a2352',suit:'#1d1430',cloth:'#4a2a7a',gem:'#ff2e63',hair:'#17131c',gold:'#d9a548'},{arm:'#3a2352',suit:'#1d1430',cloth:'#1f6a5a',gem:'#4affb0',hair:'#17131c',gold:'#d9a548'},{arm:'#3a2352',suit:'#1d1430',cloth:'#b9b4c8',gem:'#8fd0ff',hair:'#17131c',gold:'#d9a548'}],
 yazan:[{arm:'#e0a832',suit:'#3a2418',cloth:'#1d6a48',gem:'#ffc62e',hair:'#3a2214',gold:'#e6b045'},{arm:'#e0a832',suit:'#3a2418',cloth:'#7a1f5c',gem:'#ff6ad0',hair:'#3a2214',gold:'#e6b045'},{arm:'#e0a832',suit:'#3a2418',cloth:'#1f4fae',gem:'#5ac0ff',hair:'#3a2214',gold:'#e6b045'}],
 nawara:[{arm:'#6f8a2a',suit:'#4a5a22',cloth:'#d8691e',gem:'#ff9d3c',hair:'#d8691e',gold:'#d9b040'},{arm:'#6f8a2a',suit:'#4a5a22',cloth:'#dfe6f0',gem:'#8fe0ff',hair:'#dfe6f0',gold:'#d9b040'},{arm:'#6f8a2a',suit:'#4a5a22',cloth:'#5a4a78',gem:'#d08cff',hair:'#5a4a78',gold:'#d9b040'}],
 layal:[{arm:'#a9b2c4',suit:'#2c3448',cloth:'#4a4a98',gem:'#8f9dff',hair:'#1a1c28',gold:'#c3cbe0'},{arm:'#a9b2c4',suit:'#2c3448',cloth:'#a8324a',gem:'#ff6a7a',hair:'#1a1c28',gold:'#c3cbe0'},{arm:'#a9b2c4',suit:'#2c3448',cloth:'#c9a25a',gem:'#ffd98a',hair:'#1a1c28',gold:'#c3cbe0'}],
 kairn:[{arm:'#3a3048',suit:'#231a2c',cloth:'#b3262a',gem:'#ff5a2a',hair:'#17131a',gold:'#d9a860'},{arm:'#3a3048',suit:'#231a2c',cloth:'#2a6fb8',gem:'#5ac8ff',hair:'#17131a',gold:'#d9a860'},{arm:'#3a3048',suit:'#231a2c',cloth:'#d8b45a',gem:'#ffe08a',hair:'#17131a',gold:'#d9a860'}],
 orun:[{arm:'#efe6d4',suit:'#5a4632',cloth:'#8a1f36',gem:'#ffb13e',hair:'#3a2a1a',gold:'#e6b045'},{arm:'#efe6d4',suit:'#5a4632',cloth:'#1f4a9c',gem:'#5ab8ff',hair:'#3a2a1a',gold:'#e6b045'},{arm:'#efe6d4',suit:'#5a4632',cloth:'#2a6a3c',gem:'#8dff7a',hair:'#3a2a1a',gold:'#e6b045'}],
 ziren:[{arm:'#dfe2ee',suit:'#1c1f2a',cloth:'#2a3ac8',gem:'#40d7ff',hair:'#e4e6f0',gold:'#d8c08a'},{arm:'#dfe2ee',suit:'#1c1f2a',cloth:'#b8232f',gem:'#ff5a5a',hair:'#e4e6f0',gold:'#d8c08a'},{arm:'#dfe2ee',suit:'#1c1f2a',cloth:'#7a35c8',gem:'#d07bff',hair:'#e4e6f0',gold:'#d8c08a'}],
 liora:[{arm:'#6a5240',suit:'#2e2a2c',cloth:'#1f7a74',gem:'#27dcc7',hair:'#a8431c',gold:'#c9c2b0'},{arm:'#6a5240',suit:'#2e2a2c',cloth:'#8a2f6a',gem:'#ff7ad0',hair:'#a8431c',gold:'#c9c2b0'},{arm:'#6a5240',suit:'#2e2a2c',cloth:'#b8741f',gem:'#ffc04a',hair:'#a8431c',gold:'#c9c2b0'}],
 lotara:[{arm:'#c23a5a',suit:'#1c1418',cloth:'#b8285a',gem:'#ff3d76',hair:'#17131a',gold:'#e6b45a'},{arm:'#c23a5a',suit:'#1c1418',cloth:'#2f7ab8',gem:'#6fd0ff',hair:'#17131a',gold:'#e6b45a'},{arm:'#c23a5a',suit:'#1c1418',cloth:'#4a9a54',gem:'#a8ff7a',hair:'#17131a',gold:'#e6b45a'}],
 aldren:[{arm:'#c8d2e6',suit:'#5a6f98',cloth:'#8fb4e8',gem:'#59a8ff',hair:'#e8ebf5',gold:'#dfe6f2'},{arm:'#c8d2e6',suit:'#5a6f98',cloth:'#a83a6a',gem:'#ff7ab8',hair:'#e8ebf5',gold:'#dfe6f2'},{arm:'#c8d2e6',suit:'#5a6f98',cloth:'#3a9a86',gem:'#6affd8',hair:'#e8ebf5',gold:'#dfe6f2'}],
 neris:[{arm:'#6a4a30',suit:'#3a281e',cloth:'#4c7a34',gem:'#17f68e',hair:'#17120f',gold:'#c99a4a'},{arm:'#6a4a30',suit:'#3a281e',cloth:'#b0482a',gem:'#ff8a3a',hair:'#17120f',gold:'#c99a4a'},{arm:'#6a4a30',suit:'#3a281e',cloth:'#3a6ab0',gem:'#5ac0ff',hair:'#17120f',gold:'#c99a4a'}]};

const SHAPE={sidra:{f:1,b:.98},aylin:{f:1,b:1},cela:{f:1,b:.97},nyra:{f:1,b:.98},azar:{f:0,b:1.06},zafir:{f:0,b:.95},borgan:{f:0,b:1.34}};
const chain=(v,s)=>{for(let i=0;i<s.length-1;i++){const[a,x]=s[i],[b,y]=s[i+1];if((v-x)*(v-y)<=0){const t=(v-x)/(y-x);return[[a,1-t],[b,t]]}}
  return[[Math.abs(v-s[0][1])<Math.abs(v-s.at(-1)[1])?s[0][0]:s.at(-1)[0],1]]};

let HD=[56,46];
function headGeo(fem,wide=1){
  const g=new THREE.SphereGeometry(1,wide<0?1:HD[0],HD[1]),P=g.attributes.position,uv=g.attributes.uv,F=.272;
  const G=(x,s)=>Math.exp(-(x*x)/(s*s));
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    let Y=y>0?y*.128:y*.143;const t=clamp(-Y/.143);
    const jaw=1-(fem?.44:.3)*smooth(.25,1.05,t)*t;
    let X=x*.0835*wide*jaw*(1+.05*G(Y,.05)),Z=z>0?z*(.098-.012*smooth(.2,1,t)):z*(.112-.03*t);
    if(z>0){const f=smooth(.2,.75,z);
      const nose=Y<.012&&Y>-.078?smooth(.012,-.056,Y)*(1-smooth(-.058,-.076,Y)):0;
      Z+=f*((fem?.021:.027)*G(X,fem?.0125:.015)*nose
        -.0085*(G(X-.036,.019)+G(X+.036,.019))*G(Y-.002,.015)
        +(fem?.002:.007)*G(Y-.028,.014)*G(X,.06)
        +.0055*G(X,.024)*G(Y+.087,.013)+.006*G(X,.022)*G(Y+.128,.014)
        -.004*G(X,.03)*G(Y+.103,.007));}
    P.setXYZ(i,X,Y,Z);z<-.12?uv.setXY(i,.5,.9):uv.setXY(i,.505+X/F/wide,1-(.40-Y/F));}
  g.computeVertexNormals();return g}

const NEW5=new Set(['dahham','sarmad','yazan','nawara','layal','kairn','orun','ziren','liora','lotara','aldren','neris']);
export function buildHero(id,skin=0,wpOnly=false){if(id==='sidra'||NEW5.has(id)){if(wpOnly)return{};id={dahham:'borgan',yazan:'azar',layal:'cela',orun:'borgan',aldren:'borgan',kairn:'zafir',ziren:'azar',liora:'cela',neris:'zafir'}[id]||'nyra'}
  const p=PAL[id][skin],{f,b}=SHAPE[id],sk=SKIN[id],gold=p.gold;
  const sx=(f?.165:.205)*b,hx=(f?.085:.092)*(b>1.2?1.2:1),top=f?1.47:1.5;
  const EYE=f?1.685:1.735,ex=sx+.035,wx=sx+.06;
  const Bn=[['root',null,0,0,0],['hips','root',0,1,0],['spine','hips',0,1.16,0],['chest','spine',0,1.33,0],['neck','chest',0,top+.05,-.005],['head','neck',0,EYE-.09,.0],
   ['shL','chest',sx,top-.03,0],['elL','shL',ex,top-.31,0],['haL','elL',wx,top-.565,0],['wpL','haL',wx,top-.64,.01],
   ['shR','chest',-sx,top-.03,0],['elR','shR',-ex,top-.31,0],['haR','elR',-wx,top-.565,0],['wpR','haR',-wx,top-.64,.01],
   ['hipL','hips',hx,.95,0],['knL','hipL',hx+.012,.52,.0],['anL','knL',hx+.014,.1,-.01],['hipR','hips',-hx,.95,0],['knR','hipR',-hx-.012,.52,0],['anR','knR',-hx-.014,.1,-.01],
   ['c1','chest',0,top-.02,-.12*b],['c2','c1',0,1.05,-.17*b],['c3','c2',0,.62,-.2*b],
   ['h1','head',0,EYE-.02,-.09],['h2','h1',0,EYE-.3,-.12],['h3','h2',0,EYE-.6,-.13],['skF','hips',0,1,.1],['skB','hips',0,1,-.1]];
  const B=new Builder(Bn),wps={wpR:[],wpL:[]},add=(g,c,o)=>{if(wpOnly&&!(o.b==='wpR'||o.b==='wpL'))return;B.add(g,c,o);if(wpOnly)wps[o.b].push(B.parts.pop())};
  const metal={m:.92,r:.3},cloth={r:.88},gm={m:1,r:.24};
  const torsoW=(x,y)=>chain(y,[['hips',1.02],['spine',1.18],['chest',1.36]]);
  const armW=s=>(x,y)=>{const t=smooth(top-.26,top-.36,y);const a=smooth(top-.03,top-.13,y);return y>top-.2?[['chest',(1-a)*.6],['sh'+s,1-(1-a)*.6]]:[['sh'+s,1-t],['el'+s,t]]};
  const legW=s=>(x,y)=>{if(y>.8){const t=smooth(1,.84,y);return[['hips',1-t],['hip'+s,t]]}const t=smooth(.58,.46,y);return[['hip'+s,1-t],['kn'+s,t]]};
  const S=[['L',1],['R',-1]];
  /* plate wrapped round a body part, with a gold rim */
  const plate=(q,c,o={},rim=.007)=>{const{y0,y1,a0,a1,rx,rz=rx,cx=0,cz=0,tip=0,tipT=0,fl=0,bul=0}=q;
    const fn=(u,v)=>{const a=lerp(a0,a1,u),k=1-Math.abs(2*u-1),y=lerp(y0+tipT*k,y1-tip*k,v),R=1+fl*v+bul*sin(PI*v);return V(cx+sin(a)*rx*R,y,cz+cos(a)*rz*R)};
    add(surf(fn,12,6),c,{...metal,r:.42,...o});
    if(q.ribs)for(const u of q.ribs)add(tube([.04,.3,.6,.95].map(v=>{const w=.5+(u-.5)*lerp(q.fan??1,1,v),z=fn(w,v);return V((z.x-cx)*1.012+cx,z.y,(z.z-cz)*1.012+cz)}),rim*.55,10,4),gold,{...o,...gm,e:0});
    if(rim){const N=8,pts=[];for(let i=0;i<N;i++)pts.push(fn(i/N,0));for(let i=0;i<N/2;i++)pts.push(fn(1,i/N*2));for(let i=0;i<N;i++)pts.push(fn(1-i/N,1));for(let i=0;i<N/2;i++)pts.push(fn(0,1-i/N*2));
      add(tube(pts,rim,44,5,true),gold,{...o,...gm,e:0})}};
  const jewel=(x,y,z,s,o,rot=0)=>{add(gemGeo(s*1.0,s*1.45,s*.35),gold,{...o,...gm,e:0,t:M(x,y,z-s*.12,0,rot,0)});add(gemGeo(s*.66,s*1.0,s*.52),p.gem,{...o,m:.1,r:.1,e:1.1,flat:1,t:M(x,y,z+s*.05,0,rot,0)})};
  const pauldron=(s,k,layers,c,o={})=>{const cx=(sx+.012)*k,cy=top-.02,bn={b:'sh'+s};
    for(let i=0;i<layers;i++){const R=(o.R||.115)*(1-.07*i)*(b>1.2?1.2:1),t0=lerp(o.t0??.12,1.25,i/layers),t1=t0+.75,ph=o.ph||1.35;
      const fn=(u,v)=>{const a=lerp(-ph,ph,u),q=1-Math.abs(2*u-1),t=lerp(t0,t1+(o.tip??.22)*q,v),rr=R*(1+.14*v);return V(cx+k*rr*sin(t)*cos(a)*1.05,cy+rr*cos(t),rr*sin(t)*sin(a)*1.08)};
      add(surf(fn,14,6),c,{...metal,r:.42,...bn});const pts=[];for(let j=0;j<=10;j++)pts.push(fn(j/10,1));for(let j=1;j<4;j++)pts.push(fn(1,1-j/4));for(let j=10;j>=0;j--)pts.push(fn(j/10,0));for(let j=1;j<4;j++)pts.push(fn(0,j/4));
      add(tube(pts,.0075,50,5,true),gold,{...bn,...gm});
      if(i===0&&o.ribs)for(const u of[.25,.5,.75])add(tube([0,.3,.6,1].map(v=>fn(u,v).multiplyScalar(1.004)),.004,8,4),gold,{...bn,...gm})}
    if(o.gem)jewel(cx+k*.128*(b>1.2?1.2:1),cy-.055,0,.026,bn,k*PI/2)};
  const cape=(o={})=>{const w=o.w||.2,len=o.len||.95,c=o.c||p.cloth,y0=top+.0;
    const fn=(u,v)=>{const a=(u-.5)*2,W=lerp(w,w*(o.fl||1.75),v),wav=(sin(a*9+v*2)*.034+sin(a*21-v*3)*.011)*Math.min(1,v*1.6);return V(a*W,y0-v*len-(1-a*a)*(o.pt||.1)*v,-.105*b-.1*v-wav-(1-Math.abs(a))*.03+ (Math.abs(a)**3)*.06*(1-v))};
    const w3=(x,y)=>chain(y,[['chest',y0+.01],['c1',y0-.12],['c2',.95],['c3',.45]]);
    add(surf(fn,44,18),c,{...cloth,w:w3,c2:o.c2,g:(x,y)=>smooth(1.2,.3,y)*.7});
    const E=[];for(let i=0;i<=8;i++)E.push(fn(0,i/8));for(let i=1;i<=22;i++)E.push(fn(i/22,1));for(let i=7;i>=0;i--)E.push(fn(1,i/8));add(tube(E,.0075,90,4),gold,{...gm,w:w3})};
  const scarf=(c,o={})=>{const k=(f?1:1.14)*(b>1.2?1.15:1)+(o.r||0)*4;
    add(surf((u,v)=>{const a=u*2*PI,sd=sin(a),cd=cos(a),fold=.013*sin(v*15+sd*2.2+cos(a*2)*1.1)+.006*sin(v*31+a*3);const R=(lerp(.07,.17,v**.8)+fold)*k,dr=Math.max(0,cd)*.055*v;return V(sd*R*1.02,top+.105-.15*v-dr+.012*cos(a*3+v*4),cd*R*.9+.004)},40,22),c,{...cloth,b:'chest',c2:o.c2||new THREE.Color(c).multiplyScalar(.45).getStyle(),g:(x,y,z)=>.5+.5*sin((top+.105-y)*100+Math.atan2(x,z)*1.4)})};
  const skirt=(o)=>{const{len=.35,y=1.03,r=.155,fl=1.5,a0,a1,c=p.cloth,trim=1,n=20}=o;const fn=(u,v)=>{const a=lerp(a0,a1,u),R=lerp(r,r*fl,v)*(1+(.075*sin(a*13)+.03*sin(a*29+1))*Math.min(1,v*1.5));return V(sin(a)*R*1.03,y-len*v-.012*cos(a*13)*v,cos(a)*R*.85)};
    const w=(x,yy,z)=>{const t=smooth(y-.02,y-len*.7,yy)*.85,s=x>0?'hipL':'hipR',m=clamp(Math.abs(x)/.09);return[['hips',1-t],[s,t*(.35+.65*m)*.8],[z>0?'skF':'skB',t*(1-(.35+.65*m)*.8)]]};
    add(surf(fn,Math.round(n*1.7),8),c,{...cloth,w,c2:o.c2});if(trim){const E=[];for(let i=0;i<=20;i++)E.push(fn(i/20,.9).multiplyScalar(1.002));add(tube(E,.0028,50,3),gold,{...gm,w})}if(trim){const E=[];for(let i=0;i<=20;i++)E.push(fn(i/20,1));add(tube(E,.006,50,4),gold,{...gm,w});}};

  /* ---- body ---- */
  const T=f?[[.9,.13,.105],[1,.158,.118],[1.1,.128,.098],[1.18,.112,.086],[1.28,.135,.1,0,.008],[1.37,.152,.112,0,.012],[1.45,.15,.09],[1.5,.085,.062],[1.545,.047,.047]]
           :[[.9,.13,.11],[1,.152,.118],[1.1,.146,.108],[1.2,.158,.112],[1.32,.186,.132,0,.012],[1.43,.196,.122],[1.5,.15,.09],[1.555,.075,.066],[1.6,.06,.058]];
  const bb=b>1.2?1.22:b;
  add(loft(T.map(([y,a,c,d=0,e=0])=>[y,a*bb,c*bb,d,e]),24),p.suit,{r:.62,w:torsoW});
  add(loft([[top+.0,.06,.06],[top+.06,.048,.05],[EYE-.1,.047,.052,0,.002],[EYE-.05,.05,.055,0,.0]].map(r=>[r[0],r[1]*(f?1:1.25),r[2]*(f?1:1.2),0,r[4]||0]),14),sk,{r:.55,w:(x,y)=>chain(y,[['chest',top],['neck',top+.07],['head',EYE-.06]])});
  const bareArm=id==='azar'||id==='borgan'||id==='aylin';
  for(const[s,k]of S){const ar=(f?.041:.056)*b;
    add(loft([[top+.015,.03*b,.035*b,k*(sx-.03)],[top-.03,ar*1.12,ar*1.15,k*sx],[top-.12,ar*1.05,ar*1.1,k*(sx+.013)],[top-.22,ar*.92,ar*.95,k*(sx+.026)],[top-.31,ar*.82,ar*.84,k*ex],[top-.4,ar*.9,ar*.88,k*(ex+.008)],[top-.5,ar*.68,ar*.66,k*(ex+.018)],[top-.575,ar*.55,ar*.6,k*wx]],14),bareArm?sk:p.suit,{r:.55,w:armW(s)});
    const lg=(f?.074:.082)*(b>1.2?1.2:1);
    add(loft([[.98,lg*1.1,lg*1.25,k*hx*.95],[.86,lg*1.08,lg*1.18,k*hx],[.72,lg*.92,lg*1,k*(hx+.005)],[.58,lg*.72,lg*.76,k*(hx+.01)],[.5,lg*.68,lg*.7,k*(hx+.012)],[.38,lg*.72,lg*.8,k*(hx+.013),-.015],[.22,lg*.52,lg*.55,k*(hx+.014),-.012],[.08,lg*.46,lg*.5,k*(hx+.014),-.01]],14),id==='cela'?p.arm:p.suit,{r:.6,w:legW(s)});
    // boots
    const bw=lg*1.0,x=k*(hx+.014);
    add(loft([[.0,bw*.62,bw*1.75,x,.045],[.03,bw*.68,bw*1.8,x,.045],[.065,bw*.66,bw*1.45,x,.03],[.1,bw*.62,bw*.85,x,.0],[.15,bw*.6,bw*.68,x,-.01]],14),p.suit,{r:.5,w:(X,y)=>chain(y,[['an'+s,.09],['kn'+s,.16]])});
    // hands (fists)
    const hd=(f?.8:1)*(b>1.2?1.25:1);const h={b:'ha'+s};const hc=(id==='nyra'||id==='borgan')?sk:id==='azar'?'#3a271c':p.suit;
    add(ball(.036*hd,.72,1.15,1.05),hc,{...h,r:.6,t:M(k*wx,top-.605,.004)});
    for(let j=0;j<4;j++)add(ball(.0135*hd,1.5,1.1,.9,8),hc,{...h,r:.6,t:M(k*(wx-.006),top-.638,(-.024+j*.017)*hd)});
    add(ball(.013*hd,.95,1.9,.95,8),hc,{...h,r:.6,t:M(k*(wx-.026*hd),top-.61,.028*hd,.5,0,k*.3)});
  }
  /* ---- shared armour ---- */
  const greaves=(c,o={})=>{for(const[s,k]of S){const x=k*(hx+.014),L=(f?.06:.07)*(b>1.2?1.25:1);
    plate({y0:.46,y1:.12,a0:-2,a1:2,rx:L,rz:L*1.12,cx:x,cz:-.006,tipT:.05,tip:-.02,bul:.13,fl:-.24},c,{b:'kn'+s,...o});
    plate({y0:.6,y1:.47,a0:-1.2,a1:1.2,rx:L*1.05,rz:L*1.18,cx:x,tipT:.035,tip:.045,bul:.14},c,{b:'kn'+s,...o});
    plate({y0:.11,y1:.02,a0:-1.5,a1:1.5,rx:L*.95,rz:L*2.05,cx:x,cz:.018,tip:-.01,fl:.05},c,{b:'an'+s,...o})
    if(o.gem!==0)jewel(x,.535,L*1.32,.018,{b:'kn'+s})}};
  const bracers=(c,o={})=>{for(const[s,k]of S){const L=(f?.046:.058)*b,x=k*(ex+.012);
    plate({y0:top-.335,y1:top-.545,a0:-2.7,a1:2.7,rx:L*1.02,cx:x,fl:-.18,bul:.08,tipT:.03},c,{b:'el'+s,...o});
    plate({y0:top-.27,y1:top-.36,a0:k*1.57-1.1,a1:k*1.57+1.1,rx:L*1.22,cx:k*(ex+.004),tipT:.03,tip:.03,bul:.1},c,{b:'el'+s});
    if(o.gem)jewel(x+k*L*1.02,top-.43,0,.02,{b:'el'+s},k*PI/2)}};
  const belt=(c,y=1.03,r=.158)=>{add(loft([[y+.03,r*bb,r*.76*bb],[y,r*1.04*bb,r*.79*bb],[y-.03,r*1.05*bb,r*.8*bb]],20),c,{r:.6,b:'hips'});add(loft([[y+.036,r*1.02*bb,r*.78*bb],[y+.028,r*1.04*bb,r*.8*bb]],20,{lin:1}),gold,{...gm,b:'hips'});jewel(0,y,r*.83*bb,.03,{b:'hips'})};

  /* ---- hair helpers ---- */
  const hr={r:.42,m:.15};const hd={b:'head'};
  const cap=(c,o={})=>add(surf((u,v)=>{const a=u*2*PI,front=Math.max(0,cos(a)),t=v*(o.t||1.75)*(1-.42*front**2+(id==='borgan'?0:.3*Math.max(0,-cos(a)))),R=1.09+(o.th||0);const w=f?.0835:.0835*(b>1.2?1.08:1);return V(sin(t)*sin(a)*w*R*1.03,EYE+.004+cos(t)*.128*R,sin(t)*cos(a)*(cos(a)>0?.098:.112)*R)},26,12),c,{...hr,...hd});
  const lockW=(x,y,z)=>chain(y,[['head',EYE-.03],['h1',EYE-.12],['h2',EYE-.38],['h3',EYE-.68]]);
  const lock=(pts,w,c=p.hair,o={})=>add(strand(pts.map(q=>V(q[0],EYE+q[1],q[2])),w,{out:o.out||V(pts[0][0],.05,pts[0][2]),flat:o.flat??.4,seg:o.seg,prof:o.prof}),c,{...hr,...(o.w?{w:o.w}:hd),c2:o.c2});
  const feather=(x,y,z,len,w,rot,c,bn,o={})=>add(strand([V(0,0,0),V(0,len*.5,.0),V(o.bend||0,len,0)],w,{flat:.16,seg:8,out:V(0,0,1),prof:t=>sin(PI*Math.min(1,.12+t*.88))**.7}),c,{...bn,...(o.metal?gm:{r:.5}),...o,t:M(x,y,z,...rot)});

  if(id==='aylin'){
    greaves(p.arm);bracers(p.arm,{gem:1});belt(p.suit);
    plate({y0:1.44,y1:1.2,a0:-1.35,a1:1.35,rx:.172,rz:.142,cz:.01,tip:.07,tipT:-.05,bul:.1,fl:-.31,ribs:[.12,.26,.74,.88],fan:.75},p.arm,{w:torsoW});
    plate({y0:1.42,y1:1.17,a0:PI-1.2,a1:PI+1.2,rx:.165,rz:.122,tip:.04,fl:-.28},p.arm,{w:torsoW});jewel(0,1.335,.175,.036,{b:'chest'});
    for(const[s,k]of S){plate({y0:1.04,y1:.74,a0:k*.95-.5,a1:k*.95+.5,rx:.172,rz:.14,tip:.09,fl:.18,ribs:[.25,.5,.75],fan:.4},p.arm,{w:(x,y)=>[['hips',.45],['hip'+s,.55]]});plate({y0:1.04,y1:.8,a0:k*2.2-.55,a1:k*2.2+.55,rx:.172,rz:.14,tip:.07,fl:.15,ribs:[.5]},p.arm,{w:()=>[['hips',.55],['hip'+s,.45]]})}
    skirt({len:.5,a0:-.36,a1:.36,fl:1.35});skirt({len:.62,a0:PI-1.0,a1:PI+1.0,fl:1.6});
    pauldron('L',1,3,p.arm,{ribs:1,gem:1,R:.135});pauldron('R',-1,2,p.suit,{gem:1,R:.112});
    scarf(p.cloth);cape({w:.17,len:.98,fl:2.1,c2:'#0a1150'});
    cap(p.hair);
    for(let i=0;i<30;i++){const a=lerp(-2.75,2.75,i/29),fr=Math.abs(a)<.9,s=sin(a),c=cos(a),j=(i*37%10)/10;lock([[s*.03,.125,c*.03],[s*.092,.075+.02*j,c*.105],[s*(.125+.03*j),fr?.05+.02*j:-.07,c*.118-.01],[s*(.15+.05*j)+(fr?.05*Math.sign(s||1):.02),fr?.012+.02*j:-.16-.07*j,c*(.12+.04*j)-.03]],.03+.008*j,i%3?p.hair:'#c9c6d6')}
    for(let i=0;i<6;i++)lock([[.02,.13,.02],[.05+i*.012,.15,.07-i*.02],[.11+i*.012,.12-.02*i,.09-i*.03],[.16+.01*i,.03-.03*i,.07-i*.04]],.028);
    for(let i=0;i<5;i++)feather(-.092,EYE+.03,.03-.012*i,.13+.02*(2-Math.abs(i-2)),.018,[-.25-.2*i,0,.35+.12*i],i%2?p.gold:p.arm,hd,i%2?{metal:1}:{});
    jewel(-.1,EYE+.035,.045,.024,hd,-1.1);for(const k of[1,-1])add(gemGeo(.009,.022,.007),p.gem,{...hd,e:1,t:M(k*.088,EYE-.085,.0)});
    // ether cannon, built along +z from the right hand
    const W={b:'wpR'},X=-wx,Y=top-.64,at=(z,y=0,x=0)=>M(X+x,Y+y,z,PI/2);
    const tubeZ=(rings,c,o)=>{const g=loft(rings.map(r=>[r[0],r[1],r[1]]),18,{lin:1});g.rotateX(PI/2);g.translate(X,Y+.05,0);add(g,c,{...W,...o})};
    tubeZ([[-.34,.02],[-.33,.05],[-.22,.075],[-.05,.07],[.02,.078],[.34,.09],[.5,.105]],p.suit,{m:.8,r:.38});
    for(const[z,r,h]of[[-.24,.085,.035],[-.04,.082,.03],[.12,.092,.03],[.3,.1,.03]])tubeZ([[z,r],[z+h*.3,r*1.1],[z+h*.7,r*1.1],[z+h,r]],gold,gm);
    tubeZ([[.46,.108],[.5,.135],[.6,.142],[.66,.128],[.66,.1],[.52,.085]],gold,gm);
    {const g=ball(.092,1,1,.5);add(g,p.gem,{...W,e:2.2,r:.2,t:M(X,Y+.05,.585)})}
    for(let i=0;i<4;i++){const a=i*PI/2+PI/4;add(gemGeo(.02,.02,.07),p.gem,{...W,e:1.3,flat:1,t:M(X+cos(a)*.095,Y+.05+sin(a)*.095,.215)});add(strand([V(0,0,.44),V(0,.05,.52),V(0,.055,.66),V(0,.02,.78)],.026,{flat:.6,out:V(1,0,0)}),gold,{...W,...gm,t:M(X+cos(a)*.115,Y+.05+sin(a)*.115,0,0,0,a-PI/2)})}
    add(box(.03,.09,.035),p.suit,{...W,r:.6,t:M(X,Y-.01,0)});add(tube([V(X,Y+.12,-.12),V(X,Y+.19,-.04),V(X,Y+.19,.14),V(X,Y+.13,.22)],.012,14,6),gold,{...W,...gm});
  }
  if(id==='azar'){
    greaves(p.arm);bracers(p.arm);belt('#3a2418');
    for(const s of['L','R'])for(let i=0;i<3;i++)add(ring(.062,.007,16),'#3a2418',{b:'sh'+s,r:.8,t:M((s==='L'?1:-1)*(sx+.02),top-.17-.035*i,0,PI/2,0,0)});
    plate({y0:1.47,y1:1.16,a0:-1.45,a1:1.45,rx:.207,rz:.158,cz:.006,tip:.05,tipT:-.05,bul:.07,fl:-.22},p.arm,{w:torsoW},.009);
    plate({y0:1.46,y1:1.12,a0:PI-1.3,a1:PI+1.3,rx:.2,rz:.14,tip:.02,fl:-.12},p.arm,{w:torsoW});
    for(let i=0;i<4;i++)add(gemGeo(.011,i%2?.055:.085,.012),gold,{b:'chest',...gm,t:M(0,1.33,.178,0,0,i*PI/4)});
    for(const k of[1,-1])add(strand([V(k*.02,1.33,.172),V(k*.09,1.37,.166),V(k*.14,1.33,.135),V(k*.12,1.27,.142)],.012,{flat:.5}),gold,{b:'chest',...gm});
    for(let i=0;i<3;i++)plate({y0:1.17-.05*i,y1:1.1-.05*i,a0:-1.4,a1:1.4,rx:.172,rz:.135,tip:.015},p.arm,{w:torsoW},.005);
    for(const[s,k]of S)for(let i=0;i<3;i++)plate({y0:1.03-.1*i,y1:.9-.1*i,a0:k*.95-.55,a1:k*.95+.55,rx:.18+.012*i,rz:.148+.01*i,tip:.03,fl:.05},p.arm,{w:()=>[['hips',.55-.12*i],['hip'+s,.45+.12*i]]});
    skirt({len:.58,a0:-.4,a1:.4,r:.165,fl:1.3});skirt({len:.62,a0:PI-1.1,a1:PI+1.1,r:.165,fl:1.45});
    scarf(p.cloth,{r:.012});cape({w:.21,len:1.12,fl:1.7,c2:'#3a0508'});pauldron('R',-1,3,p.arm,{R:.125});
    // lion pauldron
    const Lb={b:'shL'},cx=sx+.02,cy=top+.03;const lm=(x,y,z,...r)=>new THREE.Matrix4().makeTranslation(cx,cy,.01).multiply(new THREE.Matrix4().makeRotationY(PI/2-.62)).multiply(new THREE.Matrix4().makeScale(1.2,1.2,1.2)).multiply(M(x,y,z,...r));
    pauldron('L',1,2,p.arm,{R:.128,t0:.95});
    add(ball(.085,1,.95,1),gold,{...Lb,...gm,t:lm(0,.01,.05)});add(ball(.047,1.05,.72,1.25),gold,{...Lb,...gm,t:lm(0,-.004,.135)});add(ball(.034,1,.45,1.2),gold,{...Lb,...gm,t:lm(0,-.062,.115,.5)});add(ball(.034,1.0,.5,1.1),'#3a0c08',{...Lb,t:lm(0,-.036,.125)});add(ball(.017,1.2,.8,1),'#8a5a18',{...Lb,...gm,t:lm(0,.02,.187)});
    for(const k of[1,-1]){add(ball(.011),p.gem,{...Lb,e:2,t:lm(k*.036,.035,.122)});add(strand([V(0,0,0),V(0,-.02,.003),V(0,-.038,0)],.009),'#fff6e0',{...Lb,r:.3,t:lm(k*.022,-.024,.17)});add(ball(.024,1,1.2,.6),gold,{...Lb,...gm,t:lm(k*.066,.085,.035,0,0,-k*.5)});add(strand([V(k*.012,.03,.13),V(k*.035,.055,.125),V(k*.062,.05,.1)],.012,{flat:.7}),gold,{...Lb,...gm,t:lm(0,0,0)})}
    for(let r=0;r<3;r++)for(let i=0;i<14;i++){const a=i/14*2*PI+r*.2,R=.075+.012*r;add(strand([V(cos(a)*R*.8,sin(a)*R*.8,.07-.03*r),V(cos(a)*(R+.045),sin(a)*(R+.045),.055-.035*r),V(cos(a)*(R+.085+.02*r),sin(a)*(R+.085)-.015,.01-.05*r)],.024,{flat:.55,out:V(cos(a),sin(a),.6)}),r%2?'#b87a24':gold,{...Lb,...gm,r:.32,t:lm(0,0,0)})}
    cap(p.hair);
    for(let i=0;i<30;i++){const a=lerp(-2.9,2.9,i/29),fr=Math.abs(a)<.75,s=sin(a),c=cos(a),j=(i*37%10)/10;lock([[s*.03,.128,c*.03],[s*.095,.09+.02*j,c*.11],[s*(.122+.02*j)+.012,fr?.07+.02*j:-.05,c*.125],[s*(.14+.04*j)+(fr?.055*Math.sign(s||1):0),fr?.02-.03*j:-.17-.08*j,c*(.125+.03*j)-.02]],.03,i%4?p.hair:'#3a2a26')}
    for(const x of[-.098,-.108])lock([[x*.8,.05,.05],[x*1.05,-.05,.055],[x*1.15,-.15,.06],[x*1.1,-.27,.075]],.014,p.hair,{flat:1,prof:t=>.8+.2*sin(t*40)});
    for(const y of[-.12,-.2])add(cyl(.016,.016,.022,8),gold,{...hd,...gm,t:M(-.118,EYE+y,.062)});
    for(let i=0;i<9;i++){const a=(i-4)/4;lock([[a*.05,-.105-.02*(1-a*a),.075-.02*a*a],[a*.05,-.135-.02*(1-a*a),.085-.03*a*a],[a*.035,-.175,.07]],.014,'#1d1512',{out:V(a*.5,0,1)})}
    // flame greatsword
    const W={b:'wpR',t:M(-wx,top-.64,0,PI/2)};
    add(cyl(.016,.016,.3),'#4a1a12',{...W,r:.8});add(ball(.028),gold,{...W,...gm,t:M(-wx,top-.64,-.17)});
    add(blade([[-.055,.17],[-.088,.32],[-.078,.75],[-.105,1.1],[-.03,1.5],[.055,1.3],[.08,.9],[.064,.5],[.055,.17]],.034),'#4a0d0c',{...W,m:.85,r:.3,e:.12});
    add(blade([[-.03,.2],[-.034,.75],[-.03,1.15],[-.012,1.32],[.018,1.12],[.026,.75],[.024,.2]],.05),'#2a0a0a',{...W,m:.9,r:.35});
    add(blade([[-.092,.32],[-.082,.75],[-.112,1.1],[-.03,1.53],[-.088,1.12],[-.066,.75],[-.074,.34]],.036),'#ff4406',{...W,e:1.3});
    for(const f of[1,-1])for(const q of[1,-1])add(tube([...Array(29)].map((_,i)=>V(q*.02*sin(i*.9)*(1-i/60),.26+i*.034,f*.031+q*.002)),.0048,84,4),'#ff9a1e',{...W,e:2});
    for(const k of[1,-1])add(strand([V(0,.155,0),V(k*.08,.17,0),V(k*.14,.21,0),V(k*.15,.29,0)],.028,{flat:.7}),gold,{...W,...gm});add(gemGeo(.032,.045,.032),p.gem,{...W,e:1.5,flat:1,t:M(-wx,top-.64,.17,PI/2)});
  }
  if(id==='nyra'){
    // sleeves, corset, gown
    for(const[s,k]of S){add(loft([[top-.3,.045,.05,k*ex],[top-.42,.06,.075,k*(ex+.01),-.015],[top-.54,.075,.13,k*(ex+.02),-.05]],16),p.cloth,{...cloth,w:armW(s)});add(ring(.03,.005,14),gold,{b:'el'+s,...gm,t:M(k*wx,top-.56,0,PI/2)})}
    plate({y0:1.33,y1:1.1,a0:-1.5,a1:1.5,rx:.15,rz:.124,cz:.012,tip:.08,tipT:-.03,fl:-.2,bul:-.04,ribs:[.3,.42,.58,.7],fan:1.3},p.arm,{w:torsoW,m:.5});
    for(const k of[1,-1])add(ball(.058,1,.95,.8),p.arm,{b:'chest',r:.5,m:.3,t:M(k*.062,1.355,.088)});
    add(surf((u,v)=>{const a=(u-.5)*1.1;return V(sin(a)*lerp(.02,.11,v),lerp(1.4,1.49,v),lerp(.118,.075,v)*cos(a)+.012)},8,4),sk,{r:.5,b:'chest'});
    jewel(0,1.385,.135,.034,{b:'chest'});for(let i=0;i<7;i++){const a=(i-3)*.42;add(strand([V(0,0,0),V(0,.03,0),V(0,.065,0)],.006),gold,{b:'chest',...gm,t:M(sin(a)*.045,1.385-cos(a)*.052+.0,.128,0,0,PI+a)})}
    add(tube([V(.15,1.45,.05),V(.08,1.42,.1),V(0,1.405,.13),V(-.08,1.42,.1),V(-.15,1.45,.05)],.004,20,4),gold,{b:'chest',...gm});
    belt(p.suit,1.05,.15);
    skirt({len:.98,y:1.04,a0:.42,a1:PI*2-.42,r:.155,fl:2.15,n:44,c2:'#12081f'});skirt({len:.62,y:1.03,a0:-.3,a1:.3,r:.16,fl:1.3,c:p.arm});
    for(let i=0;i<8;i++){const a=.62+i*(PI*2-1.24)/7;const w=(x,y)=>{const t=smooth(1,.6,y)*.7;return[['hips',1-t],[x>0?'hipL':'hipR',t]]};add(strand([V(sin(a)*.165,1.03,cos(a)*.14),V(sin(a)*.2,.88,cos(a)*.17),V(sin(a)*.245,.7,cos(a)*.21)],.045,{flat:.15,out:V(sin(a),0,cos(a))}),p.arm,{r:.5,m:.3,w})}
    // feather mantle
    for(let r=0;r<3;r++)for(let i=0;i<9;i++)for(const[s,k]of S){const a=lerp(-1.25,1.3,i/8),R=.1+.032*r;const o=V(k*cos(a),0,sin(a));add(strand([V(k*.095+o.x*.03,top+.045-.03*r,o.z*.06),V(k*.11+o.x*R*.8,top+.03-.04*r,o.z*R*.9),V(k*.12+o.x*(R+.09),top-.05-.045*r+(r?0:.05),o.z*(R+.07))],.032,{flat:.2,out:V(o.x,1.4,o.z)}),r%2?p.cloth:p.arm,{r:.45,m:.35,b:'sh'+s,c2:r%2?p.arm:p.cloth});
      if(i%2===0)add(strand([V(k*.12+o.x*R*.9,top+.026-.042*r,o.z*R*.95),V(k*.12+o.x*(R+.1),top-.055-.045*r+(r?0:.05),o.z*(R+.08))],.006),gold,{b:'sh'+s,...gm})}
    for(let i=0;i<7;i++){const a=(i-3)*.42+PI;add(strand([V(sin(a)*.06,top+.03,cos(a)*.065),V(sin(a)*.095,top+.12,cos(a)*.11),V(sin(a)*.12,top+.21,cos(a)*.16)],.034,{flat:.18,out:V(sin(a),0,cos(a))}),p.cloth,{b:'chest',m:.3,r:.5})}
    greaves(p.arm,{gem:0});
    cap(p.hair);
    for(let i=0;i<34;i++){const a=lerp(-2.95,2.95,i/33),s=sin(a),c=cos(a),j=(i*37%10)/10,fr=Math.abs(a)<1.0;if(Math.abs(a)<.62)continue;const L=fr?.5:.86;lock([[s*.02,.13,c*.03],[s*.094,.07,c*.105],[s*.112,-.1,c*.09-(fr?-.01:.02)],[s*(.13+.03*j),-L*.55,c*.08-.05+(fr?.06:0)],[s*(.17+.07*j),-L-.12*j,c*.07-.1+(fr?.1:0)]],.036,i%3?p.hair:'#38204e',{w:lockW,seg:16})}
    for(const k of[1,-1]){lock([[k*.006,.125,.05],[k*.056,.09,.09],[k*.092,.015,.07],[k*.108,-.12,.055],[k*.118,-.3,.08]],.022,p.hair,{w:lockW,seg:14});
      add(strand([V(k*.078,EYE-.025,.01),V(k*.108,EYE+.0,-.005),V(k*.145,EYE+.055,-.03)],.026,{flat:.35,out:V(0,0,1)}),sk,{...hd,r:.55});
      for(let i=0;i<2;i++)add(gemGeo(i?.007:.02,i?.03:.007,.004),gold,{...hd,...gm,t:M(k*.093,EYE-.1,.012)})}
    // crescent crown
    add(new THREE.TorusGeometry(.036,.007,6,22,PI*1.45),gold,{...hd,...gm,t:M(0,EYE+.132,.092,0,0,PI*1.5-PI*.725)});jewel(0,EYE+.107,.1,.018,hd);
    for(const k of[1,-1]){add(strand([V(k*.02,EYE+.1,.1),V(k*.07,EYE+.1,.075),V(k*.1,EYE+.125,.02),V(k*.11,EYE+.19,-.02)],.012,{flat:.6}),gold,{...hd,...gm});add(strand([V(k*.075,EYE+.105,.068),V(k*.095,EYE+.14,.06),V(k*.092,EYE+.18,.055)],.009,{flat:.6}),gold,{...hd,...gm})}
    // floating star orb above the right hand
    const W={b:'wpR'},q=V(-wx,top-.72,.05);add(ball(.055),'#e6b8ff',{...W,e:2.2,t:M(q.x,q.y,q.z)});
    for(let i=0;i<3;i++)add(ring(.085+.012*i,.004,28),i?p.gem:gold,{...W,...(i?{e:1.8}:gm),t:M(q.x,q.y,q.z,.6+i*1.1,i*.9,0)});
    for(let i=0;i<5;i++){const a=i/5*2*PI;add(gemGeo(.011,.026,.011),p.gem,{...W,e:1.4,flat:1,t:M(q.x+cos(a)*.13,q.y+sin(a*2)*.03,q.z+sin(a)*.13)})}
  }
  if(id==='borgan'){
    greaves(p.arm);bracers(p.arm);belt('#3a2a20',1.04,.165);
    plate({y0:1.47,y1:1.16,a0:-1.5,a1:1.5,rx:.245,rz:.188,cz:.004,tip:.05,tipT:-.04,fl:-.17,bul:.07},p.arm,{w:torsoW},.011);
    plate({y0:1.46,y1:1.1,a0:PI-1.4,a1:PI+1.4,rx:.24,rz:.17,fl:-.1},p.arm,{w:torsoW},.01);
    for(const k of[1,-1])add(gemGeo(.07,.075,.03),p.gem,{b:'chest',m:.4,r:.2,e:.25,flat:1,t:M(k*.105,1.375,.182,0,k*.45,0)});
    for(const[s,k]of S)for(let i=0;i<3;i++)plate({y0:1.02-.11*i,y1:.88-.11*i,a0:k*.95-.6,a1:k*.95+.6,rx:.215+.012*i,rz:.175+.01*i,tip:.035,fl:.06},p.arm,{w:()=>[['hips',.55-.12*i],['hip'+s,.45+.12*i]]},.009);
    skirt({len:.6,a0:-.38,a1:.38,r:.2,fl:1.2});skirt({len:.62,a0:PI-1.1,a1:PI+1.1,r:.2,fl:1.35});
    cape({w:.27,len:1.2,fl:1.45});
    for(const[s,k]of S){pauldron(s,k,3,p.arm,{R:.125,t0:.45});for(let i=0;i<4;i++)add(gemGeo(.028,.085-.01*i,.028),i%2?p.gem:'#9fbfe8',{b:'sh'+s,m:.2,r:.15,e:i%2?.7:.12,flat:1,t:M(k*(sx+.07+.02*i),top+.09-.028*i,-.05+.035*i,0,0,-k*(.4+.25*i))})}
    // fur mantle
    for(let r=0;r<4;r++)for(let i=0;i<26;i++){const a=i/26*2*PI+r*.13,j=(i*53+r*17)%10/10,R=.12+.034*r,e=sin(a);if(cos(a)>.75&&r>1)continue;add(strand([V(e*R*1.35,top+.1-.032*r,cos(a)*R*.95),V(e*(R+.05)*1.4,top+.095-.045*r,cos(a)*(R+.045)),V(e*(R+.09+.03*j)*1.4,top+.03-.05*r-.03*j,cos(a)*(R+.075))],.036,{flat:.5,seg:5,out:V(e,.8,cos(a))}),j>.5?'#e9e2d4':'#c3b9a8',{r:.95,b:'chest'})}
    // hair and beard
    cap('#8d7466',{t:1.45,th:-.055});
    for(let i=0;i<26;i++){const j=(i*37%10)/10,x=(i%5-2)*.017,z=.08-.032*Math.floor(i/5);lock([[x*1.2,.108,z],[x*1.9+.008,.155+.015*j,z+.004],[x*2.3+.03,.168+.02*j,z-.06],[x*2.4+.06+.03*j,.125,z-.14]],.034,j>.3?p.hair:'#bdb4ab',{out:V(1,.6,0)})}
    for(let i=0;i<8;i++)lock([[(i-3.5)*.018,.09,-.09],[(i-3.5)*.024,0,-.13],[(i-3.5)*.03,-.12,-.14]],.026,p.hair,{out:V(0,0,-1)});
    for(let i=0;i<17;i++){const a=(i-8)/8;lock([[a*.075,-.05-.045*(1-a*a),.062-.045*a*a+.02*(1-a*a)],[a*.088,-.12-.03*(1-a*a),.09-.05*a*a],[a*.065,-.21-.04*(1-Math.abs(a)),.105-.03*a*a],[a*.03,-.3-.06*(1-Math.abs(a)),.12]],.03,i%3?p.hair:'#c9c1b8',{out:V(a*.6,0,1)})}
    for(const k of[1,-1])lock([[k*.006,-.071,.107],[k*.035,-.08,.108],[k*.065,-.115,.09],[k*.082,-.16,.088]],.02,'#f6f2ec',{out:V(k*.3,0,1)});
    for(const[x,l,w]of[[0,.24,.034],[.055,.14,.02],[-.055,.14,.02]]){lock([[x,-.27,.12],[x,-.27-l*.5,.135],[x,-.27-l,.13]],w,p.hair,{flat:.8,prof:t=>(1-t*.35)*(.85+.18*sin(t*30)),w:(X,Y)=>[['head',.6],['chest',.4]]});add(cyl(w*1.05,w*.95,.035,12),gold,{w:()=>[['head',.6],['chest',.4]],...gm,t:M(x,EYE-.275-l*.62,.134)})}
    // hammer
    const W={b:'wpR'},hx0=-wx,hy=top-.64;add(cyl(.02,.02,.95),'#4a3022',{...W,r:.8,t:M(hx0,hy,.2,PI/2)});for(const z of[-.26,.02,.6])add(cyl(.028,.028,.04),gold,{...W,...gm,t:M(hx0,hy,z,PI/2)});
    add(box(.2,.3,.2),p.arm,{...W,m:.85,r:.32,t:M(hx0,hy,.7)});for(const k of[1,-1]){add(box(.225,.05,.225),gold,{...W,...gm,t:M(hx0,hy+k*.13,.7)});add(cyl(.09,.13,.05,4),p.arm,{...W,m:.85,r:.3,flat:1,t:M(hx0,hy+k*.175,.7,k>0?0:PI,PI/4)})}
    for(const k of[1,-1]){add(gemGeo(.012,.06,.06),gold,{...W,...gm,t:M(hx0+k*.102,hy,.7)});add(gemGeo(.014,.035,.035),p.gem,{...W,e:1.6,flat:1,t:M(hx0+k*.106,hy,.7)})}add(gemGeo(.05,.05,.09),p.gem,{...W,e:1.2,flat:1,t:M(hx0,hy,.83)});
    // shield, facing outward from the left forearm
    const SB={b:'wpL'},sm=(...a)=>M(wx+.02,top-.6,.1,0,0,0,.8).multiply(M(...a));
    const sh=(R,z,c,o)=>{const g=surf((u,v)=>{const a=u*2*PI,r=v*R,pt=1+.16*Math.max(0,-cos(a))**6+.05*Math.max(0,cos(a))**8;return V(sin(a)*r*.82*pt,cos(a)*r*pt*1.08,z-.085*v*v*(R/.4))},36,8);add(g,c,{...SB,...o,t:sm()})};
    sh(.43,.0,gold,gm);sh(.385,.012,p.arm,{m:.85,r:.34});sh(.24,.03,gold,gm);sh(.215,.04,p.suit,{m:.7,r:.4});
    add(tube([...Array(30)].map((_,i)=>{const a=i/30*2*PI,pt=1+.16*Math.max(0,-cos(a))**6+.05*Math.max(0,cos(a))**8;return V(sin(a)*.43*.82*pt,cos(a)*.43*pt*1.08,-.09)}),.018,80,6,true),gold,{...SB,...gm,t:sm()});
    add(gemGeo(.1,.14,.06),gold,{...SB,...gm,t:sm(0,0,.05)});add(gemGeo(.08,.115,.075),p.gem,{...SB,e:1,r:.08,flat:1,t:sm(0,0,.055)});
    for(let i=0;i<8;i++){const a=i/8*2*PI+PI/8;add(strand([V(0,.24,.02),V(.02,.3,.02),V(0,.375,-.03)],.025,{flat:.5}),gold,{...SB,...gm,t:sm(0,0,0,0,0,a)});add(gemGeo(.018,.018,.016),'#d6e8ff',{...SB,e:.4,flat:1,t:sm(sin(a+PI/8)*.27,cos(a+PI/8)*.33,.0)})}
  }
  if(id==='zafir'){
    greaves(p.suit,{gem:0});bracers(p.arm);belt('#1f1712');
    add(loft([[1.52,.13,.095],[1.44,.198,.13],[1.33,.194,.147,0,.012],[1.2,.17,.128,0,.004],[1.1,.158,.124],[1.0,.172,.134]],24),'#3a2a20',{r:.82,w:torsoW});
    for(const k of[1,-1])add(tube([V(k*.16,1.45,.06),V(k*.05,1.32,.15),V(-k*.12,1.12,.115)],.016,16,5),'#17110d',{w:torsoW,r:.6});add(ring(.034,.008,4),gold,{b:'chest',...gm,t:M(0,1.285,.16,0,0,PI/4)});
    plate({y0:1.26,y1:1.08,a0:-1.1,a1:1.1,rx:.172,rz:.138,tip:.05,tipT:.03},p.arm,{w:torsoW});
    for(const[s,k]of S)plate({y0:1.02,y1:.78,a0:k*1.15-.6,a1:k*1.15+.6,rx:.17,rz:.14,tip:.08,fl:.15},p.arm,{w:()=>[['hips',.5],['hip'+s,.5]]});
    skirt({len:.52,a0:-.36,a1:.36,fl:1.3});skirt({len:.66,a0:PI-1.25,a1:PI+1.25,fl:1.5});
    pauldron('R',-1,2,p.suit,{R:.1});pauldron('L',1,4,p.arm,{R:.135,ribs:1});
    {const L={b:'shL'},lm=(...a)=>M(sx+.06,top+.055,0,0,PI/2-.5,0).multiply(M(...a));add(ball(.05,1,.8,1.35),gold,{...L,...gm,t:lm()});add(strand([V(0,.008,.05),V(0,.004,.1),V(0,-.04,.125)],.024,{flat:.9,out:V(1,0,0)}),'#b47a26',{...L,...gm,t:lm()});for(const k of[1,-1]){add(ball(.009),p.gem,{...L,e:2,t:lm(k*.036,.014,.045)});for(let i=0;i<4;i++)add(strand([V(k*.03,.015-.01*i,.02),V(k*(.06+.01*i),.04-.015*i,-.05),V(k*(.07+.02*i),.06-.02*i,-.15)],.018,{flat:.4,out:V(k,.6,0)}),gold,{...L,...gm,t:lm()})}}
    scarf(p.cloth,{r:.012});cape({w:.18,len:.98,fl:1.9,c2:'#062a18'});
    for(const k of[1])add(strand([V(k*.08,top+.06,-.09),V(k*.14,top-.02,-.18),V(k*.2,1.2,-.24),V(k*.24,.9,-.3)],.05,{flat:.12,out:V(0,0,1)}),p.cloth,{...cloth,w:(x,y)=>chain(y,[['chest',1.5],['c1',1.35],['c2',.95]])});
    cap(p.hair);for(let i=0;i<13;i++){const a=(i-6)/6,j=(i*37%10)/10;lock([[a*.04,.12,.05],[a*.075,.085,.1],[a*.088+.012,.055+.01*j,.112-.03*a*a],[a*.092+.026,.024-.014*j,.112-.045*a*a]],.024,p.hair,{out:V(a,0,1)})}
    // hood
    add(surf((u,v)=>{const a=lerp(-2.3,2.3,u),q=Math.sin(Math.min(1,.12+v*1.35)*PI/2),fr=smooth(1.5,2.3,Math.abs(a));return V(-sin(a)*lerp(.03,.158,q)*(1-.12*smooth(.7,1,v)),lerp(EYE+.158,top+.04,v**1.05)+fr*.018*(1-v),-cos(a)*lerp(.05,.142,q)*(1+.12*fr)-.01-.03*Math.exp(-((v-.2)**2)/.03)*(1-fr))},30,16),p.cloth,{...cloth,w:(x,y)=>chain(y,[['head',EYE-.06],['chest',top+.04]])});
    {const E=[];for(const sgn of[-1,1])for(let i=0;i<=9;i++){const v=sgn<0?1-i/9:i/9,a=2.3*sgn,q=Math.sin(Math.min(1,.12+v*1.35)*PI/2);if(sgn>0&&i===0)continue;E.push(V(-sin(a)*lerp(.03,.158,q)*(1-.12*smooth(.7,1,v)),lerp(EYE+.158,top+.04,v**1.05)+.018*(1-v),-cos(a)*lerp(.05,.142,q)*1.12-.01))}add(tube(E,.008,60,5),gold,{...gm,w:(x,y)=>chain(y,[['head',EYE-.06],['chest',top+.04]])})}
    // mask
    add(surf((u,v)=>{const a=(u-.5)*2.7,k=1-Math.abs(2*u-1),y=lerp(-.036+.012*k-.0*k,-.152,v),j=1-.3*smooth(.3,1,v)*v;return V(sin(a)*.089*j,EYE+y,cos(a)*.107*(1-.1*v)+.024*Math.exp(-(a*a)/.05)*(1-smooth(.25,.6,v))+.004)},20,8),'#241c18',{...hd,r:.45,m:.4});
    {const mk=a=>V(sin(a)*.092,EYE-.036+.012*(1-Math.abs(a)/1.35),cos(a)*.11+.025*Math.exp(-(a*a)/.05)+.004);add(tube([...Array(13)].map((_,i)=>mk((i-6)/6*1.3)),.0045,36,5),gold,{...hd,...gm});add(strand([V(0,EYE-.02,.138),V(0,EYE-.07,.13),V(0,EYE-.13,.108)],.012,{flat:.4}),gold,{...hd,...gm});for(const k of[1,-1])add(tube([V(k*.012,EYE-.1,.118),V(k*.04,EYE-.075,.108),V(k*.06,EYE-.09,.09),V(k*.05,EYE-.115,.09)],.003,14,4),gold,{...hd,...gm})}
    // curved emerald daggers
    for(const[s,k]of S){const W={b:'wp'+s,t:M(k*wx,top-.64,0,PI/2)};add(cyl(.013,.013,.13),'#1c1410',{...W,r:.7});add(ball(.02),gold,{...W,...gm,t:M(k*wx,top-.64,-.075)});
      for(const q of[1,-1])add(strand([V(0,.065,0),V(q*.035,.075,0),V(q*.06,.11,0)],.018,{flat:.7}),gold,{...W,...gm});
      add(blade([[-.026,.08],[-.034,.25],[-.005,.42],[.06,.56],[.034,.4],[.026,.25],[.024,.08]],.016),p.gem,{...W,m:.3,r:.12,e:.75});add(gemGeo(.014,.02,.016),p.gem,{...W,e:1.6,flat:1,t:M(k*wx,top-.64,.075,PI/2)})}
  }
  if(id==='cela'){
    greaves(p.arm);bracers(p.arm,{gem:1});belt(p.suit);
    plate({y0:1.43,y1:1.16,a0:-1.4,a1:1.4,rx:.17,rz:.142,cz:.008,tip:.07,tipT:-.06,bul:.1,fl:-.32,ribs:[.3,.7],fan:.5},p.arm,{w:torsoW});plate({y0:1.4,y1:1.14,a0:PI-1.2,a1:PI+1.2,rx:.16,rz:.12,tip:.04,fl:-.15},p.cloth,{w:torsoW});
    jewel(0,1.31,.17,.03,{b:'chest'});for(const k of[1,-1])add(strand([V(k*.02,1.3,.166),V(k*.075,1.35,.16),V(k*.13,1.4,.11)],.014,{flat:.45}),gold,{b:'chest',...gm});
    for(let i=0;i<9;i++){const a=(i-4)*.36+(i<4?-.12:i>4?.12:0),s=a>0?'hipL':'hipR';add(strand([V(sin(a)*.158,1.03,cos(a)*.125),V(sin(a)*.2,.9,cos(a)*.165),V(sin(a)*.235,.72-.04*(i%2),cos(a)*.19)],.05,{flat:.16,out:V(sin(a),0,cos(a))}),i%2?p.cloth:p.arm,{r:.5,m:.2,w:(x,y)=>{const t=smooth(1,.75,y)*.6;return[['hips',1-t],[s,t]]}})}
    skirt({len:.6,a0:PI-1.15,a1:PI+1.15,fl:1.7});
    for(const[s,k]of S){pauldron(s,k,2,p.arm,{R:.105,ribs:1,gem:1});for(let i=0;i<4;i++)add(strand([V(0,0,0),V(k*.05,.045,-.03),V(k*(.1+.02*i),.06-.02*i,-.1-.01*i)],.022,{flat:.2,out:V(0,1,0)}),i%2?'#bcd4ff':'#ffffff',{b:'sh'+s,r:.5,t:M(k*(sx+.03),top+.06-.018*i,-.03)})}
    cape({w:.15,len:.82,fl:1.8});add(loft([[top+.085,.064,.068],[top+.05,.066,.07],[top+.015,.1,.082],[top-.02,.14,.1]],20),p.arm,{m:.6,r:.4,b:'chest'});add(loft([[top+.09,.067,.071],[top+.08,.067,.071]],20,{lin:1}),gold,{...gm,b:'chest'});
    cap(p.hair);
    for(let i=0;i<22;i++){const a=lerp(-2.9,2.9,i/21),s=sin(a),c=cos(a),j=(i*37%10)/10,fr=Math.abs(a)<1.05;lock([[s*.02+.02,.13,c*.03],[s*.09+.01,.085,c*.108],[s*.108,fr?.06:-.04,c*.112],[s*(.104+.02*j)+(fr?.03:0),fr?.022-.012*j:-.12,c*(fr?.112:.09)-(fr?0:.03)]],.03,i%3?p.hair:'#bdbccd')}
    // long side braid over the shoulder
    for(let q=0;q<2;q++)lock([[-.06,-.06,-.09],[-.105,-.13,-.02],[-.115,-.24,.09],[-.1,-.38,.15],[-.09,-.54,.165]],.036,q?'#cfcedd':p.hair,{flat:.75,seg:34,prof:t=>(1-t*.45)*(.72+.34*Math.abs(sin(t*20+q*1.57))),w:(x,y)=>chain(y,[['head',EYE-.08],['chest',EYE-.2]]),out:V(-.2,0,1)});
    add(cyl(.024,.028,.035,10),gold,{b:'chest',...gm,t:M(-.09,EYE-.55,.165)});lock([[-.09,-.55,.165],[-.088,-.62,.17],[-.08,-.7,.165]],.026,p.hair,{w:()=>[['chest',1]]});
    // winged circlet
    add(tube([...Array(11)].map((_,i)=>{const a=(i-5)/5*1.75;return V(sin(a)*.093,EYE+.062-.012*Math.abs(a),cos(a)*.108)}),.0055,30,5),gold,{...hd,...gm});jewel(0,EYE+.06,.112,.014,hd);
    for(const k of[1,-1])for(let i=0;i<4;i++)add(strand([V(k*.093,EYE+.045,.02),V(k*(.12+.006*i),EYE+.09-.02*i,-.03),V(k*(.135+.012*i),EYE+.16-.045*i,-.1)],.02,{flat:.22,out:V(k,0,0)}),i%2?gold:'#ffffff',{...hd,...(i%2?gm:{r:.5})});
    // winged bow in the left hand (limbs along local y once the arm is raised)
    const W={b:'wpL'},X=wx,Y=top-.64,m=M(X,Y,0,0,0,0);
    const bz=(y)=>.02-.0;for(const k of[1,-1]){ // limbs run along z (forward/back) while the arm hangs, bow belly points down (-y)
      add(strand([V(X,Y-.02,k*.03),V(X,Y-.075,k*.2),V(X,Y-.04,k*.42),V(X,Y+.07,k*.62),V(X,Y+.02,k*.7)],.034,{flat:.55,seg:20,out:V(1,0,0),prof:t=>1-.72*t}),gold,{...W,...gm});
      for(let i=0;i<6;i++)add(strand([V(X,Y-.055+.01*i,k*(.1+.075*i)),V(X,Y-.13+.02*i,k*(.19+.08*i)),V(X,Y-.15+.04*i,k*(.31+.085*i))],.03,{flat:.2,out:V(1,0,0)}),i%2?p.gem:'#ffffff',{...W,r:.4,e:i%2?.5:0});
      add(tube([V(X,Y+.02,k*.7),V(X,Y+.1,0)],.0025,2,4),'#bfe6ff',{...W,e:2})}
    add(cyl(.02,.02,.12),p.suit,{...W,r:.7,t:M(X,Y,0,PI/2)});add(gemGeo(.024,.03,.045),p.gem,{...W,e:1.5,flat:1,t:M(X,Y-.045,0)});
    // quiver
    add(cyl(.045,.036,.34),p.suit,{b:'chest',r:.6,t:M(-.06,1.33,-.17,.12,0,.45)});add(ring(.047,.008,16),gold,{b:'chest',...gm,t:M(-.132,1.48,-.15,PI/2+.12,.45,0)});for(let i=0;i<5;i++)add(strand([V(0,0,0),V(0,.06,0),V(0,.12,0)],.02,{flat:.2}),i%2?'#fff':p.gem,{b:'chest',t:M(-.135+.018*(i-2)*.8,1.5,-.155+.012*(i%3),.1,i,.45)});
  }
  if(wpOnly){const out={};for(const k of['wpR','wpL'])if(wps[k].length){const g=mergeGeometries(wps[k],false),q=B.B[k].userData.abs;g.translate(-q.x,-q.y,-q.z);g.deleteAttribute('skinIndex');g.deleteAttribute('skinWeight');out[k]=g}return out}
  const head=headGeo(f,id==='borgan'?1.08:1);
  return{geo:B.geometry(),layout:B.layout(),head,headOff:[0,.09,0],tris:0}
}

const cache={},texL=new THREE.TextureLoader(),tex={};
export function faceTex(id){if(!tex[id]){tex[id]=texL.load(`a/f_${id}.webp`);tex[id].colorSpace=THREE.SRGBColorSpace;tex[id].anisotropy=4}return tex[id]}
export const STYLE={aylin:'gun',azar:'sword',nyra:'cast',borgan:'tank',zafir:'dual',cela:'bow',sidra:'staff',dahham:'tank',sarmad:'staff',yazan:'cast',nawara:'cast',layal:'gun',kairn:'dual',orun:'tank',ziren:'dual',liora:'bow',lotara:'cast',aldren:'tank',neris:'dual'};

/* ---- animation: every state returns target joint angles; joints ease toward them ---- */
const base={
 gun:{shR:[.55,0,-.18],elR:[-1.25,0,.1],haR:[.7,0,0],shL:[-.62,0,.12],elL:[-1.05,-.35,-.55],chest:[0,-.25,0],head:[0,.22,0]},
 sword:{shR:[.12,0,-.28],elR:[-.55,0,0],haR:[-.05,.25,-.2],shL:[.05,0,.28],elL:[-.4,0,0]},
 cast:{shR:[-.35,0,-.4],elR:[-1.35,.2,0],haR:[-1.2,0,0],shL:[.08,0,.32],elL:[-.55,0,0],haL:[.1,0,.2]},
 tank:{shR:[.18,0,-.32],elR:[-.5,0,0],haR:[-.9,0,-.1],shL:[-.35,0,.3],elL:[-1.0,0,0]},
 dual:{shR:[.15,0,-.35],elR:[-.95,0,0],haR:[.2,0,0],shL:[.15,0,.35],elL:[-.95,0,0],haL:[.2,0,0],chest:[.12,0,0]},
 staff:{shR:[-.15,0,-.42],elR:[-.8,0,-.05],haR:[-.86,-.42,0],shL:[.05,0,.3],elL:[-.5,0,0],haL:[.1,0,.15]},
 bow:{shR:[.1,0,-.24],elR:[-.35,0,0],shL:[-.25,0,.3],elL:[-.55,0,0],haL:[.1,0,0]}};
const add3=(o,k,x=0,y=0,z=0)=>{const a=o[k]||(o[k]=[0,0,0]);a[0]+=x;a[1]+=y;a[2]+=z};
const seg=(t,a,b)=>smooth(a,b,t);
export function poseFor(st,anim,t,p,spd,time){
  const o={};for(const k in base[st])o[k]=[...base[st][k]];o.hy=0;o.hr=[0,0,0];
  const br=sin(time*2.1);
  if(anim==='run'){const s=sin(p),c=cos(p);
    add3(o,'hipL',-s*.85-.12);add3(o,'hipR',s*.85-.12);add3(o,'knL',.25+Math.max(0,c)*1.25);add3(o,'knR',.25+Math.max(0,-c)*1.25);add3(o,'anL',.15*s);add3(o,'anR',-.15*s);
    o.hy=-.045+Math.abs(c)*.05;o.hr=[.2,s*.1,0];add3(o,'spine',.08,-s*.12);add3(o,'head',-.2);
    if(st!=='gun'){add3(o,'shR',-s*-.5*(st==='tank'?.6:-1)*-1);add3(o,'elR',-.35);}
    if(st!=='gun'&&st!=='tank'){add3(o,'shL',s*.65);add3(o,'elL',-.35)}
    if(st==='dual'){o.hr[0]=.42;add3(o,'shL',.7,0,.1);add3(o,'shR',.7,0,-.1);add3(o,'head',-.18)}
    if(st==='cast'){o.hr[0]=.1}
  }else{add3(o,'hipL',-.06,.12,.09);add3(o,'hipR',.1,-.14,-.09);add3(o,'knL',.1);add3(o,'knR',.08);o.hy=-.012+br*.006;add3(o,'chest',br*.018);add3(o,'shL',0,0,br*.02);add3(o,'shR',0,0,-br*.02);add3(o,'head',-br*.012,sin(time*.7)*.07);{/* the weight goes from one leg to the other, and now and then the hero looks around */const w=sin(time*.55),q=Math.max(0,sin(time*.31)-.82)/.18;o.hr[2]+=.022*w;add3(o,'spine',0,.03*w,-.02*w);add3(o,'knL',Math.max(0,w)*.07);add3(o,'knR',Math.max(0,-w)*.07);add3(o,'head',-.05*q,.45*q*(sin(time*.155)>0?1:-1));add3(o,'chest',0,.14*q*(sin(time*.155)>0?1:-1))}
    if(st==='dual'){add3(o,'hipL',-.25,0,.1);add3(o,'hipR',.15,0,-.1);add3(o,'knL',.45);add3(o,'knR',.35);o.hy-=.05}
    if(st==='tank'){add3(o,'hipL',0,0,.08);add3(o,'hipR',0,0,-.08)}}
  const w=seg(t,0,.3),h=seg(t,.3,.45),r=1-seg(t,.62,1),A=w*r,H=h*r;
  if(anim==='atk'||anim==='c1'||anim==='c2'||anim==='c3'){
    const big=anim==='c3'?1.25:1;
    if(st==='gun'){if(anim==='c2'){o.hr[0]+=.55*A;add3(o,'hipL',-.9*A);add3(o,'hipR',.7*A);add3(o,'knR',.5*A)}else{const k=H*big;add3(o,'shR',.3*k);add3(o,'chest',-.16*k);o.hr[0]-=.1*k;add3(o,'hipL',-.25*A);add3(o,'hipR',.3*A);o.hy-=.04*A}}
    if(st==='sword'){if(anim==='c2'){add3(o,'shR',-2.3*A,0,.3*A);add3(o,'elR',-.2*A);add3(o,'haR',-.5*A);add3(o,'shL',-.6*A,0,.5*A);add3(o,'chest',-.15*A)}
      else{const up=w*(1-h);add3(o,'shR',(-2.7*up-1.15*H)*big,.0,(-.4*up+.55*H));add3(o,'elR',-.55*up+.35*H);add3(o,'haR',.2*up+1.35*H);add3(o,'chest',-.1*up+.32*H,(-.55*up+.65*H));o.hr[0]+=.16*H;add3(o,'shL',-.4*up+.5*H);add3(o,'hipL',-.45*A);add3(o,'knL',.45*A);add3(o,'hipR',.4*A);o.hy-=.06*H}}
    if(st==='cast'){if(anim==='c3'){for(const[s,k]of[['L',1],['R',-1]]){add3(o,'sh'+s,-2.2*A,0,k*.35*A);add3(o,'el'+s,.5*A)}add3(o,'chest',-.2*A);add3(o,'head',-.15*A);o.hy+=.1*A}
      else if(anim==='c2'){add3(o,'shR',-1.9*A);add3(o,'elR',.9*A);add3(o,'shL',-.4*A,0,.5*A)}else{add3(o,'shR',(.35*w*(1-h)-1.05*H),0,.25*H);add3(o,'elR',1.15*H);add3(o,'haR',.7*H);add3(o,'chest',.1*H,.4*H-.2*w*(1-h))}}
    if(st==='tank'){if(anim==='c2'){add3(o,'shL',-.75*A,0,-.45*A);add3(o,'elL',-.1*A,0,0);o.hy-=.09*A;add3(o,'hipL',-.6*A);add3(o,'knL',.8*A);add3(o,'knR',.45*A);add3(o,'chest',.15*A)}
      else{const up=w*(1-h);add3(o,'shR',-2.75*up-1.05*H,0,.25*H);add3(o,'elR',-.5*up+.3*H);add3(o,'haR',.55*up+1.0*H);add3(o,'chest',-.18*up+.42*H,-.2*up+.3*H);o.hy-=.1*H*big;o.hr[0]+=.18*H;add3(o,'hipL',-.55*A);add3(o,'knL',.6*A)}}
    if(st==='dual'){if(anim==='c2'){add3(o,'shR',-1.1*A,.6*A);add3(o,'shL',-1.1*A,-.6*A);o.hy-=.14*A;add3(o,'hipL',-.5*A);add3(o,'knL',.8*A);add3(o,'knR',.6*A);add3(o,'chest',.25*A)}
      else{const q=anim==='c3'?sin(t*PI*6):1,up=w*(1-h);add3(o,'shR',-1.5*up-1.0*H*q,0,-.5*up+.5*H);add3(o,'elR',.7*H);add3(o,'haR',.5*H);add3(o,'shL',.5*up-1.2*H*(anim==='c3'?-q:.8),0,.4*up-.45*H);add3(o,'elL',.6*H);add3(o,'haL',.5*H);add3(o,'chest',.18*H,-.6*up+.7*H*q);o.hr[0]+=.25*H;add3(o,'hipL',-.6*A);add3(o,'hipR',.5*A)}}
    if(st==='staff'){if(anim==='c2'){for(const[s,k]of[['L',1],['R',-1]]){add3(o,'sh'+s,-1.5*A,0,k*.5*A)}add3(o,'elR',.3*A);add3(o,'haR',-.1*A);add3(o,'elL',.1*A);add3(o,'head',-.2*A);add3(o,'chest',-.14*A);o.hy+=.05*A}
      else if(anim==='c3'){add3(o,'shR',-2.1*w*(1-h)*r-.5*H,0,-.1*A);add3(o,'elR',.5*A);add3(o,'haR',.85*w*(1-h)+.05*H);add3(o,'shL',-1.9*A,0,.45*A);add3(o,'elL',.2*A);add3(o,'head',-.3*w*(1-h)+.15*H);add3(o,'chest',-.2*w*(1-h)+.25*H);o.hy-=.1*H;add3(o,'hipL',-.4*A);add3(o,'knL',.5*A)}
      else{const up=w*(1-h);add3(o,'shR',-1.0*up-1.15*H,0,.25*H);add3(o,'elR',-.2*up+.55*H);add3(o,'haR',.1*up+1.15*H);add3(o,'chest',.1*H,-.3*up+.45*H);add3(o,'shL',-.5*A,0,.3*A);add3(o,'hipL',-.3*A);add3(o,'knL',.3*A)}}
    if(st==='bow'){if(anim==='c2'){add3(o,'shL',-1.4*A);add3(o,'hipL',-1*A);add3(o,'knL',1.2*A);add3(o,'knR',.9*A);o.hr[0]+=.2*A}else{const u=anim==='c3'?.45:0;add3(o,'shL',(-1.32-u)*A,0,-.1*A);add3(o,'elL',.52*A);add3(o,'shR',-1.35*A-u*A,0,-.55*w*(1-h*.0)*r);add3(o,'elR',-1.75*w*r+.35*H);add3(o,'chest',0,-.75*A);add3(o,'head',-u*.5*A,.7*A);add3(o,'shL',0,.75*A)}}
  }
  if(anim==='spin'){o.shR=[-1.45,0,-.2];o.elR=[-.05,0,0];o.haR=[1.2,0,0];o.shL=[-.4,0,1.2];o.hr=[.1,time*16,0];add3(o,'knL',.3);add3(o,'knR',.3);o.hy=-.05}
  if(anim==='recall'){const w=sin(time*2.2);
    if(st==='gun'){o.shR=[-2.55+.12*Math.max(0,sin(time*11.4)),0,-.12];o.elR=[-.35,0,0];o.haR=[-.1,0,0];o.shL=[-.3,0,.55];o.elL=[-1.3,0,-.4];o.head=[-.5,0,0];o.chest=[-.12,0,0]}
    if(st==='sword'){o.hr=[.18,0,0];o.hy=-.34;o.hipL=[-1.25,.1,.1];o.knL=[1.45,0,0];o.hipR=[.35,0,-.1];o.knR=[1.35,0,0];o.anR=[.5,0,0];o.shR=[-1.0,0,.2];o.elR=[-.55,0,0];o.haR=[2.3,0,0];o.shL=[-.9,0,-.25];o.elL=[-.9,0,0];o.head=[.42,0,0];o.chest=[.1+.02*w,0,0]}
    if(st==='cast'){o.shR=[-1.2,0,-1.1];o.shL=[-1.2,0,1.1];o.elR=[-.5+.1*w,0,0];o.elL=[-.5-.1*w,0,0];o.haR=[-.4,0,0];o.haL=[-.4,0,0];o.head=[-.3,0,0];o.hipL=[.12,0,.03];o.hipR=[.3,0,-.03];o.knL=[.2,0,0];o.knR=[.55,0,0];o.anL=[.5,0,0];o.anR=[.6,0,0];o.chest=[-.12,0,0]}
    if(st==='tank'){o.shR=[-.5,0,-.55];o.elR=[-1.1,0,0];o.haR=[1.35+.0*w,0,0];o.shL=[-.75,0,-.15];o.elL=[-1.15,0,0];o.hipL=[-.2,.1,.18];o.hipR=[-.1,-.1,-.18];o.knL=[.3,0,0];o.knR=[.25,0,0];o.hy=-.06;o.head=[.1,.15*w,0];o.chest=[.06,0,0]}
    if(st==='dual'){const c=.5+.5*sin(time*1.4);o.hr=[0,time*5.5,0];o.hy=-.1-.1*c;o.shR=[-1.2,.5,-.5];o.shL=[-1.2,-.5,.5];o.elR=[-1.3,0,0];o.elL=[-1.3,0,0];o.hipL=[-.6,0,.12];o.knL=[1.1,0,0];o.hipR=[.1,0,-.12];o.knR=[.5,0,0];o.head=[.35,0,0]}
    if(st==='staff'){o.shR=[-1.15,0,-.12];o.elR=[-.5,0,0];o.haR=[.12,0,0];o.shL=[-1.0,0,-.12];o.elL=[-.95,0,-.3];o.head=[-.28+.05*w,0,0];o.hipL=[.1,0,.03];o.hipR=[.26,0,-.03];o.knR=[.5,0,0];o.anL=[.5,0,0];o.anR=[.6,0,0]}
    if(st==='bow'){o.shL=[-.4,0,1.35+.12*w];o.shR=[-.4,0,-1.35-.12*w];o.elL=[-.25,0,0];o.elR=[-.25,0,0];o.head=[-.35,0,0];o.chest=[-.16,0,0];o.hipL=[.1,0,.02];o.hipR=[.28,0,-.02];o.knR=[.6,0,0];o.anL=[.5,0,0];o.anR=[.6,0,0]}}
  if(anim==='win'){const j=Math.abs(sin(time*4));o.hy=j*.12;add3(o,'shR',-2.2,0,-.2);add3(o,'head',-.15)}
  if(anim==='stun'){const w=sin(time*5);o.hr=[.1,0,.07*w];add3(o,'chest',.35,0,-.05*w);add3(o,'head',.45,w*.2,.12*w);add3(o,'hipL',-.32);add3(o,'hipR',-.32);add3(o,'knL',.62);add3(o,'knR',.62);add3(o,'anL',-.28);add3(o,'anR',-.28);add3(o,'shL',.15,0,.2);add3(o,'shR',.15,0,-.2);o.hy=-.09}
  if(anim==='lose'){const w=sin(time*1.6);o.hr=[.16,0,0];o.hy=-.36;o.hipL=[-1.3,.1,.1];o.knL=[1.5,0,0];o.hipR=[.32,0,-.1];o.knR=[1.4,0,0];o.anR=[.5,0,0];o.shR=[-.35,0,-.15];o.elR=[-.6,0,0];o.shL=[-.75,0,-.1];o.elL=[-.9,0,0];o.chest=[.28+.03*w,0,0];o.head=[.5+.02*w,.05*w,0]}
  if(anim==='rise'){const k=1-seg(t,.15,1);o.hy-=.4*k;add3(o,'hipL',-1.25*k);add3(o,'knL',1.45*k);add3(o,'hipR',.3*k);add3(o,'knR',1.3*k);add3(o,'anR',.4*k);add3(o,'chest',.4*k);add3(o,'head',.45*k-.25*seg(t,.4,.7)*(1-seg(t,.75,1)))}
  if(anim==='dash'){o.hr=[.62,0,0];add3(o,'head',-.5);add3(o,'shL',.75,0,.2);add3(o,'shR',.75,0,-.2);o.hipL=[-1.25,0,.05];o.knL=[.95,0,0];o.hipR=[.35,0,-.05];o.knR=[.45,0,0];o.anR=[.5,0,0];o.hy=-.14}
  if(st==='tank')o.wpL=[-(o.shL[0]+o.elL[0]+(o.chest?.[0]||0)+(o.spine?.[0]||0)+o.hr[0])-.05,.45,0];
  if(anim==='die'){const k=seg(t,0,.6);o.hr=[-1.5*k,0,.2*k];o.hy=-.86*k;add3(o,'shL',-.6*k,0,.9*k);add3(o,'shR',-.5*k,0,-.8*k);add3(o,'knL',.6*k);add3(o,'head',-.2*k)}
  return o}

/* ---- sculpted models: skinned mesh packed by the build tool, one vertex buffer and two levels of detail ---- */
const RIG={};
/* a body skin at full size for the lobby, or halved for a match, where a hero is a few hundred pixels tall. The packed picture
   stays; the unpacked one is let go as soon as the graphics chip has it */
async function skinTex(blob,k){const bmp=await createImageBitmap(blob,{imageOrientation:'none',...(k==='lo'?{resizeWidth:1024,resizeHeight:1024,resizeQuality:'high'}:{})});const t=new THREE.Texture(bmp);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;t.onUpdate=()=>{t.onUpdate=null;bmp.close?.()};return t}
export async function loadRig(id,tick,size='hi'){const get=async(u,f)=>{const r=await fetch(u);if(!r.ok)throw new Error(u);const b=await r[f]();tick?.();return b};
  const [js,blob]=await Promise.all([get(`a/r_${id}.json`,'json'),get(`a/x_${id}.webp`,'blob')]);const bs=atob(js.data),by=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)by[i]=bs.charCodeAt(i);const buf=by.buffer;const L=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,L)));let o=4+L;const take=(T,n)=>{const a=new T(buf,o,n);o+=Math.ceil(a.byteLength/4)*4;return a},n=h.n;
  const P=take(Uint16Array,n*4),N=take(Int8Array,n*4),U=take(Uint16Array,n*2),SI=take(Uint8Array,n*4),SW=take(Uint8Array,n*4),IT=h.wide?Uint32Array:Uint16Array,I0=take(IT,h.i0),I1=take(IT,h.i1);
  const pos=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)pos[i*3+j]=P[i*4+j]/65535*h.sc+h.mn[j];
  const mk=ix=>{const g=new THREE.BufferGeometry();g.setAttribute('position',at.p);g.setAttribute('normal',at.n);g.setAttribute('uv',at.u);g.setAttribute('skinIndex',at.i);g.setAttribute('skinWeight',at.w);g.setIndex(new THREE.BufferAttribute(ix,1));return g};
  const at={p:new THREE.BufferAttribute(pos,3),n:new THREE.BufferAttribute(N,4,true),u:new THREE.BufferAttribute(U,2,true),i:new THREE.BufferAttribute(SI,4),w:new THREE.BufferAttribute(SW,4,true)};
  const t=await skinTex(blob,size);
  // rest pose: arm and leg bones point along their limb, so a zero rotation means "hanging straight down"
  const J=h.J,v=k=>new THREE.Vector3(...J[k]),par={hips:'root',spine:'hips',chest:'spine',neck:'chest',head:'neck',c1:'chest',c2:'c1',c3:'c2',h1:'head',h2:'h1',h3:'h2'};const W={root:new THREE.Matrix4()};const Q0=new THREE.Quaternion(),down=V(0,-1,0),one=V(1,1,1);const wq={};
  for(const k of['hips','spine','chest','neck','head','c1','c2','c3','h1','h2','h3'])wq[k]=Q0;for(const s of['L','R']){Object.assign(par,{['sh'+s]:'chest',['el'+s]:'sh'+s,['ha'+s]:'el'+s,['hip'+s]:'hips',['kn'+s]:'hip'+s,['an'+s]:'kn'+s});const q=(a,b)=>new THREE.Quaternion().setFromUnitVectors(down,b.clone().sub(a).normalize());const tip=new THREE.Vector3(...h.tip['tip'+s]);wq['sh'+s]=q(v('sh'+s),v('el'+s));wq['el'+s]=q(v('el'+s),v('ha'+s));wq['ha'+s]=q(v('ha'+s),tip);wq['hip'+s]=q(v('hip'+s),v('kn'+s));wq['kn'+s]=q(v('kn'+s),v('an'+s));wq['an'+s]=Q0}
  for(const k in wq)W[k]=new THREE.Matrix4().compose(v(k),wq[k],one);const loc={};for(const k in wq){loc[k]=v(k).applyMatrix4(W[par[k]].clone().invert()).toArray()}
  let msk=null;if(id==='sidra'){msk=await texImg('a/x_sidra_m.webp');msk.colorSpace=THREE.NoColorSpace}
  RIG[id]={msk,geo:[mk(I0),mk(I1)],blob,[size]:t,names:h.names,par,loc,inv:h.names.map(k=>W[k].clone().invert()),hand:h.tip}}
const LRU=[],PEND={};export const rigReady=(id,k='hi')=>!!RIG[id]?.[k];
/* heroes are loaded when a screen or a match needs them; the least recently used ones leave memory */
export function needRig(id,k='hi'){const i=LRU.indexOf(id);if(i>=0)LRU.splice(i,1);LRU.push(id);if(rigReady(id,k))return Promise.resolve();const load=async()=>{const G=RIG[id];if(!G)return loadRig(id,null,k);const t=await skinTex(G.blob,k);if(RIG[id]===G&&!G[k])G[k]=t;else t.dispose()};
  const key=id+k;return PEND[key]||(PEND[key]=(PEND[id+(k==='hi'?'lo':'hi')]||Promise.resolve()).then(load).catch(()=>new Promise(r=>setTimeout(r,600)).then(load)).finally(()=>{delete PEND[key]}))}
export function trimRigs(keep,max){for(const id of[...LRU]){if(Object.keys(RIG).length<=max)return;if(keep.includes(id)||!RIG[id])continue;const G=RIG[id];G.geo.forEach(g=>g.dispose());G.hi?.dispose();G.lo?.dispose();G.msk?.dispose();delete RIG[id];LRU.splice(LRU.indexOf(id),1)}}
/* one size at a time: the other is given back when a match starts or ends */
export function dropSkins(k,keep=[]){for(const id in RIG){const G=RIG[id],o=k==='hi'?'lo':'hi';if(G[k]&&G[o]&&!keep.includes(id)){G[k].dispose();G[k]=null}}}
/* the phone may take the graphics away in the background; the skins come back from their packed pictures */
export async function reviveSkins(){for(const id in RIG)for(const k of['hi','lo'])if(RIG[id]?.[k]){const f=await skinTex(RIG[id].blob,k),t=RIG[id]?.[k];if(t){t.image=f.image;t.onUpdate=f.onUpdate;t.needsUpdate=true}}}
const hsl=c=>{const o={};new THREE.Color(c).getHSL(o);return o};
function rigMaterial(id,skin,o){const u={uRim:{value:new THREE.Color(o.rim)},uFlash:{value:0},uFlashC:{value:new THREE.Color('#fff')},uPulse:{value:1},uRimP:{value:o.rimP??.28},uSkin:{value:skin?1:0},uFrom:{value:SRC[id]},uTol:{value:id==='azar'?new THREE.Vector2(.027,.6):id==='sidra'?new THREE.Vector2(.028,.26):TOL[id]?new THREE.Vector2(...TOL[id]):new THREE.Vector2(.062,.32)},uTo:{value:new THREE.Color(PAL[id][skin].cloth)},uArm:{value:new THREE.Color(skin&&(id==='azar'||id==='borgan')?PAL[id][skin].arm:'#fff')}};
  const MK=RIG[id].msk;if(MK)u.uMk={value:MK};const m=new THREE.MeshStandardMaterial({map:o.hq?RIG[id].hi||RIG[id].lo:RIG[id].lo||RIG[id].hi,side:THREE.DoubleSide,roughness:.72,metalness:0,envMapIntensity:1.1});m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRim,uFlashC,uTo,uArm;uniform float uFlash,uPulse,uRimP,uSkin,uFrom;uniform vec2 uTol;${MK?'uniform sampler2D uMk;':''}
vec3 hs(vec3 c){float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b,h=0.;if(d>.0001){if(a==c.r)h=mod((c.g-c.b)/d,6.);else if(a==c.g)h=(c.b-c.r)/d+2.;else h=(c.r-c.g)/d+4.;}return vec3(h/6.,d/max(a,.0001),a);}`).replace('#include <map_fragment>',`#include <map_fragment>
vec3 sg=pow(diffuseColor.rgb,vec3(.4545)),hv=hs(sg);float gold=smoothstep(.075,.1,hv.x)*(1.-smoothstep(.15,.18,hv.x))*smoothstep(.36,.5,hv.y)*smoothstep(.22,.4,hv.z);
float steel=(1.-smoothstep(.3,.42,hv.y))*smoothstep(.2,.32,hv.z)*(1.-smoothstep(.66,.8,hv.z))*(1.-step(hv.x,.12)*step(.12,hv.y));
if(uSkin>.5){float hd=abs(fract(hv.x-uFrom+.5)-.5);${MK?'float cm=texture2D(uMk,vMapUv).r*smoothstep(.13,.34,hv.y)*(1.-gold)*(1.-smoothstep(.075,.1,fract(hv.x+.1)-.1));':'float cm=(1.-smoothstep(uTol.x,uTol.x*1.6,hd))*smoothstep(uTol.y,uTol.y+.15,hv.y);'}float l=dot(diffuseColor.rgb,vec3(.3,.55,.15)),lt=max(.04,dot(uTo,vec3(.3,.55,.15)));diffuseColor.rgb=mix(diffuseColor.rgb,${MK?'mix(vec3(l*1.05),uTo*min(3.,l/lt*.8),clamp(hv.y*1.5,0.,1.))':'uTo*min(3.,l/lt*1.05+.12)'},cm);if(uArm.g<.99)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*uArm*1.9,steel*(1.-cm)*.8);}
float mt=clamp(gold*.8+steel*.5,0.,.85);float hide=smoothstep(.02,.05,hv.x)*(1.-smoothstep(.1,.14,hv.x))*smoothstep(.28,.42,hv.y)*(1.-smoothstep(.42,.6,hv.z))*(1.-gold);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.8,.5,hide),.34,mt);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mt;').replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),3.);outgoingLight+=uRim*fr*uRimP;outgoingLight=mix(outgoingLight,uFlashC,uFlash);
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>MK?'rigm':'rig';return m}
const TOL={dahham:[.11,.07],sarmad:[.075,.22],yazan:[.08,.09],nawara:[.03,.5],layal:[.09,.12],kairn:[.04,.45],orun:[.045,.42],ziren:[.06,.38],liora:[.075,.25],lotara:[.055,.35],aldren:[.08,.14],neris:[.1,.28]};
const SRC={dahham:.4,sarmad:.77,yazan:.38,nawara:.055,layal:.66,kairn:.985,orun:.965,ziren:.655,liora:.48,lotara:.95,aldren:.605,neris:.25,sidra:.985,azar:.99,aylin:.625,borgan:.625,zafir:.4,cela:.59,nyra:.76};

// sculpted weapons: [bone, model, length, grip point along the model, turn]
const WPN={azar:[['wpR','sword',1.42,[0,0,-.375],[0,0,0]]],borgan:[['wpR','hammer',1.12,[0,0,-.2],[0,0,0]],['wpL','shield',1.0,[0,0,-.12],[0,0,0]]],zafir:[['wpR','dagger',.74,[0,0,-.27],[0,0,0]],['wpL','dagger',.74,[0,0,-.27],[0,0,0]]],cela:[['wpL','bow',1.38,[0,.0,0],[0,0,0]]],aylin:[['wpR','cannon',1.02,[0,-.1,-.4],[0,0,0]]],sidra:[['wpR','staff',1.42,[0,0,-.03],[0,0,PI/2]]],dahham:[['wpR','anchor',1.05,[0,0,-.3],[0,0,0]]],sarmad:[['wpR','scepter',1.2,[0,0,-.12],[0,0,PI/2]]],nawara:[['wpR','boom',.62,[0,.2,0],[0,PI,0]]],layal:[['wpR','rifle',1.42,[0,-.03,-.12],[0,0,0]]],yazan:[['wpR','cards',.5,[0,-.12,0],[0,0,0]]],kairn:[['wpR','sickle',.86,[0,.06,-.26],[0,0,0]],['wpL','sickle',.72,[0,.06,-.26],[0,0,0]]],orun:[['wpR','sunham',1.02,[0,0,-.24],[0,-.4,0]],['wpL','sunsh',1.08,[0,0,-.1],[0,0,0]]],ziren:[['wpR','saber',1.12,[0,0,-.36],[0,0,0]],['wpL','saber',1.12,[0,0,-.36],[0,0,0]]],liora:[['wpL','tbow',1.42,[0,-.09,0],[0,0,0]]],lotara:[['wpR','lotus',.62,[.24,0,0],[PI/2,0,0]],['wpL','fan',.62,[0,-.24,0],[0,0,0]]],aldren:[['wpR','saber',1.08,[0,0,-.36],[.25,-.5,0]],['wpL','icesh',.98,[0,0,-.1],[0,0,0]]],neris:[['wpR','fang',.66,[0,.02,-.27],[0,0,0]],['wpL','fang',.66,[0,.02,-.27],[0,0,0]]]};
export function propMaterial(id,skin,o){const u={uRim:{value:new THREE.Color(o.rim)},uFlash:{value:0},uFlashC:{value:new THREE.Color('#fff')},uPulse:{value:1},uTo:{value:new THREE.Color(PAL[id[0]][skin].gem)},uSkin:{value:skin?1:0}};
  const m=new THREE.MeshStandardMaterial({map:PK[id[1]].tex,side:THREE.DoubleSide,roughness:.5,metalness:.1,envMapIntensity:1.25});m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec3 uRim,uFlashC,uTo;uniform float uFlash,uPulse,uSkin;`).replace('#include <map_fragment>',`#include <map_fragment>
vec3 sg=pow(diffuseColor.rgb,vec3(.4545));float mxc=max(sg.r,max(sg.g,sg.b)),mnc=min(sg.r,min(sg.g,sg.b)),sat=(mxc-mnc)/max(mxc,.001);
float gold=step(sg.b,sg.g)*step(sg.g,sg.r)*smoothstep(.55,.68,sg.g/max(sg.r,.01))*(1.-smoothstep(.86,.95,sg.g/max(sg.r,.01)))*smoothstep(.35,.5,sat)*smoothstep(.3,.45,mxc);
float gl=(1.-gold)*smoothstep(.5,.72,sat)*smoothstep(.55,.85,mxc);if(uSkin>.5){float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,uTo*(l*2.2+.03),${id[1]==='cards'?'(1.-gold)*smoothstep(.2,.4,sat)*step(sg.r,sg.g)':'(1.-gold)*smoothstep(.45,.62,sat)*smoothstep(.3,.5,mxc)*step(.2,abs(sg.r-sg.b)+step(.6,sat))'});}
float steel=(1.-smoothstep(.25,.4,sat))*smoothstep(.18,.3,mxc);float mt=clamp(gold*.85+steel*.55,0.,.85);`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.3,mt);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mt;').replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.),3.);outgoingLight+=diffuseColor.rgb*gl*(.55+.5*uPulse)+uRim*fr*.22;outgoingLight=mix(outgoingLight,uFlashC,uFlash);
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'prop'+(id[1]==='cards'||id[1]==='fan'?'c'+id[1]:'');return m}
const Z3=[0,0,0],UP=['hips','spine','chest','neck','head','shL','elL','haL','shR','elR','haR','wpL','wpR'],LEGS=['hipL','knL','anL','hipR','knR','anR'];
/* leg lengths and joint heights of a sculpted model, read from its own skeleton */
function legSize(id){const l=RIG[id].loc,len=k=>Math.hypot(...l[k]);const hipY=1+l.hipL[1];return{l1:len('knL'),l2:len('anL'),hipY,anY:hipY-len('knL')-len('anL')}}
/* body shapes away from the usual: width, height, head size */
export const BUILDS={yazan:{w:.8,h:.7,head:1.24}};
export class HeroModel{
  constructor(id,skin=0,o={}){
    this.id=id;this.st=STYLE[id];this.group=new THREE.Group();const rim=o.rim||PAL[id][skin].gem;const G=RIG[id];
    if(G){this.rig=1;const wk='w'+id+skin;const wp=cache[wk]||(cache[wk]=buildHero(id,skin,true));this.mat=rigMaterial(id,skin,{rim,rimP:o.rimP,hq:o.hq});this.fmat=charMaterial({rim,rimP:(o.rimP??.28)*.7});this.wm=[];const WL=WPN[id]&&WPN[id].every(q=>PK[q[1]])?WPN[id]:null;
      const by={},bones=[];for(const n of G.names){const b=new THREE.Bone();b.name=n;by[n]=b;bones.push(b)}for(const n of G.names)if(n!=='root'){by[n].position.fromArray(G.loc[n]);by[G.par[n]].add(by[n])}
      for(const s of['L','R']){const w=by['wp'+s]=new THREE.Bone();w.position.set(0,-.085,.012);by['ha'+s].add(w);const C=WL?.find(q=>q[0]==='wp'+s);if(C){let m=this.wm.find(m=>m.userData.n===C[1]);if(!m){m=propMaterial([id,C[1]],skin,{rim});m.userData.n=C[1];this.wm.push(m)}const q=new THREE.Mesh(PK[C[1]].geo[o.hq?0:1],m),h=new THREE.Group();q.castShadow=true;q.position.set(-C[3][0],-C[3][1],-C[3][2]);h.add(q);if(C[1]==='bow'||C[1]==='tbow'){const l=new THREE.Mesh(cache.string||(cache.string=new THREE.CylinderGeometry(.0045,.0045,.86,5)),new THREE.MeshBasicMaterial({color:C[1]==='bow'?'#bfe6ff':'#8ffff0'}));l.rotation.x=PI/2;l.position.set(0,C[1]==='bow'?.172:.245,0);h.add(l)}h.scale.setScalar(C[2]);h.rotation.set(...C[4]);w.add(h)}else if(!WL&&wp['wp'+s]){const q=new THREE.Mesh(wp['wp'+s],this.fmat);q.castShadow=true;q.scale.setScalar({borgan:1.12,azar:.86,zafir:.95}[id]||1.04);w.add(q)}}
      this.b=by;this.mesh=new THREE.SkinnedMesh(G.geo[o.hq?0:1],this.mat);this.mesh.add(by.root);this.mesh.bind(new THREE.Skeleton(bones,G.inv),new THREE.Matrix4());if(o.hq)this.mesh.receiveShadow=true}
    else{const lo=!o.hq,key=id+skin+lo;let d=cache[key];if(!d){setDetail(lo?.52:1);HD=lo?[32,30]:[56,46];d=cache[key]=buildHero(id,skin);setDetail(1)}
      this.mat=charMaterial({rim,rimP:o.rimP??.28});this.fmat=charMaterial({map:faceTex(id),rim,rimP:(o.rimP??.28)*.5});
      const s=makeSkeleton(d.layout);this.b=s.by;this.mesh=new THREE.SkinnedMesh(d.geo,this.mat);this.mesh.add(s.by.root);this.mesh.bind(s.skeleton,new THREE.Matrix4());this.head=new THREE.Mesh(d.head,this.fmat);this.head.position.fromArray(d.headOff);s.by.head.add(this.head);s.by.head.scale.setScalar(1.13);if(o.hq)this.mesh.receiveShadow=this.head.receiveShadow=true}
    this.mesh.frustumCulled=false;this.mesh.castShadow=true;const B=BUILDS[id];if(B&&this.rig){this.mesh.scale.set(B.w,B.h,B.w);this.b.head.scale.setScalar(B.head)}this.group.add(this.mesh);this.time=Math.random()*9;this.ph=0;this.anim='idle';this.t=0;this.dur=1;this.spd=0;this.hy=0}
  play(a,dur=.5,hit=.34){if(!(dur>0))dur=.5;if(!(hit>0&&hit<1))hit=.34;if(a==='atk'){this.hit=hit;this.sw=!this.sw}this.anim=a;this.t=0;this.dur=dur;this.n=(this.n||0)+1}
  update(dt,spd=0,loco='idle'){
    const SM=this.rig&&(this.sm||(this.sm=smoothOf(this.id,this.st)));this.time+=dt;this.spd=spd;this.ph+=dt*spd*(SM?2*PI/stride(spd,BUILDS[this.id]?.h||1):1.55);const u=this.mat.userData.u;u.uPulse.value=.85+.25*sin(this.time*3);if(u.uFlash.value>0){u.uFlash.value=Math.max(0,u.uFlash.value-dt*(u.uFlash.value>.4?2.4:6))}this.fmat.userData.u.uFlash.value=u.uFlash.value*.6;if(this.wm)for(const m of this.wm){m.userData.u.uFlash.value=u.uFlash.value*.5;m.userData.u.uPulse.value=u.uPulse.value}
    let a=loco,t=0;if(this.dur){this.t+=dt/this.dur;if(this.t<1||this.anim==='die')t=Math.min(this.t,1);else this.dur=0;if(this.dur)a=this.anim}
    if(SM)this.smooth(dt,spd,a,t,SM);else this.ease(dt,spd,a,t);
    const fl=clamp(spd/7),T=this.time,wv=.05+.09*fl;
    /* cloak and hair hang on springs: they lag when the body sets off, swing out in a turn, carry on when it stops, and a blow throws them */
    const sv=this.sv||(this.sv={}),acc=dt?clamp((spd-(this.ls??spd))/dt*.02,-1,1):0,tw=clamp((this.turn||0)*.05,-.5,.5);this.ls=spd;const kick=this.kn!==this.n&&this.dur&&this.anim!=='die'?(this.kn=this.n,1):0,st0=Math.min(dt,.05),sub=st0>.02?3:st0>.01?2:1,h=st0/sub;
    const cp=(n,x,z)=>{const r=this.b[n].rotation,s=sv[n]||(sv[n]=[0,0]),i=+n[1],K=[0,95,70,52][i],B=[0,11,8.5,6.5][i];x+=acc*.22*i;z-=tw*.3*i;if(kick){s[0]+=1.6*i;s[1]+=(this.sw?1:-1)*1.3*i}for(let q=0;q<sub;q++){s[0]+=((x-r.x)*K-s[0]*B)*h;s[1]+=((z-r.z)*K-s[1]*B)*h;r.x=clamp(r.x+s[0]*h,-.35,1.5);r.z=clamp(r.z+s[1]*h,-.8,.8)}};
    cp('c1',.1+.62*fl+wv*sin(T*3.1),wv*.5*sin(T*1.7));cp('c2',.06+.22*fl+wv*1.4*sin(T*3.1-.9),wv*sin(T*1.7-.6));cp('c3',.04+.1*fl+wv*2*sin(T*3.1-1.8),wv*1.3*sin(T*1.7-1.2));
    cp('h1',.04+.4*fl+wv*.6*sin(T*2.6),wv*.5*sin(T*1.9));cp('h2',.03+.25*fl+wv*1.2*sin(T*2.6-.8),wv*sin(T*1.9-.7));cp('h3',.03+.15*fl+wv*1.6*sin(T*2.6-1.6),wv*1.4*sin(T*1.9-1.4));
    if(!this.whole())this.mend();
  }
  /* one bad number in a joint would hide the whole hero for good: every joint goes back to rest and the hero stays on screen */
  whole(){const h=this.b.hips;let q=h.position.y+h.rotation.x+h.rotation.y+h.rotation.z+this.ph+this.hy;for(const n in this.b){const r=this.b[n].rotation;q+=r.x+r.y+r.z}return Number.isFinite(q)}
  mend(){note('model','joint out of range',this.id+' '+this.anim);for(const n in this.b)this.b[n].rotation.set(0,0,0);this.b.hips.position.y=1;this.hy=this.ph=this.fl=this.bank=this.turn=this.dur=0;this.anim='idle';this.bu=this.bl=null}
  ease(dt,spd,a,t){let P=poseFor(this.st,a==='run'?'run':a,t,this.ph,spd,this.time);
    if(a!=='run'&&spd>.5&&a!=='die'&&a!=='spin'){const R=poseFor(this.st,'run',0,this.ph,spd,this.time);for(const k of['hipL','hipR','knL','knR','anL','anR'])P[k]=R[k];P.hy=R.hy}
    const k=1-Math.exp(-dt*(a==='run'||a==='idle'?13:26));
    for(const n in this.b){if(n==='root'||n==='c1'||n==='c2'||n==='c3'||n[0]==='h'&&n[1]>='1'&&n[1]<='3')continue;const q=P[n]||[0,0,0],r=this.b[n].rotation;if(n==='hips')continue;r.x+=(q[0]-r.x)*k;r.y+=(q[1]-r.y)*k;r.z+=(q[2]-r.z)*k}
    const h=this.b.hips,hr=h.rotation;hr.x+=(P.hr[0]-hr.x)*k;if(a==='spin'||(a==='recall'&&this.st==='dual'))hr.y=P.hr[1]%(PI*2);else hr.y+=(P.hr[1]-hr.y)*k;hr.z+=(P.hr[2]-hr.z)*k;this.hy+=(P.hy-this.hy)*k;h.position.y=1+this.hy;
  }
  /* legs and upper body blend on their own, so a hero can cut while the feet keep running */
  smooth(dt,spd,a,t,SM){const G=this.G||(this.G=legSize(this.id)),b=this.b,mv=spd>.5&&!this.dsh&&!['die','spin','recall','stun','lose','rise','dash'].includes(a);this.cutting=false;let P;
    const st=this.st,idle=()=>poseFor(st,'idle',0,0,0,this.time);this.side='R';
    if(a==='run'){P=idle();runBody(P,this.id,st,SM,this.ph,spd)}
    else if(a==='atk'&&hasCut(st)){P=idle();const R={f:[.05,-.05,-.012],hr:[0,0,0]};for(const k of['shR','elR','haR','shL','elL','haL','chest','spine','head'])R[k]=P[k]||Z3;this.side=cutHand(st,this.sw?0:1);this.cutting=cut(P,G,st,this.sw?0:1,t,this.hit,R)}
    else if(st==='bow'&&(a==='atk'||a==='c1'||a==='c3')){P=idle();shot(P,G,RIG[this.id].loc,t,a==='atk'?this.hit:a==='c1'?.33:.49,{...P},a==='c3'?.3:0)}
    else if(this.id==='layal'&&(a==='atk'||a==='c3')){P=idle();snipe(P,G,RIG.layal.loc,t,a==='atk'?[this.hit]:[.262,.476,.69,.905].map(q=>q*.93),{...P})}
    else{P=poseFor(st,a,a==='atk'?(t<this.hit?t/this.hit*.32:.32+(t-this.hit)/(1-this.hit)*.68):a[0]==='c'?beat(this.id,a,t,this.dur||1):t,this.ph,spd,this.time);if(st==='gun'&&a==='atk'&&this.sw)add3(P,'chest',0,.1*Math.sin(Math.min(1,t*1.4)*PI))}
    // a hard hit rocks the trunk back; a sharp turn at speed leans into the bend
    if(this.fl>0){this.fl=Math.max(0,this.fl-dt);if(a!=='die'){const q=sin(this.fl/.2*PI)*this.fk;add3(P,'chest',-.34*q,.16*q*this.fs);add3(P,'head',.22*q)}}
    this.bank=(this.bank||0)+((mv?clamp((this.turn||0)*spd*.018,-.2,.2):0)-(this.bank||0))*Math.min(1,dt*9);P.hr[2]-=this.bank;
    /* setting off tips the body forward, stopping tips it back for a moment */
    this.lag=(this.lag??spd)+(spd-(this.lag??spd))*(1-Math.exp(-dt*8));if(mv||a==='idle'||a==='atk'){const q=clamp((Math.min(spd,8)-Math.min(this.lag,8))*.045,-.2,.2);P.hr[0]+=q;add3(P,'chest',q*.35);add3(P,'head',-q*.9)}
    /* a dash skill is a lunge, not a very fast run */
    if(this.dsh&&a[0]==='c'&&a!=='c3'){plant(P,G,.4,-.52,-.15,P.hr[0]+.3);P.hr[0]+=.3;add3(P,'head',-.25)}
    if(st==='tank'&&a!=='die')P.wpL=[-(P.shL[0]+P.elL[0]+(P.chest?.[0]||0)+(P.spine?.[0]||0)+P.hr[0])-.05,.45,0];
    if(mv){if(a!=='run')P.hr[0]+=.1;runLegs(P,G,SM,this.ph,spd,P.hr[0],BUILDS[this.id]?.h||1)}
    const U=this.bu||(this.bu=new Blend()),L=this.bl||(this.bl=new Blend()),up=UP.filter(n=>b[n]);
    const act=a!=='run'&&a!=='idle';U.start(a+(act?this.n:''),b,up,act?(a==='atk'?.07:.1):.22);L.start(mv?'run':a+(act?this.n:''),b,LEGS,mv||!act?.15:.08,this.hy);U.step(dt);L.step(dt);
    for(const n of up)if(n!=='hips')U.put(b,n,P[n]||Z3);U.put(b,'hips',P.hr);for(const n of LEGS)L.put(b,n,P[n]||Z3);this.hy=L.val(P.hy);b.hips.position.y=1+this.hy}
  /* where the cutting edge is now, from guard to point, in world space */
  edge(a,b){const w='wp'+this.side,C=WPN[this.id].find(q=>q[0]===w)||WPN[this.id][0],z=(.5-C[3][2])*C[2];this.group.updateWorldMatrix(true,true);this.b[w].localToWorld(a.set(0,0,z*.32));this.b[w].localToWorld(b.set(0,0,z*.98))}
  /* k: 0..1 how hard, side: -1 or 1 */
  flinch(k,side=1){this.fl=.2;this.fk=Math.min(1,k);this.fs=side}
  flash(c='#fff',v=.55){const u=this.mat.userData.u;u.uFlash.value=v;u.uFlashC.value.set(c)}
  opacity(o){for(const m of[this.mat,this.fmat,...(this.wm||[])]){const tr=o<1;if(m.transparent!==tr){m.transparent=tr;m.needsUpdate=true}m.opacity=o}this.mesh.castShadow=o>.6}
  dispose(){this.mat.dispose();this.wm?.forEach(m=>m.dispose());this.fmat.dispose();this.mesh.skeleton.dispose()}
}
