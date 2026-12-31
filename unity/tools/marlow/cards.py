from PIL import Image,ImageDraw,ImageFilter
T='/home/claude/uwt/unity/Assets/Tex/';i=Image.open('icons.png').convert('RGB');h=1024
q=i.crop((0,0,h,h));w=round(1010*264/364);q.crop((130,8,130+w,1018)).resize((264,364),Image.LANCZOS).save(T+'c_yazan.png')
r=225;cx,cy=505,395;f=q.crop((cx-r,cy-r,cx+r,cy+r)).resize((88,88),Image.LANCZOS).convert('RGBA');m=Image.new('L',(352,352),0);ImageDraw.Draw(m).ellipse([3,3,348,348],fill=255);f.putalpha(m.resize((88,88),Image.LANCZOS));f.save(T+'f_yazan.png')
for k,b in enumerate(((h+40,20,h+1000,980),(20,h+10,1004,h+994),(h+30,h+30,h+1010,h+1010))):
    s=i.crop(b).resize((160,160),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,90,2));s.save(T+f'k_yazan{k+1}.png')
o=Image.new('RGB',(264+100+3*170,364),(40,50,60));o.paste(Image.open(T+'c_yazan.png'),(0,0));o.paste(f,(270,10),f);[o.paste(Image.open(T+f'k_yazan{k+1}.png'),(270+k*170,120)) for k in range(3)];o.save('/tmp/cy.png')
