Shader "Valoryx/Fort" {
 Properties { _C("Stone, trim and metal of both teams",2D)="gray"{} _R("Relief",2D)="bump"{} _Red("Red team",Float)=0 _Flash("Flash",Color)=(1,.3,.25,0) _Fade("See through",Range(0,1))=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 HLSLINCLUDE
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 CBUFFER_START(UnityPerMaterial)
 float4 _Flash;float _Red,_Fade;
 CBUFFER_END
 ENDHLSL
 Pass { Name "ForwardLit" Tags{"LightMode"="UniversalForward"} Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
  #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
  #pragma multi_compile_fog
  float4 _VL,_VC; TEXTURE2D(_C);SAMPLER(sampler_C);TEXTURE2D(_R);SAMPLER(sampler_R);
  struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float3 w:TEXCOORD1;float3 n:TEXCOORD2;half2 c:TEXCOORD3;float fog:TEXCOORD4;};
  V vert(float4 p:POSITION,float3 n:NORMAL,float2 uv:TEXCOORD0,float4 c:COLOR){V o;o.w=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.w);o.n=TransformObjectToWorldNormal(n);o.uv=uv;o.c=c.rg;o.fog=ComputeFogFactor(o.p.z);return o;}
  half4 frag(V i,bool face:SV_IsFrontFace):SV_Target{
   if(_Fade>0){float2 px=fmod(floor(i.p.xy),4);const float D[16]={.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34};clip(D[(int)(px.y*4+px.x)]-_Fade);}
   int id=(int)(i.c.x*255/32);half3 N=normalize(i.n)*(face?1:-1),v=GetWorldSpaceNormalizeViewDir(i.w);float3 dx=ddx(i.w),dy=ddy(i.w);float2 ux=ddx(i.uv),uy=ddy(i.uv);half3 alb,em=0;half metal=0,sm=.22;bool red=_Red>.5;
   [branch]if(id<3){float2 q=frac(i.uv)*float2(.234,.469)+float2(.008+.25*(id==0?1:id==1?0:2),(red?0:.5)+.0156),k=float2(.234,.469);alb=SAMPLE_TEXTURE2D_GRAD(_C,sampler_C,q,ux*k,uy*k).rgb;half3 t=UnpackNormal(SAMPLE_TEXTURE2D_GRAD(_R,sampler_R,q,ux*k,uy*k));
     float3 a=cross(dy,N),b=cross(N,dx),T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float m=rsqrt(max(dot(T,T),max(dot(B,B),1e-12)));N=normalize(T*m*t.x*.6+B*m*t.y*.6+N*t.z);
     if(id==2){metal=.72;sm=.62;alb*=red?half3(1.25,1.05,.9):half3(1.05,.86,.62);}else alb*=red?half3(1.55,1.35,1.3):half3(1.02,.96,.86);}
   else{ // crystal and runes give light of their own, and breathe
     const half3 A[5]={half3(.005,.07,.34),half3(.008,.2,.66),half3(.06,.46,.92),half3(.01,.32,.85),half3(.08,.6,1)},E[5]={half3(.2,.003,.012),half3(.58,.008,.025),half3(.92,.05,.075),half3(.9,.02,.015),half3(1,.1,.06)};int g=id-3;alb=red?E[g]:A[g];half b=.85+.15*sin(_Time.y*2.1+i.w.x+i.w.z);half fr=pow(1-saturate(abs(dot(N,v))),2);sm=.85;
     em=alb*(id==7?2.4:id==6?1.5:.42+fr*1.1)*b;}
   half ao=lerp(1,i.c.y,id<3?1:0);
   InputData d=(InputData)0;d.positionWS=i.w;d.normalWS=N;d.viewDirectionWS=v;d.shadowCoord=TransformWorldToShadowCoord(i.w);d.fogCoord=i.fog;d.bakedGI=SampleSH(N);d.normalizedScreenSpaceUV=GetNormalizedScreenSpaceUV(i.p);d.shadowMask=half4(1,1,1,1);
   SurfaceData s=(SurfaceData)0;s.albedo=alb*lerp(.6,1,ao);s.metallic=metal;s.smoothness=sm;s.occlusion=ao;s.alpha=1;half4 c=UniversalFragmentPBR(d,s);c.rgb+=em;
   // the crystal colours the stone round it
   half r=pow(1-saturate(dot(N,v)),3);c.rgb+=alb*(red?half3(.5,.32,.3):half3(.2,.32,.42))*r*.6*(id<3?1:0);
   c.rgb+=_Flash.rgb*_Flash.a*(.3+.5*r+.5*dot(alb,half3(.3,.55,.15)));{float3 q=_VL.xyz-i.w;float m=length(q),a=saturate(1-m/max(_VL.w,.01));c.rgb+=(alb+.06)*_VC.rgb*a*a*(.3+.7*saturate(dot(N,q/max(m,.01))));}
   return half4(MixFog(c.rgb,i.fog),1);}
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
