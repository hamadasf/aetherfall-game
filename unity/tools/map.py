import json,numpy as np,math
from PIL import Image,ImageDraw
A='/home/claude/uwt/unity/Assets/';m=json.load(open('/home/claude/w/n11/map.json'));n=521
f=np.frombuffer(open(A+'Map/field.bytes','rb').read(),np.uint8).reshape(n,n,4).astype(float)
W=f[...,0]/255*16-8;L=f[...,1]/255*16;A_=f[...,2]/255*16-8;B=f[...,3]/255*2
wall=lambda x,z:W[int(round((z+65)*4)),int(round((x+65)*4))]
ln=lambda p:[(p[i],p[i+1]) for i in range(0,len(p),2)]
def along(l,d):
    for a,b in zip(l,l[1:]):
        e=math.dist(a,b)
        if d<=e:return(a[0]+(b[0]-a[0])*d/e,a[1]+(b[1]-a[1])*d/e)
        d-=e
    return l[-1]
LL=[ln(m[k]) for k in('top','mid','bot')];N=[sum(math.dist(a,b) for a,b in zip(l,l[1:])) for l in LL]
at={1:{2:6.8,1:25.8,0:45},0:{2:10,1:38,0:66},2:{2:10,1:38,0:66}}
T=m['tx'];
for i in range(0,90,5):
    t,la,ti=int(T[i+2]),int(T[i+3]),int(T[i+4]);d=at[la][ti];p=along(LL[la],d if t==0 else N[la]-d);T[i],T[i+1]=round(p[0],3),round(p[1],3);print(t,la,ti,T[i:i+2],'wall',round(wall(*p),1))
json.dump(m,open(A+'Map/map.json','w'))
# the small map in slate and teal
s=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))[...,None];g=np.arange(n)*.25-65;X,Z=np.meshgrid(g,g)
c=np.ones((n,n,3))*[62,78,84];k=s(5.2,4.2,L);c=c*(1-k)+np.array([98,116,122])*k;k=s(1.05,.92,B);c=c*(1-.35*k)+np.array([50,120,70])*.35*k;k=s(.4,-.4,A_);c=c*(1-k)+np.array([24,122,130])*k;k=s(-.2,.4,W);c=c*(1-k)+np.array([30,38,46])*k
for t,col in((0,[34,88,150]),(1,[150,40,48])):
    x,z=m['basec'][t*2:t*2+2];r=np.hypot(X-(-65 if t==0 else 65),Z-(-65 if t==0 else 65));k=.62*s(40,37,r);c=c*(1-k)+np.array(col)*k;k=.8*np.exp(-((r-38.5)/.7)**2)[...,None];c=c*(1-k)+np.array(col)*1.5*k
im=Image.fromarray(c[::-1].clip(0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).convert('RGBA');im.putalpha(225);im.save(A+'Tex/ui_map.png')
