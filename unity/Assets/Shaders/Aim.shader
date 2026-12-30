Shader "Valoryx/Aim" {
 Properties { _Tint("Tint",Color)=(1,1,1,1) _Size("Half size in metres",Vector)=(1,1,0,0) _Kind("0 ring 1 circle 2 path",Float)=0 _Box("Field: half length, half width, middle, hero",Vector)=(1,1,0,0) }
 SubShader { Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent-20" "IgnoreProjector"="True"}
 Pass { Tags{"LightMode"="UniversalForward"} Blend SrcAlpha OneMinusSrcAlpha ZWrite Off Cull Off Offset -2,-2
  HLSLPROGRAM
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  CBUFFER_START(UnityPerMaterial)
  float4 _Tint,_Size,_Box; float _Kind;
  CBUFFER_END
  struct V{float4 p:SV_POSITION;float2 q:TEXCOORD0;};
  V vert(float4 p:POSITION,float2 uv:TEXCOORD0){V o;o.p=TransformObjectToHClip(p.xyz);o.q=(uv*2-1)*_Size.xy;return o;}
  half4 frag(V i):SV_Target{float2 q=i.q;half a,w=0;
   if(_Kind>3.5){ // a long field: two frames, cut corners, three fangs at each end that point at its heart
    float L=_Box.x,W=_Box.y;float2 p=float2(q.x,q.y-_Box.z),b=abs(p);float d=max(b.x-W,b.y-L),ch=(b.x+b.y-(W+L-.62))*.707,di=max(d+.17,ch);
    half fr=smoothstep(.085,.035,abs(d+.04)),in2=smoothstep(.05,.02,abs(di)),cor=step(d,0)*smoothstep(0,.03,ch)*.72;half body=step(d,0)*(.13+.13*saturate(p.y/L*.5+.5));
    half fang=0,edge=0;float u=(L-.5-b.y)/1.55;float s=p.y>0?1:-1;[unroll]for(int k=-1;k<2;k++){float ln=k==0?1:.8,v=u/ln,x=p.x-k*W*.56+(k==0?0:k)*.26*v*v-(k==0?.22*s*v*v:0),hw=.25*(1-v)*step(0,v)*step(v,1);float e=abs(x)-hw;half on=step(0,v)*step(v,1);fang=max(fang,on*step(e,0));edge=max(edge,on*smoothstep(.045,.012,abs(e)));edge=max(edge,smoothstep(.035,.012,abs(u*1.55))*step(abs(p.x-k*W*.56),.25));}
    float back=_Box.z-L,t=saturate((q.y-_Box.w)/max(back-_Box.w,.01));half tie=smoothstep(.08,.03,abs(b.x-W+.04))*step(q.y,back)*step(_Box.w,q.y)*(.08+.92*t);half beat=.82+.18*sin(_Time.y*5-b.y*2);
    a=max(max(fr,tie),max(max(in2*.9,cor),max(body,max(edge*beat,fang*.34))));w=fr*.12+edge*.08;return half4(lerp(_Tint.rgb,1,w)*1.25,saturate(a)*_Tint.a);}
   if(_Kind>2.5){ // which way he faces: a blade of light before his feet, over a soft shadow
    float r=length(q),an=abs(atan2(q.x,q.y));half fall=smoothstep(1.35,.15,an);float R=1.02,wd=.05+.13*fall*fall;a=smoothstep(wd,wd*.35,abs(r-R))*fall;float2 h=float2(abs(q.x),q.y-1.12);half tip=smoothstep(.05,0,max(h.x*.9+h.y-.26,-h.y));a=max(a,tip);a=max(a,.2*fall*step(r,R)*smoothstep(.45,R,r));a=max(a,.22*smoothstep(.05,.02,abs(r-R)));
    half k=.5*smoothstep(.95,.12,length(q*float2(1,1.15)));return half4(lerp(_Tint.rgb,1,.3*fall)*a/max(a+k*(1-a),.001),saturate(a+k*(1-a))*max(_Tint.a,.8));}
   if(_Kind<.5){float r=length(q),R=_Size.x-.12,d=r-R;a=smoothstep(.075,.03,abs(d));w=a*.45;a=max(a,step(d,0)*(.05+.2*smoothstep(R-1.5,R,r)));}
   else if(_Kind<1.5){float r=length(q),R=_Size.x-.12,d=r-R;a=smoothstep(.085,.035,abs(d));w=a*.45;a=max(a,step(d,0)*(.16+.24*smoothstep(R*.4,R,r)));float s=abs(r-R*.45);a=max(a,smoothstep(.05,.02,s)*.5);}
   else{ // a narrow way with a barbed head
    float H=_Size.x/1.5,y=_Size.y-q.y,x=abs(q.x),L=2*_Size.y,t=saturate((q.y+_Size.y)/L),hl=min(H*1.7+.5,L*.45);
    float v=y-x*hl/(H*1.42);float th=.34+H*.26;half head=smoothstep(0,.05,v)*smoothstep(th+.05,th,v)*smoothstep(H*1.44,H*1.38,x);
    half in_=smoothstep(0,.05,v)*smoothstep(H,H-.05,x);half side=smoothstep(.09,.03,abs(x-H+.07))*step(th,v)*smoothstep(.02,.4,t);
    float c0=v-th-.35;half ch=0;[unroll]for(int k=0;k<3;k++){float e=c0-k*(.42+H*.2);ch=max(ch,smoothstep(.0,.04,e)*smoothstep(.2+H*.06,.16+H*.06,e)*smoothstep(H*.62,H*.56,x)*(.85-k*.25)*(.7+.3*sin(_Time.y*7+k*1.1)));}
    a=max(max(head,ch),max(side*.85,in_*(.10+.22*t)));w=head*.35+ch*.25+side*.3;}
   return half4(lerp(_Tint.rgb,1,w),saturate(a)*_Tint.a);}
  ENDHLSL }
 } }
