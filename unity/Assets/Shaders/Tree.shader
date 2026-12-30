Shader "Valoryx/Tree" {
 Properties { _MainTex("Sheet",2D)="white"{} }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="TransparentCutout" "Queue"="AlphaTest"}
  HLSLINCLUDE
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float4 _VL,_VC; TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  CBUFFER_START(UnityPerMaterial)
  float4 _MainTex_ST;
  CBUFFER_END
  // colour: shade, share of yellow, unused, how much the wind has of it
  struct A{float4 p:POSITION;float3 n:NORMAL;float2 uv:TEXCOORD0;half4 c:COLOR;};
  float3 sway(A i){float3 w=TransformObjectToWorld(i.p.xyz);float3 o=TransformObjectToWorld(float3(0,0,0));float a=_Time.y*1.1+o.x*.31+o.z*.23;w.x+=(sin(a)*.10+sin(a*2.7+w.y*1.9+w.z)*.045)*i.c.a;w.z+=(cos(a*.8)*.06+sin(a*3.1+w.x*2)*.035)*i.c.a;return w;}
  ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fog
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;half3 l:TEXCOORD1;float fog:TEXCOORD2;half3 t:TEXCOORD3;};
  V vert(A i){V o;float3 w=sway(i);o.p=TransformWorldToHClip(w);o.uv=i.uv;o.fog=ComputeFogFactor(o.p.z);Light l=GetMainLight();float3 N=TransformObjectToWorldNormal(i.n);half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(w+N*.35+l.direction*.5));
   half nl=saturate(dot(N,l.direction)*.62+.38);float d=saturate(1-length(_VL.xyz-w)/max(_VL.w,.01));o.l=(l.color*nl*lerp(.35,1,sh)*.95+SampleSH(N)*.62+_VC.rgb*d*d*.7)*i.c.r;
   float3 q=TransformObjectToWorld(float3(0,0,0));half h=frac(sin(dot(q.xz,float2(12.9,78.2)))*43758.5);o.t=lerp(lerp(half3(.82,1,.92),half3(1.16,1.04,.72),h),half3(1.22,1.1,.7),i.c.g*.7);o.t=lerp(half3(1,1,1),o.t,step(.02,i.c.a));return o;}
  half4 frag(V i):SV_Target{half4 c=SAMPLE_TEXTURE2D_BIAS(_MainTex,sampler_MainTex,i.uv,-.6);clip(c.a-.42);return half4(MixFog(c.rgb*i.t*i.l,i.fog),1);}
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
  half4 frag(V i):SV_Target{clip(SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv).a-.42);return 0;}
  ENDHLSL }
 } }
