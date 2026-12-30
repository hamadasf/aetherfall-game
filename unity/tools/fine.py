# the fine work of the heavy body, kept as relief on the light one; metal, enamel, cloth and skin told apart
import sys,json,base64,numpy as np
from PIL import Image,ImageFilter
import cv2
sys.path.insert(0,'/home/claude/w/n9')
T='/home/claude/uwt/unity/Assets/Tex/';b=lambda s,t:np.frombuffer(base64.b64decode(s),dtype=t)
def run(id):
    r=json.load(open(f'/tmp/hx_{id}.json'));P=b(r['pos'],'<f4').reshape(-1,3);N=b(r['nor'],'<f4').reshape(-1,3);U=b(r['uv'],'<f4').reshape(-1,2);I=b(r['idx'],'<u4').reshape(-1,3)
    z=np.load(f'/home/claude/w/n9/{id}_uv.npz');S=z['tn'].shape[0];H=z['tn'];have=z['have'].copy();o=np.zeros((S,S,3),np.float32);o[...,2]=1;got=np.zeros((S,S),bool);hh=json.load(open('/home/claude/w/rig.json'))[id]['h']/1.936;TP=(z['tp']+np.array([0,.968,0],np.float32))*hh;fit=np.zeros((S,S),bool);miss=np.zeros((S,S),bool);mp=np.zeros((S,S,3),np.float32);mn=np.zeros((S,S,3),np.float32)
    for t in I:
        u=U[t]*S-.5;x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int);x0,y0=max(x0,0),max(y0,0);x1,y1=min(x1,S-1),min(y1,S-1)
        if x1<x0 or y1<y0:continue
        d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a=((u[1,1]-u[2,1])*(X-u[2,0])+(u[2,0]-u[1,0])*(Y-u[2,1]))/d;c=((u[2,1]-u[0,1])*(X-u[2,0])+(u[0,0]-u[2,0])*(Y-u[2,1]))/d;w=np.stack([a,c,1-a-c],2);m0=(w>-.02).all(2);p0=w@P[t];g0=have[Y,X]&(np.linalg.norm(TP[Y,X]-p0,axis=2)<.05);k=m0&g0;fit[Y[k],X[k]]=True;k=m0&~g0;miss[Y[k],X[k]]=True;mp[Y[k],X[k]]=p0[k];mn[Y[k],X[k]]=(w@N[t])[k];m=(w>-.04).all(2)&g0
        if not m.any():continue
        w=w[m];n=w@N[t];n/=np.linalg.norm(n,axis=1,keepdims=True);e1,e2=P[t[1]]-P[t[0]],P[t[2]]-P[t[0]];q1,q2=U[t[1]]-U[t[0]],U[t[2]]-U[t[0]];D=q1[0]*q2[1]-q2[0]*q1[1]
        if abs(D)<1e-14:continue
        tg=(e1*q2[1]-e2*q1[1])/D;bt=(e2*q1[0]-e1*q2[0])/D;L=max(np.linalg.norm(tg),np.linalg.norm(bt));tg,bt=tg/L,bt/L
        A=tg-n*(n@tg)[:,None];B=bt-n*(n@bt)[:,None];h=H[Y[m],X[m]];AA=(A*A).sum(1);BB=(B*B).sum(1);AB=(A*B).sum(1);ha=(h*A).sum(1);hb=(h*B).sum(1);dt=np.maximum(AA*BB-AB*AB,1e-6)
        v=np.stack([(ha*BB-hb*AB)/dt,-(hb*AA-ha*AB)/dt,np.maximum((h*n).sum(1),.12)],1);v[:,:2]=np.clip(v[:,:2],-1.4,1.4);v/=np.linalg.norm(v,axis=1,keepdims=True);o[Y[m],X[m]]=v;got[Y[m],X[m]]=True
    im=Image.open(f'/home/claude/w/n9/{id}_p.png').convert('RGB');im=np.asarray(im).copy();miss&=~fit
    from scipy.spatial import cKDTree
    q=np.flatnonzero(have.ravel());q=q[::3];tr=cKDTree(np.c_[TP.reshape(-1,3)[q],z['tn'].reshape(-1,3)[q]*.05]);e=np.flatnonzero(miss.ravel());_,nn=tr.query(np.c_[mp.reshape(-1,3)[e],mn.reshape(-1,3)[e]*.05],k=4);im.reshape(-1,3)[e]=im.reshape(-1,3)[q[nn]].mean(1);print('filled',len(e))
    im=Image.fromarray(im);im.save(T+id+'_d.png')
    # a little of the painted grain on top: weave, pores, hair
    l=np.asarray(im.convert('L')).astype(np.float32)/255;g=cv2.GaussianBlur(l,(0,0),.8)-cv2.GaussianBlur(l,(0,0),3);gx=np.roll(g,-1,1)-np.roll(g,1,1);gy=np.roll(g,-1,0)-np.roll(g,1,0);o[...,0]-=gx*1.6;o[...,1]+=gy*1.6
    o[~got]=np.where(got.any(),np.array([0,0,1],np.float32),0);o=cv2.GaussianBlur(o,(0,0),.7);o=cv2.resize(o,(1024,1024),interpolation=cv2.INTER_AREA);o/=np.linalg.norm(o,axis=2,keepdims=True);Image.fromarray(((o*.5+.5)*255).astype(np.uint8)).save(T+id+'_n.png')
    M=np.asarray(Image.open(T+id+'_m.png').convert('RGBA').resize((1024,1024),Image.LANCZOS)).astype(np.float32).copy();a=np.asarray(im.resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255;mx=a.max(2);mn=a.min(2);s=(mx-mn)/np.maximum(mx,1e-4);R,G,B=a[...,0],a[...,1],a[...,2];ss=lambda p,q,x:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1));bl=lambda q:cv2.GaussianBlur(q.astype(np.float32),(0,0),1.6)
    q=(R-G)/np.maximum(G-B,.01);gold=bl(ss(.008,.04,R-G)*ss(.04,.11,G-B)*(ss(.19,.29,s) if id=='layal' else ss(.24,.4,s))*ss(.16,.3,mx)*(1-(ss(1.45,1.95,q) if id=='layal' else ss(.85,1.3,q))));M[...,0]=M[...,0]*0+gold*225;M[...,3]=70+gold*100
    if id=='borgan':st=bl(ss(.03,.1,B-R)*ss(.0,.03,B-G)*ss(.25,.4,mx)*(1-ss(.5,.62,s))*ss(.1,.17,s));M[...,0]=np.maximum(M[...,0],st*205);M[...,3]=np.maximum(M[...,3],70+st*115)
    if id=='aylin':
        en=bl(ss(.5,.65,mx)*(1-ss(.3,.4,s))*ss(.03,.08,R-B));M[...,3]=np.maximum(M[...,3],70+en*115);le=bl(ss(.02,.06,B-R)*(1-ss(.2,.3,mx)));M[...,3]=np.maximum(M[...,3],70+le*70)
    if id=='layal':
        hr=bl((1-ss(.14,.26,mx))*(1-ss(.05,.1,mx-mn)));M[...,3]=np.maximum(M[...,3],70+hr*62);cl=bl(ss(.0,.03,B-R)*(1-ss(.3,.4,mx)));M[...,3]=np.maximum(M[...,3],70+cl*40)
    if id=='nyra':
        hr=bl((1-ss(.12,.24,mx))*(1-ss(.03,.07,mx-mn)));M[...,3]=np.maximum(M[...,3],70+hr*80);vl=bl(ss(.05,.12,B-G)*ss(.02,.07,R-G)*(1-ss(.35,.5,mx)));M[...,3]=M[...,3]*(1-vl*.5);jm=bl(ss(.35,.5,B-G)*ss(.5,.65,B));M[...,3]=np.maximum(M[...,3],jm*225)
    gem=bl(ss(.25,.4,s)*ss(.45,.6,mx)*(ss(.15,.3,G-R) if id in('aylin','layal') else ss(.4,.55,B-R)));M[...,3]=np.maximum(M[...,3],gem*225);M[...,2]=0;Image.fromarray(np.clip(M,0,255).astype(np.uint8),'RGBA').save(T+id+'_m.png')
    import skin;skin.run(id);print(id,'relief on',round(float(got.mean()),2),'metal',round(float((M[...,0]>110).mean()),2))
for i in sys.argv[1:]:run(i)
