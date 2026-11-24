"""X-25 / NFR-A11Y: reproducible still composites and bounded layout maths.
No browser, product edits, font squeezing, dependencies, or UAT.
"""
from pathlib import Path
import json
import math
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
FONT = ROOT / 'assets/src/fonts/dm-sans/DMSans-Bold.ttf'
INK = '#2B2118'
ACCENT = '#B5371F'

def font(n):
    return ImageFont.truetype(str(FONT), n)

def panel(im, box):
    d = ImageDraw.Draw(im)
    x, y, r, b = box
    for yy in range(y, b):
        t = (yy-y)/max(1,b-y)
        colour = tuple(round(a+(z-a)*t) for a,z in zip((255,255,255),(246,241,231)))
        d.line((x,yy,r,yy), fill=colour)
    d.rounded_rectangle(box, radius=13, outline='#D8CDBB', width=3)

def text(im, xy, value, size=34, colour=INK):
    ImageDraw.Draw(im).text(xy, value, font=font(size), fill=colour, spacing=8, anchor='lt')

def wrap(value, width, size):
    lines=['']
    for word in value.split():
        candidate=(lines[-1]+' '+word).strip()
        if font(size).getlength(candidate) <= width:
            lines[-1]=candidate
        else:
            if not lines[-1]:
                raise ValueError('Unbreakable word: '+word)
            lines.append(word)
            assert font(size).getlength(word) <= width, word
    return lines

# Exact kitchen-fit equations from content-bounds.ts / card-layout.ts / model.ts.
levels=[]
for p in sorted((ROOT/'assets/src/tabao-rush/levels').glob('*.json')):
    v=json.loads(p.read_text())
    if 'width' not in v or 'height' not in v:
        continue
    versus=p.stem.startswith('arena-')
    w,h=v['width'],v['height']
    source_h=h*120*.866+72+(5 if versus else 13)+13
    available_h=(1080-55-(199 if versus else 277)-5)-(115 if versus else 60)
    fit=min(1,1810/(w*120+42),available_h/source_h)
    levels.append(dict(level=p.stem,width=w,height=h,versus=versus,fit=fit,body=34*fit))
assert levels
worst=min(x['fit'] for x in levels)
world=math.ceil(34/worst)
assert world*worst >=34
measure={'font':str(FONT.relative_to(ROOT)), 'font_note':'Bundled DM Sans Bold; conservative board measurements, not browser regular-weight metrics.', 'levels':levels,'minimum_world_base':world,'worst_fit':worst,'words':{}}
for word in ['Extinguisher','Cucumber','Chicken','Throw across','Sabo hatch','Gold order']:
    measure['words'][word]={str(n):round(font(n).getlength(word),2) for n in (21,34,36,world)}
# A uses screen-space text; C keeps kitchen fit and uses two-line strips.
# At 120px tiles, long unbroken words cannot fit. C explicitly breaks the word.
def split_word(word,width,size):
    if font(size).getlength(word)<=width:
        return [word]
    candidates=[(word[:i]+'-',word[i:]) for i in range(1,len(word))]
    candidates=[p for p in candidates if max(font(size).getlength(x) for x in p)<=width]
    return list(min(candidates,key=lambda p:abs(font(size).getlength(p[0])-font(size).getlength(p[1])))) if candidates else None
measure['two_line_110']={w:split_word(w,110,world) for w in ['Extinguisher','Cucumber','Chicken']}
measure['two_line_134']={w:split_word(w,134,world) for w in ['Extinguisher','Cucumber','Chicken']}
measure['two_line_78']={w:split_word(w,78,world) for w in ['Extinguisher','Cucumber','Chicken']}
# Named stress bounds: these are proposals, not claims about existing DOM.
measure['proposed_layouts']={
 'cook':{'card_width':(1810-3*8)/4,'cursor_columns':6,'cursor_rows':2,'cursor_band':123,'rail_columns':4,'rail_rows':2,'rail_height':301,'rail_row_height':144},
 'setup':{'roster_columns':4,'roster_rows':2,'chip_width':(1810-3*13)/4,'roster_height':199,'inline_badge':True},
 'choices':{'line_height':44.2,'row_height':55,'visible_rows_at_377':4,'overflow':'host-focus scroll'},
 'lobby':{'card_width':(1810-7*13)/8,'status_height':55,'remove_height':55,'confirm_height':233},
 'room':{'address_width':610,'address_height':89,'fallback':'code-only compact if no collision-free address box'} }
for width in (1920,1280):
    scale=width/1920
    assert abs(34*scale/(1080*scale)*1080-34)<1e-9
    assert 8*55+5*13>measure['proposed_layouts']['cook']['card_width'] # eight enlarged cursors need 2 rows
    for label in ['Remove','Cancel','Connected']:
        assert font(34).getlength(label)<measure['proposed_layouts']['lobby']['card_width']-26
