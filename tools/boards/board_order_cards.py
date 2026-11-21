"""T-23 / TR-001, TR-003: offline atlas-backed order-card comparison.
Rebuild: python3 tools/boards/board_order_cards.py
Only writes _board/order-cards-*.png and _board/order-cards-board.html.
Pillow is already installed. No application code, network, browser or installs.
"""
from pathlib import Path
import html
import json
import re
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / '_board'
PHI = 1.618
INK = '#8E2A18'
EDGE = '#B5371F'
FILES = []
MANIFEST = json.loads((ROOT / 'assets/dist/manifest.json').read_text())
FRAMES = {}
for atlas in MANIFEST['atlases']:
    if atlas['set'] in ('tabao-rush-items', 'tabao-rush-step-icons'):
        page = Image.open(ROOT / 'assets/dist' / atlas['full']['file']).convert('RGBA')
        for ident, frame in atlas['frames'].items():
            x, y, w, h = frame['rect']
            sprite = Image.new('RGBA', tuple(frame['sourceSize']))
            sprite.alpha_composite(page.crop((x, y, x+w, y+h)), tuple(frame['trim']))
            FRAMES[ident] = sprite

# Read the recipe table rather than duplicating recipe semantics in the board.
SOURCE = (ROOT / 'games/tabao-rush/src/rules/recipes.ts').read_text()
RECIPES = []
for line in SOURCE.splitlines():
    match = re.search(r"\{ id: '([^']+)'.*name: '([^']+)', container: '([^']+)', ingredients: \[(.*?)\], assembly: \[(.*?)\]", line)
    if not match:
        continue
    ident, name, container, ingredients, assembly = match.groups()
    parts = []
    for part in re.finditer(r"part\('([^']+)'([^)]*)\)", ingredients):
        parts.append((part[1], re.findall(r"'([^']+)'", part[2])))
    RECIPES.append(dict(id=ident, name=name, container=container, parts=parts,
                        assembly=re.findall(r"'([^']+)'", assembly)))
ORDER = ['chicken-rice', 'rojak', 'satay', 'kaya-toast', 'laksa', 'kopi-teh']
ALL_RECIPES = {r['id']: r for r in RECIPES}
RECIPES = [next(r for r in RECIPES if r['id'] == ident) for ident in ORDER]
E_RECIPES = RECIPES + [ALL_RECIPES['char-kway-teow']]
FONT = ROOT / 'assets/src/fonts/dm-sans/DMSans-Bold.ttf'


def font(size):
    return ImageFont.truetype(str(FONT), size)


def save(image, name):
    path = OUT / f'order-cards-{name}.png'
    image.save(path)
    FILES.append(path.name)
    return path.name


def art(image, ident, x, y, size):
    sprite = FRAMES[ident]
    # A uses unchanged full step canvases. Components use actual alpha bounds
    # so transparent 89 px staging margins cannot reduce their visible identity.
    if not ident.startswith('step-'):
        sprite = sprite.crop(sprite.getbbox())
    ratio = size / max(sprite.size)
    image.alpha_composite(sprite.resize((round(sprite.width*ratio), round(sprite.height*ratio)),
                                       Image.Resampling.LANCZOS), (round(x), round(y)))


def paper(w, h):
    image = Image.new('RGBA', (w, h))
    d = ImageDraw.Draw(image)
    for y in range(h):
        t = y / max(1, h-1)
        d.line((0, y, w, y), fill=tuple(round(a+(b-a)*t) for a, b in zip((255,255,255), (251,247,240))))
    # Dashed T1 edge, with the source's 8/5 dash rhythm.
    for x in range(8, w-8, 13):
        d.line((x, 1, min(x+8,w-8), 1), fill=EDGE, width=3)
        d.line((x, h-2, min(x+8,w-8), h-2), fill=EDGE, width=3)
    for y in range(8, h-8, 13):
        d.line((1,y,1,min(y+8,h-8)), fill=EDGE, width=3)
        d.line((w-2,y,w-2,min(y+8,h-8)), fill=EDGE, width=3)
    return image


