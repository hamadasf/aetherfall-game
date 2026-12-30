from seg import *
y=WP[:,1];x=WP[:,0];zz=WP[:,2]
wc=np.zeros((W,3));ct=np.bincount(w,minlength=W)
for c in range(3):wc[:,c]=np.bincount(w,vc[:,c],W)/ct
B,G_,R=wc.T
armd=np.array([.42,-.55]);  # arm: beyond a slanted line
arm=(abs(x)>.17+np.clip(1.42-y,0,1)*.45)&(y>.93)&(y<1.5)
# coat below the belt
low=(y<1.17)&~arm&(y>.3);id=np.flatnonzero(low);sg=np.where(x[id]>=0,1,-1);o=center(y[id],sg);c=cross(o,WP[id]-o)
sk=np.zeros(W,bool);sk[id]=c>0;o2=center(y[id],-sg)
blue=(B>R*1.12);cream=(R>.5)&(R-B<.32)&(R-B>.02)&(y>.4)
rad=np.linalg.norm((WP[id]-o)[:,[0,2]],axis=1);sk[id]|=(blue[id]&(rad>.105)&(y[id]<.95))|((rad>.16)&(y[id]<.95))
# hair
hid=np.flatnonzero((y>1.0)&(y<1.75)&~arm&(zz<.12));o=np.stack([np.zeros(len(hid)),y[hid],np.full(len(hid),.0)],1);c=cross(o,WP[hid]-o);dark=(R<.36)&(R>=B)
hr=np.zeros(W,bool);hr[hid]=(c>0)&dark[hid];hr|=(y>1.0)&(y<1.6)&~arm&(zz<-.13)&dark
hr|=(y>1.58)&dark&((abs(x)>.115)|(zz<-.03))
def clean(m,it):
    f=m.astype(float);D=np.asarray(A.sum(1)).ravel()
    for _ in range(it):f=((A@f+2*f)/(D+2)>.5).astype(float)
    return f>0
def isl(m,mn):
    for v in(True,False):
        q=np.flatnonzero(m==v);S=A[q][:,q];nc,l=connected_components(S);s=np.bincount(l,minlength=nc);bad=s[l]<mn;touch=np.asarray((A[q][:,np.flatnonzero(m!=v)]).sum(1)).ravel()>0;tc=np.bincount(l,touch,nc)>0;m[q[bad&tc[l]]]=not v
    return m
sk=isl(clean(sk,2),60);hr=isl(clean(hr,4),120);hr&=~sk
seed=(hr&(B>R*.97)&(y<1.6)&(y>1.2)&(abs(x)>.05));seed|=hr&(abs(x)>.09)&(y>1.36)&(y<1.53)&(zz>-.115)
hr&=~seed;hr=isl(hr,45)
if __name__=='__main__':
    np.savez('parts.npz',sk=sk,hr=hr,arm=arm);C=tcol(U,I,im)*.35+60;f=T
    def col(m,c):
        q=m[f].sum(1)>=2;C[q]=C[q]*.4+np.array(c)*.6
    col(sk,(255,120,40));col(hr,(60,60,255));col(arm,(60,220,60));print(sk.sum(),hr.sum(),arm.sum())
    cv2.imwrite('/tmp/v1.jpg',np.vstack([np.hstack([draw(P,I,C,a,W=420,H=700,z=350) for a in(0,45,90,135,180)]),np.hstack([draw(P,I[~(sk[f].sum(1)>=2)&~(hr[f].sum(1)>=2)],C[~(sk[f].sum(1)>=2)&~(hr[f].sum(1)>=2)],a,W=420,H=700,z=350) for a in(0,45,90,135,180)])]))
