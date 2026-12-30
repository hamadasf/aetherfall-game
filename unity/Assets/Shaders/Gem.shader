Shader "Valoryx/Gem" {
 // solid things made by skills: ice, shards of the void, the dark of the sun. The shade of the corner runs from the deep colour through the tint to white
 Properties { _Tint("Tint",Color)=(1,1,1,1) _Edge("Edge",Color)=(1,1,1,1) _P("unused",Float)=2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="AlphaTest+20"}
 Pass { Tags{"LightMode"="UniversalForward"} Cull Off ZWrite On
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _Tint,_Edge; float _P;
  CBUFFER_END
  struct A{float4 p:POSITION;float3 n:NORMAL;float4 c:COLOR;};struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;float3 n:TEXCOORD1;half s:TEXCOORD2;};
  V vert(A i){V o;o.w=TransformObjectToWorld(i.p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(i.n);o.s=i.c.r;return o;}
  half4 frag(V i,bool f:SV_IsFrontFace):SV_Target{float2 px=fmod(floor(i.p.xy),4);const float D[16]={.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34};clip(_Tint.a-D[(int)(px.y*4+px.x)]);
   float3 N=normalize(i.n)*(f?1:-1),E=GetWorldSpaceNormalizeViewDir(i.w);Light l=GetMainLight();half nl=dot(N,l.direction)*.5+.5,fr=pow(1-saturate(dot(N,E)),2.2),sp=pow(saturate(dot(N,normalize(E+l.direction))),38);
   half s=saturate(i.s*(.55+.6*nl));half3 c=s<.6?_Tint.rgb*lerp(.16,1,s/.6):lerp(_Tint.rgb,half3(1.15,1.15,1.15),(s-.6)/.4*.75);return half4(c*_Edge.a+_Edge.rgb*fr*1.5+sp*_Edge.rgb*1.2,1);}
  ENDHLSL }
 } }
