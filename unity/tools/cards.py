from PIL import Image,ImageDraw
W='/home/claude/w/webx/a/';T='/home/claude/uwt/unity/Assets/Tex/'
G=[['aldren','cela','dahham','kairn'],['layal','liora','lotara','nawara'],['neris','orun','sarmad','sidra'],['yazan','ziren','thane','orrin']]
# centre x, top y, width of the card; then face centre and radius inside the cell
C=dict(aldren=(430,0,640,430,330,150),cela=(455,70,620,458,320,140),dahham=(440,40,640,445,235,150),kairn=(420,60,580,430,300,140),layal=(480,20,600,480,265,150),liora=(465,20,560,470,245,135),lotara=(440,80,600,430,300,135),nawara=(400,130,600,415,450,165),neris=(440,0,660,480,330,165),orun=(460,0,700,470,300,170),sarmad=(440,60,600,440,235,130),sidra=(460,60,620,465,280,130),yazan=(450,170,600,470,370,165),ziren=(465,60,600,470,280,145),thane=(440,10,470,440,130,105),orrin=(420,0,760,430,275,150))
Q=dict(aylin=(490,0,524,490,205,170),azar=(455,0,454,450,150,130),nyra=(500,0,454,495,175,140),zafir=(530,0,454,520,190,150),borgan=(580,0,454,575,150,140))
o=Image.new('RGB',(7*200,3*275));s=Image.new('RGB',(7*100,300),(40,60,50));k=0
def do(i,n,c):
    global k
    x,y,w,fx,fy,r=c;h=round(w*364/264);
    if y+h>i.height:h=i.height-y;w=round(h*264/364)
    x0=max(0,min(i.width-w,x-w//2));q=i.crop((x0,y,x0+w,y+h)).resize((264,364),Image.LANCZOS);q.save(T+f'c_{n}.png');o.paste(q.resize((200,275)),(k%7*200,k//7*275))
    f=i.crop((fx-r,max(0,fy-r),fx+r,max(0,fy-r)+2*r)).resize((88,88),Image.LANCZOS).convert('RGBA');m=Image.new('L',(352,352),0);ImageDraw.Draw(m).ellipse([3,3,348,348],fill=255);f.putalpha(m.resize((88,88),Image.LANCZOS));f.save(T+f'f_{n}.png');s.paste(f,(k%7*100+6,k//7*100+6),f);k+=1
for n in Q:do(Image.open(W+f'p_{n}.webp').convert('RGB'),n,Q[n])
for g,l in enumerate(G):
    a=Image.open(f'g{g}.png').convert('RGB')
    for j,n in enumerate(l):do(a.crop((j%2*896+4,j//2*1200+4,j%2*896+892,j//2*1200+1196)),n,C[n])
z=Image.new('RGB',(2100,825));z.paste(o,(0,0));z.paste(s,(1400,0));z.save('/tmp/cd.jpg',quality=88)