def title(image, name, versus):
    d = ImageDraw.Draw(image)
    size = 21 if versus else 34
    f = font(size)
    words, lines = name.split(), []
    if versus:
        for word in words:
            if lines and d.textlength(lines[-1]+' '+word, font=f) <= image.width-16:
                lines[-1] += ' '+word
            else:
                lines.append(word)
    else:
        # Co-op fittedText stays 34 px and wraps to two lines.
        for word in words:
            if lines and d.textlength(lines[-1]+' '+word,font=f) <= image.width-16:
                lines[-1] += ' '+word
            else:
                lines.append(word)
    for i, line in enumerate(lines[:2]):
        layer = Image.new('RGBA', (max(image.width,round(d.textlength(line,font=f))+16), size+8))
        ImageDraw.Draw(layer).text((0,0),line,font=f,fill=INK,anchor='lt')
        if layer.width > image.width:
            layer = layer.resize((image.width-16,size+8),Image.Resampling.LANCZOS)
        image.alpha_composite(layer,(8,8+i*size))


def steps(recipe):
    return [(p, ingredient) for ingredient, processes in recipe['parts'] for p in processes] + [(p,None) for p in recipe['assembly']] + [(recipe['container'],None)]


def ingredient(ident):
    return 'item-'+('kopi' if ident=='drink' else ident)+'-raw'


CSS = '\n:root{--ka-space-5:5px;--ka-space-8:8px;--ka-space-13:13px;--ka-space-21:21px;--ka-space-34:34px;--ka-space-55:55px;--ka-space-89:89px;--ka-panel-from:#FFFFFF;--ka-panel-to:#F6F1E7;--ka-panel-edge:#D8CDBB;--ka-ink:#2B2118;--ka-secondary:#706151;--ka-accent:#B5371F;--ka-background:#EFEAE2}\n:root:not([data-theme="light"]),[data-theme="dark"]{--ka-background:#2B2118;--ka-panel-from:#6B4426;--ka-panel-to:#2B2118;--ka-panel-edge:#D8CDBB;--ka-ink:#FFFFFF;--ka-secondary:#EFEAE2;--ka-accent:#FFFFFF}\n*{box-sizing:border-box}body{margin:0;background:var(--ka-background);background-image:radial-gradient(var(--ka-panel-edge) 1px,transparent 1px);background-size:var(--ka-space-89) var(--ka-space-89);color:var(--ka-ink);font:21px/1.618 system-ui,sans-serif}main{max-width:1440px;margin:auto;padding:var(--ka-space-21)}header{display:grid;grid-template-columns:1.618fr 1fr;gap:var(--ka-space-21)}header,section,aside{padding:var(--ka-space-21);margin-bottom:var(--ka-space-21);border:3px solid var(--ka-panel-edge);border-radius:13px;background:linear-gradient(165deg,var(--ka-panel-from),var(--ka-panel-to))}h1{font-size:55px;line-height:1.1}h2{font-size:34px}h3{font-size:21px}h1,h2,h3,p{margin:0 0 var(--ka-space-13)}a{color:var(--ka-accent)}nav{display:flex;gap:var(--ka-space-21);flex-wrap:wrap}.cards{display:flex;flex-wrap:wrap;gap:var(--ka-space-13);align-items:start}figure{margin:0 0 var(--ka-space-13);min-width:0}figcaption{font-size:13px;max-width:178px;color:var(--ka-secondary)}.card{display:block;max-width:100%;height:auto}.tv{display:block;width:100%;height:auto}.tv+figcaption{max-width:none}b{font-weight:700}code{overflow-wrap:anywhere}details{margin-bottom:var(--ka-space-13)}@media(max-width:700px){main{padding:var(--ka-space-8)}header{grid-template-columns:1fr}header,section,aside{padding:var(--ka-space-13)}h1{font-size:34px}body{font-size:21px}}\n'
# Proposed geometry is deliberately explicit; A retains the host geometry.
SIZES = {'A':((178,144),(144,144)), 'B':((178,233),(144,233)),
         'C':((178,377),(144,322)), 'D':((233,144),(144,233)),
         'E':((178,144),(144,144))}
