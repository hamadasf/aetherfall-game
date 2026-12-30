import numpy as np,json,struct
from PIL import Image
D='/home/claude/uwt/unity/Assets/'; S=Image.new('RGB',(2048,2048))
for k in range(4):
    z=np.load(f'b{k}.npz'); S.paste(Image.open(f'b{k}.png'),(k%2*1024,k//2*1024)); v=z['v'].astype('<f4').copy(); v[:,0]-=(v[:,0].max()+v[:,0].min())/2; v[:,2]-=(v[:,2].max()+v[:,2].min())/2
    n=z['n'].astype('<f4'); u=(z['u']*.5+[k%2*.5,k//2*.5]).astype('<f4'); i=z['i'].astype('<u4').ravel(); b=[v.tobytes(),n.tobytes(),u.tobytes(),i.tobytes()]; o=0; bv=[]
    for q in b: bv.append({'buffer':0,'byteOffset':o,'byteLength':len(q)}); o+=len(q)
    j={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':f'kit{k}'}],'meshes':[{'name':f'kit{k}','primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3}]}],'buffers':[{'byteLength':o}],'bufferViews':bv,'accessors':[{'bufferView':0,'componentType':5126,'count':len(v),'type':'VEC3','min':v.min(0).tolist(),'max':v.max(0).tolist()},{'bufferView':1,'componentType':5126,'count':len(v),'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':len(v),'type':'VEC2'},{'bufferView':3,'componentType':5125,'count':len(i),'type':'SCALAR'}]}
    J=json.dumps(j).encode(); J+=b' '*(-len(J)%4); B=b''.join(b); B+=b'\0'*(-len(B)%4)
    open(D+f'Models/kit{k}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x4E4942)+B)
S.resize((1024,1024),1).save(D+'Tex/z_stones.png')
S.resize((1000,1000)).save('s.jpg')
