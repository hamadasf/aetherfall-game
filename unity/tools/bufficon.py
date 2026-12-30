"""the two small pictures of a keeper's gift, drawn from the keepers themselves"""
import sys;sys.path.insert(0,'/home/claude/uwt/unity/tools')
import numpy as np,pets
from PIL import Image,ImageFilter
def make(n,bg,ry,rx,at,R):
    V,F,uv,t=pets.load(n);tri=V[F];nn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);ar=np.linalg.norm(nn,axis=1);nn/=ar[:,None]+1e-12;g=np.random.default_rng(0);f=g.choice(len(F),5000000,p=ar/ar.sum());r=g.random((len(f),2));s=r.sum(1)>1;r[s]=1-r[s];b=np.c_[1-r.sum(1),r]
    P=(tri[f]*b[...,None]).sum(1)-np.array(at);U=(uv[F[f]]*b[...,None]).sum(1);C=t[np.clip(((1-U[:,1])%1*t.shape[0]).astype(int),0,t.shape[0]-1),np.clip((U[:,0]%1*t.shape[1]).astype(int),0,t.shape[1]-1)].astype(float);E=pets.rot('x',rx)@pets.rot('y',ry);P=P@E.T;N=nn[f]@E.T;W=320
    x=(P[:,0]/R*W/2+W/2).astype(int);y=(W/2-P[:,1]/R*W/2).astype(int);ok=(x>=0)&(x<W)&(y>=0)&(y<W)&(N[:,2]>0);d=np.argsort(P[ok][:,2]);X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,W));q=np.clip(1-np.hypot(X,Y)*.75,0,1)[...,None];im=np.array(bg)*(.25+q*1.1);l=.5+.75*np.clip(N@np.array([-.4,.7,.6]),0,1)
    im[y[ok][d],x[ok][d]]=(C*l[:,None])[ok][d];return Image.fromarray(np.clip(im*1.12,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3)).resize((128,128),Image.LANCZOS)
RED=dict(n='cinder',bg=(170,40,16),ry=-30,rx=14,at=(0,.42,.6),R=.5);BLUE=dict(n='rift',bg=(50,60,190),ry=-30,rx=14,at=(-.04,.42,.45),R=.42)
if __name__=='__main__':
    a,b=make(**RED),make(**BLUE);o=Image.new('RGB',(1024,512));o.paste(a.resize((512,512)),(0,0));o.paste(b.resize((512,512)),(512,0));o.save('/tmp/bi.jpg')
    if 'save' in sys.argv:a.convert('RGBA').save(pets.OUT+'Tex/ui_red.png');b.convert('RGBA').save(pets.OUT+'Tex/ui_blue.png')