RESULTS = {
 'chicken-rice':['portion-rice-cooked','portion-chicken-chopped','portion-cucumber-chopped','step-plate'],
 'satay':['portion-satay-cooked','portion-cucumber-chopped','step-plate'],
 'rojak':['portion-pineapple-chopped','portion-turnip-chopped','portion-cucumber-chopped','step-mix','step-plate'],
 'kaya-toast':['portion-bread-spread','portion-kopi-cooked','step-plate'],
 'laksa':['portion-laksa-broth-cooked','portion-noodles-cooked','step-bowl'],
 'kopi-teh':['portion-kopi-cooked'],
 'char-kway-teow':['portion-kway-teow-cooked','step-plate'],
}


def result_row(recipe):
    # Never truncate components or assembly. Only omit a trailing container
    # when adding it would exceed the four-icon row at the required floor.
    ids = RESULTS[recipe['id']][:]
    if len(ids)>4 and ids[-1]=='step-'+recipe['container']:
        ids.pop()
    return ids


def current_icons(recipe):
    ps=[p for p,_ in steps(recipe)[:-1]]
    return ['step-'+p for p in (list(dict.fromkeys(ps)) if len(ps)>3 else ps)+[recipe['container']]]


def spec(option, recipe, versus):
    if option=='E':
        ids=result_row(recipe)
        return ids,28 if versus and len(ids)==4 else 34,4
    if option=='A':
        ids=current_icons(recipe)
        size=28 if versus and len(ids)==4 else 34
        return ids,size,4
    if option=='C':
        return [],28 if versus else 34,1
    ids=RESULTS[recipe['id']]
    # Four versus icons use 28; five wrap as 3 + 2 at 34.
    size=28 if versus and len(ids)==4 else 34
    cols=4 if versus and len(ids)==4 else (3 if versus or option=='B' else 5)
    return ids,size,cols


