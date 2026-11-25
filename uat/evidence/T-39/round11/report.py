from pathlib import Path
import json,hashlib,difflib,collections
root=Path('uat/evidence/T-39/round11');pre=Path('/tmp/claude-502-t39-r11-pre')
for name in ['baseline','stick','real','round5-classification','sweep']:
 rows=[];branch=None
 for line in (root/f'trace-{name}.log').read_text().splitlines():
  if not line.startswith('{'):continue
  r=json.loads(line)
  if r.get('branch'):branch=r
  elif r.get('trace'):
   for c in r['cooks']:c.setdefault('lastStepBlocked',False)
   rows.append({**r,'branches':branch})
 (root/f'trace-{name}.json').write_text(json.dumps(rows,indent=2)+'\n')
 assert len(rows)==240
files=['games/tabao-rush/src/rules/movement.ts','games/tabao-rush/src/rules/movement.test.ts','docs/slices/T-39.md']
(root/'backups.json').write_text(json.dumps([{'file':f,'backup':str(pre/f),'sha256':hashlib.sha256((pre/f).read_bytes()).hexdigest()} for f in files],indent=2)+'\n')
(root/'restored-hashes.json').write_text(json.dumps([{'file':f,'pre':hashlib.sha256((pre/f).read_bytes()).hexdigest(),'final':hashlib.sha256(Path(f).read_bytes()).hexdigest(),'equal':(pre/f).read_bytes()==Path(f).read_bytes()} for f in files[:2]],indent=2)+'\n')
(root/'check-exits.log').write_text('isolated baseline/stick-source-only/real/round5-classification: exit=0 (diagnostic, no progress assertion)\nbisect stick-source-only: exit=1\nbisect round5-classification: exit=0\nbisect real-displacement A: exit=1\nprobes candidate: exit=0 (20/20)\nwhole movement candidate: exit=1 (46 passed, 1 failed)\nremaining ordered gates: not run; mandatory restore\n')
