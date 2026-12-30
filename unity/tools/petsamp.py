import trimesh,numpy as np,sys
for n in sys.argv[1:]:
    m=trimesh.load(n+'.glb',force='mesh',process=False);t=np.asarray(m.visual.material.baseColorTexture.convert('RGB'));uv=m.visual.uv
    rng=np.random.default_rng(1);ar=m.area_faces;f=rng.choice(len(ar),1400000,p=ar/ar.sum());r=rng.random((len(f),2));s=r.sum(1)>1;r[s]=1-r[s];b=np.c_[1-r.sum(1),r]
    P=(m.vertices[m.faces[f]]*b[...,None]).sum(1);U=(uv[m.faces[f]]*b[...,None]).sum(1);C=t[np.clip(((1-U[:,1])%1*t.shape[0]).astype(int),0,t.shape[0]-1),np.clip((U[:,0]%1*t.shape[1]).astype(int),0,t.shape[1]-1)]
    P=np.stack([-P[:,2],P[:,1],P[:,0]],1);N=m.face_normals[f];N=np.stack([-N[:,2],N[:,1],N[:,0]],1)
    P[:,1]-=P[:,1].min();k=1/P[:,1].max();P*=k;o=[(P[:,0].min()+P[:,0].max())/2,0,(P[:,2].min()+P[:,2].max())/2];P-=o
    np.savez(n+'_s.npz',P=P.astype('f4'),C=C,N=N.astype('f4'),k=k,o=o,y=0);print(n,P.min(0).round(2),P.max(0).round(2),flush=True)
