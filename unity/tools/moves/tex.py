import numpy as np
from PIL import Image, ImageDraw, ImageFilter
T='/home/claude/uwt/unity/Assets/Tex/'; rng=np.random.default_rng(5)
def bz(p,n=30):
    p=np.array(p,float); t=np.linspace(0,1,n)[:,None]
    while False: pass
    q=[p[i][None]*np.ones((n,1)) for i in range(len(p))]
    while len(q)>1: q=[q[i]*(1-t)+q[i+1]*t for i in range(len(q)-1)]
    return q[0]
def noise(S,f,o=4):
    a=np.zeros((S,S))
    for k in range(o):
        g=rng.random((f*2**k+1,)*2); a+=np.asarray(Image.fromarray((g*255).astype('u1')).resize((S,S),3),float)/255/2**k
    a-=a.min(); return a/a.max()
def poly(S,P,ss=3):
    im=Image.new('L',(S*ss,S*ss)); ImageDraw.Draw(im).polygon([tuple(p*S*ss) for p in P],fill=255); return np.asarray(im.resize((S,S),1),float)/255
def line(S,P,w,ss=3):
    im=Image.new('L',(S*ss,S*ss)); d=ImageDraw.Draw(im); P=[tuple(p*S*ss) for p in P]; n=len(P)
    for i in range(n-1):
        r=max(1,w*S*ss*(1-.75*i/n)); d.line([P[i],P[i+1]],fill=255,width=int(r)); d.ellipse([P[i][0]-r/2,P[i][1]-r/2,P[i][0]+r/2,P[i][1]+r/2],fill=255)
    return np.asarray(im.resize((S,S),1),float)/255
def blur(a,r): return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(r)),float)/255
def save(n,rgb,a): Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255).astype('u1'),'RGBA').save(T+n+'.png'); print(n)
def wing(S,tips,root,edge):
    # skin stretched between finger bones, its trailing edge scalloped
    P=[np.array(root)]+[np.array(edge[0])]; out=[np.array(root)]; fr=bz([root,edge[0],tips[0]]); out+=list(fr)
    for a,b in zip(tips,tips[1:]): m=(np.array(a)+b)/2; c=m+(np.array(root)-m)*.42; out+=list(bz([a,c,b],16))
    out.append(np.array(root)); sk=poly(S,out); bones=np.zeros((S,S)); el=np.array(edge[0])
    for t in tips: bones=np.maximum(bones,line(S,bz([root,el*.55+np.array(t)*.3+np.array(root)*.15,t]),.017))
    return sk,bones,line(S,fr,.03)
S=512
sk,bo,ed=wing(S,[(.98,.2),(.9,.55),(.66,.8),(.36,.9),(.06,.84)],(.03,.5),[(.4,.02)]); n=noise(S,6); y,x=np.mgrid[0:S,0:S]/S
sh=.35+.65*n; c=np.dstack([.05+.34*sh*x**.8,.012+.02*sh,.035+.05*sh]); c=c*(1-bo[...,None]*.7)+np.array([.03,.0,.02])*bo[...,None]*.7+np.array([.5,.03,.05])*(np.clip(blur(sk,1)-blur(sk,7),0,1)*1.2)[...,None]; save('fx_batw',c,np.maximum(sk*(.88+.12*n),np.maximum(bo,ed)*(blur(sk,2)>.02)))
# the wings that open over him: mist with a burning edge, my own shape - four feathers of shadow and a crown
S=768; y,x=np.mgrid[0:S,0:S]/S
def pair(f):
    a=f; return np.maximum(a,a[:,::-1])
