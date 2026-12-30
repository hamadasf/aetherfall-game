import json,struct,sys,numpy as np
def load(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m]
def acc(j,B,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]; t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride'); 
    r=np.frombuffer(B,t,a['count']*c,o).reshape(-1,c) if not s or s==c*np.dtype(t).itemsize else np.stack([np.frombuffer(B,t,c,o+k*s) for k in range(a['count'])])
    return r
if __name__=='__main__':
  for f in sys.argv[1:]:
    j,B=load(f); print(f,j.get('extensionsUsed')); 
    for a in j['animations']: 
        T=max(acc(j,B,s['input'])[-1][0] for s in a['samplers']); print(a['name'],round(float(T),2),len(a['channels']),set(c['target']['path'] for c in a['channels']),max(j['accessors'][s['input']]['count'] for s in a['samplers']))
    ch={}
    for i,n in enumerate(j['nodes']):
        for c in n.get('children',[]): ch[c]=i
    for i,n in enumerate(j['nodes']): print(i,n.get('name'),'<-',ch.get(i),[round(x,2) for x in n.get('translation',[])],[round(x,2) for x in n.get('rotation',[])],n.get('scale'),'M' if 'mesh' in n else '')
