Shader "Valoryx/Leaf" {
 Properties { _MainTex("Sheet",2D)="white"{} }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="TransparentCutout" "Queue"="AlphaTest"}
  HLSLINCLUDE
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float4 _HeroA,_HeroB,_VL,_VC; TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  struct A{float4 p:POSITION;float2 uv:TEXCOORD0;float2 at:TEXCOORD1;half4 c:COLOR;};
  float2 part(float2 p,float4 h){float2 d=p-h.xy;float m=length(d);return d/max(m,.05)*saturate(1.35-m)*h.z;}
  float3 sway(A i){float3 w=TransformObjectToWorld(i.p.xyz);float k=i.c.a;float g=sin(i.at.x*.5+i.at.y*.37+_Time.y*1.5)*.6+sin(i.at.x*1.7-_Time.y*2.7+i.at.y)*.28;w.x+=g*k*.085;float2 a=part(i.at,_HeroA)+part(i.at,_HeroB);w.xz+=a*k*.42;w.y-=length(a)*k*.2;float d=saturate(1-length(_VL.xyz-w)/max(_VL.w,.01));w.x+=sign(w.x-_VL.x)*d*k*min(.35,_VC.r*.1);return w;}
  ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fog
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;half4 l:TEXCOORD1;float2 at:TEXCOORD2;float fog:TEXCOORD3;};
  V vert(A i){V o;float3 w=sway(i);o.p=TransformWorldToHClip(w);o.uv=i.uv;o.at=i.at;o.fog=ComputeFogFactor(o.p.z);Light l=GetMainLight();float3 b=float3(i.at.x,.5+i.c.a*.4,i.at.y)+l.direction*.9;half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(b));
   float d=saturate(1-length(_VL.xyz-w)/max(_VL.w,.01));o.l=half4(i.c.rgb*(l.color*sh*.62+SampleSH(half3(0,1,0))*.62+_VC.rgb*d*d*.8)*(i.c.a<.01?.7:1.05),0);return o;}
  half4 frag(V i):SV_Target{half4 c=SAMPLE_TEXTURE2D_BIAS(_MainTex,sampler_MainTex,i.uv,-.5);clip(c.a-.45);
   float2 h=i.at-_HeroA.xy;float2 px=fmod(i.p.xy,2);float dz=(px.x+px.y*2-(px.x*px.y)*2+.5)*.25; // the plants before the hero thin out
   if(_HeroA.z>.5&&h.y<.25&&abs(h.x)<1.25&&h.y>-1.9)clip(dz-.55);
   return half4(MixFog(c.rgb*i.l.rgb,i.fog),1);}
  ENDHLSL }
 Pass { Name "ShadowCaster" Tags{"LightMode"="ShadowCaster"} ZWrite On ColorMask 0 Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;};
  V vert(A i){V o;o.p=TransformWorldToHClip(sway(i));o.uv=i.uv;
  #if UNITY_REVERSED_Z
   o.p.z=min(o.p.z,UNITY_NEAR_CLIP_VALUE);
  #else
   o.p.z=max(o.p.z,UNITY_NEAR_CLIP_VALUE);
  #endif
   return o;}
  half4 frag(V i):SV_Target{clip(SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv).a-.45);return 0;}
  ENDHLSL }
 } }
