# model from the maker -> welded smooth normals, one glb that the rig builder reads; keeps the metal picture beside it
import sys,json,struct,numpy as np,io
from PIL import Image
id=sys.argv[1];d=open(f'/home/claude/w/n9/{id}.glb','rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:]
def acc(i,c,t):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];return np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c) if c>1 else np.frombuffer(B,t,a['count'],v.get('byteOffset',0)+a.get('byteOffset',0))
p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION'],3,'<f4').copy();U=acc(p['attributes']['TEXCOORD_0'],2,'<f4').copy();I=acc(p['indices'],1,{5125:'<u4',5123:'<u2'}[j['accessors'][p['indices']]['componentType']]).astype(np.uint32)
M=j['nodes'][j['scenes'][0]['nodes'][0]].get('matrix')
if M:P=P@np.array(M).reshape(4,4)[:3,:3].astype(np.float32)
P-=(P.min(0)+P.max(0))/2
if len(sys.argv)>2:P=np.stack([-P[:,2],P[:,1],P[:,0]],1)
P*=1.936/np.ptp(P[:,1]);P=np.ascontiguousarray(P.astype(np.float32))
_,w=np.unique(np.round(P*4e4).astype(np.int64)@np.array([1,1<<20,1<<40]),return_inverse=True);T=I.reshape(-1,3);f=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros((w.max()+1,3))
for k in range(3):
    for c in range(3):N[:,c]+=np.bincount(w[T[:,k]],f[:,c],len(N))
N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12);N=N[w].astype(np.float32)
for i,(k,s) in enumerate((('d','baseColorTexture'),('mr','metallicRoughnessTexture'))):
    t=p and j['materials'][0]['pbrMetallicRoughness'].get(s)
    if t:v=j['bufferViews'][j['images'][j['textures'][t['index']]['source']]['bufferView']];im=Image.open(io.BytesIO(B[v.get('byteOffset',0):][:v['byteLength']])).convert('RGB');im.save(f'/home/claude/w/n9/{id}_{k}.png');print(k,im.size)
np.savez(f'/home/claude/w/n9/{id}_hi.npz',P=P,N=N,U=U,I=I)
b=io.BytesIO();Image.open(f'{id}_d.png').save(b,'JPEG',quality=96);parts=[P.tobytes(),N.tobytes(),U.tobytes(),I.tobytes(),b.getvalue()];o=0;bv=[]
bin=b''
for q in parts:bv.append({'buffer':0,'byteOffset':len(bin),'byteLength':len(q)});bin+=q+b'\0'*(-len(q)%4)
A=lambda v,c,ct,ty,**k:dict(bufferView=v,componentType=ct,count=c,type=ty,**k)
g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],'accessors':[A(0,len(P),5126,'VEC3',min=P.min(0).tolist(),max=P.max(0).tolist()),A(1,len(P),5126,'VEC3'),A(2,len(P),5126,'VEC2'),A(3,len(I),5125,'SCALAR')],'bufferViews':bv,'images':[{'bufferView':4,'mimeType':'image/jpeg'}],'textures':[{'source':0}],'materials':[{'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.6}}],'buffers':[{'byteLength':len(bin)}]}
s=json.dumps(g).encode();s+=b' '*(-len(s)%4);open(f'/home/claude/w/glb/{id}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(bin))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(bin),0x004E4942)+bin)
print(id,len(P),len(T),P.min(0),P.max(0))
