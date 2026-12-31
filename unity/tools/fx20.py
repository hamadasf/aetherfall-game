# the dial of a clock, a rose window of petals, a playing card: the pictures behind ORRIN, ELOWYN, FAELA and MARLOW
import numpy as np,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
O='/home/claude/uwt/unity/Assets/Tex/'
def out(i,z,n,blur,k):
    a=np.asarray(i.resize(z,Image.LANCZOS)).astype(float)/255;g=np.asarray(i.filter(ImageFilter.GaussianBlur(blur)).resize(z)).astype(float)/255;al=np.clip(a+g*k,0,1)
    h,w=al.shape;y,x=(np.mgrid[0:h,0:w]+.5)/[[[h]],[[w]]];e=np.clip(np.minimum(np.minimum(x,1-x)*w,np.minimum(y,1-y)*h)/6,0,1);Image.fromarray(np.dstack([np.full((h,w,3),255),al*e*255]).astype(np.uint8),'RGBA').save(O+n+'.png')
S=1024;c=S/2
def P(r,a): return (c+math.sin(a)*r,c-math.cos(a)*r)
# ---- the dial: rims, sixty ticks, twelve numerals of bars, a wheel of teeth in the middle
i=Image.new('L',(S,S),0);d=ImageDraw.Draw(i)
for r,w,v in((490,9,255),(468,3,170),(346,4,200),(330,2,120),(196,5,230),(60,6,255)): d.ellipse([c-r,c-r,c+r,c+r],outline=v,width=w)
for k in range(60):
    a=k*math.pi/30;b=k%5==0;d.line([P(464,a),P(436 if b else 452,a)],fill=255 if b else 150,width=9 if b else 4)
ROM=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
for k,t in enumerate(ROM):
    a=k*math.pi/6;g=Image.new('L',(220,120),0);q=ImageDraw.Draw(g);W={'I':16,'V':34,'X':36};tot=sum(W[z] for z in t);x=110-tot/2
    for z in t:
        w=W[z];y0,y1=24,96
        if z=='I': q.line([(x+w/2,y0),(x+w/2,y1)],fill=255,width=8)
        elif z=='V': q.line([(x+4,y0),(x+w/2,y1)],fill=255,width=9);q.line([(x+w-4,y0),(x+w/2,y1)],fill=255,width=5)
        else: q.line([(x+4,y0),(x+w-4,y1)],fill=255,width=9);q.line([(x+w-4,y0),(x+4,y1)],fill=255,width=5)
        x+=w
    q.line([(110-tot/2,y0),(110+tot/2,y0)],fill=230,width=4);q.line([(110-tot/2,y1),(110+tot/2,y1)],fill=230,width=4)
    g=g.rotate(-k*30,expand=True,resample=Image.BICUBIC);x,y=P(392,a);z=Image.new('L',(S,S),0);z.paste(g,(int(x-g.width/2),int(y-g.height/2)));i=ImageChops.lighter(i,z)
d=ImageDraw.Draw(i);T=24;pts=[]
for k in range(T):
    for u,r in((-.32,268),(-.2,306),(.2,306),(.32,268)): pts.append(P(r,(k+u)*2*math.pi/T))
d.line(pts+pts[:1],fill=235,width=6,joint='curve')
for k in range(6):
    a=k*math.pi/3;d.line([P(64,a),P(192,a)],fill=190,width=9)
    for e in(-1,1): d.line([P(196,a+e*.2),P(262,a+e*.12)],fill=130,width=4)
out(i,(512,512),'fx_dial',12,.6)
# ---- the bloom: three rings of petals seen from above, veins, a bright heart
i=Image.new('L',(S,S),0)
def petal(a,r0,l,w,v):
    q=Image.new('L',(S,S),0);d=ImageDraw.Draw(q);L=[];R=[]
    for k in range(25):
        t=k/24;r=r0+l*t;h=w*(math.sin(math.pi*t**.72))**.8*(1-.0*t);L.append((r,h));R.append((r,-h))
    f=lambda p:(c+math.sin(a)*p[0]+math.cos(a)*p[1],c-math.cos(a)*p[0]+math.sin(a)*p[1])
    d.polygon([f(p) for p in L+R[::-1]],fill=int(v*.38));d.line([f(p) for p in L],fill=v,width=7);d.line([f(p) for p in R],fill=v,width=7)
    for e in(-.5,-.22,0,.22,.5): d.line([f((r0+l*t,w*e*math.sin(math.pi*t**.72))) for t in(.1,.3,.5,.7,.84)],fill=int(v*.6),width=3)
    return q
for n,r0,l,w,v,o in((8,150,345,112,200,0),(8,90,280,92,230,.5),(6,40,190,70,255,.25)):
    ring=Image.new('L',(S,S),0)
    for k in range(n): ring=ImageChops.lighter(ring,petal((k+o)*2*math.pi/n,r0,l,w,v))
    i=ImageChops.lighter(ImageChops.multiply(i,Image.eval(ring,lambda z:255-min(255,z)//2)),ring)
d=ImageDraw.Draw(i);d.ellipse([c-46,c-46,c+46,c+46],fill=255)
for k in range(16): a=k*math.pi/8;x,y=P(74,a);d.ellipse([x-8,y-8,x+8,y+8],fill=255);d.line([P(46,a),(x,y)],fill=200,width=4)
out(i,(512,512),'fx_bloom',12,.5)
# ---- the card: dark green, gold frame, a gold spade that burns
W,H=512,512;o=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(o);x0,x1,y0,y1=92,420,16,496
d.rounded_rectangle([x0,y0,x1,y1],34,fill=(255,214,96,255));d.rounded_rectangle([x0+14,y0+14,x1-14,y1-14],24,fill=(10,46,34,255));d.rounded_rectangle([x0+28,y0+28,x1-28,y1-28],16,outline=(240,190,80,255),width=4)
def spade(x,y,s,f): d.polygon([(x,y-s),(x+s*.9,y+s*.25),(x-s*.9,y+s*.25)],fill=f);d.ellipse([x-s*.95,y-s*.18,x-s*.02,y+s*.72],fill=f);d.ellipse([x+s*.02,y-s*.18,x+s*.95,y+s*.72],fill=f);d.polygon([(x,y+s*.1),(x+s*.36,y+s*1.05),(x-s*.36,y+s*1.05)],fill=f)
spade(256,246,96,(255,226,120,255));spade(256,250,54,(140,255,120,255));spade(x0+58,y0+62,20,(255,214,96,255));spade(x1-58,y1-70,20,(255,214,96,255));o.resize((256,256),Image.LANCZOS).save(O+'fx_card.png')
q=Image.new('RGB',(1560,520),(20,26,44))
for k,n in enumerate(('fx_dial','fx_bloom','fx_card')): z=Image.open(O+n+'.png').resize((512,512));q.paste(z,(k*520,4),z)
q.save('/tmp/f20.jpg')
