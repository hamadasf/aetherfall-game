from seg import *
y=WP[:,1];x=WP[:,0];zz=WP[:,2]
wc=np.zeros((W,3));ct=np.bincount(w,minlength=W)
for c in range(3):wc[:,c]=np.bincount(w,vc[:,c],W)/ct
B,G_,R=wc.T
ax_=abs(x)
arm=(ax_>.185+np.clip(1.38-y,0,1)*.42)&(y>.78)&(y<1.5)&((y>1.0)|(ax_>.33))
low=(y<1.12)&~arm&(y>.27);id=np.flatnonzero(low);sg=np.where(x[id]>=0,1,-1);o=center(y[id],sg);c=cross(o,WP[id]-o)
sk=np.zeros(W,bool);d=WP[id]-o;rad=np.linalg.norm(d[:,[0,2]],axis=1);sk[id]=(c>0)&(rad>.06)
teal=(G_>R*1.05)&(G_>.12);sk[id]|=(teal[id]&(rad>.09)&(y[id]<1.05));sk[id]|=(np.abs(x[id])>.205)&(y[id]<1.0);sk[id]|=(zz[id]<-.125)&(y[id]<.95);sk[id]|=(y[id]<.7)&(zz[id]<-.1)
fr=np.zeros(W,bool);fr[id]=(zz[id]>.12)&(np.abs(x[id])<.13);sk&=~fr
sk&=~((y<.42)&(np.hypot(ax_-.13,zz-.0)<.095))
def clean(m,it):
    f=m.astype(float);D=np.asarray(A.sum(1)).ravel()
    for _ in range(it):f=((A@f+2*f)/(D+2)>.5).astype(float)
    return f>0
def isl(m,mn):
    for v in(True,False):
        q=np.flatnonzero(m==v);S=A[q][:,q];nc,l=connected_components(S);s=np.bincount(l,minlength=nc);bad=s[l]<mn;touch=np.asarray((A[q][:,np.flatnonzero(m!=v)]).sum(1)).ravel()>0;tc=np.bincount(l,touch,nc)>0;m[q[bad&tc[l]]]=not v
    return m
sk=isl(clean(sk,3),80)
# the two horns of the cap, beyond the crown
hr=(y>1.52)&(((ax_>.165)&(y>1.7))|((ax_>.2)&(y>1.5)))&(zz<.03)
hr=isl(hr,60)
if __name__=='__main__':
    nc_,lab=connected_components(A);print('pieces',nc_,sorted(np.bincount(lab))[-6:])
    C=tcol(U,I,im)*.35+60;f=T
    def col(m,c):
        q=m[f].sum(1)>=2;C[q]=C[q]*.4+np.array(c)*.6
    col(sk,(255,120,40));col(hr,(60,60,255));col(arm,(60,220,60));print(sk.sum(),hr.sum(),arm.sum());K=~(sk[f].sum(1)>=2)
    cv2.imwrite('/tmp/v1.jpg',np.vstack([np.hstack([draw(P,I,C,a,W=460,H=700,z=340) for a in(0,45,90,135,180)]),np.hstack([draw(P,I[K],C[K],a,W=460,H=700,z=340) for a in(0,45,90,135,180)])]))
