import numpy as np,json,struct,io,subprocess,sys
from PIL import Image
D='/home/claude/w/n19/b'
def weldn(P,I):
    _,w=np.unique(np.round(P*4e4).astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros((w.max()+1,3))
    for k in range(3):
        for c in range(3):N[:,c]+=np.bincount(w[I[:,k]],f[:,c],len(N))
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);return N[w].astype(np.float32)
def dec(P,N,U,I,t):
    P.astype('<f4').tofile(D+'/P');np.c_[N,U].astype('<f4').tofile(D+'/A');I.astype('<u4').tofile(D+'/I');print(subprocess.run(['node','/home/claude/w/t/dec.mjs',D,str(t)],capture_output=True,text=True))
    L=np.fromfile(D+'/L','<u4');u,i=np.unique(L,return_inverse=True);return P[u],N[u],U[u],i.reshape(-1,3).astype(np.uint32)
if __name__=='__main__':
    z=np.load('/home/claude/w/n9/layal_hi.npz');P,N,U,I=dec(z['P'],z['N'],z['U'],z['I'].reshape(-1,3),26000);P=P.copy();P[:,1]+=.968;np.savez('/home/claude/w/n19/body.npz',P=P,N=N,U=U,I=I);print(len(P),P.min(0),P.max(0))
    d=open('/home/claude/w/n19/rifle.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
    def acc(i,c,t):a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION'],3,'<f4');U=acc(p['attributes']['TEXCOORD_0'],2,'<f4');I=acc(p['indices'],1,'<u4').reshape(-1,3)
    P=np.ascontiguousarray(P*np.array([-1,1,-1],np.float32));N=weldn(P,I)
    for k,s in(('d','baseColorTexture'),('mr','metallicRoughnessTexture')):
        t=j['materials'][0]['pbrMetallicRoughness'].get(s)
        if t:v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']];im=Image.open(io.BytesIO(B[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB');im.save(f'/home/claude/w/n19/rifle_{k}.png');print(k,im.size)
    P,N,U,I=dec(P,N,U,I,5200);np.savez('/home/claude/w/n19/rifle.npz',P=P,N=N,U=U,I=I);print(len(P),P.min(0),P.max(0))
