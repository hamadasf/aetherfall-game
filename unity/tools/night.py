# a round piece of night sky: a galaxy of blue and violet, stars, a soft dark edge. ORRIN's worlds are made of it
import numpy as np
from PIL import Image,ImageFilter
n=512;y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1;r=np.hypot(x,y);a=np.arctan2(y,x);rng=np.random.default_rng(5)
arm=.5+.5*np.cos(2*a-6.4*np.log(r+.12)-1);noise=np.zeros((n,n))
for s,k in((8,.5),(16,.3),(40,.2)): noise+=k*np.asarray(Image.fromarray((rng.random((s,s))*255).astype(np.uint8)).resize((n,n),Image.BICUBIC))/255
g=np.clip(arm**1.6*np.exp(-r*1.5)*(.45+1.1*noise),0,1);core=np.exp(-(r/.16)**2)
c=np.array([14,8,62])[None,None]*(1-.25*r[...,None])+g[...,None]*np.array([120,70,255])*1.15+(g**2.2)[...,None]*np.array([80,170,60])+core[...,None]*np.array([190,215,255])
st=np.zeros((n,n))
for _ in range(70):
    q=rng.integers(20,n-20,2);v=rng.random()**2;st[q[0]-1:q[0]+2,q[1]-1:q[1]+2]+=.35*v+.12;st[q[0],q[1]]+=1
    if v>.6: st[q[0],q[1]-6:q[1]+7]+=.4;st[q[0]-6:q[0]+7,q[1]]+=.4
st=np.clip(st+np.asarray(Image.fromarray((np.clip(st,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5)))/255*2,0,1.3);c=c+st[...,None]*np.array([190,220,255])
al=np.clip((.97-r)/.3,0,1);al=al*al*(3-2*al)
Image.fromarray(np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8),'RGBA').resize((256,256),Image.LANCZOS).save('/home/claude/uwt/unity/Assets/Tex/fx_night.png')
q=Image.new('RGB',(512,512),(40,120,90));z=Image.open('/home/claude/uwt/unity/Assets/Tex/fx_night.png').resize((512,512));q.paste(z,(0,0),z);q.save('/tmp/ng.jpg')
