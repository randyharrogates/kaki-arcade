#!/usr/bin/env python3
"""C-35 / PLAT-025: standalone team-layout study; no app assets or network."""
from pathlib import Path
from html import escape
import gzip

ROOT = Path(__file__).resolve().parents[2]
TOKENS = (ROOT / 'packages/ui/tokens.css').read_text()
NAMES = ['Randy', 'Mei', 'Arun', 'Siti', 'Jia', 'Dan', 'Nur', 'Kai']
TEAMS = [('Red', '--ka-team-red'), ('Blue', '--ka-team-blue'), ('Gold', '--ka-seat-3'), ('Green', '--ka-seat-4')]
CSS = '''
*{box-sizing:border-box}body{margin:0}h1,h2,p{margin:0}button{font:inherit;cursor:pointer}button:focus-visible{outline:3px solid var(--ka-ink);outline-offset:5px}
.screen{width:1920px;height:1080px;padding:55px;display:grid;grid-template-rows:auto 1fr auto;gap:34px;font-size:34px}
header{display:grid;grid-template-columns:1.618fr 1fr;gap:34px;align-items:center}h1{font:89px/1 var(--ka-font-display)}header p{text-align:right}footer{display:flex;gap:34px;align-items:center;justify-content:space-between}
button,.action{padding:13px 21px;min-height:55px;border:var(--ka-panel-edge);border-radius:13px;background:var(--ka-panel-treatment);color:var(--ka-panel-ink)}
.field{display:grid;gap:21px;min-height:0}.team{padding:21px;display:flex;flex-direction:column;gap:21px;min-width:0;border-top:8px solid var(--team)}h2{font:55px/1 var(--ka-font-display);display:flex;align-items:center;gap:13px}.swatch{width:34px;height:34px;flex-shrink:0;background:var(--team);border-radius:13px}
.roster{display:flex;flex-direction:column;gap:13px}.player{display:flex;align-items:center;gap:13px;min-width:0;font-weight:700}.seat{display:inline-grid;place-items:center;width:55px;height:55px;border-radius:9999px;color:var(--ka-seat-numeral);font:700 34px/1 var(--ka-font-mono);flex-shrink:0}.waiting{padding:13px 21px;display:flex;align-items:center;justify-content:center;gap:21px;font-size:34px}.waiting p{font-size:34px}
.A{grid-template-columns:repeat(var(--count),minmax(0,1fr));grid-template-rows:1fr auto}.A .waiting{grid-column:1/-1}
.B{grid-template-columns:1fr 1fr;grid-template-rows:1fr auto 1fr}.B .waiting{grid-column:1/-1;grid-row:2}.B .team:nth-child(3),.B .empty{grid-column:1;grid-row:3}.B .team:nth-child(4){grid-column:2;grid-row:3}.empty{display:grid;place-items:center;padding:21px}
.C{grid-template-rows:repeat(var(--count),1fr) auto}.C .team{flex-direction:row;align-items:center;gap:34px;padding:13px 21px}.C h2{width:377px;flex-shrink:0}.C .roster{flex-direction:row;gap:55px}
.D{grid-template-columns:1.618fr 1fr}.D .primary,.D .secondary{display:grid;gap:21px;min-height:0}.D .primary{grid-template-rows:1.618fr 1fr}.D .secondary{grid-template-rows:1.618fr 1fr}.D .waiting{flex-direction:column;text-align:center}
.phone{width:390px;height:844px;padding:21px;display:flex;flex-direction:column;gap:13px;font-size:21px}.phone header{gap:13px;font-size:13px}.phone h1{font-size:34px}.phone h2{font:700 21px/1.3 var(--ka-font-body)}.phone .seat{width:34px;height:34px;font-size:21px}.phone .choices{display:grid;grid-template-columns:1fr 1fr;gap:13px}.phone .choice{min-width:0;min-height:89px;border-top:8px solid var(--team);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-weight:700}.phone .choice small{font-size:13px}.phone .choice[aria-pressed=true]{outline:3px solid var(--ka-panel-ink)}.phone .actions{display:grid;gap:8px;margin-top:auto}.phone .actions button{font-size:21px}.phone.C .choices{grid-template-columns:1fr}.phone.C .choice{flex-direction:row;min-height:55px;justify-content:space-between}.phone.D .choices{grid-template-columns:1.618fr 1fr}.phone .note{font-size:13px}.phone .swatch{width:21px;height:21px}
'''

