import sys,json,base64,numpy as np
sys.path.insert(0,'/home/claude/w/n9')
from PIL import Image
src=open('/tmp/mkglb.py').read();exec(src.split("r=json.load(open('/tmp/azar_u.json'));")[0]);D='/home/claude/uwt/unity/Assets/'
z=np.load('/home/claude/w/n19/body2.npz');g=np.load('/home/claude/w/n19/rigd.npz');e=lambda a,t:base64.b64encode(np.ascontiguousarray(a,t).tobytes()).decode()
json.dump(dict(pos=e(z['P'],'<f4'),nor=e(z['N'],'<f4'),uv=e(z['U'],'<f4'),idx=e(g['I'],'<u4')),open('/tmp/hx_layal.json','w'))
c=json.load(open('/home/claude/w/rig.json'));c['layal']={'h':1.936};json.dump(c,open('/home/claude/w/rig.json','w'))
maps(Image.open('/home/claude/w/n9/layal_p.png').convert('RGB').resize((1024,1024),Image.LANCZOS),'layal')
im=Image.open('/home/claude/w/n19/rifle_d.png').convert('RGB');maps(im.resize((1024,1024),Image.LANCZOS),'layalW',True)
s=open('/home/claude/w/n9/fine.py').read().replace("if id=='aylin' else ss(.4,.55,B-R)","if id in('aylin','layal') else ss(.4,.55,B-R)").replace("    if id=='nyra':","    if id=='layal':\n        hr=bl((1-ss(.14,.26,mx))*(1-ss(.05,.1,mx-mn)));M[...,3]=np.maximum(M[...,3],70+hr*62);cl=bl(ss(.0,.03,B-R)*(1-ss(.3,.4,mx)));M[...,3]=np.maximum(M[...,3],70+cl*40)\n    if id=='nyra':")
s=s.replace("P=b(r['pos'],'<f4')","P=b(r['pos'],'<f4')");open('/home/claude/w/n9/fine.py','w').write(s)
