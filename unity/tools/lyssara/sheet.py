import sys;sys.path[:0]=['/home/claude/uwt/unity/tools/moves','/home/claude/w/n19']
import numpy as np,cv2;from lys import *;from view import *
from gi import acc
import io
r=Sniper('/home/claude/w/n19/layal0.glb');z=np.load('/home/claude/w/n19/rigd.npz')
im=cv2.imread('/home/claude/w/n9/layal_p.png');iw=cv2.imread('/home/claude/w/n19/rifle_d.png')
j,B_=r.j,r.B;p=j['meshes'][0]['primitives'][0]['attributes'];q=j['meshes'][1]['primitives'][0];A=lambda i:acc(j,B_,i)
V=A(p['POSITION']).astype(float);UV=A(p['TEXCOORD_0']);Jt=A(p['JOINTS_0']).astype(int);Wt=A(p['WEIGHTS_0']).astype(float);I=A(j['meshes'][0]['primitives'][0]['indices']).reshape(-1,3).astype(int);names=[j['nodes'][i]['name'] for i in j['skins'][0]['joints']]
wv,wu,wi=A(q['attributes']['POSITION']).astype(float),A(q['attributes']['TEXCOORD_0']),A(q['indices']).reshape(-1,3).astype(int)
COL=np.r_[tcol(UV,I,im),tcol(wu,wi,iw)];IA=np.r_[I,wi+len(V)]
def skin(G,P):
    G=dict(G);P=dict(P)
    for k in names:
        if k not in G:a=r.par[k];G[k]=G[a];P[k]=P[a]+G[a]@r.T[k]
    M=np.stack([np.c_[G[k],P[k]-G[k]@r.rest(k)] for k in names]);X=np.einsum('ni,nijk,nk->nj',Wt,M[Jt],np.c_[V,np.ones(len(V))]);return np.r_[X,(G['wpR']@RG@wv.T).T+P['wpR']]
def pic(G,P,yaw,pitch=10,W=330,H=430,z=205,at=(0,.93,0)):return draw(skin(G,P),IA,COL,yaw,pitch,W=W,H=H,z=z,at=at)
if __name__=='__main__':
    F=all_(r);rows=[]
    for spec in sys.argv[2:]:
        n,ts,yaw=spec.split(':');fr=F[n];row=[]
        for t in ts.split(','):
            f=min(fr,key=lambda a:abs(a[0]-float(t)));m=pic(f[1],f[2],float(yaw));cv2.putText(m,f'{n} {f[0]:.2f}',(6,18),0,.5,(0,255,255),1);row.append(m)
        rows.append(np.hstack(row))
    w=max(a.shape[1] for a in rows);cv2.imwrite(sys.argv[1],np.vstack([np.pad(a,((0,0),(0,w-a.shape[1]),(0,0))) for a in rows]))
