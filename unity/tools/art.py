from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,math,json
O='/home/claude/uwt/unity/Assets/Tex/';U='/mnt/user-data/uploads/'
# his twelve spells
a=Image.open(U+'14a87983-image.png').convert('RGBA');b=Image.open(U+'fce920b5-image.png').convert('RGBA')
def cut(i,cx,cy,r,n):
    q=i.crop((cx-r,cy-r,cx+r,cy+r)).resize((144,144),Image.LANCZOS);m=Image.new('L',(576,576),0);ImageDraw.Draw(m).ellipse([2,2,573,573],fill=255);q.putalpha(m.resize((144,144),Image.LANCZOS));q.save(O+'q_'+n+'.png')
for k,n in enumerate(['petrify','purify','flame','flash','arrival','vengeance']): cut(a,[255,767,1279][k%3],[254,766][k//3],224,n)
for k,n in enumerate(['execute','smite','inspire','sprint','heal','aegis']): cut(b,[256,767,1276][k%3],[253,765][k//3],228,n)
r=Image.open('/home/claude/w/webx/a/q_regen.webp').convert('RGB');R,G,B=r.split();z=np.asarray(Image.merge('RGB',(G,R,B.point(lambda v:int(v*.75)))));Image.fromarray(z).resize((144,144),Image.LANCZOS).save(O+'q_regen.png')
# glyphs, drawn large and brought down
S=4
def new(n=128): i=Image.new('RGBA',(n*S,n*S));return i,ImageDraw.Draw(i)
def sv(i,n,z): i.resize((z,z),Image.LANCZOS).save(O+n+'.png')
P=lambda p:[(x*S,y*S) for x,y in p];W=(255,255,255,255)
def glow(i,c,k=10):
    m=i.split()[3].filter(ImageFilter.GaussianBlur(k*S/2));g=Image.new('RGBA',i.size,c+(0,));g.putalpha(m.point(lambda v:int(v*.8)));return Image.alpha_composite(g,i)
# the hexagon under the great button
i,d=new(192);c=96
def hexa(r,rot=0):return [(c+r*math.cos(math.radians(60*k+30+rot)),c+r*math.sin(math.radians(60*k+30+rot))) for k in range(6)]
g=np.zeros((192*S,192*S,4),np.uint8);yy,xx=np.mgrid[0:192*S,0:192*S]/(192*S);g[...,0]=30+50*xx;g[...,1]=70+70*(1-yy);g[...,2]=140+80*(1-yy);g[...,3]=150
m=Image.new('L',i.size,0);ImageDraw.Draw(m).polygon(P(hexa(88)),fill=255);t=Image.fromarray(g,'RGBA');t.putalpha(ImageChops.multiply(m,Image.fromarray(g[...,3])));i=Image.alpha_composite(i,t);d=ImageDraw.Draw(i)
h=hexa(88);d.line(P(h+h[:2]),fill=(150,215,255,235),width=3*S,joint='curve');h=hexa(79);d.line(P(h+h[:2]),fill=(120,190,255,110),width=int(1.4*S),joint='curve')
for k in(0,3):
    q=hexa(88);u,v=q[k],q[(k+1)%6];d.line(P([u,v]),fill=(225,245,255,255),width=5*S)
sv(i,'i_hexa',192)
A,Bc,C_,D_=(232,248,255,255),(150,210,255,255),(84,150,235,255),(190,232,255,255)
def rot(i,a):return i.rotate(a,Image.BICUBIC)
i,d=new();d.polygon(P([(64,4),(76,22),(72,80),(64,84)]),fill=C_);d.polygon(P([(64,4),(52,22),(56,80),(64,84)]),fill=A);d.polygon(P([(36,78),(64,86),(92,78),(98,88),(64,98),(30,88)]),fill=Bc);d.polygon(P([(36,78),(64,86),(64,98),(30,88)]),fill=D_);d.polygon(P([(59,97),(69,97),(68,114),(64,122),(60,114)]),fill=Bc);sv(glow(rot(i,-45),(70,150,255)),'i_aswd',128)
i,d=new();d.arc([18*S,8*S,104*S,120*S],-80,80,fill=Bc,width=9*S);d.arc([22*S,12*S,99*S,116*S],-80,80,fill=A,width=3*S);d.line(P([(69,10),(44,64),(69,118)]),fill=(200,235,255,230),width=2*S);d.line(P([(30,64),(112,64)]),fill=A,width=4*S);d.polygon(P([(126,64),(106,54),(110,64)]),fill=A);d.polygon(P([(126,64),(106,74),(110,64)]),fill=C_);d.polygon(P([(22,54),(40,62),(40,66),(22,74),(30,64)]),fill=Bc);sv(glow(rot(i,45),(70,150,255)),'i_abow',128)
i,d=new();d.polygon(P([(60,52),(68,52),(67,122),(61,122)]),fill=Bc);d.polygon(P([(60,52),(64,52),(64,122),(61,122)]),fill=A);d.arc([36*S,8*S,92*S,64*S],20,160,fill=Bc,width=7*S);d.polygon(P([(64,4),(78,24),(64,46)]),fill=C_);d.polygon(P([(64,4),(50,24),(64,46)]),fill=A);sv(glow(rot(i,-40),(70,150,255)),'i_astf',128)
# orders
def disc(bg):
    i,d=new(96);d.ellipse([3*S,3*S,93*S,93*S],fill=bg+(205,),outline=(255,255,255,70),width=2*S);return i,d
i,d=disc((94,74,30));Y=(255,222,130,255);d.line(P([(30,68),(66,32)]),fill=Y,width=7*S);d.polygon(P([(52,20),(76,44),(80,24),(72,16)]),fill=Y);d.polygon(P([(48,30),(66,48),(58,54),(42,38)]),fill=Y);sv(i,'i_cat',72)
i,d=disc((104,42,50));Y=(255,170,170,255);d.arc([28*S,30*S,72*S,72*S],-90,100,fill=Y,width=8*S);d.polygon(P([(50,18),(50,50),(24,34)]),fill=Y);sv(i,'i_crt',72)
i,d=disc((30,84,84));Y=(150,245,225,255)
for a_ in(90,210,330):
    dx,dy=math.cos(math.radians(a_)),-math.sin(math.radians(a_));ox,oy=-dy,dx;t=(48+dx*9,48+dy*9);d.polygon(P([t,(48+dx*22+ox*11,48+dy*22+oy*11),(48+dx*22-ox*11,48+dy*22-oy*11)]),fill=Y);d.line(P([(48+dx*20,48+dy*20),(48+dx*36,48+dy*36)]),fill=Y,width=7*S)
sv(i,'i_cga',72)
i,d=disc((44,84,124));Y=(190,228,255,255);d.rounded_rectangle([22*S,24*S,74*S,62*S],10*S,fill=Y);d.polygon(P([(36,58),(54,58),(38,76)]),fill=Y);K=(44,84,124,255);d.ellipse([34*S,34*S,41*S,41*S],fill=K);d.ellipse([55*S,34*S,62*S,41*S],fill=K);d.arc([36*S,34*S,60*S,56*S],20,160,fill=K,width=4*S);sv(i,'i_cch',72)
i,d=disc((40,48,84));Y=(215,225,250,255);d.ellipse([24*S,24*S,72*S,72*S],outline=Y,width=6*S);d.ellipse([40*S,40*S,56*S,56*S],fill=Y)
for x,y in((48,14),(48,82),(14,48),(82,48)):d.line(P([(x,y),(48+(x-48)*.62,48+(y-48)*.62)]),fill=Y,width=6*S)
sv(i,'i_lock',72)
i,d=new(96);d.ellipse([18*S,14*S,66*S,62*S],outline=W,width=8*S);d.line(P([(60,56),(82,80)]),fill=W,width=10*S);d.line(P([(42,28),(42,48)]),fill=W,width=6*S);d.line(P([(32,38),(52,38)]),fill=W,width=6*S);sv(i,'i_zoom',64)
i,d=new(96);d.polygon(P([(62,12),(78,26),(52,48),(78,70),(62,84),(26,48)]),fill=W);sv(i,'i_more',64)
# the stick
n=256;yy,xx=np.mgrid[0:n*2,0:n*2];r=np.hypot(xx-n+.5,yy-n+.5)/n;e=np.zeros((n*2,n*2,4));e[...,:3]=[215,235,240];al=np.where(r<.97,.10+.10*np.clip(r,0,1)**3,0);al=np.maximum(al,.42*np.exp(-((r-.955)/.012)**2));al=np.maximum(al,.16*np.exp(-((r-.60)/.010)**2));e[...,3]=al*255;i=Image.fromarray(e.astype(np.uint8),'RGBA').resize((n*2,n*2));d=ImageDraw.Draw(i,'RGBA')
q=n
for k in range(4):
    c_,s_=[(1,0),(0,1),(-1,0),(0,-1)][k];f=lambda u,v:(q+(u*c_-v*s_)*q,q+(u*s_+v*c_)*q);d.polygon([f(.74,0),f(.60,.20),f(.65,0),f(.60,-.20)],fill=(225,240,245,150))
i.resize((256,256),Image.LANCZOS).save(O+'i_joy.png')
r=np.hypot(xx-n+.5,yy-n+.5)/n;v=(yy/(2*n))[...,None];e=np.zeros((n*2,n*2,4));e[...,:3]=np.array([52,66,112])*(1-v)+np.array([98,136,196])*v;e[...,3]=np.clip((1-r)*90,0,1)*225;i=Image.fromarray(e.astype(np.uint8),'RGBA');d=ImageDraw.Draw(i,'RGBA')
d.ellipse([10,10,n*2-10,n*2-10],outline=(170,200,240,190),width=8)
for k in range(4):
    c_,s_=[(1,0),(0,1),(-1,0),(0,-1)][k];f=lambda u,v:(q+(u*c_-v*s_)*q,q+(u*s_+v*c_)*q);d.line([f(.34,.34),f(.56,.56)],fill=(170,195,235,110),width=8);d.polygon([f(.16,0),f(0,.16),f(0,0)],fill=(215,230,250,220));d.arc([q-.36*q,q-.36*q,q+.36*q,q+.36*q],k*90+18,k*90+72,fill=(170,195,235,120),width=8)
i.resize((160,160),Image.LANCZOS).save(O+'i_stick.png')
# small-map signs
i,d=new(64);d.polygon(P([(32,4),(42,18),(37,40),(27,40),(22,18)]),fill=W);d.polygon(P([(12,22),(20,28),(24,46),(40,46),(44,28),(52,22),(48,58),(16,58)]),fill=W);sv(i,'i_tw',48)
i,d=new(64);d.polygon(P([(32,4),(60,30),(46,34),(32,60),(18,34),(4,30)]),fill=W);d.polygon(P([(32,18),(40,30),(32,42),(24,30)]),fill=(0,0,0,0));sv(i,'i_core',48)
i,d=new(64);d.polygon(P([(32,8),(44,20),(60,14),(50,34),(40,36),(36,58),(28,58),(24,36),(14,34),(4,14),(20,20)]),fill=W);sv(i,'i_boss',48)
i,d=new(64);d.polygon(P([(6,18),(18,30),(32,10),(46,30),(58,18),(46,48),(32,58),(18,48)]),fill=W);sv(i,'i_beast',40)
# wings over a light, for the way home
n=512;i=Image.new('RGBA',(n,n));d=ImageDraw.Draw(i)
for sgn in(-1,1):
    for k in range(6):
        L=215-k*24;an=math.radians(-58+k*17);bx,by=256+sgn*34,262+k*13;t=(bx+sgn*math.cos(an)*L,by+math.sin(an)*L);nx,ny=-math.sin(an)*15,math.cos(an)*15;mid=(bx+sgn*math.cos(an)*L*.55,by+math.sin(an)*L*.55);d.polygon([(bx,by),(mid[0]+sgn*nx,mid[1]+ny),t,(mid[0]-sgn*nx,mid[1]-ny)],fill=(255,int(200+k*5),int(96+k*14),255));d.line([(bx,by),t],fill=(255,246,205,255),width=4)
for r_,c_ in((58,(150,90,255,255)),(46,(205,170,255,255)),(30,(255,255,255,255))):d.ellipse([256-r_,262-r_,256+r_,262+r_],fill=c_)
d.polygon([(256,318),(276,350),(256,440),(236,350)],fill=(255,214,120,255))
g=i.filter(ImageFilter.GaussianBlur(14));i=Image.alpha_composite(g,i);i.resize((256,256),Image.LANCZOS).save(O+'fx_wing.png')
# flagstones worn into the grass, tileable
N=1024;rn=np.random.RandomState(7);K=26;pt=rn.rand(K,2);yy,xx=np.mgrid[0:N,0:N]/N
def noise(f,seed):
    q=np.random.RandomState(seed).rand(f,f);im=np.tile(q,(3,3));z=np.asarray(Image.fromarray((im*65535).astype(np.uint16).astype(np.int32),'I').convert('F').resize((N*3,N*3),Image.BICUBIC));return z[N:2*N,N:2*N]/65535
n1,n2,n3,n4=noise(6,1),noise(14,2),noise(48,3),noise(128,4);wx=xx+(n2-.5)*.05+(n3-.5)*.012;wy=yy+(noise(14,5)-.5)*.05+(noise(48,6)-.5)*.012
ds=[]
for p in pt:
    dx=np.abs(wx-p[0])%1;dx=np.minimum(dx,1-dx);dy=np.abs(wy-p[1])%1;dy=np.minimum(dy,1-dy);ds.append(np.hypot(dx,dy))
ds=np.array(ds);o_=np.argsort(ds,0);f1=np.take_along_axis(ds,o_[:1],0)[0];f2=np.take_along_axis(ds,o_[1:2],0)[0];ed=f2-f1;tone=rn.rand(K)[o_[0]]
base=np.array([128,134,120.]);c=base*(.88+.2*tone[...,None])*(.86+.28*(n1*.5+n2*.3+n3*.2)[...,None]);c*=(.95+.1*n4)[...,None]
bev=np.clip((ed-.012)/.02,0,1);c*=(.9+.1*bev)[...,None];c+=(18*np.exp(-((ed-.020)/.006)**2))[...,None]
moss=np.array([82,104,54.])*(.8+.4*n3)[...,None];k=np.clip((.016-ed)/.008,0,1);k=np.maximum(k,np.clip((n1*.6+n2*.5-.62)*4,0,.8))[...,None];c=c*(1-k)+moss*k;c*=(1-.42*np.clip((.0055-ed)/.004,0,1))[...,None]
Image.fromarray(c.clip(0,255).astype(np.uint8)).save(O+'z_dirt.png')
