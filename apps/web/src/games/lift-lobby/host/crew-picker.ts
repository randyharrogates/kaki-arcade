import {crewName} from './race-layout';
import { crewPortraitUrls } from '../portraits';
import { CREW, portraitId } from '../src/crew';
import type { LiftView, Mover } from '../src/types';

const roles = ['Towline handler','Lift marshal','Packing specialist','Building caretaker','Dispatcher','Heavy rigger','Stock counter','Route surveyor'];

export function claimFigure(index:number) {
  const figure=document.createElement('i');
  figure.className='ll-claim-figure';
  figure.setAttribute('aria-hidden','true');
  figure.style.setProperty('--ll-claim-row',String(index*100/(CREW.length-1))+'%');
  return figure;
}

export function crewBoard() {
  const el = document.createElement('section');
  el.dataset.liftCrewPicker = '';
  el.className = 'll-crew-picker';
  el.setAttribute('aria-label','Crew selection');
  const title = document.createElement('h1');
  title.textContent = 'Choose your mover';
  const status = document.createElement('p');
  status.className = 'll-pick-status';
  const strip = document.createElement('ol');
  const cards = CREW.map((name,index) => {
    const card = document.createElement('li');
    card.dataset.characterIndex = String(index);
    const portrait = document.createElement('img');
    portrait.alt = '';
    const url = crewPortraitUrls[portraitId(index)];
    if (url) portrait.src = url;
    const label = document.createElement('h2');
    label.textContent = name;
    const role = document.createElement('span');
    role.className = 'll-pick-role';
    role.textContent = roles[index] ?? '';
    const focus = document.createElement('div');
    focus.className = 'll-pick-focus';
    const owner = document.createElement('span');
    owner.className = 'll-pick-owner';
    const image=document.createElement('div');image.className='ll-portrait-frame';
    image.append(portrait,claimFigure(index));card.append(image,focus,label,role,owner);
    strip.append(card);
    return {card,focus,owner};
  });
  const guidance = document.createElement('p');
  guidance.className = 'll-pick-help';
  const padHelp = 'Move the stick to browse · Press ○ to choose';
  guidance.textContent = padHelp;
  el.append(title,status,strip,guidance);
  el.hidden = true;
  let previous = '';
  let lastPicks:LiftView['crew'];
  function paint(view: LiftView, localSeat: boolean):Mover[] {
    const help = localSeat ? padHelp + ' · Keyboard: arrows + E' : padHelp;
    if (guidance.textContent !== help) guidance.textContent = help;
    const picks = view.crew;
    if(el.hidden===Boolean(picks)) el.hidden=!picks;
    if (!picks) {
      previous='';
      const accepted=lastPicks?view.arenas.flatMap(a=>a.movers).filter(m=>m.connected && m.characterIndex!==undefined &&
        lastPicks?.some(p=>p.id===m.id && p.choice!==m.characterIndex)):[];
      lastPicks=undefined;return accepted;
    }
    lastPicks=picks;
    const movers = view.arenas.flatMap(a=>a.movers);
    const crews=new Map(view.arenas.flatMap(a=>a.movers.map(m=>[m.id,crewName(a.team)] as const)));
    const key = picks.map(p=>[p.seat,p.cursor,p.choice,p.online,crews.get(p.id),movers.find(m=>m.id===p.id)?.name].join(':')).join('/');
    if (key === previous) return [];
    previous = key;
    const online = picks.filter(p=>p.online);
    status.textContent = String(online.filter(p=>p.choice!==null).length) + ' / ' + String(online.length) + ' ready';
    cards.forEach(({card,focus,owner},index)=>{
      const claim = picks.find(p=>p.choice===index);
      const seat = claim ? String(claim.seat) : '';
      if (seat && card.dataset.claimedSeat && card.dataset.claimedSeat !== seat) {
        card.querySelector('.ll-claim-figure')?.replaceWith(claimFigure(index));
      }
      card.dataset.claimedSeat = seat;
      owner.textContent = claim ? ['P'+String(claim.seat),movers.find(m=>m.id===claim.id)?.name,view.mode==='versus'?crews.get(claim.id):undefined].filter(Boolean).join(' · ') : 'Available';
      focus.replaceChildren();
      if (claim) card.style.setProperty('--ll-seat','var(--ka-seat-'+String(claim.seat)+')');
      for (const p of picks.filter(p=>p.online && p.cursor===index && p.choice!==index)) {
        const pin = document.createElement('b');
        pin.textContent = ['P'+String(p.seat),view.mode==='versus'?crews.get(p.id):undefined].filter(Boolean).join(' · '); pin.style.background = 'var(--ka-seat-'+String(p.seat)+')';
        focus.append(pin);
      }
    });
    return [];
  }
  return {el,paint};
}
