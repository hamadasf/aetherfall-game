"""the owner's two sheets of equipment (6 x 6 and 3 x 2 rounds) cut into the icons of the shop; the older icons get the same round frame"""
import numpy as np,glob,os,shutil
from PIL import Image,ImageDraw
U='/mnt/user-data/uploads/';T='/home/claude/uwt/unity/Assets/Tex/';OLD='/home/claude/w/old/tex/';Z=144
A='boots4 tome ember thunder crystal hour | boots axe blaze gaunt horn rwing | boots5 dusk venom fang phantom exec | jungle sickle claw wolf sunspear bark | boots2 bow quiver xbow spear feather | roam chalice lotus bell harp angel'.split(' | ')
B='boots3 heart thorn | wings plate relic'.split(' | ')
S=4;m=Image.new('L',(Z*S,Z*S),0);ImageDraw.Draw(m).ellipse([6,6,Z*S-7,Z*S-7],fill=255);m=m.resize((Z,Z),Image.LANCZOS)
ring=Image.new('RGBA',(Z*S,Z*S),(0,0,0,0));d=ImageDraw.Draw(ring);d.ellipse([6,6,Z*S-7,Z*S-7],outline=(28,24,34,255),width=20);d.ellipse([14,14,Z*S-15,Z*S-15],outline=(206,178,120,255),width=8);ring=ring.resize((Z,Z),Image.LANCZOS)
def put(im,n):
    im=im.convert('RGB').resize((Z,Z),Image.LANCZOS).convert('RGBA');im.putalpha(m);im.alpha_composite(ring);im.save(T+f't_{n}.png')
def find(g,x,y,r):
    """the true middle and size of a round, from the light inside it against the black round it"""
    a=g[max(0,int(y-r*1.06)):int(y+r*1.06),max(0,int(x-r*1.06)):int(x+r*1.06)];k=a>26;c=np.where(k.mean(0)>.12)[0];w=np.where(k.mean(1)>.12)[0];x0,y0=max(0,int(x-r*1.06)),max(0,int(y-r*1.06));return x0+(c[0]+c[-1])/2,y0+(w[0]+w[-1])/2,min((c[-1]-c[0]),(w[-1]-w[0]))/2
new=set()
for f,G,x0,y0,dx,dy,r in(('d3c8162b-image.png',A,110,109,206.5,206.7,103),('4f861754-image.png',B,268,250,499.6,507.5,242)):
    im=Image.open(U+f).convert('RGB');g=np.asarray(im).max(2)
    for j,row in enumerate(G):
        for i,n in enumerate(row.split()):
            x,y,q=find(g,x0+i*dx,y0+j*dy,r);q=min(q,r)*.985
            if abs(x-x0-i*dx)>r*.08 or abs(y-y0-j*dy)>r*.08:x,y,q=x0+i*dx,y0+j*dy,r*.97
            put(im.crop((round(x-q),round(y-q),round(x+q),round(y+q))),n);new.add(n)
os.makedirs(OLD,exist_ok=True)
for p in glob.glob(T+'t_*.png'):
    n=os.path.basename(p)[2:-4]
    if n in new:continue
    if not os.path.exists(OLD+f't_{n}.png'):shutil.copy(p,OLD)
    put(Image.open(OLD+f't_{n}.png'),n)
f=sorted(glob.glob(T+'t_*.png'));print(len(f),len(new));o=Image.new('RGB',(1500,960),(60,70,60));d=ImageDraw.Draw(o)
for i,p in enumerate(f):
    im=Image.open(p);o.paste(im,(i%10*150,i//10*160),im);d.text((i%10*150,i//10*160+145),os.path.basename(p)[2:-4],fill=(255,255,0))
o.save('/tmp/it.jpg',quality=90)
