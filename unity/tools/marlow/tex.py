import sys,json,base64,numpy as np
from PIL import Image
src=open('/tmp/mkglb.py').read();exec(src.split("r=json.load(open('/tmp/azar_u.json'));")[0]);D='/home/claude/uwt/unity/Assets/'
z=np.load('/home/claude/w/n21/body2.npz');g=np.load('/home/claude/w/n21/rigd.npz');e=lambda a,t:base64.b64encode(np.ascontiguousarray(a,t).tobytes()).decode()
json.dump(dict(pos=e(z['P'],'<f4'),nor=e(z['N'],'<f4'),uv=e(z['U'],'<f4'),idx=e(g['I'],'<u4')),open('/tmp/hx_yazan.json','w'))
c=json.load(open('/home/claude/w/rig.json'));c['yazan']={'h':1.936};json.dump(c,open('/home/claude/w/rig.json','w'))
maps(Image.open('/home/claude/w/n9/yazan_p.png').convert('RGB').resize((1024,1024),Image.LANCZOS),'yazan')
