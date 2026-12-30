"""the owner's Arena-Fortifications pack made ready for the game: one mesh for the walls, one for the crystal, one sheet for both teams; shade baked into the corners"""
import json,struct,numpy as np,trimesh
from PIL import Image,ImageFilter
P='/home/claude/w/fort/';D='/home/claude/uwt/unity/Assets/'
def rd(f):
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);B=b[28+l:]
    def A(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]
        return np.frombuffer(B,t,a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    return j,A
rng=np.random.default_rng(2); q=rng.standard_normal((56,3)); q/=np.linalg.norm(q,axis=1,keepdims=True)
for k,nm in enumerate(('Tower-01','Tower-02','Tower-03','Nexus')):
    j,A=rd(P+f'Mobile/Azure-{nm}.glb'); M=[]
    for m in j['meshes']:
        V,N,U,C,I=[],[],[],[],[];o=0
        for p in m['primitives']:
            v=A(p['attributes']['POSITION']);V.append(v);N.append(A(p['attributes']['NORMAL']));U.append(A(p['attributes']['TEXCOORD_0']));I.append(A(p['indices']).ravel().astype(np.int64)+o);C.append(np.full(len(v),p['material']));o+=len(v)
        M.append([np.concatenate(x) for x in (V,N,U,C,I)])
    V,N,U,C,I=M[0]; T=trimesh.Trimesh(V,I.reshape(-1,3),process=False); ray=T.ray
    hit=np.zeros(len(V)); w=np.zeros(len(V))
    for d in q:
        s=np.sign(N@d); dd=d[None]*np.where(s==0,1,s)[:,None]; c=np.abs(N@d); loc,ri,_=ray.intersects_location(V+N*.02,dd,multiple_hits=False); dist=np.full(len(V),9.); dist[ri]=np.linalg.norm(loc-V[ri],axis=1); hit+=c*np.clip(1-dist/1.6,0,1); w+=c
        hit+=c*(dd[:,1]<0)*(V[:,1]<1.2)*np.clip(1-V[:,1]/1.2,0,1)*.6
    ao=np.clip(1-.8*hit/w,.2,1); print(nm,len(V),len(I)//3,ao.mean().round(2),(V.max(0)-V.min(0)).round(2))
    nodes=[];meshes=[];acc=[];bv=[];B=b''
    def add(a,t,ct,target=None,norm=False):
        global B
        bv.append({'buffer':0,'byteOffset':len(B),'byteLength':a.nbytes}); e={'bufferView':len(bv)-1,'componentType':ct,'count':len(a) if a.ndim>1 else a.size,'type':t}
        if norm:e['normalized']=True
        if t=='VEC3':e['min']=a.min(0).tolist();e['max']=a.max(0).tolist()
        acc.append(e);B+=a.tobytes();B+=b'\0'*(-len(B)%4);return len(acc)-1
    for i,(v,n,u,c,ix) in enumerate(M):
        col=np.zeros((len(v),4),np.uint8);col[:,0]=c*32+16;col[:,1]=(ao*255 if i==0 else 255);col[:,3]=255
        meshes.append({'name':('walls','gem')[i],'primitives':[{'attributes':{'POSITION':add(v.astype('<f4'),'VEC3',5126),'NORMAL':add(n.astype('<f4'),'VEC3',5126),'TEXCOORD_0':add(u.astype('<f4'),'VEC2',5126),'COLOR_0':add(col,'VEC4',5121,norm=True)},'indices':add(ix.astype('<u4'),'SCALAR',5125)}]})
        nd={'name':('walls','gem')[i],'mesh':i}
        if 'translation' in j['nodes'][i]:nd['translation']=j['nodes'][i]['translation']
        nodes.append(nd)
    J=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,'meshes':meshes,'buffers':[{'byteLength':len(B)}],'bufferViews':bv,'accessors':acc}).encode();J+=b' '*(-len(J)%4)
    open(D+f'Models/fort{k}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x4E4942)+B)
S=Image.new('RGB',(2048,1024));Q=Image.new('RGB',(2048,1024),(128,128,255))
for r,t in enumerate((('Ivory','IvoryTrim','Gold'),('DarkStone','DarkTrim','Bronze'))):
    for c,n in enumerate(t):
        a=Image.open(P+f'Textures/{n}-Base.png').convert('RGB'); w=Image.new('RGB',(1536,1536)); [w.paste(a,(x,y)) for x in (0,512,1024) for y in (0,512,1024)]
        w=w.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.8)).crop((512,512,1024,1024)); S.paste(w,(c*512,r*512)); Q.paste(Image.open(P+f'Textures/{n}-Normal.png').convert('RGB'),(c*512,r*512))
S.save(D+'Tex/fort_c.png');Q.resize((1024,512),1).save(D+'Tex/fort_r.png');S.resize((1200,600)).save('/tmp/f.jpg')
