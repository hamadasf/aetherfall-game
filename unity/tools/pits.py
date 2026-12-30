"""the two pits of the great beasts drawn anew: a small pool and one low crescent of stone close round the beast, open to the river. Reads the first drawing of the field, writes field.bytes, map_field.png and the small map"""
import json,numpy as np,sys
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,label,zoom
O='/home/claude/w/old/map/';A='/home/claude/uwt/unity/Assets/';n=521
RING,HALF,POOL,FROM,TO=6.15,.62,7.6,82,262   # metres of the drawing, degrees from east
F=np.frombuffer(open(O+'field.bytes','rb').read(),np.uint8).reshape(n,n,4).copy();m=json.load(open(O+'map.json'));W=F[...,0]/255*16-8;P=F[...,2]/255*16-8
g=np.arange(n)*.25-65;X,Z=np.meshgrid(g,g);c=m['camps'];ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mask=W>0;lab,_=label(mask);wall=W.copy();pool=P.copy()
kill=np.zeros_like(mask)
for k,s in((12,1),(13,-1)):
    x,z=c[k*2:k*2+2];d=np.hypot(X-x,Z-z)
    for i in np.unique(lab[(d>6)&(d<10.2)&mask]):
        q=lab==i
        if i and d[q].max()<11.6:kill|=q;print('taken away',k,i,q.sum()*.0625,'m2')
keep=mask&~kill
# the ways to the stones that stay, felt between the points
B=4;up=zoom(np.where(kill|(W<=0)&(edt(~kill)<edt(~keep)),-1.5,W),B,order=1);N=up.shape[0];sd=np.where(up>0,edt(up>0),-edt(up<=0))/B*.25*(n-1)/(N-1)*B;sd=zoom(sd,n/N,order=1)[:n,:n]
near=np.zeros_like(mask)
for k in(12,13):near|=np.hypot(X-c[k*2],Z-c[k*2+1])<16
wall=np.where(near&(np.abs(sd-W)>.3),np.clip(sd,-8,8),W)
for k,s in((12,1),(13,-1)):
    x,z=c[k*2:k*2+2];dx,dz=(X-x)*s,(Z-z)*s;r=np.hypot(dx,dz);a=np.degrees(np.arctan2(dz,dx))%360;ins=(a>=FROM)&(a<=TO);e=np.radians([FROM,TO])
    end=np.minimum(*[np.hypot(dx-RING*np.cos(t),dz-RING*np.sin(t)) for t in e]);arc=HALF-np.where(ins,np.abs(r-RING),end)+.1*np.sin(a*np.pi/180*7);wall=np.maximum(wall,arc)
    # the pool and its mouth to the river
    e=np.array([13.2,-16.1]);t=np.clip((dx*e[0]+dz*e[1])/(e@e),0,1);riv=np.hypot(dx-e[0]*t,dz-e[1]*t)-(2.9+.5*t);q=r-POOL+.25*np.sin(a*np.pi/180*5);h=np.clip(.5+.5*(riv-q)/3,0,1);new=riv*(1-h)+q*h-3*h*(1-h)
    w=ss(17.5,14,r);w=np.where((dx*e[0]+dz*e[1])/np.hypot(*e)>9,ss(18.5,13,r),w);pool=pool*(1-w)+new*w
F[...,0]=np.clip((wall+8)/16*255+.5,0,255);F[...,2]=np.clip((pool+8)/16*255+.5,0,255)
for i in range(0,len(m['bush']),4):
    pass
if'dry'in sys.argv:open('/tmp/field.bytes','wb').write(F.tobytes());sys.exit()
open(A+'Map/field.bytes','wb').write(F.tobytes());Image.fromarray(F[::-1].copy(),'RGBA').save(A+'Tex/map_field.png')
W,L,A_,Bu=F[...,0]/255*16-8,F[...,1]/255*16,F[...,2]/255*16-8,F[...,3]/255*2;s=lambda a,b,x:ss(a,b,x)[...,None]
C=np.ones((n,n,3))*[62,78,84];k=s(5.2,4.2,L);C=C*(1-k)+np.array([98,116,122])*k;k=s(1.05,.92,Bu);C=C*(1-.35*k)+np.array([50,120,70])*.35*k;k=s(.4,-.4,A_);C=C*(1-k)+np.array([24,122,130])*k;k=s(-.2,.4,W);C=C*(1-k)+np.array([30,38,46])*k
for t,col in((0,[34,88,150]),(1,[150,40,48])):
    r=np.hypot(X-(-65 if t==0 else 65),Z-(-65 if t==0 else 65));k=.62*s(40,37,r);C=C*(1-k)+np.array(col)*k;k=.8*np.exp(-((r-38.5)/.7)**2)[...,None];C=C*(1-k)+np.array(col)*1.5*k
im=Image.fromarray(C[::-1].clip(0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).convert('RGBA');im.putalpha(225);im.save(A+'Tex/ui_map.png')