def card(option, recipe, versus):
    w,h=SIZES[option][int(versus)]
    image=paper(w,h);title(image,recipe['name'],versus)
    d=ImageDraw.Draw(image)
    d.rectangle((8,h-21,w-8,h-8),fill='#D8CDBB')
    d.rectangle((8,h-21,8+round((w-16)*.72),h-8),fill='#2E9A5B')
    if option=='C':
        size=28 if versus else 34
        y=55 if versus else 81
        for ing,processes in recipe['parts']:
            art(image,ingredient(ing),8,y,size)
            x=8+size+5
            d.line((x,y+size//2,x+13,y+size//2),fill=INK,width=2)
            d.line((x+8,y+size//2-5,x+13,y+size//2,x+8,y+size//2+5),fill=INK,width=2)
            x+=18
            for process in processes:
                art(image,'step-'+process,x,y,size);x+=size+5
            y+=size+8
        for process in recipe['assembly']+[recipe['container']]:
            art(image,'step-'+process,8,y,size);y+=size+8
        assert y-8 <= h-60, (option,recipe['id'],y,h)
    else:
        ids,size,cols=spec(option,recipe,versus)
        gap=5 if (versus or option=='E') and len(ids)==4 else (8 if option=='D' else 13)
        y=55 if versus else 81
        if option in ('A','E') and versus:
            bottom=47 if recipe['id'] in ('chicken-rice','kaya-toast','kopi-teh') else 26
            y=round(bottom+5+(79-bottom-5-size)/2)
        for start in range(0,len(ids),cols):
            row=ids[start:start+cols]
            x=round((w-len(row)*size-(len(row)-1)*gap)/2)
            if option=='E':
                assert len(ids)<=4, ('OVERFLOW: show and redesign this dish',recipe['id'],ids)
                assert len(row)*size+(len(row)-1)*gap <= w-(16 if versus else 26)
            assert x>=0
            for ident in row:
                art(image,ident,x,y,size);x+=size+gap
            assert y+size<=h-21
            y+=size+8
    return image


def background(versus):
    key='arena-1' if versus else 'pasar-rojak-night'
    aset=MANIFEST['levelBackgrounds'][key]['set']
    a=next(a for a in MANIFEST['atlases'] if a['set']==aset)
    frame=a['frames'][aset];x,y,w,h=frame['rect']
    image=Image.new('RGBA',tuple(frame['sourceSize']))
    d=ImageDraw.Draw(image)
    for row in range(image.height):
        shade=round(239-13*row/image.height)
        d.line((0,row,image.width,row),fill=(shade,shade-5,shade-13,255))
    image.alpha_composite(Image.open(ROOT/'assets/dist'/a['full']['file']).convert('RGBA').crop((x,y,x+w,y+h)),tuple(frame['trim']))
    return image


def star(d,cx,cy):
    # HUD decoration only. Polygon avoids unavailable font glyphs; recipe art is atlas-only.
    import math
    points=[]
    for i in range(10):
        r=21 if i%2==0 else 8
        angle=-math.pi/2+i*math.pi/5
        points.append((cx+r*math.cos(angle),cy+r*math.sin(angle)))
    d.polygon(points,fill=INK)


def geometry(option,versus):
    w,h=SIZES[option][int(versus)]
    cols=4 if option=='D' and not versus else (5 if versus else 6)
    rows=2 if cols==4 else 1
    band=rows*h+(rows-1)*13
    positions=[]
    for team in range(2 if versus else 1):
        for i in range(5 if versus else 6):
            x=(1093 if team else 55)+(i%cols)*(w+13)
            y=1025-band+(i//cols)*(h+13)
            positions.append((x,y))
    return positions,band


def tv(option,versus):
    image=background(versus)
    positions,band=geometry(option,versus)
    if option not in ('A','E'):
        # Reserve the larger band by covering the affected kitchen pixels, never shrinking art.
        panel=paper(1810,band);image.alpha_composite(panel,(55,1025-band))
    if versus:
        for team,x in enumerate((55,1488)):
            image.alpha_composite(paper(377,89),(x,55))
            ImageDraw.Draw(image).text((x+21,76),'Red team' if team==0 else 'Blue team',font=font(34),fill=INK)
        image.alpha_composite(paper(224,102),(848,923))
        ImageDraw.Draw(image).text((869,944),'2:35',font=font(55),fill=INK)
    else:
        # Documented reference box widths; real host measures text and right-anchors every update.
        x=1195
        for width,label,value in [(178,'Time','2:35'),(178,'Score','240'),(233,'Stars',None)]:
            image.alpha_composite(paper(width,102),(x,923))
            d=ImageDraw.Draw(image);d.text((x+34,931),label,font=font(34),fill=INK)
            if value:d.text((x+34,970),value,font=font(34),fill=INK)
            else:
                for i in range(3):star(d,x+55+i*55,993)
            x+=width+13
    for i,(x,y) in enumerate(positions):
        image.alpha_composite(card(option,RECIPES[(i%5 if versus else i)%6],versus),(x,y))
    return image


DESCRIPTIONS={
 'E':('Result icons in one row','B’s result frames, one per component with no merging, followed by assembly and the container only when it fits. Chicken rice: cooked rice · chopped chicken · chopped cucumber · plate (4). Rojak: chopped pineapple · chopped turnip · chopped cucumber · mix (4; plate dropped). Satay: cooked satay · chopped cucumber · plate (3). Kaya toast set: bread with kaya · drink · plate (3). Laksa: broth · noodles · bowl (3). Char kway teow: cooked kway teow · plate (2). Kopi: cup with kopi (1). All seven recipes checked: no component/assembly row exceeds four; none needs an overflow exception.'),
 'A':('Today (reference)','Unchanged process-only sequence and duplicate merge rule. Ingredient identity is still absent.'),
 'B':('Result icons','One result per component as it goes onto the plate; no merging and no small badges. Rojak keeps all three chopped ingredients, mix and plate. Kaya shows spread toast, drink and plate; kopi is the cup of kopi.'),
 'C':('Ingredient → station lines','Each raw component has its own line and complete process chain; mix and container follow on separate lines. Satay keeps chop then grill; bread keeps grill then spread.'),
 'D':('Golden ratio','B on 233 × 144 co-op cards (1.618:1), 144 × 233 portrait versus cards (1:1.618). Recipe gap 8, row gap 8, inset 8; four-icon versus gap 5. Six co-op cards in one row need 1,463px, end at x=1,518 and overlap the HUD start x=1,195 by 323px (215.3px at 720p): FAIL. The shown remedy wraps 4 + 2; versus keeps five per team.'),
}


def count(option,recipe):
    if option=='E':return len(result_row(recipe))
    if option=='A':return len(current_icons(recipe))
    if option=='C':return len(steps(recipe))+len(recipe['parts'])
    return len(RESULTS[recipe['id']])


def main():
    OUT.mkdir(exist_ok=True);sections=[]
    for option in 'AEBCD':
        name,description=DESCRIPTIONS[option]
        rows=[];summary=[]
        for versus in (False,True):
            mode='versus' if versus else 'coop';w,h=SIZES[option][int(versus)]
            positions,band=geometry(option,versus)
            n=len(positions);extra=band-144
            size='28 px ingredient/station' if versus and option=='C' else ('34 px ingredient/station' if option=='C' else '34 px; four-icon versus cards 28 px' if versus else '34 px')
            # Fit is for the explicitly drawn HUD sample, not a bound on unbounded score text.
            for x,y in positions:
                assert x>=0 and y>=0 and x+w<=1920 and y+h<=1025
                assert x+w<= (827 if versus and x<848 else 1865) or not versus
                assert not (x<1072 and x+w>848 and y<1025 and y+h>923) if versus else not (x<1865 and x+w>1195 and y<1025 and y+h>923)
            summary.append(f'{mode}: {w} × {h}; {n} orders'+(' (five/team)' if versus else '')+f'; band {band} px, y={1025-band}–1025; kitchen cost +{extra} px ({extra*2/3:.1f} px at 720p). FIT for shown HUD at both resolutions; icons {size}.')
            figures=[]
            for recipe in E_RECIPES if option=='E' else RECIPES:
                img=card(option,recipe,versus)
                filename=save(img,f'{option}-{mode}-{recipe["id"]}')
                figures.append(f'<figure><img class="card" src="{filename}" width="{w}" height="{h}" alt="{recipe["name"]}"><figcaption>{recipe["name"]} · {w} × {h}</figcaption></figure>')
            rows.append(f'<h3>{mode} · 1:1 cards</h3><div class="cards">'+''.join(figures)+'</div>')
            screen=tv(option,versus)
            full=save(screen,f'{option}-{mode}-1920')
            small=save(screen.resize((1280,720),Image.Resampling.LANCZOS),f'{option}-{mode}-1280')
            close=[]
            for recipe in RECIPES[:2]+[RECIPES[3]]:
                enlarged=card(option,recipe,versus).resize((w*2,h*2),Image.Resampling.NEAREST)
                file=save(enlarged,f'{option}-{mode}-{recipe["id"]}-2x')
                close.append(f'<figure><a href="{file}"><img class="card" src="{file}" width="{w*2}" height="{h*2}" alt="{recipe["name"]} 2×"></a><figcaption>{recipe["name"]} · nearest-neighbour 2×</figcaption></figure>')
            rows.append(f'<div class="compare"><figure><a href="{small}"><img class="tv" src="{small}" width="1280" height="720" alt="{option} {mode}, {n} orders"></a><figcaption>Whole TV · 1280 × 720 Lanczos downscale. <a href="{full}">1920 × 1080 original</a>. {n} open orders; band {band}px; +{extra}px kitchen covered. Open native raster for sofa-distance judgement.</figcaption></figure><div class="cards">'+''.join(close)+'</div></div>')
        maximum=max(count(option,r) for r in RECIPES)
        delta=max(count(option,r)-count('A',r) for r in RECIPES)
        cost=f'Worst-case atlas drawImage if uncached: {maximum*6}/frame co-op, {maximum*10}/frame versus; delta versus A for the same dish up to {delta*6}/{delta*10}. Cache recipe rasters once: {maximum*6}/{maximum*10} source draws at construction, 0 atlas drawImage/frame thereafter; drawing cached cards on Canvas costs 6/10 blits/frame. Persistent Pixi sprites instead require 0 Canvas drawImage/frame (current A uses sprites). Static recipe cache must be separate from changing patience. No new atlas pixels/bytes, no extra transfer on full-detail host. See half-detail caveat below. PERF-001 timing and GPU batching remain unmeasured.'
        if option=='E':
            summary.append('Single row: co-op 34px, gaps 13px for ≤3 or 5px for 4 (151px / 152px inner width). Versus 34px for ≤3, 28px for 4, gaps 13px / 5px (127px / 128px). At 720p the four-icon rows become 100.7px / 101.3px and 84.7px / 85.3px. Card band and kitchen pixels exactly equal A; no cover panel. Clearance is measured against the baked kitchen’s non-transparent alpha bounds, including crates and shadows:')
            for versus in (False,True):
                key='arena-1' if versus else 'pasar-rojak-night'
                aset=MANIFEST['levelBackgrounds'][key]['set']
                atlas=next(a for a in MANIFEST['atlases'] if a['set']==aset)
                frame=atlas['frames'][aset];x,y,w,h=frame['rect']
                with Image.open(ROOT/'assets/dist'/atlas['full']['file']) as page:
                    bottom=page.crop((x,y,x+w,y+h)).getbbox()[3]+frame['trim'][1]
                clearance=881-bottom
                assert clearance>=0 and geometry('E',versus)==geometry('A',versus)
                summary.append(f'{"versus" if versus else "co-op"}: kitchen alpha bottom edge y={bottom}; band starts y=881; {clearance}px clear ({clearance*2/3:.1f}px at 720p), exactly A. No kitchen overlap. Horizontal HUD fit retains A’s live-text caveat.')
            cost+=' E has at most four source icons/card: at eight orders 32 uncached atlas draws/frame, up to +8 versus A (rojak). With recipe caching: 0 atlas draws/frame, eight cached-card blits/frame. The illustrated six-/ten-order queues total 18/34 source draws if uncached (A: 18/34); caching reduces these to 6/10 blits. These are icon draws, not measured GPU draw calls; no timing pass claimed.'
        sections.append(f'<section id="{option}"><h2>{option} · {name}</h2><p>{description}</p><p><b>Size / fit / kitchen:</b> '+'<br>'.join(summary)+f'</p><p><b>Floor:</b> PASS for the specified icon sizes at nominal 1080p design resolution (C uses its requested ≥28px line floor); no smaller identity badges. At 720p, 34 → 22.7 px and 28 → 18.7 px, matching the host’s 2/3 TV scaling. A passes size only, fails to identify ingredients. No overlap or cut-off in the shown layout; source font and live HUD caveats below.</p><p><b>Cost:</b> {cost}</p>'+''.join(rows)+'</section>')
    pre='''<header><div><h1>What do I build?</h1><p>T-23 · round 3 · TR-001 / TR-003</p><nav><a href="#A">A Today</a><a href="#E">E One row</a><a href="#B">B Results</a><a href="#C">C Lines</a><a href="#D">D Golden</a></nav></div><p>Real full-detail atlas frames. Readable recipe sizes. Explicit kitchen cost. A–D are retained from round 2. E adds a single result row at today’s card sizes, includes all seven dishes, both modes, native cards and 2× details beside a 720p TV.</p></header>
<aside><h2>Real maximum, real anchors</h2><p>orders.ts scaling = min(floor(cooks)+1, 6): co-op maximum six; versus up to four cooks/team gives five/team, ten total. Departures drain existing orders and never increase these bounds. panels.ts draws each kitchen’s entire queue; ViewModel’s six-element list does not limit the versus drawing loop. Co-op x=55+i×191; versus x=55+i×157 and x=1093+i×157. Cards end at y=1025. The shared clock is x=848–1072. This replaces round 1’s incorrect eight-card projection.</p><p>For A/E/B/C the real horizontal anchors stay unchanged. Taller cards grow upwards from y=1025. D co-op reserves four columns at x=55,301,547,793 and wraps the last two into a second row; D versus retains the real five/team anchors. Kitchen cost means pixels covered by the enlarged HUD, not a camera zoom or smaller cooks. The TV shows exactly the lost strip; no kitchen relocation is implied. This is a layout proposal, not a shipping layout pass for covered stations.</p><p>Shown co-op HUD reference boxes: Time 178, Score 178, Stars 233, right anchored at 1865 with 13 gaps, start x=1195. Six A/B/C cards end x=1188: only 7px clearance. D’s four columns end x=1026. Host hudPanelWidth actually measures current text every update, so wider live scores/stars may overlap A/B/C: <b>conditional fit, not a universal HUD pass</b>. Host title font DM Serif is not present locally; PNGs use bundled DM Sans Bold, so title metrics and HUD widths need integrator browser review. Stars are explicit geometric stars, avoiding missing-font tofu; host itself uses star glyphs, not numbers.</p><p>Floor: co-op result icons 34px; versus 34px for up to three, 28px for four; five result icons wrap 3+2 at 34px. C uses 34px co-op and 28px versus for each component/station. All crops first restore manifest trim/sourceSize. Result portions and raw ingredients then crop transparent alpha margins and fit their visible art to the stated size; step glyphs retain their original 34px canvases. Resize full-detail frames with Lanczos; 2× details use nearest-neighbour on those native cards. No half-detail frame is enlarged. Full-detail portions have 89px staging canvases; transparent-margin cropping is an explicit proposed presentation change so food identity reaches the stated footprint.</p><p>Atlas/transfer: items full page 254×938 = 238,252 pixels / 953,008 decoded bytes / 236,252 encoded bytes; step full page 34×318 = 10,812 pixels / 43,248 decoded bytes / 2,538 encoded bytes. Both already preload on full-detail host. Half-detail host currently loads HALF items but FULL steps: B/C/D/E must also preload FULL items before play to honour this board’s source rule. No new asset files; loading both item pages adds 236,252 transferred bytes and 953,008 decoded bytes versus half-only (or replace half with full and charge the difference). PERF-023 ≤8MB round closure already conservatively charges both resolutions. Local board PNGs are review artifacts, not deployed transfer. PERF-001 p95 ≤16.7ms, no frame &gt;50ms; no runtime performance pass claimed.</p><details><summary>Sources</summary><p>docs/games/tabao-rush.md §4, DESIGN §1–4 / HUD 5A trA, D-219/D-220/D-386/D-387, PERFORMANCE; rules/recipes.ts and orders.ts; host/view-model.ts, panels.ts, text.ts, versus-model.ts, item-model.ts, assets.ts; manifest.json full items and step atlases; tools/blender/step_icons.py. Offline Pillow build only; no browser tests. Change root data-theme to light or dark (default dark).</p></details></aside>'''
    extra='.compare{display:grid;grid-template-columns:1.618fr 1fr;gap:var(--ka-space-21);align-items:start}.compare figcaption{max-width:none}.compare a{display:block}.cards figure{max-width:100%}@media(max-width:700px){.compare{grid-template-columns:1fr}}'
    page='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>T-23 · Order cards round 3</title><style>'+CSS+extra+'</style><main>'+pre+''.join(sections)+'<aside><p>Rebuild: <code>python3 tools/boards/board_order_cards.py</code></p><details><summary>Generated PNG inventory</summary><p>'+'<br>'.join(FILES)+'</p></details></aside></main></html>'
    (OUT/'order-cards-board.html').write_text(page)
    for name in re.findall(r'(?:src|href)="([^"]+\.png)"',page):
        with Image.open(OUT/name) as img:img.verify()
    print('Wrote _board/order-cards-board.html and '+str(len(FILES))+' PNGs:')
    print('\n'.join(FILES))


if __name__=='__main__':main()