def seat(n):
    return f'<span class="seat" style="background:var(--ka-seat-{n})">{n}</span>'

def panel(t, count):
    name, token = TEAMS[t]
    ids = [t + 1, t + 1 + count]
    return f'<section class="team ka-panel" style="--team:var({token})"><h2><i class="swatch"></i>{name} · 2</h2><div class="roster">' + ''.join(f'<div class="player">{seat(n)}{NAMES[n-1]}</div>' for n in ids) + '</div></section>'

def waiting():
    return '<aside class="waiting ka-panel"><strong>Unassigned · 0</strong><p>Everyone has a team</p></aside>'

def tv(option, count):
    panels = [panel(i, count) for i in range(count)]
    if option == 'D':
        field = '<div class="primary">' + panels[0] + panels[1] + '</div><div class="secondary"><div class="primary">' + ''.join(panels[2:]) + '</div>' + waiting() + '</div>'
    else:
        field = ''.join(panels) + ('<div class="empty ka-panel">No fourth team · 3 teams selected</div>' if option == 'B' and count == 3 else '') + waiting()
    return f'<main class="screen"><header><h1>Pick a side</h1><p>Rabakz · {count} teams · {count*2} players</p></header><div class="field {option}" style="--count:{count}">{field}</div><footer><p>Tap your team on your phone. Randy starts.</p><span class="action">Start</span></footer></main>'

def phone(option):
    choices = ''.join(f'<button class="choice ka-panel" style="--team:var({token})" aria-pressed="{str(i==0).lower()}"><span><i class="swatch" style="display:inline-block"></i> {name}</span><small>{"✓ Your team" if i==0 else "Join team"} · 2 players</small></button>' for i,(name,token) in enumerate(TEAMS))
    return f'<main class="phone {option}"><header><div class="player">{seat(1)}Randy</div><p>Connected<br>Leader</p></header><h1>Pick a side</h1><p>Rabakz · 4 teams</p><div class="choices">{choices}</div><p>You’re on Red team.</p><p class="note">Choose your team or move players. Teams were balanced automatically.</p><div class="actions"><button class="ka-panel">Move players</button><button class="ka-panel">Back to game picker</button><button class="ka-panel">Start</button></div></main>'

def frame(body, theme, is_phone, title):
    w,h = (390,844) if is_phone else (1920,1080)
    doc = f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>{TOKENS}{CSS}</style><body class="ka-surface" data-theme="{theme}">{body}</body></html>'
    return f'<figure><figcaption>{title}</figcaption><div class="device" style="aspect-ratio:{w}/{h}" data-width="{w}" data-height="{h}"><iframe title="{title}" width="{w}" height="{h}" srcdoc="{escape(doc, quote=True)}"></iframe></div></figure>'

OPTIONS = [
 ('A','Columns','Equal team columns; unassigned strip below. Closest to board 3’s headed panels, but four columns narrow the roster.'),
 ('B','Quadrants','Equal 2 × 2 team panels; unassigned runs through the middle. Red and Blue stay top left and right; the three-team view reserves the fourth panel. Recommended: stable positions and room for names.'),
 ('C','Rows','One horizontal seat row per team, recalling the lobby. Best for long rosters; team locations differ from the centre-line field.'),
 ('D','Golden ratio','Main field splits 1.618:1. Each vertical stack splits 1.618:1; the secondary upper panel splits Gold:Green 1.618:1. Phone columns also split 1.618:1. At three teams, the fourth-team slot stays vacant. Unequal space is a visual hierarchy, never team capacity; less neutral than B.'),
]
sections = []
for key,name,note in OPTIONS:
    views = ''
    for theme,label in [('console','Light · Marble table'),('rabakz','Dark · existing Bandung tokens')]:
        views += f'<details {"open" if theme=="console" else ""}><summary>{label}</summary><div class="samples"><div class="tvs">' + frame(tv(key,3),theme,False,f'{key} · 3 teams / 6 players · 1920 × 1080') + frame(tv(key,4),theme,False,f'{key} · 4 teams / 8 players · 1920 × 1080') + '</div>' + frame(phone(key),theme,True,f'{key} · Leader phone · 390 × 844') + '</div></details>'
    sections.append(f'<section class="option ka-panel" id="{key}"><h2>{key} · {name}</h2><p>{note}</p><p><strong>Two teams:</strong> keep the current D-143 centre-line TV and two equal phone buttons unchanged; use this variant only for 3–4 teams.</p><p><strong>Cost:</strong> CSS grid + text + numbered seat markers; 0 images, 0 font downloads, 0 animation loops or blur. No app changes: +0 B to PERF-022’s 1,500,000 B shell budget. Future implementation must measure its CSS/JS delta against remaining shell headroom; no runtime lag claim is measured by this board. PERF-012 feedback must remain within one frame; PERF-001 remains binding.</p>{views}</section>')

