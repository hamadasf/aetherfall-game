# a wing of long feathers, a bolt of lightning, the cross of a gunsight: white, the tint gives the colour
import numpy as np,math,random
from PIL import Image,ImageDraw,ImageFilter
O='/home/claude/uwt/unity/Assets/Tex/'
def out(i,z,n,blur,k):
    a=np.asarray(i.resize(z,Image.LANCZOS)).astype(float)/255;g=np.asarray(i.filter(ImageFilter.GaussianBlur(blur)).resize(z)).astype(float)/255;al=np.clip(a+g*k,0,1)
    h,w=al.shape;y,x=(np.mgrid[0:h,0:w]+.5)/[[[h]],[[w]]];e=np.clip(np.minimum(np.minimum(x,1-x)*w,np.minimum(y,1-y)*h)/8,0,1);Image.fromarray(np.dstack([np.full((h,w,3),255),al*e*255]).astype(np.uint8),'RGBA').save(O+n+'.png')
# the wing: root at the lower left, three rows of feathers that fan out to the upper right
S=1024;i=Image.new('L',(S,S),0);R=(90,S-250)
def feather(i,a,r0,l,w,b):
    q=Image.new('L',(S,S),0);d=ImageDraw.Draw(q);L=[];M=[];Rr=[]
    for k in range(17):
        t=k/16;an=a-.34*t*t;x=R[0]+math.cos(a)*r0+math.cos((a+an)/2)*l*t;y=R[1]-math.sin(a)*r0-math.sin((a+an)/2)*l*t;h=w*math.sin(math.pi*min(1,t*.86+.12))**.7;nx,ny=math.sin(an),math.cos(an);L.append((x+nx*h*.75,y+ny*h*.75));Rr.append((x-nx*h*.45,y-ny*h*.45));M.append((x,y))
    d.polygon(L+Rr[::-1],fill=int(b*.42));d.line(L,fill=int(b),width=4);d.line(Rr,fill=int(b*.8),width=3);d.line(M,fill=int(b),width=4)
    for k in range(2,16,1): d.line([M[k],L[min(16,k+1)]],fill=int(b*.62),width=2)
    return q
from PIL import ImageChops
for row,(n,r0,l,w,a0,a1,b) in enumerate([(9,100,640,42,1.42,-.12,235),(8,70,470,40,1.38,-.05,225),(6,20,270,34,1.3,.05,255)]):
    for k in range(n):
        t=k/(n-1);i=ImageChops.lighter(i,feather(i,a0+(a1-a0)*t,r0*(1-.3*t),l*(1-.42*t),w,b))
out(i,(512,512),'fx_plume',14,.55)
random.seed(6);W,H=256,1024;i=Image.new('L',(W,H),0);d=ImageDraw.Draw(i)
def bolt(x,y,y1,w,dr,dp):
    p=[(x,y)]
    while y<y1:
        y+=random.uniform(26,60);x+=random.uniform(-30,30)+dr;x=x+(W/2-x)*.12 if dp==0 else x;p.append((x,min(y,y1)))
        if dp<2 and random.random()<.3: bolt(x,y,min(y1,y+random.uniform(120,260)),w*.5,random.choice((-13,13)),dp+1)
    d.line(p,fill=255 if dp==0 else 190,width=max(2,int(w)),joint='curve')
bolt(W/2,0,H,9,0,0);out(i,(128,512),'fx_bolt',9,1.1)
n=512;i=Image.new('L',(n,n),0);d=ImageDraw.Draw(i);c=n/2
for r,w,v in((215,7,255),(190,3,150),(96,4,200)): d.ellipse([c-r,c-r,c+r,c+r],outline=v,width=w)
for k in range(4):
    a=k*math.pi/2;q=lambda r,o=0:(c+math.cos(a)*r-math.sin(a)*o,c+math.sin(a)*r+math.cos(a)*o);d.line([q(60),q(238)],fill=255,width=5);d.polygon([q(150),q(180,11),q(205),q(180,-11)],fill=255)
for k in range(48):
    a=k*math.pi/24;d.line([(c+math.cos(a)*200,c+math.sin(a)*200),(c+math.cos(a)*212,c+math.sin(a)*212)],fill=200,width=3)
d.ellipse([c-7,c-7,c+7,c+7],fill=255);out(i,(256,256),'fx_sight',6,.6)
o=Image.new('RGB',(1280,512),(20,26,44))
for x,f,z in((0,'fx_plume',(512,512)),(560,'fx_bolt',(128,512)),(740,'fx_sight',(512,512))):
    q=Image.open(O+f+'.png').resize(z);o.paste(q,(x,0),q)
o.save('/tmp/f18.jpg')
