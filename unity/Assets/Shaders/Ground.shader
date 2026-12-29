Shader "Valoryx/Ground" {
 Properties { _Grass("Grass",2D)="white"{} _Dirt("Dirt",2D)="white"{} _Stone("Stone",2D)="white"{} _Noise("Noise",2D)="gray"{} _Lane("Lane half width",Float)=4.2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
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
  float4 _Grass_ST; float _Lane;
  CBUFFER_END
  TEXTURE2D(_Grass);SAMPLER(sampler_Grass);TEXTURE2D(_Dirt);TEXTURE2D(_Stone);TEXTURE2D(_Noise);SAMPLER(sampler_Noise);float4 _HeroA,_HeroB,_VL,_VC;
  /* the picture twice, turned, so its pattern cannot be seen repeating */
  half3 two(TEXTURE2D_PARAM(t,s),float2 p,float k,float b,half m,float2 dx,float2 dy){m=smoothstep(.44,.56,m);half3 o=0;float g=exp2(b)/k;[branch]if(m<.99)o=SAMPLE_TEXTURE2D_GRAD(t,s,p/k,dx*g,dy*g).rgb*(1-m);[branch]if(m>.01){float2x2 R=float2x2(.79,-.61,.61,.79);o+=SAMPLE_TEXTURE2D_GRAD(t,s,mul(R,p)/(k*.83)+.37,mul(R,dx)*g*1.2,mul(R,dy)*g*1.2).rgb*m;}return o;}
  half3 foot(half3 c,float2 p,float4 a,half3 k){float q=length(p-a.xy);c*=1-.55*a.z*smoothstep(1.15,.2,q);return lerp(c,k,a.z*.8*smoothstep(.09,.03,abs(q-1.05)));}
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;float fog:TEXCOORD1;};
  V vert(float4 p:POSITION){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.fog=ComputeFogFactor(o.p.z);return o;}
  float h(float2 p){p=frac(p*float2(.1031,.1030));p+=dot(p,p.yx+33.33);return frac((p.x+p.y)*p.x);}
  float vn(float2 p){float2 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(h(i),h(i+float2(1,0)),f.x),lerp(h(i+float2(0,1)),h(i+1),f.x),f.y);}
  half4 frag(V i):SV_Target{float2 p=i.w.xz;half3 z0=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.021).rgb,z1=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,p*.083+.3).rgb;half mx=z1.b*.75+z0.g*.25,n=z1.r*.55+z1.g*.45,big=z0.r;float2 dx=ddx(p),dy=ddy(p);float e=abs(p.y)-_Lane+(n-.5)*3;half gw=smoothstep(-.5,.7,e);float b=length(float2(abs(p.x)-34,p.y)),bn=b+(n-.5)*.5;
   half3 g=0,d=0,s=0;[branch]if(gw>.01)g=two(TEXTURE2D_ARGS(_Grass,sampler_Grass),p,4.2,1.2,mx,dx,dy);[branch]if(gw<.99)d=two(TEXTURE2D_ARGS(_Dirt,sampler_Grass),p,3.1,1.7,mx,dx,dy);[branch]if(bn<9.3)s=SAMPLE_TEXTURE2D_GRAD(_Stone,sampler_Grass,p/5,dx/5,dy/5).rgb;
   half gl=dot(g,half3(.3,.55,.15)),dl=dot(d,half3(.3,.55,.15));g=lerp(half3(.075,.15,.03),lerp(gl.xxx,g,.8)*half3(.95,1.1,.7),.6)*lerp(.8,1.2,big);d=lerp(half3(.30,.215,.14),lerp(dl.xxx,d,.7)*half3(1.3,1.16,.98),.34)*lerp(.88,1.1,big);
   half3 c=lerp(d,g,gw);c*=1-.22*smoothstep(1.1,0,abs(e-.1));
   c=lerp(c,s*half3(1.05,1,.94),smoothstep(9.2,8.8,bn));float r=min(abs(b-8.7),abs(b-5));c=lerp(c,half3(.95,.66,.22),smoothstep(.16,.08,r));
   float sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w));Light l=GetMainLight();half3 o=c*(l.color*(saturate(l.direction.y)*sh)+SampleSH(half3(0,1,0)));
   {float m=length(_VL.xyz-i.w),a=saturate(1-m/max(_VL.w,.01));o+=(c+.03)*_VC.rgb*a*a;}o=foot(o,p,_HeroA,half3(.15,.75,1.5));o=foot(o,p,_HeroB,half3(1.5,.2,.12));return half4(MixFog(o,i.fog),1);}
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
