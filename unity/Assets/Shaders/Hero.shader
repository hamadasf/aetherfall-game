Shader "Valoryx/Lit" {
 Properties { _BaseMap("Colour",2D)="white"{} _NMap("Relief",2D)="bump"{} _MMap("Metal, shade, smooth",2D)="black"{} _Color("Tint",Color)=(1,1,1,1) _Relief("Relief",Range(0,2))=1 _Rim("Rim",Color)=(.5,.65,1,1) _RimK("Rim strength",Range(0,2))=.5 _Flash("Flash",Color)=(1,.3,.25,0) _Smooth("Smooth",Range(0,1))=1 _VCol("Vertex colour",Float)=0 _Cut("Cut",Range(0,1))=0 _Team("Red team",Float)=0 _Emis("Fire in the picture",Float)=0 _Cloth("Cloak",Color)=(0,0,0,0) _Fade("See through",Range(0,1))=0 _Paint("Paint",Color)=(0,0,0,0) _Glass("Glass",Color)=(0,0,0,0) _Gem("Living crystal",Float)=0 _RimT("Team edge",Color)=(0,0,0,0) _Diss("Burning away",Range(0,1))=0 _Fill("Fill light",Range(0,1))=0 [Enum(Off,0,Back,2)]_Cull("Cull",Float)=2 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
 HLSLINCLUDE
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 CBUFFER_START(UnityPerMaterial)
 float4 _BaseMap_ST,_Color,_Rim,_Flash; float _Relief,_RimK,_Smooth,_VCol,_Cut,_Cull,_Fill,_Team,_Emis,_Diss,_Fade,_Gem;float4 _RimT,_Cloth,_Paint,_Glass;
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
  float4 _VL,_VC;
  float h3(float3 p){p=frac(p*.1031);p+=dot(p,p.zyx+31.32);return frac((p.x+p.y)*p.z);}
  float n3(float3 p){float3 i=floor(p),f=frac(p);f=f*f*(3-2*f);return lerp(lerp(lerp(h3(i),h3(i+float3(1,0,0)),f.x),lerp(h3(i+float3(0,1,0)),h3(i+float3(1,1,0)),f.x),f.y),lerp(lerp(h3(i+float3(0,0,1)),h3(i+float3(1,0,1)),f.x),lerp(h3(i+float3(0,1,1)),h3(i+1),f.x),f.y),f.z);}
  half luminance_(half3 q){return dot(q,half3(.3,.55,.15));}
  half4 frag(V i,bool face:SV_IsFrontFace):SV_Target{UNITY_SETUP_INSTANCE_ID(i);
   if(_Fade>0){float2 px=fmod(floor(i.p.xy),4);const float D[16]={.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34};clip(D[(int)(px.y*4+px.x)]-_Fade);}
   half3 alb;half4 m;float3 N=normalize(i.n)*(face?1:-1);
   if(_VCol>.5){alb=i.c.rgb;half mx=max(alb.r,max(alb.g,alb.b)),mn=min(alb.r,min(alb.g,alb.b));m=half4(smoothstep(.35,.15,(mx-mn)/max(mx,.01))*.5,1,0,.45);}
   else{half4 t=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv);clip(t.a-_Cut);alb=t.rgb;m=SAMPLE_TEXTURE2D(_MMap,sampler_MMap,i.uv);
    float3 q=UnpackNormal(SAMPLE_TEXTURE2D(_NMap,sampler_NMap,i.uv));q.xy*=_Relief;
    float3 dx=ddx(i.w),dy=ddy(i.w);float2 ux=ddx(i.uv),uy=ddy(i.uv);float3 a=cross(dy,N),b=cross(N,dx);float3 T=a*ux.x+b*uy.x,B=a*ux.y+b*uy.y;float k=rsqrt(max(dot(T,T),max(dot(B,B),1e-12)));N=normalize(T*k*q.x+B*k*q.y+N*q.z);}
   half3 em=0;if(_Emis>0){half f=saturate((alb.r-alb.b)*2.2-.75)*saturate(alb.r*2-.7);em=alb*alb*half3(1.5,.8,.4)*f*_Emis*(.8+.35*sin(_Time.y*5+i.w.y*4));}
   if(_Cloth.a>.5){half k=saturate((alb.r-alb.g*2.3)*9);half v=dot(alb,half3(.75,.15,.1));alb=lerp(alb,_Cloth.rgb*v*2.6+v*v*.35,k);}
   if(_Team>.5){half b=saturate((alb.b-max(alb.r,alb.g*.86))*7);alb=lerp(alb,half3(alb.b*1.12,alb.r*.42+alb.b*.06,alb.r*.4+alb.b*.05),b);}
   if(_Paint.a>.5){half hi=max(alb.r,max(alb.g,alb.b)),lo=min(alb.r,min(alb.g,alb.b)),sa=(hi-lo)/max(hi,.01);half warm=step(alb.b,alb.g)*step(alb.g,alb.r)*smoothstep(.42,.55,alb.g/max(alb.r,.01));half k=smoothstep(.18,.42,sa)*(1-warm)*(1-saturate(m.b*12));half v=hi*.75+lo*.25;alb=lerp(alb,_Paint.rgb*v*1.5+v*v*.25,k);}
   if(_Gem>0){half g=saturate((min(alb.g,alb.b)-alb.r)*3.4-.28);em+=alb*g*_Gem*(.85+.25*sin(_Time.y*3.2+i.w.y*2));}
   else if(_Gem<0){half g=saturate((alb.b-alb.g)*2.6+.05)*step(alb.r,alb.b);em-=alb*g*_Gem*(.8+.3*sin(_Time.y*2.6+i.w.y*5));}
   half burn=0;if(_Diss>0){float n=n3(i.w*7)*.65+n3(i.w*19)*.35;clip(n-_Diss*1.05);burn=smoothstep(.13,0,n-_Diss*1.05);}
   alb*=_Color.rgb;
   InputData d=(InputData)0;d.positionWS=i.w;d.normalWS=N;d.viewDirectionWS=GetWorldSpaceNormalizeViewDir(i.w);d.shadowCoord=TransformWorldToShadowCoord(i.w);d.fogCoord=i.fog;d.bakedGI=SampleSH(N);d.normalizedScreenSpaceUV=GetNormalizedScreenSpaceUV(i.p);d.shadowMask=half4(1,1,1,1);
   SurfaceData s=(SurfaceData)0;s.albedo=alb;s.metallic=m.r;s.smoothness=m.a*_Smooth;s.occlusion=m.g;s.alpha=1;
   half4 c=UniversalFragmentPBR(d,s);
   // light goes a little way into skin and comes out warm
   if(m.b>.02&&_VCol<.5){Light L=GetMainLight(d.shadowCoord);half q=dot(N,L.direction),wr=saturate(q*.6+.4);c.rgb+=alb*L.color*m.b*(half3(.62,.24,.14)*(wr*wr-saturate(q)*.55)*(.45+.55*L.shadowAttenuation)+half3(.07,.035,.025));}
   half r=pow(1-saturate(dot(N,d.viewDirectionWS)),3)*saturate(N.y*.5+.65);c.rgb+=_Rim.rgb*r*_RimK*(alb+.12)+_RimT.rgb*pow(1-saturate(dot(N,d.viewDirectionWS)),3)*.24;
   c.rgb+=alb*_Fill*(.55+.45*saturate(dot(N,d.viewDirectionWS)));c.rgb+=_Flash.rgb*_Flash.a*(.35+.65*r+luminance_(alb));{float3 q=_VL.xyz-i.w;float m=length(q),a=saturate(1-m/max(_VL.w,.01));c.rgb+=(alb+.06)*_VC.rgb*a*a*(.3+.7*saturate(dot(N,q/max(m,.01))));}c.rgb+=em+burn*half3(3.2,1.1,.25);if(_Glass.a>0){half fr=1-saturate(dot(N,d.viewDirectionWS));half sw=saturate(sin(i.w.y*5-_Time.y*5)*3-2);half3 gl=_Glass.rgb*(.10+luminance_(c.rgb)*.42+pow(fr,2.2)*1.7+sw*.35);float2 px=fmod(floor(i.p.xy),4);const float G4[16]={.03,.53,.16,.66,.78,.28,.91,.41,.22,.72,.09,.59,.97,.47,.84,.34};clip(G4[(int)(px.y*4+px.x)]-_Glass.a*(.5-fr*.5));c.rgb=lerp(c.rgb,gl,_Glass.a);}c.rgb=MixFog(c.rgb,i.fog);return half4(c.rgb,1);}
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
