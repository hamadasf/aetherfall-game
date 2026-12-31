import sys; sys.path.insert(0,'/home/claude/w/n19')
import numpy as np,cv2
from view import *
s=open('/home/claude/w/n19/dec.py').read().replace('/n19/','/n21/').replace("n19/b","n21/b") if False else open('/home/claude/w/n19/dec.py').read()
exec(s.split("if __name__")[0].replace("D='/home/claude/w/n19/b'","D='/home/claude/w/n21/b'"))
z=np.load('/home/claude/w/n9/yazan_hi.npz');P,N,U,I=dec(z['P'],z['N'],z['U'],z['I'].reshape(-1,3),30000);P=P.copy();P[:,1]+=.968;np.savez('body.npz',P=P,N=N,U=U,I=I);print(len(P),len(I),P.min(0),P.max(0))
im=cv2.imread('/home/claude/w/n9/yazan_d.png');I=I.astype(int)
C=tcol(U,I,im);cv2.imwrite('/tmp/y0.jpg',np.hstack([draw(P.astype(float),I,C,a,4,W=560,H=900,z=430) for a in(0,90,180,-90)]))
cv2.imwrite('/tmp/y1.jpg',np.hstack([draw(P.astype(float),I,C,a,0,W=620,H=620,z=1300,at=(0,1.68,0)) for a in(0,45,180)]))
