#!/usr/bin/env python3
"""C-37: reproducible, offline TV-selection study (PLAT-020/023/025, TR-061)."""
from html import escape
from pathlib import Path
import gzip

ROOT = Path(__file__).resolve().parents[2]
TOKENS = (ROOT / 'packages/ui/tokens.css').read_text()
NAMES = ['Randy', 'Mei', 'Arun', 'Siti', 'Jia', 'Dan', 'Nur', 'Kai']
HEADS = ['Cap', 'Uncle', 'Auntie', 'Makcik', 'Bun', 'Specs', 'Turban', 'Songkok']
CSS = '''
*{box-sizing:border-box}body,h1,h2,p{margin:0}body{font-family:var(--ka-font-body)}
.tv{width:1920px;height:1080px;padding:55px;display:grid;grid-template-rows:auto 1fr auto;gap:34px;font-size:34px}
h1{font:89px/1 var(--ka-font-display)}h2{font:55px/1 var(--ka-font-display)}header,footer{display:flex;justify-content:space-between;align-items:center;gap:21px}small{font-size:21px}.panel{background:var(--ka-panel-treatment);border:var(--ka-panel-edge);border-radius:13px;color:var(--ka-panel-ink);padding:21px}
.field{min-height:0;display:grid;gap:21px}.cookgrid{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;gap:21px}.cook{display:flex;flex-direction:column;justify-content:space-between;gap:8px;position:relative}.head{font:55px/1 var(--ka-font-display);text-align:center;border-bottom:3px dashed var(--ka-panel-edge-colour);padding:13px}.cursors{display:flex;gap:8px;flex-wrap:wrap}.seat{display:inline-grid;place-items:center;width:55px;height:55px;border-radius:9999px;background:var(--seat);color:var(--ka-seat-numeral);font:700 34px/1 var(--ka-font-mono);flex-shrink:0}.cursor{outline:3px solid var(--ka-panel-ink);outline-offset:5px}.roster{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}.person{display:flex;align-items:center;gap:13px;font-size:21px}.cookbody{display:grid;grid-template-rows:1fr auto;gap:21px}.B .cookgrid{grid-template-columns:repeat(8,1fr);grid-template-rows:1fr}.B .head{writing-mode:vertical-rl;align-self:center}.B .roster{grid-template-columns:repeat(8,1fr)}.B .person{flex-direction:column;align-items:start}.C .cookbody{grid-template-columns:1.618fr 1fr;grid-template-rows:1fr}.C .roster{grid-template-columns:1fr 1fr;align-content:start}.quadrants{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr auto 1fr;gap:21px}.team{border-top:8px solid var(--team);display:flex;flex-direction:column;gap:21px}.members{display:flex;gap:34px}.members .person{font-size:34px}.waiting{grid-column:1/-1;text-align:center;padding:8px}.team:nth-child(3){grid-row:3}.team:nth-child(4){grid-column:2;grid-row:3}.B .members .person{outline:3px solid var(--ka-panel-ink);outline-offset:5px}.C .team{display:grid;grid-template-columns:1fr 1.618fr;align-items:center}.C .members{flex-direction:column;gap:13px}.settings{display:grid;grid-template-columns:1fr 1fr;gap:34px}.gameidentity{display:flex;flex-direction:column;justify-content:center;gap:34px}.rows{display:flex;flex-direction:column;gap:13px}.row{display:flex;justify-content:space-between;align-items:center;gap:21px;padding:21px;border:3px solid var(--ka-panel-edge-colour);border-radius:13px}.focus{outline:5px solid var(--ka-highlight);outline-offset:5px}.B .settings{grid-template-columns:1fr;grid-template-rows:auto 1fr}.B .gameidentity{flex-direction:row;justify-content:space-between;align-items:center}.B .rows{display:grid;grid-template-columns:1fr 1fr}.C .settings{grid-template-columns:1fr 1.618fr}.start{font-weight:700}.phone{width:390px;height:844px;padding:21px;display:flex;flex-direction:column;gap:21px;font-size:21px}.phone header{font-size:13px}.phone .seat{width:34px;height:34px;font-size:21px}.status{font-size:13px;white-space:nowrap}.controls{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;gap:21px}.stick{width:233px;height:233px;border:3px solid var(--ka-stick-outline);border-radius:9999px;display:grid;place-items:center}.knob{width:89px;height:89px;border-radius:9999px;background:var(--ka-panel-treatment);border:3px solid var(--ka-stick-outline)}.pad{font-size:55px;text-align:center;line-height:1}.faces{display:flex;gap:34px;align-items:center}.face{width:110px;height:110px;border-radius:9999px;display:grid;place-items:center;color:var(--ka-on-colour);font:89px/1 var(--ka-font-body)}.circle{background:var(--ka-shape-circle)}.cross{background:var(--ka-shape-cross)}.watch .controls{opacity:var(--ka-opacity-taken)}.phone.land{width:844px;height:390px}.land .controls{flex-direction:row}.land .stick{width:233px;height:233px}.land footer{font-size:13px}.phone.C .controls{justify-content:center;flex:1.618}.phone.C footer{flex:1;align-items:center}.phone.C.land .controls{display:grid;grid-template-columns:1.618fr 1fr}.phone.C.land footer{flex:0}.phone.B .stick{border-radius:13px}
'''