sk1,b1,e1=wing(S,[(.99,.06),(.97,.36),(.86,.56),(.72,.7),(.58,.78)],(.5,.66),[(.7,.2)]); sk2,b2,e2=wing(S,[(.86,.72),(.78,.86),(.64,.93),(.54,.9)],(.5,.68),[(.72,.62)])
crown=np.zeros((S,S))
for k,(dx,h,w) in enumerate([(0,.3,.028),(.055,.38,.024),(.1,.46,.02)]): crown=np.maximum(crown,poly(S,np.array([(.5+dx-w,.62),(.5+dx*1.55,h),(.5+dx+w,.62)])))
body=np.exp(-(((x-.5)/.085)**2+((y-.72)/.17)**2)); m=np.maximum(pair(np.maximum(sk1,sk2)),np.maximum(pair(crown),np.clip(body*1.5,0,1))); n=noise(S,5,5); mm=np.clip(blur(m,5)*1.15-(1-n)*.35,0,1)
save('fx_shade',np.dstack([.05+.05*n,.0+.01*n,.09+.12*n]),mm*1.25*np.clip(1.15-(y-.75)*3,0,1))
eg=np.clip(blur(m,2)-blur(m,9)*.9,0,1)*2.2+pair(np.maximum(np.maximum(b1,e1),b2))*.55+blur(pair(crown),7)*.55; eg=np.clip(eg*(.35+.95*n)-.12,0,1)**1.35; save('fx_shadeE',np.ones((S,S,3)),blur(eg,1.2)+blur(eg,8)*.14)
# tail of an orb: hot at the head (u=0), smoke behind
W,H=256,64; v,u=np.mgrid[0:H,0:W]; u=u/W; v=np.abs(v/H-.5)*2; n=np.asarray(Image.fromarray((noise(256,8)*255).astype('u1')).resize((W,H)),float)/255
wd=(1-u)**.55; a=np.clip(1-(v/np.maximum(wd,.02))**1.6,0,1)*np.clip(1.2-u*(.8+.6*n),0,1); hot=np.clip(1-u*2.3,0,1)[...,None]; save('fx_tail',np.array([.09,.03,.15])*(1-hot)+np.array([.78,.3,1.3])*hot,a*(.55+.45*hot[...,0]))
# ring of a blow: broken circle, ticks, thin inner line
S=512; y,x=(np.mgrid[0:S,0:S]-S/2+.5)/(S/2); r=np.hypot(x,y); an=np.arctan2(y,x); g=lambda c,w: np.exp(-((r-c)/w)**2)
seg=(np.cos(an*4+.4)>-.72).astype(float); seg=blur(seg,2); a=g(.8,.022)*seg+.55*g(.72,.008)+.7*g(.89,.012)*(np.cos(an*12)>.55)+.22*g(.76,.09); save('fx_hit',np.ones((S,S,3)),np.clip(a,0,1)*(r<.98))
# the disc of the tide: waves that roll outward, currents, an anchor star
S=1024; y,x=(np.mgrid[0:S,0:S]-S/2+.5)/(S/2); r=np.hypot(x,y); an=np.arctan2(y,x); n=noise(S,7,5); a=np.zeros((S,S))
for k in range(9):
    ph=an*9/ (2*np.pi)*1.0; w=(np.sin(an*9+k*.7-r*11)); 
rw=.86+.045*np.abs(np.sin(an*9)); a+=1.1*np.exp(-((r-rw)/.013)**2)+.5*np.exp(-((r-.95)/.012)**2)+.55*np.exp(-np.clip((rw-r)/.12,0,9)**1.2)*(r<rw)
sp=np.sin(an*6-np.log(r+.05)*5.2); a+=.85*np.exp(-((1-np.abs(sp))/.07)**2)*(r<.8)*(r>.3)*(.3+.9*n)*np.clip((r-.25)*4,0,1)
a+=.7*np.exp(-((r-.3)/.01)**2)+.35*np.exp(-((r-.27)/.006)**2); star=np.abs(np.cos(an*2))**22*np.clip(1-r/.62,0,1)+np.abs(np.sin(an*2))**30*np.clip(1-r/.42,0,1)*.8; a+=star*.9+.16*(r<.86)*(.4+n)
save('fx_tide',np.ones((S,S,3)),np.clip(a,0,1)*np.clip((.99-r)*40,0,1))
Image.new('RGBA',(8,8),(255,)*4).save(T+'fx_white.png')
o=Image.new('RGB',(1536,768),(80,120,60))
for i,(f,z) in enumerate([('fx_batw',384),('fx_shade',384),('fx_shadeE',384),('fx_tail',384),('fx_hit',384),('fx_tide',384)]): im=Image.open(T+f+'.png').resize((z,z if f!='fx_tail' else 96)); o.paste(im,(i%4*384,i//4*384),im)
o.save('/tmp/tx.jpg')

for f in('fx_shade','fx_shadeE','fx_tide'): i=Image.open(T+f+'.png'); i.resize((512,512),1).save(T+f+'.png')
