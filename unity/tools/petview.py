"""frames of the moves side by side: python3 petview.py out.jpg name clip:frames[:view] ..."""
import sys,numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,'/home/claude/uwt/unity/tools');import pets
def main(out,n,specs,W=300,red=0,bones=0):
    z=np.load(pets.W+n+'_rig.npz');X,H,HP,par,I=z['X'],z['H'],z['HP'],z['par'],z['i'];o=pets.S[n][0];t=np.asarray(Image.open(pets.OUT+f'Tex/{(o+("_r"if red else"_b"))if o.startswith("mini")else"p_"+o}.png'))
    tri=X[I];N=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);ar=np.linalg.norm(N,axis=1);N/=ar[:,None]+1e-12;rng=np.random.default_rng(0);f=rng.choice(len(I),420000,p=ar/ar.sum());r=rng.random((len(f),2));s=r.sum(1)>1;r[s]=1-r[s];b=np.c_[1-r.sum(1),r]
    P=(tri[f]*b[...,None]).sum(1);U=(z['u'][I[f]]*b[...,None]).sum(1);C=t[np.clip((U[:,1]*t.shape[0]).astype(int),0,t.shape[0]-1),np.clip((U[:,0]*t.shape[1]).astype(int),0,t.shape[1]-1)].astype(float);w=(H[I[f]]*b[...,None]).sum(1);N=N[f];C=C[:,:3]*(1+C[:,3:]/255*.8)
    if bones:pal=np.array([[int(h*97)%200+40,int(h*57+80)%200+40,int(h*151+30)%200+40]for h in range(1,60)]);C=w@pal[:len(HP)]
    R0=np.abs(X).max()*1.15;rows=[]
    for sp in specs:
        q=sp.split(':');c=q[0];k=int(q[1]);vw=q[2]if len(q)>2 else'34';RR,TT=z[c+'_R'],z[c+'_T'];F=len(RR)-1;row=[]
        for j in range(k):
            i=round(j*F/max(1,(k if c in('idle','walk')else k-1)));G=np.zeros((len(HP),4,4))
            for a in range(len(HP)):
                L=np.eye(4);L[:3,:3]=RR[i,a];L[:3,3]=TT[i,a]+HP[a]-(HP[par[a]]if par[a]>=0 else 0);G[a]=G[par[a]]@L if par[a]>=0 else L
            for a in range(len(HP)):G[a,:3,3]-=G[a,:3,:3]@HP[a]
            p=np.einsum('ij,jkl,il->ik',w,G[:,:3,:],np.c_[P,np.ones(len(P))]);nn=np.einsum('ij,jkl,il->ik',w,G[:,:3,:3],N)
            E={'34':pets.rot('x',32)@pets.rot('y',-32),'side':pets.rot('x',8)@pets.rot('y',-90),'front':pets.rot('x',10),'back':pets.rot('x',35)@pets.rot('y',150)}[vw];p=p@E.T;nn=nn@E.T
            x=(p[:,0]/R0*W/2+W/2).astype(int);y=(W*.72-p[:,1]/R0*W/2).astype(int);ok=(x>=0)&(x<W)&(y>=0)&(y<W)&(nn[:,2]>-.1);d=np.argsort(p[ok][:,2]);im=np.full((W,W,3),(88,104,74),np.uint8);im[y[ok][d],x[ok][d]]=np.clip(C*(.65+.6*np.clip(nn@np.array([-.3,.8,.5]),0,1))[:,None],0,255)[ok][d];I2=Image.fromarray(im);ImageDraw.Draw(I2).text((3,3),f'{n} {c} {i}/{F}',fill=(255,255,255));row.append(I2)
        rows.append(row)
    o=Image.new('RGB',(W*max(map(len,rows)),W*len(rows)))
    for a,r in enumerate(rows):
        for b2,i in enumerate(r):o.paste(i,(b2*W,a*W))
    if out:o.save(out,quality=88)
    return o
if __name__=='__main__':main(sys.argv[1],sys.argv[2],[s for s in sys.argv[3:]if':'in s],red='red'in sys.argv,bones='bones'in sys.argv)
