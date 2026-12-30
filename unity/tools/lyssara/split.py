import numpy as np
z=np.load('body.npz');P,N,U,I=[z[k].astype(float) if k!='I' else z[k].astype(int) for k in 'PNUI']
P,N,U=list(map(tuple,P)),list(map(tuple,N)),list(map(tuple,U));I=[tuple(t) for t in I]
def ok(a,b):
    a,b=np.array(P[a]),np.array(P[b]);m=(a+b)/2
    return m[1]<1.18 and m[1]>.3 and np.hypot(m[0],m[2])<.36 and not(abs(m[0])>.17+max(0,1.42-m[1])*.45 and m[1]>.9) and np.linalg.norm(a-b)>.06
for it in range(4):
    mid={};O=[]
    def M(a,b):
        k=(min(a,b),max(a,b))
        if k not in mid:
            if not ok(a,b):mid[k]=-1
            else:
                P.append(tuple((np.array(P[a])+P[b])/2));q=np.array(N[a])+N[b];N.append(tuple(q/np.linalg.norm(q)));U.append(tuple((np.array(U[a])+U[b])/2));mid[k]=len(P)-1
        return mid[k]
    for a,b,c in I:
        x,y,z_=M(a,b),M(b,c),M(c,a);k=(x>=0)+(y>=0)+(z_>=0)
        if k==0:O.append((a,b,c));continue
        while not(x>=0 and (k==1 or (k==2 and y>=0) or k==3)):a,b,c=b,c,a;x,y,z_=y,z_,x
        if k==1:O+=[(a,x,c),(x,b,c)]
        elif k==2:O+=[(x,b,y),(a,x,y),(a,y,c)]
        else:O+=[(a,x,z_),(x,b,y),(z_,y,c),(x,y,z_)]
    I=O;print(len(I),len(P))
np.savez('body2.npz',P=np.array(P),N=np.array(N),U=np.array(U),I=np.array(I))
