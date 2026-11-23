from pathlib import Path
import json,gzip
r=Path(__file__).parent
sizes=['667x375','667x443','844x390','932x430','390x844']
changes=[]; summaries=[]; lines=['# Final versus main d186d497 audit','', 'All sizes use the inherited audit play area: viewport height minus 68 px. Both leader states. Values are placement estimates, not browser measurements.','', '| Size | Inputs | Bank changed rows / label steps / shared group steps | Newly unfit bank / K05 | K05 eight cell width × height | Eight fits / steps |','| --- | --- | --- | --- | --- | --- |']
for size in sizes:
 old=json.loads(gzip.decompress((r/f'audit-main-{size}.json.gz').read_bytes()));new=json.loads(gzip.decompress((r/f'audit-final-{size}.json.gz').read_bytes())); assert old.keys()==new.keys()
 summary={'size':size,'inputs':len(old)}
 for group in ['bank/','K05/','K04/','shipped/']:
  counts=dict(inputs=0,stepRows=0,labelSteps=0,sharedGroupSteps=0,newlyUnfit=0,mainUnfit=0,finalUnfit=0)
  for key,a in old.items():
   if not key.startswith(group):continue
   b=new[key];counts['inputs']+=1
   ast=[p['steps'] for p in a['parts']];bst=[p['steps'] for p in b['parts']]
   counts['stepRows']+=ast!=bst
   counts['labelSteps']+=sum(x!=y for ap,bp in zip(ast,bst) for x,y in zip(ap,bp))
   counts['sharedGroupSteps']+=sum(min(ap or [0],key=lambda x:x or 0)!=min(bp or [0],key=lambda x:x or 0) for ap,bp in zip(ast,bst))
   counts['newlyUnfit']+=a['fits'] and not b['fits'];counts['mainUnfit']+=not a['fits'];counts['finalUnfit']+=not b['fits']
   if a!=b:changes.append(dict(input=key,main=a,final=b))
  summary[group]=counts
 # Exact K05 loop pairs, rather than the larger catalogue cross-product.
 pairs=[('picker' if n=='picker' else 'empty',n) for n in ['text','cards','cards-3','cards-5','stats','stats-second','rabakz','long-text','text-cards','grid','grid-words','empty','picker']]+[('picker','stats'),('picker','stats-second'),('long-answer','picker'),('eight','text')]
 subset=[f'K05/{l}/{v}/{size}/{leader}' for l,v in pairs for leader in ['false','true']]
 summary['actualK05']={'inputs':len(subset),'mainUnfit':[k for k in subset if not old[k]['fits']],'finalUnfit':[k for k in subset if not new[k]['fits']]}
 summaries.append(summary)
 eight=new[f'K05/eight/text/{size}/false'];p=eight['parts'][0];cols=p['columns'];rows=(8+cols-1)//cols
 cell=((p['width']-(cols-1)*eight['gap'])/cols,(p['height']-(rows-1)*eight['gap'])/rows)
 bank=summary['bank/'];lines.append(f"| {size} | {len(old)} | {bank['stepRows']} / {bank['labelSteps']} / {bank['sharedGroupSteps']} | {bank['newlyUnfit']} / {summary['K05/']['newlyUnfit']} | {cell[0]:g} × {cell[1]:g} | {eight['fits']} / {p['steps']} |")
 # lines+=['',f'Actual K05 loop at {size}: {len(subset)} rows, baseline unfit {len(summary["actualK05"]["mainUnfit"])}, final unfit {len(summary["actualK05"]["finalUnfit"])}.', '']
lines += ['', 'Exact K05 loop subset counts (includes both leader states; portrait is an additional audit, outside the UAT landscape loop):']
for item in summaries:
 lines.append(f"- {item['size']}: {item['actualK05']['inputs']} rows; main unfit {len(item['actualK05']['mainUnfit'])}, final unfit {len(item['actualK05']['finalUnfit'])}.")
(r/'audit-changes.json').write_text(json.dumps(changes,indent=2,ensure_ascii=False));(r/'audit-summary.json').write_text(json.dumps(summaries,indent=2));(r/'AUDIT.md').write_text('\n'.join(lines)+'\n')
print('\n'.join(lines))
