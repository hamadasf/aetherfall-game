# skin only where there is skin, and cloth strong enough for the warm sun of the arena. Run after fine.py
import numpy as np,cv2
from PIL import Image
T='/home/claude/uwt/unity/Assets/Tex/';z=np.load('/home/claude/w/n9/yazan_uv.npz');S=1024
tp=z['tp']+np.array([0,.968,0],np.float32);hv=z['have'];a=np.asarray(Image.open('/home/claude/w/n9/yazan_p.png').convert('RGB')).astype(np.float32)/255
x,y,q=abs(tp[...,0]),tp[...,1],tp[...,2];mx=a.max(2);mn=a.min(2);s=(mx-mn)/np.maximum(mx,1e-3);R,G,B=a[...,0],a[...,1],a[...,2]
warm=(R>G*1.08)&(G>B*.98)&(mx>.3)&(s>.14)&(s<.72)
head=(y>1.49)&(y<1.76)&(x<.125)&(q>-.09)&warm&((R-B)>.07);hand=(x>.5)&(y<1.0)&warm&(R>.45)
k=((head|hand)&hv).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5)));k=cv2.medianBlur(k*255,7).astype(np.float32)/255;k2=cv2.dilate(k,np.ones((5,5)));m=cv2.GaussianBlur(k2,(0,0),2)
M=np.asarray(Image.open(T+'yazan_m.png').convert('RGBA')).copy();kk=cv2.resize(m,(M.shape[1],M.shape[0]),interpolation=cv2.INTER_AREA);M[...,2]=(np.minimum(kk*1.1,1)*230).astype(np.uint8);sk=(M[...,2]>90);M[...,3]=np.where(sk,np.maximum(M[...,3],95),M[...,3]);Image.fromarray(M,'RGBA').save(T+'yazan_m.png')
d=np.asarray(Image.open(T+'yazan_d.png').convert('RGB')).astype(np.float32)/255;m=cv2.resize(m,(d.shape[1],d.shape[0]))[...,None];l=(d*[.3,.59,.11]).sum(2,keepdims=True);c=l+(d-l)*1.34;r,g,b=c[...,0:1],c[...,1:2],c[...,2:3];p=np.clip((np.minimum(r,b)-g)*9,0,1);t=np.clip((np.minimum(g,b)-r)*9,0,1)
c=np.concatenate([r*(1-.06*p),g*(1-.03*p+.05*t),b*(1.05+.34*p+.12*t)],2)*.97;o=np.clip(c*(1-m)+(l+(d-l)*1.1)*m,0,1);Image.fromarray((o*255).astype(np.uint8)).save(T+'yazan_d.png');print('skin',float((kk>.5).mean()))
