import numpy as np,cv2
def rot(yaw,pitch):
    a,b=np.radians(yaw),np.radians(pitch);Y=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);X=np.array([[1,0,0],[0,np.cos(b),-np.sin(b)],[0,np.sin(b),np.cos(b)]]);return X@Y
def tcol(U,I,im):
    h,w=im.shape[:2];u=U[I].mean(1);return im[np.clip((u[:,1]*h).astype(int),0,h-1),np.clip((u[:,0]*w).astype(int),0,w-1)].astype(float)
def draw(P,I,C,yaw=0,pitch=8,W=500,H=760,z=370,at=(0,.97,0),bg=(120,115,115)):
    q=(rot(yaw,pitch)@(P-np.array(at)).T).T;im=np.full((H,W,3),bg,np.uint8);t=q[I];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;s=np.where(n[:,2]>0,.5+.5*np.clip(n@np.array([.35,.5,.79]),0,1),.35)
    o=np.argsort(t[:,:,2].mean(1));xy=np.stack([W/2+q[:,0]*z,H/2-q[:,1]*z],1);xy=np.round(xy*16).astype(np.int32);C=C*s[:,None]
    for i in o:cv2.fillConvexPoly(im,xy[I[i]],tuple(float(c) for c in C[i]),cv2.LINE_8,4)
    return im