measure['checks']=['normalised 34px floor at 1920 and 1280','all authored level kitchen fits','8 enlarged cursors require two rows','lobby control/status words fit their proposed full-width rows']
(OUT/'measurements.json').write_text(json.dumps(measure,indent=2)+'\n')

screens=[
 ('kitchen','Kitchen + twist plaques','kitchen.jpg','C-phi',
  ['Screen-space 34; 2-line plaques','Drop duplicate strips; retain station names','World '+str(world)+'; 144 x 89 plaques; breaks','World '+str(world)+'; 144 x 89; 5/8/13 spacing']),
 ('cook','Cook picker','cook-picker.jpg','B',
  ['34; 55 badges; 2 cursor rows','34; remove Available / choosing repeats','34; 13 gaps / 21 rail inset']),
 ('setup','Picker setup + roster','lobby.jpg','A-phi',
  ['34; roster becomes 4 x 2','34; drop genre / repeated player count','34; settings : identity = 1.618 : 1']),
 ('choices','Setup refusal + choices','lobby.jpg','A-phi',
  ['34; wrap refusal; scroll choices','34; shorten refusal; remove repeated headings','34; 55 rows / 13 inset / 8 gaps']),
 ('settings','Settings preview','lobby.jpg','B',
  ['34; wrap preview; meters on own rows','Keep optional captions at 21','34; 21 gaps / 13 inset']),
 ('removal','Lobby player removal','lobby.jpg','A-phi',
  ['34; status and Remove get separate rows','34; omit redundant Good, retain disconnects','34; 5/8/13 gaps; stacked confirmation']),
 ('address','Room-code address','lobby.jpg','B',
  ['34; widen address / two lines','Drop address only in compact chip','34; 13 inset / 8 gap; wider reserved box']),
]
thumbs=[]
for key,title,source,recommend,notes in screens:
    labels=['A','B','C','C-phi'] if key=='kitchen' else ['A','B','A-phi']
    for opt,note in zip(labels,notes):
        im=Image.open(OUT/'source'/source).convert('RGB').resize((1920,1080),Image.Resampling.LANCZOS)
        # A real still provides context. Proposed foreground panels are mathematical composites.
        panel(im,(55,55,1865,199))
        text(im,(76,68),title+' / '+opt,34)
        text(im,(76,116),note,34)
        text(im,(76,162),'PROPOSED COMPOSITE - not a live screen',21,ACCENT)
        if key=='kitchen':
            panel(im,(55,233,1865,699))
            for row,fit in enumerate((.9466,.9826)):
                y=254+row*(199 if opt!='C-phi' else 212)
                text(im,(76,y),'Co-op x0.9466' if row==0 else 'Versus x0.9826',34)
                text(im,(76,y+55),('34 screen px' if opt in ('A','B') else f'{world} x fit = {world*fit:.2f}px'),21)
                size=34 if opt in ('A','B') else world*fit
                values=['Extinguisher','Cucumber','Chicken','Throw across','Sabo hatch']
                for i,word in enumerate(values):
                    x=445+i*267
                    # World 120 px plaque, prefit source width 110; A explicitly widens to 233.
                    width=254 if opt=='A' else 144*fit
                    panel(im,(int(x),y,int(x+width),int(y+(89*fit if opt in ('C','C-phi') else 144))))
                    lines=wrap(word,244,34) if opt=='A' else (wrap(word,134,world) if ' ' in word else split_word(word,134,world))
                    if opt=='B':
                        lines={'Extinguisher':['Fire','spray'],'Cucumber':['Cucu-','mber'],'Chicken':['Chi-','cken'],'Throw across':['Throw'],'Sabo hatch':['Sabo']}[word]
                    if not lines:
                        lines=['Needs','wider box']
                    for j,line in enumerate(lines):
                        top=y+5*fit+j*(size+(8 if opt=='C-phi' else 5)*fit) if opt in ('C','C-phi') else y+13+j*(size+5)
                        if opt in ('C','C-phi'):
                            assert font(size).getlength(line)<=width-10*fit+1, (word,line)
                            assert top+font(size).getbbox(line,anchor='lt')[3]<=y+89*fit, (word,line,'vertical')
                        text(im,(x+5*fit,top),line,size)
            panel(im,(55,712,1865,890))
            text(im,(76,720),'78px tutorial inset: long words still fail. Widen / place label outside ring; never squeeze.',34)
            text(im,(76,775),'144px plaques exceed 120px tiles: alternate rows / callouts required. Kitchen fit must retain its bounds.',34)
            crop=(55,233,1865,699)
        else:
            panel(im,(55,233,1111,843))
            if key=='cook':
                values=['Stick moves - Circle readies - Cross releases','Taken - Seat 8','8  Subramaniam - Ready','Team size  < 8 >']
                if opt=='B': values=['Move - Circle ready - Cross back','Taken 8','8  Subramaniam - Ready','Team size  < 8 >']
            elif key=='setup':
                values=['Wok Kaki','2-8 players - Co-op cooking','1  Subramaniam     2  Muthukumar','3  Player 3               4  Player 4','5  Player 5               6  Player 6','7  Player 7               8  Player 8']
                if opt=='B':values.pop(1)
            elif key=='choices':
                values=['Need at least two players to start.','Venue','Kopitiam   /   Hawker   /   Zi char','Kopitiam - First shift','Kopitiam - Coffee break','Hawker - Satay supper','Scroll follows the focused option']
                if opt=='B':values=['Need two players.','Kopitiam - First shift','Kopitiam - Coffee break','Hawker - Satay supper','Scroll follows focus']
            elif key=='settings':
                values=['Live preview','Auto - checked as each game prepares','Music                        55%','Effects                      70%']
            elif key=='removal':
                values=['8  Subramaniam','Disconnected' if opt=='B' else 'Connected','Remove','Remove Subramaniam?','Remove','Cancel']
            else:
                values=['7TQ7 P2K2','127.0.0.1:6950/play'] if opt!='B' else ['7TQ7 P2K2','Address omitted in compact mode']
            y=254
            for i,value in enumerate(values):
                size=21 if key=='settings' and opt=='B' and i>0 else 34
                if key=='address' and opt=='B' and i==1:size=21
                for line in wrap(value,1000,size):
                    text(im,(76,y),line,size)
                    y+=round(size*1.3)+8
                y+=13 if opt.endswith('phi') else 8
            assert y<843,(key,opt,y)
            panel(im,(1145,233,1865,843))
            comments=['1920 and 1280: same normalised floor.','Geometry fit: see slice / measurements.','34 becomes 22.67 window px at 720p.','No additional within-screen scaling.','No new atlas assets for DOM options.','Recommendation: '+recommend]
            yy=254
            for value in comments:
                for line in wrap(value,670,34):
                    text(im,(1166,yy),line,34)
                    yy+=44
                yy+=21
            crop=(55,233,1111,843)
        panel(im,(55,955,1865,1044))
        text(im,(55,976),'X-25 / D-483 / NFR-A11Y - layout proposal, not UAT - integrator decides',34)
        im.save(OUT/f'{key}-{opt}-1920.png')
        im.resize((1280,720),Image.Resampling.LANCZOS).save(OUT/f'{key}-{opt}-1280.png')
        region=im.crop(crop)
        region.resize((region.width*2,region.height*2),Image.Resampling.LANCZOS).save(OUT/f'{key}-{opt}-crop-2x.png')
        thumbs.append((key,opt,note,im))
