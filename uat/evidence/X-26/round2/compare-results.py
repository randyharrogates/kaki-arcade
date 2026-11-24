import pathlib,json,re
root=pathlib.Path('uat/evidence/X-26/round2')
def records(stage):
 result={}
 text=(root/f'games__tabao-rush__src__rules__bots-every-level.test.ts-{stage}.log').read_text()
 for line in text.splitlines():
  if line.startswith('{'):
   d=json.loads(line)
   if all(k in d for k in ['level','seed','score','stars','dishes']): result[f'level/{d["level"]}/{d["seed"]}']={k:d[k] for k in ['score','stars','dishes']}
 text=(root/f'games__tabao-rush__src__rules__bots.test.ts-{stage}.log').read_text()
 for m in re.finditer(r'TABLE\s+(\d+)\s+(\d+)\s+\[\s*\[\s*(\d+),\s*(\d+),\s*\[[^\]]*\],\s*(\d+)\s*\]\s*\]',text):
  seed,size,dishes,score,stars=map(int,m.groups()); result[f'bots/{seed}/{size}']=dict(score=score,stars=stars,dishes=dishes)
 return result
before=records('before');after=records('final')
for name,value in [('before',before),('final',after)]: (root/f'deterministic-{name}.json').write_text(json.dumps(value,indent=2)+'\n')
assert len(before)==41,len(before)
assert before==after,'Deterministic mismatch'
print('All 41 changed-file score/star/dish records identical (32 level/seed + 9 crew/seed).')
print('The 96 tuning records in round 1 came from unchanged tuning.test.ts; no round-2 tuning claim.')
