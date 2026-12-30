Shader "Valoryx/Mini" {
 Properties { _Red("Red team",Float)=0 _Flash("Flash",Color)=(1,.3,.25,0) _Diss("Burning away",Range(0,1))=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 HLSLINCLUDE
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 CBUFFER_START(UnityPerMaterial)
 float4 _Flash;float _Red,_Diss;
 CBUFFER_END
 float h3(float3 p){p=frac(p*.1031);p+=dot(p,p.zyx+31.32);return frac((p.x+p.y)*p.z);}
 float n3(float3 p){float3 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(lerp(h3(i),h3(i+float3(1,0,0)),f.x),lerp(h3(i+float3(0,1,0)),h3(i+float3(1,1,0)),f.x),f.y),lerp(lerp(h3(i+float3(0,0,1)),h3(i+float3(1,0,1)),f.x),lerp(h3(i+float3(0,1,1)),h3(i+1),f.x),f.y),f.z);}
 ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fog
  float4 _VL,_VC;
  struct V{float4 p:SV_POSITION;float3 w:TEXCOORD0;half3 n:TEXCOORD1;half4 a:COLOR;half4 m:TEXCOORD2;float fog:TEXCOORD3;};
  // plate, trim, gem, cloth, steel, glow, graphite, blade, wood, wheel
  static const half3 PalA[10]={half3(.56,.5,.42),half3(.62,.33,.09),half3(.02,.4,1),half3(.015,.1,.36),half3(.24,.28,.34),half3(.2,.75,1),half3(.05,.055,.07),half3(.6,.66,.72),half3(.12,.06,.03),half3(.09,.075,.07)};
  static const half3 PalE[10]={half3(.085,.08,.1),half3(.5,.2,.07),half3(1,.03,.03),half3(.34,.012,.025),half3(.12,.11,.13),half3(1,.2,.12),half3(.035,.032,.04),half3(.45,.4,.4),half3(.1,.045,.025),half3(.06,.045,.045)};
  static const half Metl[10]={.1,.7,.2,0,.6,0,.2,.9,0,0};
  V vert(float4 p:POSITION,float3 n:NORMAL,float4 c:COLOR){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(n);int id=(int)(c.r*255/16);half3 k=_Red>.5?PalE[id]:PalA[id];o.a=half4(k,c.g);o.m=half4(Metl[id],id==2?1.1:id==5?2.2:0,0,0);o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i):SV_Target{half3 N=normalize(i.n),v=GetWorldSpaceNormalizeViewDir(i.w);if(dot(N,v)<0)N=-N;half3 alb=i.a.rgb;half burn=0;if(_Diss>0){float n=n3(i.w*8)*.65+n3(i.w*20)*.35;clip(n-_Diss*1.05);burn=smoothstep(.13,0,n-_Diss*1.05);}
   half ao=lerp(.35,1,i.a.a);Light l=GetMainLight();half sh=MainLightRealtimeShadow(TransformWorldToShadowCoord(i.w+N*.05));half d=saturate(dot(N,l.direction)*.85+.15);half3 H=normalize(v+l.direction);half s=pow(saturate(dot(N,H)),lerp(12,46,i.m.x));
   half3 o=alb*(l.color*d*sh*lerp(.7,1,ao)+SampleSH(N)*ao*1.05+.18*ao)+lerp(half3(.05,.05,.05),alb*2.2,i.m.x)*s*l.color*sh*(.25+i.m.x);
   half r=pow(1-saturate(dot(N,v)),3);o+=(_Red>.5?half3(1,.2,.12):half3(.2,.5,1))*r*.38*(N.y*.5+.6);o+=alb*i.m.y*(.85+.2*sin(_Time.y*3+i.w.x*2));
   o+=_Flash.rgb*_Flash.a*(.35+.65*r+dot(alb,half3(.3,.55,.15)));{float3 q=_VL.xyz-i.w;float m=length(q),a=saturate(1-m/max(_VL.w,.01));o+=(alb+.06)*_VC.rgb*a*a*(.3+.7*saturate(dot(N,q/max(m,.01))));}
   o+=burn*half3(3.2,1.1,.25);return half4(MixFog(o,i.fog),1);}
  ENDHLSL }
 Pass { Name "ShadowCaster" Tags{"LightMode"="ShadowCaster"} ZWrite On ColorMask 0 Cull Off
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
 Pass { Name "DepthOnly" Tags{"LightMode"="DepthOnly"} ColorMask R Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  float4 vert(float4 p:POSITION):SV_POSITION{return TransformObjectToHClip(p.xyz);}
  half4 frag():SV_Target{return 0;}
  ENDHLSL }
 } }
