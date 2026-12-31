import numpy as np,cv2
from view import *
z=np.load('body2.npz');P,N,U,I=z['P'].astype(float),z['N'],z['U'],z['I'].astype(int);im=cv2.imread('../n9/yazan_p.png');n=len(P)
k=lambda y:np.array([im[min(2047,int(v*2048)),min(2047,int(u*2048))] for u,v in U])
vc=k(0)/255.;b,g,r=vc.T
_,w=np.unique(np.round(P*2e4).astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);W=w.max()+1
e=np.unique(np.sort(np.r_[w[I[:,[0,1]]],w[I[:,[1,2]]],w[I[:,[2,0]]]],1),axis=0);import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(W,W)).tocsr()
WP=np.zeros((W,3));WP[w]=P;T=w[I]
def cross(o,d):  # how many faces between o and o+d
    a,b_,c=WP[T[:,0]],WP[T[:,1]],WP[T[:,2]];e1,e2=b_-a,c-a;out=np.zeros(len(o),int)
    for i in range(0,len(o),200):
        O,D=o[i:i+200,None],d[i:i+200,None];h=np.cross(D,e2[None]);q=(e1[None]*h).sum(2);q=np.where(abs(q)<1e-14,1e-14,q);s=O-a[None];u=(s*h).sum(2)/q;x=np.cross(s,e1[None]);v=(D*x).sum(2)/q;t=(e2[None]*x).sum(2)/q;out[i:i+200]=((u>0)&(v>0)&(u+v<1)&(t>0)&(t<.96)).sum(1)
    return out
def center(y,sg):  # middle of the leg at a height
    J=np.array([[1.1,.08,.02],[.8,.1,.045],[.6,.105,.025],[.48,.11,.02],[.3,.125,.0],[.11,.14,.0]]);return np.stack([sg*np.interp(y,J[::-1,0],J[::-1,1]),y,np.interp(y,J[::-1,0],J[::-1,2])],1)
if __name__=='__main__':
    for y in(.95,.8,.65,.5,.35,.2,.1):
        for sg in(1,-1):
            m=(abs(WP[:,1]-y)<.02)&(WP[:,0]*sg>0)&(WP[:,0]*sg<.5);q=WP[m];print(y,sg,len(q),'x',np.percentile(q[:,0],[0,25,50,75,100]).round(2),'z',np.percentile(q[:,2],[0,50,100]).round(2))
    o=np.hstack([draw(P,I,tcol(U,I,im),a) for a in(0,90,180,-90)]);cv2.imwrite('/tmp/v0.jpg',o)