def seat(n, cursor=False):
    return f'<span class="seat {"cursor" if cursor else ""}" style="--seat:var(--ka-seat-{n})">{n}</span>'


def cooks(option):
    # All eight cursors are visible; seats 1 and 8 demonstrate shared focus.
    positions = [[1, 8], [2], [3], [4], [5], [6], [7], []]
    cards = ''
    for i, head in enumerate(HEADS):
        taken = i in (1, 3, 5)
        cards += f'<section class="cook panel"><div class="head">{head}</div><strong>Cook {i+1}</strong><div class="cursors">{"".join(seat(n, True) for n in positions[i])}</div><small>{f"✓ Taken · Seat {i+1}" if taken else "Available"}</small></section>'
    roster = ''.join(f'<div class="person">{seat(n)}<span>{NAMES[n-1]}<br>{"✓ Ready" if n in (2,4,6) else "Not ready"}</span></div>' for n in range(1,9))
    return f'<div class="cookbody"><div class="cookgrid">{cards}</div><aside class="roster panel">{roster}</aside></div>'


def teams(option):
    panels = ''
    for i, (name, token) in enumerate([('Red','team-red'),('Blue','team-blue'),('Gold','seat-3'),('Green','seat-4')]):
        members = ''.join(f'<div class="person">{seat(n, option == "B")}{NAMES[n-1]}</div>' for n in (i+1,i+5))
        panels += f'<section class="team panel" style="--team:var(--ka-{token})"><h2>{name} · 2</h2><div class="members">{members}</div></section>'
    return f'<div class="quadrants">{panels}<div class="waiting panel">Unassigned · 0 — everyone has a team</div></div>'


def settings(option):
    rows = ''.join(f'<div class="row {"focus" if i==1 else ""}"><span>{label}</span><strong>{value}</strong></div>' for i,(label,value) in enumerate([('Level','‹ Hawker lane ›'),('Team size','‹ 8 cooks ›'),('Mode','‹ Co-op ›'),('Start','○ Confirm')]))
    return f'<div class="settings panel"><div class="gameidentity"><h2>Wok Kaki</h2><p>Cook together.<br>Serve the neighbourhood.</p><small>Expanded game tile · 8 players<br>Randy chooses · everyone watches</small></div><div class="rows">{rows}</div></div>'


def tv(screen, option):
    titles = ['Pick your cook', 'Pick a side', 'Wok Kaki · Set up']
    hints = ['Stick moves · ○ takes + readies · × releases', '← → ↑ ↓ move your own marker · Randy: ○ starts', '↑ ↓ focus · ← → change value · ○ confirms Start · × back']
    content = [cooks, teams, settings][screen](option)
    action = '<div class="panel">Leader: Team size ‹ 8 cooks ›</div>' if screen == 0 else '<div class="panel start">○ Start · Randy</div>' if screen == 1 else '<small>Leader focus visible to all</small>'
    return f'<main class="tv {option}"><header><h1>{titles[screen]}</h1><p>8 players · {"Rabakz · 4 teams" if screen==1 else "Wok Kaki"}</p></header>{content}<footer><small>{hints[screen]}</small>{action}</footer></main>'


