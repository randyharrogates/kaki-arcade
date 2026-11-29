"""Pack the picker portraits and render the 1440 × 890 crew proof board."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

source, output, board = map(Path,sys.argv[1:4])
baseline = Path(sys.argv[4]) if len(sys.argv) > 4 else None
species=['Smooth-coated otter','Oriental pied hornbill','Sunda pangolin','Community cat',
         'Long-tailed macaque','Wild boar','Common myna','Asian water monitor']
jobs=['Towline handler','Lift marshal','Packing specialist','Building caretaker',
      'Dispatcher','Heavy rigger','Stock counter','Route surveyor']
page=Image.new('RGB',(1440,890),'#F4E9D0')
draw=ImageDraw.Draw(page)
def font(n,bold=False):
    try:
        return ImageFont.truetype('Arial Bold.ttf' if bold else 'Arial.ttf',n)
    except OSError:
        return ImageFont.load_default(size=n)
def put(x,y,size,text,bold=False,colour='#263B41'):
    draw.text((x,y),text,font=font(size,bold),fill=colour)
def place(img,x,y,w):
    im=img.convert('RGBA').resize((w,w),Image.Resampling.LANCZOS)
    page.paste(im,(x,y),im)
put(34,19,38,'Shift House · Neighbourhood moving crew',True)
put(36,72,19,'Eight working animals, sculpted for the character picker and the live moving crew',False)
for i,(name,job) in enumerate(zip(species,jobs)):
    portrait=Image.open(source/('portrait-%d.png'%i)).convert('RGBA')
    portrait.save(output/('crew-%d.webp'%i),quality=93,method=6)
    col=i%4;row=i//4;x=35+col*345;y=115+row*279
    draw.rounded_rectangle((x,y,x+328,y+260),21,fill='#E3D8BE',outline='#CBBEA2',width=2)
    for j in range(7):
        draw.line((x+12,y+20+j*24,x+315,y+20+j*24),fill='#DDD2B8',width=1)
    place(portrait,x+58,y-6,210)
    put(x+18,y+203,23,name,True)
    put(x+19,y+233,16,job)
draw.line((34,678,1405,678),fill='#BCAD90',width=2)
put(35,694,21,'Previous crew' if baseline else 'Workwear details',True)
put(750,694,21,'Revised crew',True)
for i in range(8):
    if baseline:
        place(Image.open(baseline/('crew-%d.webp'%i)),35+i*83,734,77)
    current = Image.open(output/('crew-%d.webp'%i))
    if not baseline:
        place(current.crop((76,161,244,303)),35+i*83,734,77)
    place(current,748+i*83,734,77)
if baseline:
    old_size=sum((baseline/('crew-%d.webp'%i)).stat().st_size for i in range(8))
    put(35,833,16,f'{old_size/1024:.1f} KiB across eight selection portraits')
new_size=sum((output/('crew-%d.webp'%i)).stat().st_size for i in range(8))
put(750,833,16,f'{new_size/1024:.1f} KiB across eight selection portraits')
board.parent.mkdir(parents=True,exist_ok=True);page.save(board,quality=93,method=6)
