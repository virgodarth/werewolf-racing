import sys; from PIL import Image, ImageDraw, ImageFont, ImageFilter
d,out,C,cell=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); ids=sys.argv[5:]; R=-(-len(ids)//C); w,h=int(cell*.92),int(cell*1.24)
b=Image.new('RGB',(C*w+20,R*h+20),'#1b2030'); f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',max(11,cell//13))
for i,r in enumerate(ids):
    x,y=10+i%C*w+w//2,10+i//C*h+int(cell*.90); q=ImageDraw.Draw(b); a=cell*.40; t=cell*.09
    top=[(x-a,y),(x,y-a/2),(x+a,y),(x,y+a/2)]
    q.polygon([(x-a,y),(x,y+a/2),(x,y+a/2+t),(x-a,y+t)],fill='#343a4d'); q.polygon([(x+a,y),(x,y+a/2),(x,y+a/2+t),(x+a,y+t)],fill='#262b3b'); q.polygon(top,fill='#4d5468',outline='#14101C')
    for k in (1,2):
        s=k/3; q.line([(x-a+a*s,y-a/2*s),(x+a*s,y+a/2-a/2*s)],fill='#3a4053',width=1); q.line([(x-a+a*s,y+a/2*s),(x+a*s,y-a/2+a/2*s)],fill='#3a4053',width=1)
    s=Image.new('RGBA',b.size); ImageDraw.Draw(s).ellipse((x-cell*.2,y-cell*.055,x+cell*.2,y+cell*.075),fill=(10,10,24,170)); s=s.filter(ImageFilter.GaussianBlur(cell/50)); b.paste(s,(0,0),s)
    im=Image.open(f'{d}/{r}/run-01.png').resize((cell,cell),Image.LANCZOS); b.paste(im,(x-cell//2,y-int(cell*.945)),im); q=ImageDraw.Draw(b); q.text((x,y+a/2+t+cell*.05),r,font=f,fill='#d9cfb4',anchor='mm')
b.save(out)
