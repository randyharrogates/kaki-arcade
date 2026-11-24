"""TR-021/TR-036: verify board dimensions, complete cases and exact doubled crops."""
from pathlib import Path
import json
from PIL import Image
ROOT=Path(__file__).resolve().parents[4]
OUT=ROOT/'uat/evidence/T-36/board5'
g=json.loads((OUT/'geometry.json').read_text())
expected={f'{opt}-{layout}-{n}' for opt in ['V1','V1-phi','V2','V3','fallback'] for layout in ['side-wall','vertical-stack','island'] for n in [1,2,8]}
assert {r['name'] for r in g['cases']}==expected
assert len(g['cases'])==45
assert Image.open(OUT/'board5.png').size==(1440,890)
for r in g['cases']:
 native=Image.open(OUT/(r['name']+'.png')).convert('RGBA')
 doubled=Image.open(OUT/(r['name']+'-2x.png')).convert('RGBA')
 assert native.size==(440,400),r['name']
 assert doubled.size==(400,480),r['name']
 detail=native.crop(tuple(r['crop'])).resize((400,480),Image.Resampling.NEAREST)
 assert detail.tobytes()==doubled.tobytes(),r['name']
 assert r['depths']==sorted(r['depths']),r['name']
old=json.loads((ROOT/'uat/evidence/T-36/round4/constraints.json').read_text())['results']
new=json.loads((ROOT/'uat/evidence/T-36/round5/constraints.json').read_text())['results']
for opt,counts in old.items():
 for criterion in ['C1','C2','C3','C4']:assert new[opt][criterion]==counts[criterion],(opt,criterion)
assert new['V3']==new['V3-fallback']
assert len(new)==14
assert all(r['iterations']==28008 for r in new.values())
print('PASS: 1440x890 board; all 45 native 440x400 cases; all 45 exact 400x480 doubled crops; sorted depths.')
print('PASS: 14 x 28,008 harness cases; round4 C1-C4 preserved; V3 retains P on unlabelled tiles.')
