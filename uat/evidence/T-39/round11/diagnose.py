from pathlib import Path
import json,re
base=Path('/tmp/claude-502-t39-r11-pre/games/tabao-rush/src/rules')
m=base.joinpath('movement.ts').read_text()
t=base.joinpath('movement.test.ts').read_text()
data=json.loads(re.search(r'AssertionError: (.*): expected',Path('uat/evidence/T-39/round10/tests-final.log').read_text()).group(1))
fixture='''\nit('TR-022 round11 isolated trace', () => {\n const level = map(['##############', '#.....##.....#', '#............#', '#.....##.....#', '##############']);\n const fixture = FIXTURE;\n for (const phase of [0,1]) {\n let probe: readonly Cook[] = [fixture.before as Cook, fixture.blocker as Cook];\n const held = createTick({ frames: new Map([[fixture.before.id, frame(fixture.axes[0]!, fixture.axes[1]!) ]]) });\n for(let step=0;step<120;step++) {\n const previous = probe;\n probe = moveCooks(level, probe, held, phase+step);\n console.log(JSON.stringify({trace:true,phase,step,stick:fixture.axes, cooks:probe.map((c,i)=>({id:c.id,x:c.x,y:c.y,dx:c.x-previous[i]!.x,dy:c.y-previous[i]!.y,lastStepBlocked:c.traffic?.lastStepBlocked}))}));\n invariants(level,probe);\n }\n console.log(JSON.stringify({result:true,phase,progress:(probe[0]!.x-fixture.before.x)*fixture.axes[0]+(probe[0]!.y-fixture.before.y)*fixture.axes[1]}));\n }\n});\n'''.replace('FIXTURE',json.dumps(data))
Path('games/tabao-rush/src/rules/movement.test.ts').write_text(t+fixture)
m=m.replace('  let manualBlocked = false;\n','').replace("  manualBlocked = dominantBlock === 'cook';","  const manualBlocked = dominantBlock === 'cook';")
Path('uat/evidence/T-39/round11/lint-base.txt').write_text(m)
# Temporary branch instrumentation, removed before final checks.
needle='  if (dash) {\n'
trace='''  if (cook.id === 'p2' && Math.abs(x + 0.7435996271669865) < 1e-12) console.log(JSON.stringify({branch:true,tick,stick:[x,y],nearCross,combined,yielding,yielded,contact:dominantBlock,slide:dominantBlock === 'cook' && forward < magnitude*magnitude*SIDESTEP*0.25,forward,nearby:cooks.filter(c=>c.id!==cook.id).map(c=>({id:c.id,x:c.x,y:c.y,dx:c.vx/STEPS_PER_SECOND,dy:c.vy/STEPS_PER_SECOND,lastStepBlocked:c.traffic?.lastStepBlocked,stick:inputs.frames.get(c.id)?.axes ?? [0,0]}))}));\n'''
for variant in ['baseline','stick','real']:
 s=m
 if variant=='stick':
  s=s.replace('other.traffic?.lastStepBlocked ? other.vx / WALK_SPEED\n      : ','').replace('other.traffic?.lastStepBlocked ? other.vy / WALK_SPEED\n      : ','')
 if variant=='real':
  s=re.sub(r'const ox = other.traffic\?\.lastStepBlocked.*?const otherMagnitude', 'const ox = other.vx / WALK_SPEED;\n    const oy = other.vy / WALK_SPEED;\n    const otherMagnitude',s,flags=re.S)
 Path('uat/evidence/T-39/round11/'+variant+'.txt').write_text(s.replace(needle,trace+needle,1))
