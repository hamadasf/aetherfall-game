Shader "Valoryx/Lit" {
 Properties { _BaseMap("Colour",2D)="white"{} _NMap("Relief",2D)="bump"{} _MMap("Metal, shade, smooth",2D)="black"{} _Color("Tint",Color)=(1,1,1,1) _Relief("Relief",Range(0,2))=1 _Rim("Rim",Color)=(.5,.65,1,1) _RimK("Rim strength",Range(0,2))=.5 _Flash("Flash",Color)=(1,.3,.25,0) _Smooth("Smooth",Range(0,1))=1 _VCol("Vertex colour",Float)=0 _Cut("Cut",Range(0,1))=0 _Fill("Fill light",Range(0,1))=0 [Enum(Off,0,Back,2)]_Cull("Cull",Float)=2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 HLSLINCLUDE
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 CBUFFER_START(UnityPerMaterial)
 float4 _BaseMap_ST,_Color,_Rim,_Flash; float _Relief,_RimK,_Smooth,_VCol,_Cut,_Cull,_Fill;
 CBUFFER_END
 TEXTURE2D(_BaseMap);SAMPLER(sampler_BaseMap);TEXTURE2D(_NMap);SAMPLER(sampler_NMap);TEXTURE2D(_MMap);SAMPLER(sampler_MMap);
 ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull [_Cull]
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
  #pragma multi_compile_fog
  #pragma multi_compile_instancing
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  struct A{float4 p:POSITION;float3 n:NORMAL;float2 uv:TEXCOORD0;float4 c:COLOR;UNITY_VERTEX_INPUT_INSTANCE_ID};
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float3 w:TEXCOORD1;float3 n:TEXCOORD2;float4 c:COLOR;float fog:TEXCOORD3;UNITY_VERTEX_INPUT_INSTANCE_ID};
  V vert(A i){V o;UNITY_SETUP_INSTANCE_ID(i);UNITY_TRANSFER_INSTANCE_ID(i,o);o.w=TransformObjectToWorld(i.p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(i.n);o.uv=i.uv;o.c=i.c;o.fog=ComputeFogFactor(o.p.z);return o;}
  half luminance_(half3 q){return dot(q,half3(.3,.55,.15));}
  half4 frag(V i,bool face:SV_IsFrontFace):SV_Target{UNITY_SETUP_INSTANCE_ID(i);
   half3 alb;half4 m;float3 N=normalize(i.n)*(face?1:-1);
   if(_VCol>.5){alb=i.c.rgb;half mx=max(alb.r,max(alb.g,alb.b)),mn=min(alb.r,min(alb.g,alb.b));m=half4(smoothstep(.35,.15,(mx-mn)/max(mx,.01))*.5,1,0,.45);}
   else{half4 t=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv);clip(t.a-_Cut);alb=t.rgb;m=SAMPLE_TEXTURE2D(_MMap,sampler_MMap,i.uv);
    float3 q=UnpackNormal(SAMPLE_TEXTURE2D(_NMap,sampler_NMap,i.uv));q.xy*=_Relief;
    float3 dx=ddx(i.w),dy=ddy(i.w);float2 ux=ddx(i.uv),uy=ddy(i.uv);float3 a=cross(dy,N),b=cross(N,dx);float3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float k=rsqrt(max(dot(T,T),max(dot(B,B),1e-12)));N=normalize(T*k*q.x+B*k*q.y+N*q.z);}
   alb*=_Color.rgb;
   InputData d=(InputData)0;d.positionWS=i.w;d.normalWS=N;d.viewDirectionWS=GetWorldSpaceNormalizeViewDir(i.w);d.shadowCoord=TransformWorldToShadowCoord(i.w);d.fogCoord=i.fog;d.bakedGI=SampleSH(N);d.normalizedScreenSpaceUV=GetNormalizedScreenSpaceUV(i.p);d.shadowMask=half4(1,1,1,1);
   SurfaceData s=(SurfaceData)0;s.albedo=alb;s.metallic=m.r;s.smoothness=m.a*_Smooth;s.occlusion=m.g;s.alpha=1;
   half4 c=UniversalFragmentPBR(d,s);
   half r=pow(1-saturate(dot(N,d.viewDirectionWS)),3)*saturate(N.y*.5+.65);c.rgb+=_Rim.rgb*r*_RimK*(alb+.12);
   c.rgb+=alb*_Fill*(.55+.45*saturate(dot(N,d.viewDirectionWS)));c.rgb+=_Flash.rgb*_Flash.a*(.35+.65*r+luminance_(alb));c.rgb=MixFog(c.rgb,i.fog);return half4(c.rgb,1);}
  ENDHLSL }
 Pass { Name "ShadowCaster" Tags{"LightMode"="ShadowCaster"} ZWrite On ColorMask 0 Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile_instancing
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  float3 _LightDirection;
  struct A{float4 p:POSITION;float3 n:NORMAL;UNITY_VERTEX_INPUT_INSTANCE_ID};
  float4 vert(A i):SV_POSITION{UNITY_SETUP_INSTANCE_ID(i);float3 w=TransformObjectToWorld(i.p.xyz),n=TransformObjectToWorldNormal(i.n);float4 c=TransformWorldToHClip(ApplyShadowBias(w,n,_LightDirection));
  #if UNITY_REVERSED_Z
   c.z=min(c.z,UNITY_NEAR_CLIP_VALUE);
  #else
   c.z=max(c.z,UNITY_NEAR_CLIP_VALUE);
  #endif
   return c;}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 Pass { Name "DepthOnly" Tags{"LightMode"="DepthOnly"} ZWrite On ColorMask R Cull [_Cull]
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile_instancing
  struct A{float4 p:POSITION;UNITY_VERTEX_INPUT_INSTANCE_ID};
  float4 vert(A i):SV_POSITION{UNITY_SETUP_INSTANCE_ID(i);return TransformObjectToHClip(i.p.xyz);}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 } }
