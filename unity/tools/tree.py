# the sheet of the trees (two sprays of leaves, a dense mat, bark), the crown of the black sun and the frost on the ground: all drawn here
import numpy as np,math,random
from PIL import Image,ImageDraw,ImageFilter
O='/home/claude/uwt/unity/Assets/Tex/';random.seed(5);np.random.seed(5);N=512;S=3
def leaf(d,x,y,a,l,w,c):
    ca,sa=math.cos(a),math.sin(a);L=[];R=[]
    for i in range(9):
        t=i/8;h=w*math.sin(math.pi*t**.75)*(1-.15*t);b=math.sin(t*math.pi)*l*.06
        L.append((x+ca*t*l-sa*(h+b),y+sa*t*l+ca*(h+b)));R.append((x+ca*t*l-sa*(-h+b),y+sa*t*l+ca*(-h+b)))
    m=[((p[0]+q[0])/2,(p[1]+q[1])/2) for p,q in zip(L,R)];k=lambda f:tuple(int(max(0,min(255,v*f))) for v in c)+(255,)
    d.polygon(L+R[::-1],fill=k(.62));d.polygon(L+m[::-1],fill=k(1.0));d.polygon(m+R[::-1],fill=k(.8));d.line(m,fill=k(1.28),width=max(1,int(w*.13)))
DK,MD,LT,HI=(38,74,24),(74,126,30),(122,172,40),(186,214,72)
mix=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def ramp(t): t=max(0,min(1,t));return mix(DK,MD,t/.4) if t<.4 else mix(MD,LT,(t-.4)/.35) if t<.75 else mix(LT,HI,(t-.75)/.25)
def spray(n,seed,edge):
    random.seed(seed);i=Image.new('RGBA',(N*S,N*S),(60,100,28,0));d=ImageDraw.Draw(i);c=N*S/2
    for k in range(n):
        t=k/n;r=(1-t)**.62*edge*N*S*.5*random.uniform(.55,1);a=random.uniform(0,2*math.pi);x,y=c+math.cos(a)*r,c+math.sin(a)*r*.92
        out=a+random.uniform(-.7,.7);l=N*S*random.uniform(.15,.21);up=(c-y)/(N*S*.5)
        leaf(d,x-math.cos(out)*l*.45,y-math.sin(out)*l*.45,out,l,l*.27,ramp(.12+.62*t+.22*up+random.uniform(-.1,.1)))
    return i.resize((N,N),Image.LANCZOS)
def mat():
    random.seed(9);i=Image.new('RGBA',(N*S,N*S),DK+(255,));d=ImageDraw.Draw(i)
    for k in range(520):
        t=k/520;x,y=random.uniform(0,N*S),random.uniform(0,N*S);a=random.uniform(0,6.28);l=N*S*random.uniform(.11,.16);c=ramp(.05+.5*t+random.uniform(-.1,.12))
        for ox in(-N*S,0,N*S):
            for oy in(-N*S,0,N*S):
                if -l<x+ox<N*S+l and -l<y+oy<N*S+l: leaf(d,x+ox,y+oy,a,l,l*.27,c)
    return i.resize((N,N),Image.LANCZOS)
def bark():
    y,x=np.mgrid[0:N,0:N]/N;v=np.zeros((N,N))
    for f,a in((5,1),(11,.6),(23,.35)):
        p=np.random.rand(4)*6.28;v+=a*np.abs(np.sin(2*math.pi*f*x/2+p[0]+1.3*np.sin(2*math.pi*y*2+p[1])+.6*np.sin(2*math.pi*(y*5+x)+p[2])))
    v/=v.max();c=np.array([66,44,30])*(1-v[...,None])+np.array([146,118,88])*v[...,None];c[...,1]+=14*np.clip(1-y,0,1)*(np.sin(9*x+4*y)>0.4);a=np.full((N,N,1),255);return Image.fromarray(np.clip(np.concatenate([c,a],2),0,255).astype(np.uint8),'RGBA')
z=Image.new('RGBA',(1024,1024),(60,100,28,0));z.paste(spray(150,3,.8),(0,0));z.paste(spray(120,8,.76),(N,0));z.paste(mat(),(0,N));z.paste(bark(),(N,N))
# colour runs on under the clear parts, so the edges stay green
a=np.asarray(z).copy();m=a[...,3]<8;a[m,:3]=(66,112,30);Image.fromarray(a).save(O+'z_tree.png')
# the crown: rays of uneven length round a clear middle (white, the tint gives the colour)
n=256;y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1;r=np.hypot(x,y);t=np.arctan2(y,x);ray=np.zeros((n,n))
for f,p,w in((7,.4,1),(13,2.1,.7),(29,1,.5),(47,3,.3)): ray+=w*(.5+.5*np.sin(f*t+p+3*r))
ray=(ray/ray.max())**1.6;b=.46;al=np.exp(-((r-b)/.028)**2)*.95+np.where(r>b,np.exp(-(r-b)/(.07+.2*ray)),np.exp(-(b-r)/.035))*.75;al*=np.clip((1-r)/.18,0,1);al=np.clip(al,0,1);Image.fromarray(np.dstack([np.full((n,n,3),255),al*255]).astype(np.uint8),'RGBA').save(O+'fx_corona.png')
# the frost: branching needles from the middle, brighter near it
n=512;i=Image.new('L',(n*2,n*2),0);d=ImageDraw.Draw(i);random.seed(4)
def br(x,y,a,l,w,dp):
    if dp==0 or l<10:return
    X,Y=x+math.cos(a)*l,y+math.sin(a)*l;d.line([(x,y),(X,Y)],fill=int(110+130*min(1,w/9)),width=max(1,int(w)))
    for k in range(1,5):
        q=k/5
        for s in(-1,1):
            if random.random()<.85:br(x+(X-x)*q,y+(Y-y)*q,a+s*random.uniform(.75,1.1),l*(.42-.05*k)*random.uniform(.7,1.2),w*.5,dp-1)
for k in range(11):br(n,n,k*2*math.pi/11+random.uniform(-.2,.2),n*random.uniform(.68,.93),9,4)
q=np.asarray(i.filter(ImageFilter.GaussianBlur(1.2)).resize((n,n),Image.LANCZOS)).astype(float)/255;g=np.asarray(i.filter(ImageFilter.GaussianBlur(16)).resize((n,n))).astype(float)/255;y,x=(np.mgrid[0:n,0:n]+.5)/n*2-1;r=np.hypot(x,y)
al=np.clip(q*.9+g*.9+.16*np.clip(1-r*1.1,0,1),0,1)*np.clip((1-r)/.12,0,1);Image.fromarray(np.dstack([np.full((n,n,3),255),al*255]).astype(np.uint8),'RGBA').save(O+'fx_frost.png')
