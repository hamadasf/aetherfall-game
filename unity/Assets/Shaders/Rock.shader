Shader "Valoryx/Rock" {
 Properties { _Rock("Rock",2D)="gray"{} _RNrm("Rock relief",2D)="gray"{} _Grass("Grass",2D)="white"{} _Noise("Noise",2D)="gray"{} }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry+10"}
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"}
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
  #pragma multi_compile_fog
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float4 _VL,_VC; TEXTURE2D(_Rock);SAMPLER(sampler_Rock);TEXTURE2D(_RNrm);TEXTURE2D(_Grass);TEXTURE2D(_Noise);
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;half3 n:TEXCOORD1;half3 c:COLOR;float fog:TEXCOORD2;};
  V vert(float4 p:POSITION,float3 n:NORMAL,float4 c:COLOR){V o;o.w=TransformObjectToWorld(p.xyz);o.n=n;o.c=c.rgb;o.p=TransformWorldToHClip(o.w);o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{half3 n=normalize(i.n);float3 dx=ddx(i.w),dy=ddy(i.w);half3 f=normalize(cross(dy,dx));if(dot(f,n)<0)f=-f;n=normalize(lerp(n,f,.6));
   half3 z=SAMPLE_TEXTURE2D(_Noise,sampler_Rock,i.w.xz*.083+.3).rgb;half3 a=abs(n);float2 u,ux,uy;half3 T,B;
   // the picture lies on the side the stone turns to us
   [flatten]if(a.y>max(a.x,a.z)*1.15){u=i.w.xz;ux=dx.xz;uy=dy.xz;T=half3(1,0,0);B=half3(0,0,1);}else if(a.x>a.z){u=i.w.zy;ux=dx.zy;uy=dy.zy;T=half3(0,0,1);B=half3(0,1,0);}else{u=i.w.xy;ux=dx.xy;uy=dy.xy;T=half3(1,0,0);B=half3(0,1,0);}
   const float k=1/3.3;half3 r=SAMPLE_TEXTURE2D_GRAD(_Rock,sampler_Rock,u*k,ux*k,uy*k).rgb,m=SAMPLE_TEXTURE2D_GRAD(_RNrm,sampler_Rock,u*k,ux*k,uy*k).rgb;m.xy=m.xy*2-1;half3 N=normalize(n+(T*m.x+B*m.y)*1.1);
   half gr=smoothstep(.42,.6,i.c.g*1.15-.12+(z.r-.5)*.55+(m.b-.5)*-.5)*smoothstep(.62,.8,n.y);half moss=smoothstep(.5,.75,n.y*.55+z.g*.5+i.c.g*.25)*.55;
   r=lerp(dot(r,half3(.3,.55,.15)).xxx,r,1.15)*half3(1.0,.84,.64)*.8*lerp(.8,1.12,z.b);r=lerp(r,r*half3(.52,.72,.26)*1.25,moss);r*=lerp(.62,1.15,m.b);
   [branch]if(gr>.01){half3 g=SAMPLE_TEXTURE2D_GRAD(_Grass,sampler_Rock,i.w.xz/4.2,dx.xz/4.2,dy.xz/4.2).rgb*half3(.62,.68,.55);r=lerp(r,g*lerp(.75,1.1,z.b),gr);N=normalize(lerp(N,n,gr));}
   half ao=i.c.r*saturate(.55+i.w.y*.6);Light l=GetMainLight();half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w+n*.05));half3 o=r*(l.color*saturate(dot(N,l.direction))*sh*lerp(.65,1,ao)+SampleSH(N)*ao);
   float q=length(_VL.xyz-i.w),e=saturate(1-q/max(_VL.w,.01));o+=(r+.03)*_VC.rgb*e*e;return half4(MixFog(o,i.fog),1);}
  ENDHLSL }
 Pass { Name "ShadowCaster" Tags{"LightMode"="ShadowCaster"} ZWrite On ColorMask 0
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float3 _LightDirection;
  float4 vert(float4 p:POSITION,float3 n:NORMAL):SV_POSITION{float4 c=TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(p.xyz),n,_LightDirection));
  #if UNITY_REVERSED_Z
   c.z=min(c.z,UNITY_NEAR_CLIP_VALUE);
  #else
   c.z=max(c.z,UNITY_NEAR_CLIP_VALUE);
  #endif
   return c;}
  half4 frag():SV_Target{return 0;}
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