def phone(screen, option, landscape=False, watcher=False):
    statuses = ['You are on Cook 3 · Circle to take', 'You are on Red · Stick to move', 'Team size: 8 · Left/Right to change']
    status = 'Randy chooses · Watch the TV' if watcher else statuses[screen]
    move = '<div class="pad">↑<br>← · →<br>↓</div>' if screen == 2 else '<div class="knob"></div>'
    footer = '× Release · ○ Take' if screen == 0 else '× Back · ○ Start' if screen == 1 else '× Back · ○ Choose'
    return f'<main class="phone {option} {"land" if landscape else ""} {"watch" if watcher else ""}"><header><span>{seat(3 if screen==0 else 2 if watcher else 1)} {"Arun" if screen==0 else "Mei" if watcher else "Randy"}</span><span>Connected · {"Player" if watcher or screen==0 else "Leader"}</span></header><p class="status">{status}</p><div class="controls"><div class="stick">{move}</div><div class="faces"><span class="face cross">×</span><span class="face circle">○</span></div></div><footer><span>Look at the TV</span><span>{footer}</span></footer></main>'


def frame(body, theme, width, height, label):
    doc = f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>{TOKENS}{CSS}</style><body class="ka-surface" data-theme="{theme}">{body}</body></html>'
    return f'<figure><figcaption>{label} · {width} × {height}</figcaption><div class="device" style="aspect-ratio:{width}/{height}" data-width="{width}"><iframe title="{label}" width="{width}" height="{height}" srcdoc="{escape(doc,quote=True)}"></iframe></div></figure>'


OPTIONS = [
 [('A','Grid + ready rail','Two rows of four cooks, ready rail underneath. Closest to today’s eight-head grid.'),('B','Cook bench','Eight cooks in a single bench with a matching seat rail. Wider scan; less room for labels.'),('C','Golden picker','Cook grid : ready sidebar = φ:1. Phone movement : action region = φ:1 in landscape; control : footer allocation = φ:1 in portrait.')],
 [('A','Names in quadrants','Chosen B quadrants, with numbered names directly in each corner. Minimal visual change.'),('B','Outlined markers','Same equal quadrants, with outlined personal markers to emphasise who moves. Team colour remains independent of seat colour.'),('C','Golden quadrant interiors','All four quadrants stay equal. Inside each, roster : team heading = φ:1; no team gets more space. Phone proportions follow C above.')],
 [('A','Tile + focus rows','Expanded tile identity on the left, settings on the right. Familiar read-only mirror becomes focusable.'),('B','Tile header + row pairs','Expanded tile heading spans the top; settings form a two-column reading order. More width per setting, less direct vertical navigation.'),('C','Golden expanded tile','Settings : game identity = φ:1. Phone proportions follow C above; focus and controller behaviour stay identical.')],
]
COST = 'CSS/DOM only; no images, canvas, downloaded fonts, filters or animation loops. Board adds 0 B to shipped code. Future CSS/JS counts against PERF-022 (1.5 MB host) and PERF-020 (300 KB / 2 s controller); PERF-024 gains no image memory. PERF-001/002 (16.7/33.3 ms p95) and PERF-010/011 (50/120 ms input p95) remain unmeasured. PERF-012 needs local press feedback within one frame.'
OUTER = '''
*{box-sizing:border-box}body{margin:0;padding:21px;font:21px/1.3 var(--ka-font-body)}main{max-width:1440px;margin:auto;min-width:0}h1{font:55px/1 var(--ka-font-display)}h2{font:34px/1 var(--ka-font-display)}h3{font-size:21px}p{margin:13px 0}nav{display:flex;flex-wrap:wrap;gap:21px}a{color:var(--ka-ink)}article{padding:21px;margin:34px 0}summary{cursor:pointer;padding:13px 0}.samples{display:grid;grid-template-columns:minmax(0,1.618fr) minmax(0,1fr);gap:21px;align-items:start}.phones{display:grid;gap:21px}figure{margin:0;min-width:0}figcaption{font-size:13px;margin-bottom:8px}.device{width:100%;overflow:hidden;position:relative}iframe{position:absolute;inset:0;border:0;transform-origin:top left}.portrait{max-width:390px}code{overflow-wrap:anywhere}@media(max-width:700px){body,article{padding:13px}.samples{grid-template-columns:minmax(0,1fr)}h1{font-size:34px}}
'''


