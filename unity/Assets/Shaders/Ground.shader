Shader "Valoryx/Ground" {
 Properties { _Grass("Grass",2D)="white"{} _Dirt("Dirt",2D)="white"{} _Stone("Stone",2D)="white"{} _Noise("Noise",2D)="gray"{} _Map("Rock, lane, water, bush",2D)="black"{} }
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
  float4 _VL,_VC,_Bases; TEXTURE2D(_Grass);SAMPLER(sampler_Grass);TEXTURE2D(_Dirt);TEXTURE2D(_Stone);TEXTURE2D(_Noise);SAMPLER(sampler_Noise);TEXTURE2D(_Map);SAMPLER(sampler_Map);
  half3 two(TEXTURE2D_PARAM(t,s),float2 p,float k,float b,half m,float2 dx,float2 dy){m=smoothstep(.44,.56,m);half3 o=0;float g=exp2(b)/k;[branch]if(m<.99)o=SAMPLE_TEXTURE2D_GRAD(t,s,p/k,dx*g,dy*g).rgb*(1-m);[branch]if(m>.01){float2x2 R=float2x2(.79,-.61,.61,.79);o+=SAMPLE_TEXTURE2D_GRAD(t,s,mul(R,p)/(k*.83)+.37,mul(R,dx)*g*1.2,mul(R,dy)*g*1.2).rgb*m;}return o;}
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;float fog:TEXCOORD1;};
  V vert(float4 p:POSITION){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{float2 p=i.w.xz;half3 z0=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.021).rgb,z1=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.083+.3).rgb;half mx=z1.b*.75+z0.g*.25,n=z1.r*.55+z1.g*.45,big=z0.r;float2 dx=ddx(p),dy=ddy(p);
   float4 m=SAMPLE_TEXTURE2D_LOD(_Map,sampler_Map,(p+68.38125)/136.7625,0);float wall=m.r*16-8,lane=m.g*16,wat=m.b*16-8,bush=m.a*2;float b=min(length(p-_Bases.xy),length(p-_Bases.zw)),bn=b+(n-.5)*.5;
   half gw=smoothstep(-.5,.6,lane-4.6+(n-.5)*2.4);half3 g=0,d=0,s=0;
   [branch]if(gw>.01)g=two(TEXTURE2D_ARGS(_Grass,sampler_Grass),p,4.2,1.2,mx,dx,dy);[branch]if(gw<.99)d=two(TEXTURE2D_ARGS(_Dirt,sampler_Grass),p,8.5,.5,mx,dx,dy);[branch]if(bn<12.2){s=SAMPLE_TEXTURE2D_GRAD(_Dirt,sampler_Grass,p/7.5+.21,dx/7.5,dy/7.5).rgb;s=lerp(dot(s,half3(.3,.55,.15)).xxx,s,.45)*half3(1.12,1.16,1.18);}
   half gl=dot(g,half3(.3,.55,.15)),dl=dot(d,half3(.3,.55,.15));g=lerp(half3(.115,.215,.062),lerp(gl.xxx,g,.75)*half3(1.25,1.45,.95),.42)*lerp(.8,1.22,big);d=lerp(half3(.2,.225,.165),d*half3(1,1.03,.97),.72)*lerp(.86,1.1,big);half ms=smoothstep(.46,.66,n*.55+big*.5);d=lerp(d,half3(.125,.215,.075)*(.75+dl),ms*.62);
   half3 c=lerp(d,g,gw);c*=1-.2*smoothstep(.55,0,abs(gw-.5));c*=1-.4*smoothstep(1.05,.85,bush);
   c=lerp(c,s*half3(1,1,1),smoothstep(12,11.6,bn));half r=smoothstep(.12,.06,min(abs(b-11.4),abs(b-6.4)));c=lerp(c,half3(.72,.62,.36),r);
   c*=lerp(1,.42,smoothstep(-1.1,.5,wall));
   float sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w));Light l=GetMainLight();half3 amb=SampleSH(half3(0,1,0));half3 o=c*(l.color*(saturate(l.direction.y)*sh)+amb);
   [branch]if(wat<.7){float t=_Time.y;float2 a=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.11+float2(t*.03,-t*.021)).rg,e=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.19-float2(t*.037,t*.013)).gb;half2 h=a+e-1;half dep=saturate(-wat/2.8);half3 bed=c*lerp(half3(.75,.95,.95),half3(.12,.3,.36),dep);half3 deep=lerp(half3(.07,.3,.34),half3(.015,.12,.21),dep);half3 w=lerp(bed,deep,.35+.5*dep);
    half3 N=normalize(half3(h.x*.34,1,h.y*.34)),v=normalize(GetCameraPositionWS()-i.w),H=normalize(v+l.direction);half sp=pow(saturate(dot(N,H)),260);half fr=pow(1-saturate(dot(N,v)),3);w=w*(l.color*sh*.8+amb)+half3(.35,.55,.7)*fr*.5+l.color*sp*sh*.55;
    half foam=smoothstep(.55,.95,h.x*.6+.55+sin(wat*7+t*1.6)*.25)*smoothstep(-1.1,-.05,wat)*smoothstep(.25,0,wat);w+=foam*.45*(sh*.6+.4);o=lerp(o,w,smoothstep(.12,-.22,wat+(n-.5)*.5));}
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
