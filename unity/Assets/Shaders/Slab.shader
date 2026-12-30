Shader "Valoryx/Slab" {
 Properties { _MainTex("Sheet",2D)="white"{} }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Geometry+60"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off Offset -1,-1
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
  #pragma multi_compile_fog
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float4 _VL,_VC; TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;half3 c:COLOR;float3 w:TEXCOORD1;float fog:TEXCOORD2;};
  V vert(float4 p:POSITION,float2 uv:TEXCOORD0,half4 c:COLOR){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.uv=uv;o.c=c.rgb;o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{half4 s=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv);half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w));Light l=GetMainLight();half3 c=s.rgb*i.c;float q=length(_VL.xyz-i.w),e=saturate(1-q/max(_VL.w,.01));half3 o=c*(l.color*saturate(l.direction.y)*sh+SampleSH(half3(0,1,0)))+c*_VC.rgb*e*e;return half4(MixFog(o,i.fog),s.a);}
  ENDHLSL }
 } }
