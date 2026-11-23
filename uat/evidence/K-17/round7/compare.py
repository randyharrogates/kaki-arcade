from pathlib import Path
import json,gzip
r=Path(__file__).parent
summary=[]; changes=[]
for size in ['667x375','667x443','844x390','932x430','390x844']:
 old=json.loads(gzip.decompress((r/f'audit-pre-{size}.json.gz').read_bytes()));new=json.loads(gzip.decompress((r/f'audit-final-{size}.json.gz').read_bytes()));main=json.loads(gzip.decompress((r.parent/'round6'/f'audit-main-{size}.json.gz').read_bytes()))
 assert old.keys()==new.keys()==main.keys()
 changed=[k for k in old if old[k]!=new[k]]
 scales=[dict(input=k,old=old[k]['scale'],new=new[k]['scale']) for k in old if old[k]['scale']!=new[k]['scale']]
 banks=[k for k in old if k.startswith('bank/')]
 item=dict(size=size,inputs=len(old),changed=changed,scaleChanges=scales,bankRows=len(banks),bankNewlyUnfit=sum(old[k]['fits'] and not new[k]['fits'] for k in banks),bankNewlyScaled=[k for k in banks if old[k]['scale']==1 and new[k]['scale']<1],newlyScaledFromOne=[k for k in old if old[k]['scale']==1 and new[k]['scale']<1],newlyUnfitFromMain=[k for k in main if main[k]['fits'] and not new[k]['fits']])
 summary.append(item)
 changes.extend(dict(input=k,old=old[k],new=new[k]) for k in changed)
(r/'audit-summary.json').write_text(json.dumps(summary,indent=2))
(r/'audit-changes.json').write_text(json.dumps(changes,indent=2))
print(json.dumps(summary,indent=2))
