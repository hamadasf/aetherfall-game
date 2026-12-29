Shader "Valoryx/Aim" {
 Properties { _Tint("Tint",Color)=(1,1,1,1) _Size("Half size in metres",Vector)=(1,1,0,0) _Kind("0 ring 1 circle 2 path",Float)=0 }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent-20" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off Offset -2,-2
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _Tint,_Size; float _Kind;
  CBUFFER_END
  struct V{float4 p:SV_POSITION;float2 q:TEXCOORD0;};
  V vert(float4 p:POSITION,float2 uv:TEXCOORD0){V o;o.p=TransformObjectToHClip(p.xyz);o.q=(uv*2-1)*_Size.xy;return o;}
  half4 frag(V i):SV_Target{float2 q=i.q;half a,w=0;
   if(_Kind>2.5){float r=length(q);a=smoothstep(.075,.03,abs(r-1.03));half k=.42*smoothstep(1,.25,r);return half4(_Tint.rgb*a,saturate(a+k*(1-a))*_Tint.a);}
   if(_Kind<1.5){float r=length(q),R=_Size.x-.12,d=r-R;float an=atan2(q.y,q.x)*(_Kind<.5?R*1.1:0)-_Time.y*1.2;half dash=_Kind<.5?.55+.45*smoothstep(-.2,.2,sin(an)):1;
    a=smoothstep(.09,.03,abs(d))*dash;w=a*.35;a+=step(d,0)*(_Kind<.5?.16*smoothstep(R-1.6,R,r)+.035:.16+.3*smoothstep(R*.55,R,r));if(_Kind>.5){float g=frac(r/max(R,.1)*1.0-_Time.y*.9);a+=step(d,0)*smoothstep(.8,1,g)*.28;}}
   else{float e=_Size.x-abs(q.x)-.05,t=(q.y+_Size.y)/(2*_Size.y);float hd=_Size.y-abs(q.x)*.8-.05-q.y;float in_=min(e,hd);a=smoothstep(0,.06,in_);half ed=smoothstep(.16,.06,in_)*a;float ch=frac((q.y+abs(q.x)*.8)*.62-_Time.y*1.8);half c=smoothstep(.62,.8,ch)*smoothstep(1,.92,ch);a*=(.2+.3*t+.34*c*t);a=max(a,ed*.95*smoothstep(0,.12,t));w=ed*.35;}
   return half4(lerp(_Tint.rgb,1,w),saturate(a)*_Tint.a);}
  ENDHLSL }
 } }
