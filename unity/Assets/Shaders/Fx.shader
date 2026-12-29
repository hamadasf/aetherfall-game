Shader "Valoryx/Fx" {
 Properties { _MainTex("Shape",2D)="white"{} _Tint("Tint",Color)=(1,1,1,1) _Glow("Glow",Float)=1.6 _P("Sweep",Range(-1,2))=2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend One One ZWrite Off Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _MainTex_ST,_Tint; float _Glow,_P;
  CBUFFER_END
  TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);
  struct A{float4 p:POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};
  V vert(A i){V o;o.p=TransformObjectToHClip(i.p.xyz);o.uv=i.uv;o.c=i.c;return o;}
  half4 frag(V i):SV_Target{half a=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv).a*i.c.a*_Tint.a;if(_P<1.99){float q=_P-i.uv.x;a*=smoothstep(0,.04,q)*saturate(1-q/.75);}
   half3 c=i.c.rgb*_Tint.rgb;return half4((c+a*a*.7)*a*_Glow,1);}
  ENDHLSL }
 } }
