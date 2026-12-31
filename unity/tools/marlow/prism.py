# the floating mirror of MARLOW: a long diamond of glass in a copper frame, painted on its own small sheet
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
def mesh():
    V=[];N=[];U=[];F=[]
    def tri(a,b,c,ua,ub,uc):
        a,b,c=map(lambda q:np.array(q,float),(a,b,c));n=np.cross(b-a,c-a);n/=np.linalg.norm(n)+1e-12;i=len(V);V.extend([a,b,c]);N.extend([n]*3);U.extend([ua,ub,uc]);F.append((i,i+1,i+2))
    def quad(a,b,c,d,ua,ub,uc,ud):tri(a,b,c,ua,ub,uc);tri(a,c,d,ua,uc,ud)
    hw,up,dn=.085,.16,.2;D=[(0,up),(hw,0),(0,-dn),(-hw,0)]
    sc=lambda k,z:[np.array([x*k,y*k,z]) for x,y in D]
    # glass: two faceted faces, the ridge raised
    gu=lambda p:(.25+p[0]/hw*.24,.5-p[1]/dn*.46)
    for s in(1,-1):
        R=sc(.86,.008*s);I=sc(.42,.026*s);
        for i in range(4):
            j=(i+1)%4;q=[R[i],R[j],I[j],I[i]];w=[gu(p) for p in q]
            if s<0:q=q[::-1];w=w[::-1]
            quad(*q[::-1],*w[::-1])
        q=I[::-1] if s>0 else I;quad(*q,*[gu(p) for p in q])
    # frame: a bevelled band
    A=sc(.84,0);B=sc(1.12,0)
    for i in range(4):
        j=(i+1)%4;m0,m1=(A[i]+B[i])/2,(A[j]+B[j])/2;z=np.array([0,0,.021]);L=[(A[i]+z*.4,A[j]+z*.4),(m0+z,m1+z),(B[i],B[j]),(m0-z,m1-z),(A[i]-z*.4,A[j]-z*.4)]
        for k in range(4):
            a,b=L[k];c,d=L[k+1];v0,v1=.03+k*.23,.03+(k+1)*.23;quad(b,a,c,d,(.95,v0),(.55,v0),(.55,v1),(.95,v1))
    # tips and side studs
    for (x,y),r,h in((D[0],.02,.05),(D[2],.018,.06),(D[1],.014,.022),(D[3],.014,.022)):
        c=np.array([x,y,0])*1.08;d=np.array([x,y,0]);d/=np.linalg.norm(d);a=np.array([-d[1],d[0],0]);b=np.array([0,0,1.]);ring=[c+(a*np.cos(t)+b*np.sin(t))*r for t in np.arange(6)*np.pi/3];T=c+d*h;Q=c-d*r*1.2
        for i in range(6):
            j=(i+1)%6;tri(ring[i],ring[j],T,(.6,.05),(.9,.05),(.75,.45));tri(ring[j],ring[i],Q,(.6,.05),(.9,.05),(.75,.3))
    V=np.array(V);N=np.array(N);F=np.array(F)
    # every face looks outward
    c=V[F].mean(1);
    return V.astype('<f4'),N.astype('<f4'),np.array(U,'<f4'),F.astype('<u4')
def paint(T,S=512):
    rng=np.random.default_rng(7);im=Image.new('RGB',(S,S),(60,34,20));d=ImageDraw.Draw(im);h=S//2
    # glass: broken planes of violet, silver and a little gold
    pts=np.c_[rng.random(26)*h,rng.random(26)*S];col=[]
    for _ in pts:
        k=rng.random();col.append((np.array([178,132,255]) if k<.45 else np.array([214,216,248]) if k<.75 else np.array([110,70,190]) if k<.92 else np.array([255,214,150]))*(.7+.4*rng.random()))
    yy,xx=np.mgrid[0:S,0:h];D=(xx[...,None]-pts[:,0])**2*2.2+(yy[...,None]-pts[:,1])**2;o=np.sort(D,2);a=np.clip(np.array(col)[D.argmin(2)],0,255);e=np.sqrt(o[...,1])-np.sqrt(o[...,0]);a=a*(.82+.25*np.clip((xx+yy)[...,None]/S/1.5,0,1));a=np.where(e[...,None]<3,np.array([240,228,255]),a)
    g=np.asarray(im).copy();g[:,:h]=np.clip(a,0,255)
    # copper: brushed, darker in the folds
    x=np.linspace(0,1,S)[:,None];n=rng.random((S,1))*.18+np.asarray(Image.fromarray((rng.random((S//8,h//8))*255).astype('u1')).resize((h,S),3))/255*.25;c=np.array([196,112,58])[None,None]*(.62+.5*np.sin(np.pi*((x*4.35)%1)))[...,None]*(.8+n)[...,None];g[:,h:]=np.clip(c,0,255)
    Image.fromarray(g).save(T+'yazanW_d.png');m=np.zeros((S,S,4),'u1');m[...,1]=255;m[:,:h,0]=40;m[:,:h,3]=235;m[:,h:,0]=225;m[:,h:,3]=175;Image.fromarray(m,'RGBA').save(T+'yazanW_m.png');k=np.zeros((S,S,3),'u1');k[...]=(128,128,255);Image.fromarray(k).save(T+'yazanW_n.png')
