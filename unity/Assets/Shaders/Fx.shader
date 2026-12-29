Shader "Valoryx/Fx" {
 Properties { _MainTex("Shape",2D)="white"{} _Noise("Noise",2D)="gray"{} _Tint("Tint",Color)=(1,1,1,1) _Glow("Glow",Float)=1.6 _P("Sweep",Range(-1,3))=2 _Own("Own colour",Float)=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent+10" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend One One ZWrite Off Cull Off
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _MainTex_ST,_Tint; float _Glow,_P,_Own;
  CBUFFER_END
  TEXTURE2D(_MainTex);SAMPLER(sampler_MainTex);TEXTURE2D(_Noise);SAMPLER(sampler_Noise);
  struct A{float4 p:POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};struct V{float4 p:SV_POSITION;float2 uv:TEXCOORD0;float4 c:COLOR;};
  V vert(A i){V o;o.p=TransformObjectToHClip(i.p.xyz);o.uv=i.uv;o.c=i.c;return o;}
  half3 fire(half h,half3 t){return t*smoothstep(0,.45,h)*.9+half3(1,.72,.3)*smoothstep(.35,.8,h)*.8+smoothstep(.72,1,h)*1.1;}
  half4 frag(V i):SV_Target{
   if(_P<1.99||_P>2.5){ /* a cut: hot at the edge, torn behind */
    half n=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,float2(i.uv.x*1.6-_Time.y*2.2,i.uv.y*.55)).r,n2=SAMPLE_TEXTURE2D(_Noise,sampler_Noise,float2(i.uv.x*3.1-_Time.y*3.4,i.uv.y*1.3)).g;half v=i.uv.y,k;
    if(_P>2.5)k=i.c.a;else{float q=_P-i.uv.x;k=smoothstep(0,.03,q)*saturate(1-q/.8)*_Tint.a;k*=smoothstep(0,.12,i.uv.x)*smoothstep(1,.88,i.uv.x);}
    half h=pow(v,1.7)*(.55+.65*n)*smoothstep(1.0,.94,v)+smoothstep(.8,.93,v)*smoothstep(1,.95,v)*.75;h=saturate(h*k*1.5-(1-k)*n2*.55);return half4(fire(h,_Tint.rgb)*_Glow,1);}
   half4 s=SAMPLE_TEXTURE2D(_MainTex,sampler_MainTex,i.uv);half a=s.a*i.c.a*_Tint.a;if(_Own>.5)return half4(s.rgb*i.c.rgb*a*_Glow,1);
   half3 c=i.c.rgb*_Tint.rgb;return half4((c+a*a*.7)*a*_Glow,1);}
  ENDHLSL }
 } }
