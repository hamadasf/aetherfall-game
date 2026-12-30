Shader "Valoryx/Stone" {
 Properties { _MainTex("Stone",2D)="gray"{} }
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
  float4 _VL,_VC; TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float3 w:TEXCOORD1;half3 n:TEXCOORD2;float fog:TEXCOORD3;};
  V vert(float4 p:POSITION,float3 n:NORMAL,float2 uv:TEXCOORD0){V o;o.w=TransformObjectToWorld(p.xyz);o.n=TransformObjectToWorldNormal(n);o.p=TransformWorldToHClip(o.w);o.uv=uv;o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{half3 n=normalize(i.n);half3 r=SAMPLE_TEXTURE2D_BIAS(_MainTex,sampler_MainTex,i.uv,-.4).rgb;half g=dot(r,half3(.3,.55,.15));r=lerp(g.xxx,r,.62)*half3(.97,.96,.97);r*=lerp(half3(.8,.86,.97),1,saturate(dot(n,GetMainLight().direction)*1.4+.3));
   half moss=smoothstep(.75,.0,i.w.y)*.35*saturate(n.y*.5+.6);r=lerp(r,r*half3(.6,.78,.38),moss);half ao=saturate(.42+i.w.y*.62);
   Light l=GetMainLight();half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w+n*.06));half3 o=r*(l.color*saturate(dot(n,l.direction)*.9+.1)*sh*lerp(.7,1,ao)+SampleSH(n)*ao);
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
