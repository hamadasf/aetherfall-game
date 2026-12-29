# moves with fewer keys: a key goes when the line between its neighbours already passes through it
import sys,json,struct,numpy as np
CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def thin(t,v,tol):
    keep={0,len(t)-1};st=[(0,len(t)-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        k=((t[a+1:b]-t[a])/(t[b]-t[a]))[:,None];p=v[a]*(1-k)+v[b]*k
        if v.shape[1]==4:p/=np.linalg.norm(p,axis=1,keepdims=True)
        e=np.abs(p-v[a+1:b]).max(1);i=e.argmax()
        if e[i]>tol:m=a+1+i;keep.add(m);st+=[(a,m),(m,b)]
    return sorted(keep)
for f in sys.argv[1:]:
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=d[28+n:];A=j['accessors'];V=j['bufferViews']
    if not j.get('animations'):continue
    def rd(i):a=A[i];v=V[a['bufferView']];return np.frombuffer(B,CT[a['componentType']],a['count']*NC[a['type']],v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
    used=set()
    def walk(o,k=None):
        if isinstance(o,dict):
            for q,x in o.items():
                if q=='animations':continue
                if q in('indices','inverseBindMatrices') and isinstance(x,int):used.add(x)
                elif q in('attributes',):used.update(x.values())
                elif q=='targets':[used.update(y.values()) for y in x]
                else:walk(x)
        elif isinstance(o,list):[walk(x) for x in o]
    walk({k:v for k,v in j.items() if k in('meshes','skins')})
    nb=b'';nv=[];na=[];mp={};k0=k1=0
    def add(raw,acc,tg=None):
        global nb
        nb+=b'\0'*(-len(nb)%4);v={'buffer':0,'byteOffset':len(nb),'byteLength':len(raw)}
        if tg:v['target']=tg
        nv.append(v);nb+=raw;acc=dict(acc);acc.pop('byteOffset',None);acc['bufferView']=len(nv)-1;na.append(acc);return len(na)-1
    for i in sorted(used):mp[i]=add(rd(i).tobytes(),A[i],V[A[i]['bufferView']].get('target'))
    im=[]
    for g in j.get('images',[]):
        if 'bufferView' in g:v=V[g['bufferView']];nb+=b'\0'*(-len(nb)%4);nv.append({'buffer':0,'byteOffset':len(nb),'byteLength':v['byteLength']});nb+=B[v.get('byteOffset',0):][:v['byteLength']];g['bufferView']=len(nv)-1
    tc={}
    for an in j['animations']:
        for c in an['channels']:
            s=an['samplers'][c['sampler']]
            if s.get('_'):continue
            s['_']=1;t=rd(s['input'])[:,0].astype(np.float32);v=rd(s['output']).astype(np.float32);k0+=len(t);q=thin(t,v,.0022 if v.shape[1]==4 else .0025) if len(t)>2 and s.get('interpolation','LINEAR')=='LINEAR' else range(len(t));q=list(q);k1+=len(q);tt=t[q];key=tt.tobytes()
            if key not in tc:tc[key]=add(key,{'componentType':5126,'count':len(q),'type':'SCALAR','min':[float(tt[0])],'max':[float(tt[-1])]})
            s['input']=tc[key];s['output']=add(v[q].tobytes(),{'componentType':5126,'count':len(q),'type':'VEC4' if v.shape[1]==4 else 'VEC3'})
        for s in an['samplers']:s.pop('_',None)
    for m in j['meshes']:
        for p in m['primitives']:p['attributes']={k:mp[x] for k,x in p['attributes'].items()};p['indices']=mp[p['indices']]
    for s in j.get('skins',[]):s['inverseBindMatrices']=mp[s['inverseBindMatrices']]
    j['accessors']=na;j['bufferViews']=nv;nb+=b'\0'*(-len(nb)%4);j['buffers']=[{'byteLength':len(nb)}];s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4);open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(nb))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(nb),0x004E4942)+nb);print(f.split('/')[-1],k0,'->',k1,len(d)//1024,'->',(28+len(s)+len(nb))//1024)
