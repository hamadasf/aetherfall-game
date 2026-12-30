"""the owner's Arena-Minions pack made ready for the game: every soldier one mesh with one material, shade baked into the corners, the clips kept"""
import json,struct,numpy as np,trimesh
P='/home/claude/w/min/Arena-Minions/';D='/home/claude/uwt/unity/Assets/Models/'
ID={'Plate':0,'Trim':1,'Gem':2,'Cloth':3,'Steel':4,'Glow':5,'Graphite':6,'Blade':7,'Wood':8,'Wheel':9}
T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
rng=np.random.default_rng(2);q=rng.standard_normal((60,3));q/=np.linalg.norm(q,axis=1,keepdims=True)
for k,nm in enumerate(('Melee','Ranged','Siege','Guardian')):
    b=open(P+f'Azure-{nm}.glb','rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);Z=b[28+l:]
    def A(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n=C[a['type']];return np.frombuffer(Z,T[a['componentType']],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    V,N,J,W,c,I=[],[],[],[],[],[];o=0
    for p in j['meshes'][0]['primitives']:
        a=p['attributes'];v=A(a['POSITION']);V.append(v);N.append(A(a['NORMAL']));J.append(A(a['JOINTS_0']));w=A(a['WEIGHTS_0']);W.append(w/255. if w.dtype==np.uint8 else w);I.append(A(p['indices']).ravel().astype(np.int64)+o);o+=len(v)
        m=j['materials'][p['material']]['name'].replace('Azure','');c.append(np.full(len(v),ID[m]))
    V,N,J,W,c,I=[np.concatenate(x) for x in (V,N,J,W,c,I)]
    ray=trimesh.Trimesh(V,I.reshape(-1,3),process=False).ray;hit=np.zeros(len(V));w=np.zeros(len(V))
    for d in q:
        s=np.sign(N@d);dd=d[None]*np.where(s==0,1,s)[:,None];g=np.abs(N@d);loc,ri,_=ray.intersects_location(V+N*.006,dd,multiple_hits=False);x=np.full(len(V),9.);x[ri]=np.linalg.norm(loc-V[ri],axis=1);hit+=g*np.clip(1-x/.45,0,1);w+=g
    ao=np.clip(1-.85*hit/w,.2,1)
    acc=[];bv=[];B=b''
    def add(a,t,ct,norm=False):
        global B
        bv.append({'buffer':0,'byteOffset':len(B),'byteLength':a.nbytes});e={'bufferView':len(bv)-1,'componentType':ct,'count':len(a),'type':t}
        if norm:e['normalized']=True
        if t in('VEC3','SCALAR') and ct==5126:e['min']=np.atleast_1d(a.min(0)).tolist();e['max']=np.atleast_1d(a.max(0)).tolist()
        acc.append(e);B+=a.tobytes();B+=b'\0'*(-len(B)%4);return len(acc)-1
    col=np.zeros((len(V),4),np.uint8);col[:,0]=c*16+8;col[:,1]=ao*255;col[:,3]=255
    pr={'attributes':{'POSITION':add(V.astype('<f4'),'VEC3',5126),'NORMAL':add(N.astype('<f4'),'VEC3',5126),'COLOR_0':add(col,'VEC4',5121,True),'JOINTS_0':add(J.astype('<u2'),'VEC4',5123),'WEIGHTS_0':add(W.astype('<f4'),'VEC4',5126)},'indices':add(I.astype('<u4').reshape(-1,1),'SCALAR',5125)}
    sk=j['skins'];sk[0]['inverseBindMatrices']=add(A(sk[0]['inverseBindMatrices']),'MAT4',5126);mp={}
    an=[]
    for a in j['animations']:
        for s in a['samplers']:
            for f in('input','output'):
                i=s[f]
                if i not in mp:mp[i]=add(A(i),j['accessors'][i]['type'],5126)
                s[f]=mp[i]
        a['name']=a['name'].lower();an.append(a)
    for n in j['nodes']:
        if n.get('name','').endswith('Rig'):n['name']='Armature'
        elif 'mesh' in n:n['name']='body'
    j['nodes'].append({'name':'ground'});j['scenes'][0]['nodes'].append(len(j['nodes'])-1)
    X=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':j['scenes'],'nodes':j['nodes'],'meshes':[{'name':f'mini{k}','primitives':[pr]}],'skins':sk,'animations':an,'buffers':[{'byteLength':len(B)}],'bufferViews':bv,'accessors':acc}).encode();X+=b' '*(-len(X)%4)
    open(D+f'mini{k}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(X)+len(B))+struct.pack('<II',len(X),0x4E4F534A)+X+struct.pack('<II',len(B),0x4E4942)+B);print(nm,len(V),ao.mean().round(2),len(B),[(n.get('name'),n.get('children')) for n in j['nodes'] if n.get('children')])
