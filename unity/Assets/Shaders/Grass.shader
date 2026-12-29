Shader "Valoryx/Grass" {
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fog
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float4 _HeroA,_HeroB,_VL,_VC;
  struct V{float4 p:SV_POSITION;half3 c:COLOR;float3 w:TEXCOORD0;float fog:TEXCOORD1;};
  float2 part(float2 p,float4 h){float2 d=p-h.xy;float m=length(d);return d/max(m,.05)*saturate(1.25-m)*h.z;}
  V vert(float4 p:POSITION,float4 c:COLOR){V o;float3 w=TransformObjectToWorld(p.xyz);float k=c.a*c.a;
   float g=sin(w.x*.55+w.z*.4+_Time.y*1.7)*.5+sin(w.x*1.9-_Time.y*3.1+c.r*20)*.25;w.xz+=float2(1,.35)*g*k*.17;float2 a=part(w.xz,_HeroA)+part(w.xz,_HeroB);w.xz+=a*k*.55;w.y-=length(a)*k*.22;
   float dl=saturate(1-length(_VL.xyz-w)/max(_VL.w,.01));w.xz+=normalize(w.xz-_VL.xz+.01)*dl*k*min(.5,_VC.r*.12);o.w=w;o.p=TransformWorldToHClip(w);o.c=c.rgb+c.rgb*_VC.rgb*dl*dl*.8;o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{float sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w));Light l=GetMainLight();half3 o=i.c*(l.color*.8*sh+SampleSH(half3(0,1,0)));return half4(MixFog(o,i.fog),1);}
  ENDHLSL }
 } }
