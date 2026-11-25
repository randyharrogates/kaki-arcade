from pathlib import Path
import subprocess,os,json
root=Path('uat/evidence/T-39/round13'); files=Path('uat/evidence/T-39/round5/tests-list-final.log').read_text().splitlines()
(root/'tests-list-final.log').write_text('\n'.join(files)+'\n')
checks=[('probes',['pnpm','exec','vitest','run',files[0],'-t','round8']),('movement',['pnpm','exec','vitest','run',files[0]]),('stations',['pnpm','exec','vitest','run','games/tabao-rush/src/rules/stations.test.ts']),('corridor',['pnpm','exec','vitest','run','tools/uat/wok-coverage.test.ts','-t','clears the throat']),('bot-matrix',['pnpm','exec','vitest','run','games/tabao-rush/src/rules/bots-round2-matrix.test.ts']),('tests',['pnpm','exec','vitest','run',*files]),('tsc',['pnpm','exec','tsc','-b']),('tsc-build',['pnpm','exec','tsc','-b','tsconfig.build.json']),('eslint',['pnpm','exec','eslint','games/tabao-rush/src/rules/movement.test.ts','games/tabao-rush/src/rules/state.ts','games/tabao-rush/src/rules/level.ts','--max-warnings','0']),('syntax',['node','--check','uat/slices/T-19-wok-coverage.mjs']),('design',['pnpm','run','lint:design'])]
results=[]
for name,args in checks:
 with (root/(name+'-final.log')).open('w') as f:
  f.write('command: '+' '.join(args)+'\n');f.flush()
  r=subprocess.run(args,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,'VITEST_MAX_WORKERS':'2'})
  f.write('\nexit='+str(r.returncode)+'\n')
 results.append({'gate':name,'exit':r.returncode});(root/'check-exits.json').write_text(json.dumps(results,indent=2)+'\n')
 print(name+': exit='+str(r.returncode),flush=True)
 if name=='bot-matrix':
  def records(p):
   out=[]
   for l in p.read_text().splitlines():
    try:v=json.loads(l)
    except ValueError:continue
    if v.get('matrix'):out.append(v)
   return out
  main=records(Path('uat/evidence/T-39/round4/main-matrix.log'));current=records(root/'bot-matrix-final.log')
  diff=[{'main':a,'candidate':b} for a,b in zip(main,current) if a!=b]
  good=len(main)==len(current)==66 and not diff
  (root/'matrix-correspondence.json').write_text(json.dumps({'main':len(main),'candidate':len(current),'equal':66-len(diff) if len(current)==66 else None,'changed':diff,'pass':good},indent=2)+'\n')
  results.append({'gate':'bot-correspondence','exit':0 if good else 1});(root/'check-exits.json').write_text(json.dumps(results,indent=2)+'\n')
(root/'complete.txt').write_text('All gates completed. Sources not yet restored; inspect results.\n')
