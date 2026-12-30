Shader "Valoryx/Pet" {
 Properties { _MainTex("Colour, glow in the alpha",2D)="white"{} _RimT("Rim",Color)=(.55,.65,.85,1) _RimK("Rim strength",Float)=.45 _Glow("Glow",Float)=1.15 _Flash("Flash",Color)=(1,.3,.25,0) _Diss("Burning away",Range(0,1))=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 HLSLINCLUDE
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 CBUFFER_START(UnityPerMaterial)
 float4 _Flash,_RimT;float _RimK,_Glow,_Diss;
 CBUFFER_END
 float h3(float3 p){p=frac(p*.1031);p+=dot(p,p.zyx+31.32);return frac((p.x+p.y)*p.z);}
 float n3(float3 p){float3 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(lerp(h3(i),h3(i+float3(1,0,0)),f.x),lerp(h3(i+float3(0,1,0)),h3(i+float3(1,1,0)),f.x),f.y),lerp(lerp(h3(i+float3(0,0,1)),h3(i+float3(1,0,1)),f.x),lerp(h3(i+float3(0,1,1)),h3(i+1),f.x),f.y),f.z);}
 ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Back
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fog
  TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);float4 _VL,_VC;
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;half3 n:TEXCOORD1;float2 u:TEXCOORD2;float fog:TEXCOORD3;};
  V vert(float4 p:POSITION,float3 n:NORMAL,float2 u:TEXCOORD0){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(n);o.u=u;o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{half3 N=normalize(i.n),v=GetWorldSpaceNormalizeViewDir(i.w);half4 t=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.u);half3 alb=t.rgb*.9;half burn=0;if(_Diss>0){float n=n3(i.w*8)*.65+n3(i.w*20)*.35;clip(n-_Diss*1.05);burn=smoothstep(.13,0,n-_Diss*1.05);}
   Light l=GetMainLight();half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w+N*.05));half d=saturate(dot(N,l.direction)*.8+.2);half3 H=normalize(v+l.direction);half s=pow(saturate(dot(N,H)),22);
   half3 o=alb*(l.color*d*sh*1.02+SampleSH(N)*.95+.12)+(alb*.6+.03)*s*l.color*sh*.55;
   half r=pow(1-saturate(dot(N,v)),3);o+=_RimT.rgb*r*_RimK*(N.y*.5+.6);o+=alb*t.a*_Glow*(.88+.18*sin(_Time.y*2.6+i.w.x*1.5));
   o+=_Flash.rgb*_Flash.a*(.35+.65*r+dot(alb,half3(.3,.55,.15)));{float3 q=_VL.xyz-i.w;float m=length(q),a=saturate(1-m/max(_VL.w,.01));o+=(alb+.06)*_VC.rgb*a*a*(.3+.7*saturate(dot(N,q/max(m,.01))));}
   o+=burn*half3(3.2,1.1,.25);return half4(MixFog(o,i.fog),1);}
  ENDHLSL }
 Pass { Name "ShadowCaster" Tags{"LightMode"="ShadowCaster"} ZWrite On ColorMask 0 Cull Back
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  float3 _LightDirection;
  float4 vert(float4 p:POSITION,float3 n:NORMAL):SV_POSITION{float4 c=TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(p.xyz),TransformObjectToWorldNormal(n),_LightDirection));
  #if UNITY_REVERSED_Z
   c.z=min(c.z,UNITY_NEAR_CLIP_VALUE);
  #else
   c.z=max(c.z,UNITY_NEAR_CLIP_VALUE);
  #endif
   return c;}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 Pass { Name "DepthOnly" Tags{"LightMode"="DepthOnly"} ColorMask R Cull Back
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  float4 vert(float4 p:POSITION):SV_POSITION{return TransformObjectToHClip(p.xyz);}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 } }