# Overview: real screens left, cropped type options in columns. Detail images preserve true sizes.
board=Image.new('RGB',(1440,890),'#EFEAE2')
for y in range(890):
    ImageDraw.Draw(board).line((0,y,1440,y),fill=(239+round(y/890*7),234+round(y/890*7),226+round(y/890*5)))
text(board,(21,13),'X-25 / The 3 m typography board',34)
text(board,(21,60),'D-483: 34 px per 1080 lines | still composites | open 2x crops for glyphs | no product change',21)
for row,(key,title,source,recommend,notes) in enumerate(screens):
    y=110+row*105
    panel(board,(21,y,1419,y+97))
    text(board,(34,y+5),title,21)
    text(board,(34,y+39),'Recommend '+recommend,21,ACCENT)
    options=[t for t in thumbs if t[0]==key]
    for col,(_,opt,note,im) in enumerate(options):
        x=355+col*(260 if key=='kitchen' else 350)
        text(board,(x,y+5),opt,21,ACCENT)
        # Real screen thumbnail at 1/12 alongside readable board annotation.
        thumbnail=im.resize((96,54),Image.Resampling.LANCZOS)
        board.paste(thumbnail,(x,y+34))
        for j,line in enumerate(wrap(note,145 if key=='kitchen' else 230,16)):
            text(board,(x+104,y+31+j*18),line,16)
text(board,(21,853),'Kitchen: C needs wider long-word boxes and lane placement. Settings captions can stay 21. Details + fit limits: docs/slices/X-25.md',16)
board.save(OUT/'board.png')
print(json.dumps({'levels':len(levels),'worst_fit':worst,'world_base':world,'two_line_110':measure['two_line_110'],'two_line_78':measure['two_line_78'],'board':[1440,890],'detail_options':len(thumbs),'assertions':'passed'},indent=2))
