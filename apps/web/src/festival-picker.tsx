import { useState } from 'preact/hooks';
import { festivalCatalogue, phoneCostume, savePhoneCostume } from './festival-costumes';
export function FestivalPicker({choose,room}:{choose:(key:string)=>void,room:string}) {
  const [session]=useState(()=>phoneCostume(room));
  const [selected,setSelected]=useState(session.selected);
  const [pass,setPass]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const [roster,setRoster]=useState<Record<string,string>|null>(session.roster);
  async function unlock(){
    if(busy)return;
    setBusy(true);
    try{session.roster=await festivalCatalogue(pass);setRoster(session.roster);savePhoneCostume(room,session);setPass('');setMessage('');}
    catch{setMessage('Could not unlock the cooks. Check your passcode and connection.');}
    finally{setBusy(false);}
  }
  return <details><summary>Festival cooks</summary>{roster?
    <label>Wok Kaki character <select value={selected} onChange={e=>{session.selected=e.currentTarget.value;setSelected(session.selected);savePhoneCostume(room,session);choose(session.selected);}}>
      <option value="">Original cook</option>{Object.entries(roster).map(([name,key])=><option key={name} value={key}>{name}</option>)}
    </select></label>:
    <form onSubmit={e=>{e.preventDefault();void unlock();}}>
      <label>Festival passcode <input type="password" maxLength={96} value={pass} onInput={e=>{setPass(e.currentTarget.value);}}/></label>
      <button disabled={!pass||busy}>{busy?'Unlocking…':'Unlock'}</button><span role="status">{message}</span>
    </form>}</details>;
}
