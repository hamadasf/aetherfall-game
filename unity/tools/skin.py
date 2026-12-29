# which part of the picture is skin: kept in the blue channel of the metal picture
import sys,numpy as np
from PIL import Image,ImageFilter
T='/home/claude/uwt/unity/Assets/Tex/'
def ss(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def run(n):
    m=Image.open(T+n+'_m.png').convert('RGBA');a=np.asarray(Image.open(T+n+'_d.png').convert('RGB').resize(m.size,Image.LANCZOS)).astype(np.float32)/255
    mx=a.max(2);mn=a.min(2);d=mx-mn;s=d/np.maximum(mx,1e-4);r,g,b=a[...,0],a[...,1],a[...,2];h=np.where((mx==r)&(d>1e-3),(g-b)/np.maximum(d,1e-6)/6,.5);h=np.where(h<-.02,.5,h)
    k=ss(-.02,.015,h)*(1-ss(.072,.098,h))*ss(.12,.2,s)*(1-ss(.66,.78,s))*ss(.28,.42,mx);M=np.asarray(m).copy();k*=1-np.clip(M[...,0]/255*1.6,0,1)
    k=np.asarray(Image.fromarray((k*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.5)));M[...,2]=k;M[...,3]=np.where(k>90,np.maximum(M[...,3],95),M[...,3]);Image.fromarray(M,'RGBA').save(T+n+'_m.png');print(n,round(float((k>120).mean()),3))
if __name__=='__main__':
    for n in sys.argv[1:]:run(n)
