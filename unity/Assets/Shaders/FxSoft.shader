Shader "Valoryx/FxSoft" {
 Properties { _MainTex("Shape",2D)="white"{} _Tint("Tint",Color)=(1,1,1,1) _P("Age",Range(0,1))=0 _Kind("0 smoke, 1 ground",Float)=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend One OneMinusSrcAlpha ZWrite Off Cull Off Offset -1,-1
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _MainTex_ST,_Tint; float _P,_Kind;
  CBUFFER_END
  float4 _VL,_VC; TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  struct A{float4 p:POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;float3 w:TEXCOORD1;};
  V vert(A i){V o;o.w=TransformObjectToWorld(i.p.xyz);o.p=TransformWorldToHClip(o.w);o.uv=i.uv;o.c=i.c;return o;}
  half4 frag(V i):SV_Target{half4 s=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv);
   if(_Kind>.5){half heat=pow(saturate(1-_P*1.35),2.2);half3 g=_Tint.rgb*s.g*(2.6*heat)+half3(1,.75,.4)*s.g*s.g*heat*heat*2.2;half a=saturate(s.r*.62+s.g*.75)*_Tint.a;return half4(half3(.05,.03,.02)*a+g*_Tint.a,a);}
   half d=saturate(1-length(_VL.xyz-i.w)/max(_VL.w,.01));half3 l=GetMainLight().color*.62+SampleSH(half3(0,1,0))*.75+_VC.rgb*d*d*.7;half a=s.a*i.c.a*_Tint.a;return half4(s.rgb*i.c.rgb*_Tint.rgb*l*a,a);}
  ENDHLSL }
 } }