OUTER = '''
*{box-sizing:border-box}body{margin:0;padding:21px;font-size:21px}main{max-width:1440px;margin:auto}h1{font:55px/1 var(--ka-font-display);margin:0}h2{font:34px/1 var(--ka-font-display);margin:0}p{margin:13px 0}header{display:grid;grid-template-columns:1.618fr 1fr;gap:21px;align-items:center}nav{display:flex;flex-wrap:wrap;gap:21px;margin:21px 0}a{color:var(--ka-ink)}.option{padding:21px;margin:34px 0}summary{cursor:pointer;padding:13px 0;font-weight:700}details+details{margin-top:13px}.samples{display:grid;grid-template-columns:minmax(0,1.618fr) minmax(0,1fr);gap:21px;align-items:start}.tvs{display:grid;gap:21px}figure{margin:0;min-width:0}figcaption{font-size:13px;margin-bottom:8px}.device{width:100%;position:relative;overflow:hidden}iframe{position:absolute;top:0;left:0;border:0;transform-origin:top left}.samples>figure{width:min(100%,390px);justify-self:center}code{overflow-wrap:anywhere}@media(max-width:700px){header,.samples{grid-template-columns:minmax(0,1fr)}body,.option{padding:13px}h1{font-size:34px}}
'''
PAGE = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>C-35 · Team setup options</title><style>{TOKENS}{OUTER}</style></head><body class="ka-surface"><main><header><h1>Team setup<br>Three & four teams</h1><p>C-35 · PLAT-025 · D-349<br>Layout study · 1440 × 890 board basis; fixed-size device canvases scaled to fit.</p></header><nav>{''.join(f'<a href="#{k}">{k} · {n}</a>' for k,n,_ in OPTIONS)}</nav><p>Red <code>--ka-team-red</code> · Blue <code>--ka-team-blue</code> · proposed Gold <code>--ka-seat-3</code> · proposed Green <code>--ka-seat-4</code>. Only Red and Blue have team tokens today; Gold and Green reuse seat tokens without adding colours. Seat colour and number remain personal identity (TR-061), independent of team.</p><p>All options use a 1.618:1 header grid, 55 px TV safe margins and kit CSS variables. Each surface uses one kit treatment: terrazzo or halftone on the canvas, a gradient on panels. Dark previews reuse the existing Rabakz palette, not a new console dark theme. Team names use panel ink; swatches carry colour, avoiding small coloured text. Fonts use installed kit fallbacks; no external fonts or scripts.</p><p>Balanced samples: 6 → 3 pairs; 8 → 4 pairs. Unassigned is visibly empty, matching automatic balance; it remains a named holding area. Phone shows the leader’s choice view, current-team tick and existing actions; controls are study mock-ups. Expand each dark preview to compare.</p>{''.join(sections)}<p>Rebuild: <code>python3 tools/boards/board_team_setup.py</code>. Static board only; no browser or performance tests were run.</p></main><script>
const observer = new ResizeObserver(entries => {{ for (const entry of entries) {{ const box=entry.target; box.firstElementChild.style.transform=`scale(${{box.clientWidth/Number(box.dataset.width)}})`; }} }});
document.querySelectorAll('.device').forEach(box=>observer.observe(box));
</script></body></html>'''

def main():
    output = ROOT / '_board/team-setup-board.html'
    output.parent.mkdir(exist_ok=True)
    output.write_text(PAGE)
    print(f'{output.relative_to(ROOT)}: {len(PAGE.encode()):,} bytes; {len(gzip.compress(PAGE.encode(), mtime=0)):,} bytes gzip; 24 device previews')

if __name__ == '__main__':
    main()
