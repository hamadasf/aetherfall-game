Shader "Valoryx/Ghost" {
 // what is left in the air where a hero was: light along the edge of the body
 Properties { _Tint("Tint",Color)=(1,1,1,1) _P("unused",Float)=2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend One One ZWrite Off Cull Back
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _Tint; float _P;
  CBUFFER_END
  struct A{float4 p:POSITION;float3 n:NORMAL;};struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;float3 n:TEXCOORD1;};
  V vert(A i){V o;o.w=TransformObjectToWorld(i.p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(i.n);return o;}
  half4 frag(V i):SV_Target{half f=1-abs(dot(normalize(i.n),GetWorldSpaceNormalizeViewDir(i.w)));return half4(_Tint.rgb*(pow(f,2.2)*1.6+.05)*_Tint.a,1);}
  ENDHLSL }
 } }
