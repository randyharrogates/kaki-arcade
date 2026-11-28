"""Pack the picker portraits and render the 1440 × 890 crew proof board."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

source, output, board = map(Path,sys.argv[1:])
species=['Smooth-coated otter','Oriental pied hornbill','Sunda pangolin','Community cat',
         'Long-tailed macaque','Wild boar','Common myna','Asian water monitor']
jobs=['Towline handler','Lift marshal','Packing specialist','Building caretaker',
      'Dispatcher','Heavy rigger','Stock counter','Route surveyor']
page=Image.new('RGB',(1440,890),'#F4E9D0')
draw=ImageDraw.Draw(page)
def font(n,bold=False):
    return ImageFont.truetype('Arial Bold.ttf' if bold else 'Arial.ttf',n)
def put(x,y,size,text,bold=False,colour='#263B41'):
    draw.text((x,y),text,font=font(size,bold),fill=colour)
def place(img,x,y,w):
    im=img.convert('RGBA').resize((w,w),Image.Resampling.LANCZOS)
    page.paste(im,(x,y),im)
put(34,19,38,'Lift Lobby · Neighbourhood moving crew',True)
put(36,72,19,'Blender studio portraits and the sixteen-bearing gameplay rig',False)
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
put(35,694,21,'Selection A · studio close-up',True)
put(35,727,17,'Enlarged face and upper workwear, on the same rig used during play.')
put(35,758,17,'Portraits occupy about 62% of each card’s width.')
put(35,793,17,'Eight additional WebPs: %s KiB.'%round(sum((output/('crew-%d.webp'%i)).stat().st_size for i in range(8))/1024))
put(750,694,21,'Selection B · gameplay scale',True)
put(750,727,17,'Existing atlas, zero added portrait bytes. Fine features recede.')
sheet=Image.open(output/'movers.webp').convert('RGBA')
for i in range(8):
    tile=sheet.crop((3*96,140*i,4*96,140*(i+1)))
    tile.thumbnail((58,84),Image.Resampling.LANCZOS)
    page.paste(tile,(752+i*78,754),tile)
put(35,852,15,'All eight movers in one atlas: %d KiB full detail / %d KiB half detail. Same grip reach and foot placements.'%tuple(round((output/name).stat().st_size/1024) for name in ('movers.webp','movers-half.webp')))
board.parent.mkdir(parents=True,exist_ok=True);page.save(board,quality=93,method=6)
