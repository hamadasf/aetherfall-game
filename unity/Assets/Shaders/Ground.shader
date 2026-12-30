Shader "Valoryx/Ground" {
 Properties { _Grass("Grass",2D)="white"{} _Dirt("Dirt",2D)="white"{} _Stone("Stone",2D)="white"{} _Bed("River bed",2D)="gray"{} _Nrm("Relief",2D)="gray"{} _Wave("Waves",2D)="gray"{} _Noise("Noise",2D)="gray"{} _Map("Rock, lane, water, bush",2D)="black"{} }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry+50"}
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"}
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
  #pragma multi_compile_fog
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _Grass_ST;
  CBUFFER_END
  float4 _VL,_VC,_Bases; TEXTURE2D(_Grass);SAMPLER(sampler_Grass);TEXTURE2D(_Dirt);TEXTURE2D(_Stone);TEXTURE2D(_Bed);TEXTURE2D(_Nrm);TEXTURE2D(_Wave);TEXTURE2D(_Noise);SAMPLER(sampler_Noise);TEXTURE2D(_Map);SAMPLER(sampler_Map);
  half3 two(TEXTURE2D_PARAM(t,s),float2 p,float k,float b,half m,float2 dx,float2 dy){m=smoothstep(.44,.56,m);half3 o=0;float g=exp2(b)/k;[branch]if(m<.99)o=SAMPLE_TEXTURE2D_GRAD(t,s,p/k,dx*g,dy*g).rgb*(1-m);[branch]if(m>.01){float2x2 R=float2x2(.79,-.61,.61,.79);o+=SAMPLE_TEXTURE2D_GRAD(t,s,mul(R,p)/(k*.83)+.37,mul(R,dx)*g*1.2,mul(R,dy)*g*1.2).rgb*m;}return o;}
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;float fog:TEXCOORD1;};
  V vert(float4 p:POSITION){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{float2 p=i.w.xz;half3 z0=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.021).rgb,z1=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.083+.3).rgb;half mx=z1.b*.75+z0.g*.25,n=z1.r*.55+z1.g*.45,big=z0.r;float2 dx=ddx(p),dy=ddy(p);
   float4 m=SAMPLE_TEXTURE2D_LOD(_Map,sampler_Map,(p+68.38125)/136.7625,0);float wall=m.r*16-8,lane=m.g*16,wat=m.b*16-8,bush=m.a*2;float b=min(length(p-_Bases.xy),length(p-_Bases.zw)),bn=b+(n-.5)*.5;
   half gw=lane-4.6+(n-.5)*2.6;const half3 Y=half3(.3,.55,.15);half3 g=0,d=0,s=0;half2 rn=0;
   half pv=smoothstep(.5,.62,z0.b*.62+z1.g*.3+saturate(1-abs(lane-1.2)*.3)*.1);half yard=smoothstep(12,11.6,bn);
   [branch]if(gw>-.9)g=two(TEXTURE2D_ARGS(_Grass,sampler_Grass),p,4.2,.4,mx,dx,dy);
   [branch]if(gw<1.1){float2 q=p/5.2;d=SAMPLE_TEXTURE2D_GRAD(_Dirt,sampler_Grass,q,dx/5.2,dy/5.2).rgb;rn=SAMPLE_TEXTURE2D_GRAD(_Nrm,sampler_Grass,q,dx/5.2,dy/5.2).rg*2-1;}
   [branch]if(max(pv,yard)>.01){float2 q=p/6.4;s=SAMPLE_TEXTURE2D_GRAD(_Stone,sampler_Grass,q,dx/6.4,dy/6.4).rgb;half2 r2=SAMPLE_TEXTURE2D_GRAD(_Nrm,sampler_Grass,q,dx/6.4,dy/6.4).ba*2-1;half sl=dot(s,Y);half t=max(yard,smoothstep(.4,.6,pv+(sl-.42)*1.6));d=lerp(d*half3(.92,1.04,.86),s*half3(.8,.83,.76),t);rn=lerp(rn,r2,t);}else d*=half3(.92,1.04,.86);
   half gl=dot(g,Y),dl=dot(d,Y);g=lerp(gl.xxx,g,.86)*lerp(half3(.72,.86,.74),half3(1.08,1.06,.86),smoothstep(.3,.7,big))*lerp(.84,1.14,z1.b);d*=lerp(.84,1.1,big);half ms=smoothstep(.46,.68,n*.55+big*.5)*(1-yard);d=lerp(d,d*half3(.62,.86,.42),ms*.75);
   half ge=smoothstep(-.22,.22,gw+(gl-.1)*2.2-(dl-.2)*1.6)*(1-yard);half3 c=lerp(d,g,ge);rn*=1-ge;c*=1-.25*smoothstep(.5,0,abs(ge-.42));c*=1-.4*smoothstep(1.05,.85,bush);
   half r=smoothstep(.12,.06,min(abs(b-11.4),abs(b-6.4)));c=lerp(c,half3(.62,.53,.3),r*.85);
   c*=lerp(1,.4,smoothstep(-.95,.35,wall));half shore=smoothstep(1.15,.1,wat+(n-.5)*.7);
   [branch]if(shore>.01){half3 e=SAMPLE_TEXTURE2D_GRAD(_Bed,sampler_Grass,p/3.6,dx/3.6,dy/3.6).rgb;half k=smoothstep(.35,.62,shore+(dot(e,Y)-.25)*.6);c=lerp(c,e*half3(.95,.95,.86),k);c*=lerp(1,.5,smoothstep(.6,.08,wat+(n-.5)*.3));rn*=1-k;}
   half3 GN=normalize(half3(rn.x*.8,1,rn.y*.8));
   float sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w));Light l=GetMainLight();half3 amb=SampleSH(half3(0,1,0));half3 v=normalize(GetCameraPositionWS()-i.w);half3 o=c*(l.color*(saturate(dot(GN,l.direction))*sh)+amb);
   [branch]if(wat<.5){float t=_Time.y;half dep=saturate(-wat/2.6);half3 a=SAMPLE_TEXTURE2D(_Wave,sampler_Grass,p*.115+float2(t*.016,-t*.012)).rgb,e=SAMPLE_TEXTURE2D(_Wave,sampler_Grass,mul(float2x2(.8,.6,-.6,.8),p)*.19+float2(-t*.021,t*.015)).rgb;half2 h=a.xy+e.xy-1;
    // the bed seen through moving water, with the light it gathers
    float2 q=(p+h*(.25+dep*1.1)-v.xz/v.y*dep*.55)/3.6;half3 bed=SAMPLE_TEXTURE2D_GRAD(_Bed,sampler_Grass,q,dx/3.6,dy/3.6).rgb*half3(.8,.86,.78);
    half ca=min(SAMPLE_TEXTURE2D(_Wave,sampler_Grass,p*.17+h*.05+float2(t*.02,t*.013)).b,SAMPLE_TEXTURE2D(_Wave,sampler_Grass,p*.14-float2(t*.017,t*.023)+.4).b);
    half3 ab=exp(-dep*half3(2.7,.8,.66));half3 w=bed*(l.color*sh*(.75+ca*2.6*smoothstep(.02,.25,dep))+amb)*ab+half3(.012,.085,.105)*(l.color*sh*.6+amb)*(1-ab.r);
    half3 N=normalize(half3(h.x*.9,1,h.y*.9)),H=normalize(v+l.direction),R=reflect(-v,N);half fr=.03+.97*pow(1-saturate(dot(N,v)),4);half sky=saturate(R.z*.5+.5+(z0.g-.5)*.9);w=lerp(w,lerp(half3(.2,.36,.42),half3(.75,.88,.98),sky)*(.55+.45*sh),fr);w+=l.color*sh*pow(saturate(dot(N,H)),420)*1.5;
    half lap=frac(wat*1.1+t*.16+(n-.5)*.5);half foam=smoothstep(.62,.95,lap)*smoothstep(1,.95,lap)*smoothstep(-1.3,-.15,wat)*smoothstep(.35,.7,a.b+z1.r*.75)+smoothstep(-.34,-.02,wat+(n-.5)*.4+h.x*.25)*smoothstep(.3,.62,z1.g+a.b*.7);w=lerp(w,half3(.82,.88,.88)*(l.color*sh*.6+amb),saturate(foam)*.62);
    o=lerp(o,w,smoothstep(.1,-.12,wat+(n-.5)*.4+h.y*.12));}
   {float q=length(_VL.xyz-i.w),a=saturate(1-q/max(_VL.w,.01));o+=(c+.03)*_VC.rgb*a*a;}return half4(MixFog(o,i.fog),1);}
  ENDHLSL }
 Pass { Name "DepthOnly" Tags{"LightMode"="DepthOnly"} ColorMask R
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  float4 vert(float4 p:POSITION):SV_POSITION{return TransformObjectToHClip(p.xyz);}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 } }
