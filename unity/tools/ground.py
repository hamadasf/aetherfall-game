import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates
T='/home/claude/uwt/unity/Assets/Tex/'; W=lambda a,s:G(a,s,mode='wrap')
rng=np.random.default_rng(4)
def load(n): return np.asarray(Image.open(n+'.png').convert('RGB').resize((1024,1024),1)).astype(np.float32)/255
def noise(s): a=W(rng.standard_normal((1024,1024)),s); return a/np.abs(a).max()
def tile(a,w=150):
    b=np.roll(a,(512,512),(0,1)) # b is seamless at its border, seams in its middle; hide them with the middle of a
    y,x=np.mgrid[:1024,:1024]; d=np.minimum(np.abs(x-512),np.abs(y-512)).astype(np.float32)
    e=np.minimum(np.minimum(x,1023-x),np.minimum(y,1023-y)) # keep a away from its own border
    m=np.clip((w*.55-d+noise(9)*w*.35)/14+.5,0,1)*np.clip((e-14)/40,0,1); m=G(m,1.2)[...,None]
    return a*m+b*(1-m)
def flat(a,k,s=110): # even light from edge to edge
    lo=np.stack([W(a[...,c],s) for c in range(3)],-1); return np.clip(a*(1-k+k*a.mean((0,1))/lo),0,1)
def nrm(h,k): dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; l=np.sqrt(dx*dx+dy*dy+1); return -dx/l*.5+.5, dy/l*.5+.5   # y grows upward in the picture
def hgt(a): g=a@np.array([.3,.55,.15],np.float32); return (g-W(g,40))+.6*(W(g,2)-W(g,24))+.8*(W(g,6)-W(g,40))
def save(n,*c): 
    a=np.stack(c,-1) if len(c)>1 else c[0]; Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(T+n+'.png'); print(n,a.shape)
O={}
for n,k in (('grass',.8),('dirt',.8),('rock',.7),('bed',.6),('pave',.7)): O[n]=flat(tile(load(n)),k)
save('z_grass',O['grass']);save('z_dirt',O['dirt']);save('z_stone',O['pave']);save('z_bed',O['bed']);save('z_rock',O['rock'])
a,b=nrm(hgt(O['dirt']),7);c,d=nrm(hgt(O['pave']),6);save('z_nrm',a,b,c,d)
h=hgt(O['rock']);a,b=nrm(h,6);save('z_rnrm',a,b,np.clip(h*1.6+.5,0,1))
# water: a sum of waves that closes on itself, and the light it gathers on the bed
y,x=np.mgrid[:1024,:1024]/1024*2*np.pi; H=np.zeros((1024,1024))
for i in range(130):
    k=rng.integers(-22,23,2); q=np.hypot(*k)
    if q<3: continue
    H+=np.cos(k[0]*x+k[1]*y+rng.random()*6.28)/q**1.25*(1+.6*np.cos(np.arctan2(k[1],k[0])-.6))
H/=H.std(); a,b=nrm(H,3.2)
gx=(np.roll(H,-1,1)-np.roll(H,1,1));gy=(np.roll(H,-1,0)-np.roll(H,1,0)); C=np.zeros((1024,1024)); D=230
Y,X=np.mgrid[:2048,:2048]/2; f=lambda g:map_coordinates(g,[Y,X],order=1,mode='wrap')
px=(X-f(gx)*D).astype(int)%1024;py=(Y-f(gy)*D).astype(int)%1024; np.add.at(C,(py,px),.25); C=W(C,1.3); C=np.clip((C-.75)/3.2,0,1)**.8
save('z_wave',a,b,C)