def main():
    sections = []
    for screen, name in enumerate(['Cook picker · TR-061', 'Team setup · PLAT-025', 'Game settings · PLAT-020 / PLAT-023']):
        sections.append(f'<h2 id="screen-{screen}">{screen+1}. {name}</h2>')
        for option, title, note in OPTIONS[screen]:
            previews = ''
            for theme, label in [('console','Light · Marble table'),('rabakz','Dark · existing Bandung palette')]:
                views = frame(tv(screen,option),theme,1920,1080,f'{name} · {option} · TV')
                phones = '<div class="portrait">'+frame(phone(screen,option),theme,390,844,f'{option} · Phone portrait')+'</div>'+frame(phone(screen,option,True),theme,844,390,f'{option} · Phone landscape')
                if screen == 2:
                    phones += frame(phone(screen,option,True,True),theme,844,390,f'{option} · Non-leader · dimmed controller')
                previews += f'<details open><summary>{label}</summary><div class="samples">{views}<div class="phones">{phones}</div></div></details>'
            runtime = 'Future per-frame work: at most eight cursor transforms while held; reuse nodes, no allocation or tween while held.' if screen == 0 else 'Future movement: update only the moved seat’s transform on input; no permanent per-frame loop.' if screen == 1 else 'Future focus/value updates on input only; no per-frame work. Use kit 233 ms ease-in-out for discrete focus moves; reduced motion removes tween.'
            sections.append(f'<article class="ka-panel"><h3>{option} · {title}</h3><p>{note}</p><p><strong>Cost:</strong> {COST} {runtime}</p>{previews}</article>')
    page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>C-37 · Selection on TV</title><style>{TOKENS}{OUTER}</style></head><body class="ka-surface"><main><h1>Selection on TV<br>Phone in your hands</h1><p>C-37 · D-355 / D-348 / D-352 / D-350 · PLAT-020, PLAT-023, PLAT-025, TR-061</p><nav><a href="#screen-0">Cook picker</a><a href="#screen-1">Team setup</a><a href="#screen-2">Game settings</a></nav><p>Static design study: three alternatives per screen, paired with portrait and landscape controllers. 1440 × 890 board basis; fixed 1920 × 1080 TV and 390 × 844 / 844 × 390 phone canvases scale to fit. Controls are illustrations, not interactive app code.</p><p>Retain marble, paper panels, numbered seat colours and expanded game tiles. Dark studies reuse kit Bandung tokens, not a proposed new console palette. System font fallbacks only. One kit treatment per surface. Cook names are typographic placeholders for today’s heads: no new art is proposed.</p><p><strong>Cook rules:</strong> stick snaps each personal cursor through the 2 × 4 grid; multiple cursors can share a card and stack numbered badges. Circle takes an available cook and sets Ready; Cross releases and clears Ready. A taken cook says “Taken” plus seat number and tick. Simultaneous takes are resolved by the host; refused player keeps focus and sees “Taken by Seat N”. All eight statuses remain visible. Leader moves past the grid’s bottom edge to Team size, Left/Right changes it, Circle confirms; Cross returns. At eight human players no smaller value is allowed; bots may fill spare seats. The sample shows 3 ready and 5 choosing.</p><p><strong>Team rules:</strong> each phone moves only its own marker. Left/Right changes column; Up/Down changes row; at outer edges stay put, no wrap. Red ↔ Blue, Gold ↔ Green; Red ↕ Gold, Blue ↕ Green. Balanced automatically at entry; moves may unbalance. Leader Circle starts; others see “Randy starts”. Cross backs out for the leader. No team-count choice.</p><p><strong>Settings rules:</strong> only the leader drives focus (D-352); other controllers stay visible and dimmed. Up/Down follows displayed reading order, Left/Right changes the focused value, Circle on Start confirms, Cross returns. Multi-select fields expand within the same tile: Up/Down focuses choices, Left/Right toggles, Cross returns to rows. Everyone sees the same focus; invalid values show a reason and cannot start.</p><p>Recommendation for integrator review: A cook grid, B outlined team markers, C expanded settings. Choices are not recorded by this board.</p>{''.join(sections)}<p>Rebuild: <code>python3 tools/boards/board_tv_selection.py</code>. No browser tests or runtime performance measurements.</p></main><script>const observer=new ResizeObserver(entries=>{{for(const entry of entries){{const box=entry.target;box.firstElementChild.style.transform=`scale(${{box.clientWidth/Number(box.dataset.width)}})`;}}}});document.querySelectorAll('.device').forEach(box=>observer.observe(box));</script></body></html>'''
    output = ROOT / '_board/tv-selection-board.html'
    output.parent.mkdir(exist_ok=True)
    output.write_text(page)
    print(f'{output.relative_to(ROOT)}: {len(page.encode()):,} bytes; {len(gzip.compress(page.encode(),mtime=0)):,} bytes gzip; 60 previews')


if __name__ == '__main__':
    main()
