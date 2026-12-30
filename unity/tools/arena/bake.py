"""a sculpted stone of half a million faces becomes a light one with its own picture: python3 bake.py 0 1 2 3"""
import sys,json,struct,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
F=[2200,2400,2000,1100]; N=1024 
for k in map(int,sys.argv[1:]):
    m=trimesh.load(f'm{k}.glb',force='mesh',process=False); t=np.asarray(m.visual.material.baseColorTexture.convert('RGB')); uv=m.visual.uv
    rng=np.random.default_rng(1); ar=m.area_faces; f=rng.choice(len(ar),1600000,p=ar/ar.sum()); r=rng.random((len(f),2)); s=r.sum(1)>1; r[s]=1-r[s]; b=np.c_[1-r.sum(1),r]
    P=(m.vertices[m.faces[f]]*b[...,None]).sum(1); U=(uv[m.faces[f]]*b[...,None]).sum(1); C=t[np.clip(((1-U[:,1])%1*t.shape[0]).astype(int),0,t.shape[0]-1),np.clip((U[:,0]%1*t.shape[1]).astype(int),0,t.shape[1]-1)].astype(np.float32)
    w=trimesh.Trimesh(m.vertices,m.faces,process=True); w.merge_vertices(merge_tex=True,merge_norm=True); v,q=fs.simplify(w.vertices.astype(np.float32),w.faces.astype(np.int32),target_count=F[k],agg=3)
    q=q[[ (v[a][:,1].max()>.012) for a in q]]  # the underside is never seen
    o=trimesh.Trimesh(v,q,process=True); v,q=np.asarray(o.vertices),np.asarray(o.faces); vn=np.asarray(o.vertex_normals); fn=np.asarray(o.face_normals)
    vm,ix,u=xatlas.parametrize(v,q); V=v[vm]; 
    n=np.zeros_like(V); 
    for a,face in enumerate(ix): n[face]+=fn[a]*o.area_faces[a]**.5
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9; n=n*.6+vn[vm]*.4; n/=np.linalg.norm(n,axis=1,keepdims=True)
    pos=np.zeros((N,N,3));ok=np.zeros((N,N),bool)
    for a in ix:
        T=u[a]*N-.5; lo=np.maximum(np.floor(T.min(0)).astype(int),0); hi=np.minimum(np.ceil(T.max(0)).astype(int)+1,N); 
        if (hi<=lo).any(): continue
        gx,gy=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1])); d=(T[1,1]-T[2,1])*(T[0,0]-T[2,0])+(T[2,0]-T[1,0])*(T[0,1]-T[2,1])
        if abs(d)<1e-9: continue
        l0=((T[1,1]-T[2,1])*(gx-T[2,0])+(T[2,0]-T[1,0])*(gy-T[2,1]))/d; l1=((T[2,1]-T[0,1])*(gx-T[2,0])+(T[0,0]-T[2,0])*(gy-T[2,1]))/d; l2=1-l0-l1; i=(l0>-.02)&(l1>-.02)&(l2>-.02)
        pos[gy[i],gx[i]]=l0[i][:,None]*V[a[0]]+l1[i][:,None]*V[a[1]]+l2[i][:,None]*V[a[2]]; ok[gy[i],gx[i]]=True
    d,j=cKDTree(P).query(pos[ok],k=3,workers=-1); img=np.zeros((N,N,3),np.float32); img[ok]=C[j].mean(1); dd,g=distance_transform_edt(~ok,return_indices=True); img=img[g[0],g[1]]
    Image.fromarray(img.astype(np.uint8)).save(f'b{k}.png'); np.savez(f'b{k}.npz',v=V,n=n,u=u,i=ix); print(k,len(V),len(ix),V.min(0),V.max(0),ok.mean())
