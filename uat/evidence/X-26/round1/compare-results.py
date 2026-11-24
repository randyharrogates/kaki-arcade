import json,re,pathlib,sys
root=pathlib.Path(__file__).resolve().parent
def records(stage):
 result={}
 for name in ['games__tabao-rush__src__rules__bots-every-level.test.ts','games__tabao-rush__src__rules__tuning.test.ts']:
  path=root/(name+'-'+stage+'.log')
  if not path.exists(): path=root/(name+'-before.log')
  for line in path.read_text().splitlines():
   if not line.startswith('{'): continue
   try: d=json.loads(line)
   except ValueError: continue
   if all(k in d for k in ['level','seed','score','stars','dishes']):
    key=f'{name}/{d["level"]}/{d["seed"]}/{d.get("size",8)}'
    result[key]={k:d[k] for k in ['score','stars','dishes']}
 text=(root/('games__tabao-rush__src__rules__bots.test.ts-'+stage+'.log')).read_text()
 for m in re.finditer(r'TABLE\s+(\d+)\s+(\d+)\s+\[\s*\[\s*(\d+),\s*(\d+),\s*\[[^\]]*\],\s*(\d+)\s*\]\s*\]',text):
  seed,size,dishes,score,stars=map(int,m.groups());result[f'bots/{seed}/{size}']=dict(score=score,stars=stars,dishes=dishes)
 return result
def diagnostics(stage):
 values=[]
 path=root/('games__tabao-rush__src__rules__bots-every-level.test.ts-'+stage+'.log')
 for line in path.read_text().splitlines():
  if not line.startswith('{'): continue
  d=json.loads(line)
  for key in ['p95','p99']: d.pop(key,None)
  values.append(d)
 return values
baseline=sys.argv[1] if len(sys.argv)>1 else 'before'
before=records(baseline);after=records('final')
(root/'deterministic-before.json').write_text(json.dumps(before,indent=2)+'\n');(root/'deterministic-final.json').write_text(json.dumps(after,indent=2)+'\n')
assert len(before)==137, f'Incomplete matrix: {len(before)} != 32 + 96 + 9'
assert before==after, 'Deterministic result mismatch'
assert diagnostics(baseline)==diagnostics('final'), 'Level diagnostics or performance sample count mismatch'
print(f'Identical scores, stars and dishes for all {len(before)} fixed seed/level/crew results.')
