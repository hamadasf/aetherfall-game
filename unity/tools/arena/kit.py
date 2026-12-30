"""pictures of the arena kit: closes the painted ground at its seams and packs plants and slabs on one sheet"""
import sys; sys.argv=['x']
exec(open('/home/claude/w/tx/prep.py').read().split("O={}")[0])
from scipy.ndimage import distance_transform_edt
def big(n): return np.asarray(Image.open(f'/home/claude/w/kit/{n}.png').convert('RGB').resize((1024,1024),1)).astype(np.float32)/255
for n,o in (('pgrass','z_grass'),('pearth','z_dirt')): save(o,flat(tile(big(n),220),.92,150))
S=np.zeros((2048,2048,4),np.float32); info=[]
def piece(src,i,k):
    a=np.asarray(Image.open(f'/home/claude/w/kit/{src}.png').convert('RGBA')).astype(np.float32)/255; H,W0=a.shape[0]//2,a.shape[1]//3; c=a[i//3*H:(i//3+1)*H,i%3*W0:(i%3+1)*W0].copy()
    c[:12]=0;c[-12:]=0;c[:,:12]=0;c[:,-12:]=0; m=c[...,3]>.12; y,x=np.where(m); c=c[max(0,y.min()-4):y.max()+5,max(0,x.min()-4):x.max()+5]
    s=min(666/c.shape[1],496/c.shape[0]); w,h=int(c.shape[1]*s),int(c.shape[0]*s); q=c.copy(); q[...,:3]*=q[...,3:]
    q=np.stack([np.asarray(Image.fromarray(q[...,z]).resize((w,h),1)) for z in range(4)],-1); al=np.clip(q[...,3:],1e-4,1); q[...,:3]=np.clip(q[...,:3]/al,0,1)
    d,ix=distance_transform_edt(q[...,3]<.5,return_indices=True); q[...,:3]=q[...,:3][ix[0],ix[1]]*(q[...,3:]<.5)+q[...,:3]*(q[...,3:]>=.5)
    X=k%3*682+(682-w)//2; Y=k//3*512+(512-h)//2; cell=S[k//3*512:k//3*512+512,k%3*682:k%3*682+682]; cell[...,:3]=q[...,:3][q[...,3]>.5].mean(0); S[Y:Y+h,X:X+w]=q; info.append((round(X/2048,4),round(1-(Y+h)/2048,4),round((X+w)/2048,4),round(1-Y/2048,4),round(w/h,3)))
for i in range(6): piece('plants',i,i)
for i in range(6): piece('slabs',i,6+i)
Image.fromarray((np.clip(S,0,1)*255+.5).astype(np.uint8)).save(T+'z_kit.png'); print(info)
