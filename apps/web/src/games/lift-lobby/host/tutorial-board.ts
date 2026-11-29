import { getStage } from '../src/stages';
import { tutorialPages } from '../src/stage-guide';
import type { LiftView } from '../src/types';
import { crewName } from './race-layout';

// The overview is the same photograph already used by the job selector.
const overview=import.meta.glob<string>('./art/thumb-*.webp',{eager:true,import:'default',query:'?url'});
const details=import.meta.glob<string>('./art/tutorial/*.webp',{eager:true,import:'default',query:'?url'});
const chapterNames=['Moving','Hazard','Job route','Bonus dispatch'];

function element<K extends keyof HTMLElementTagNameMap>(tag:K,className:string) {
  const el=document.createElement(tag);el.className=className;return el;
}
export function tutorialBoard() {
  const el=element('section','ll-tutorial');
  el.setAttribute('aria-label','Job tutorial');
  el.dataset.liftTutorial='';
  el.hidden=true;
  const header=element('header','ll-guide-head');
  const location=element('p','ll-location');
  const title=element('h1','ll-guide-title');
  header.append(location,title);
  const card=element('article','ll-guide-card');
  const lesson=element('div','ll-guide-copy');
  const chapter=element('p','ll-guide-chapter');
  const heading=element('h2','ll-guide-heading');
  const body=element('p','ll-guide-body');
  lesson.append(chapter,heading,body);
  const photo=element('img','ll-guide-photo');
  card.append(lesson,photo);
  const footer=element('footer','ll-guide-foot');
  const rosterHeading=element('p','ll-guide-roster-title');
  const progress=element('ol','ll-guide-roster');
  progress.setAttribute('aria-label','Crew tutorial progress');
  const help=element('p','ll-guide-controls');
  footer.append(rosterHeading,progress,help);
  el.append(header,card,footer);
  let last='';
  return {el,paint(view:LiftView,localSeat?:number,localDevice?:'keyboard'|'controller') {
    const seats=view.tutorial;
    el.hidden=!seats;
    if(!seats) {last='';return;}
    const ordered=[...seats].sort((a,b)=>a.seat-b.seat);
    const movers=view.arenas.flatMap(arena=>arena.movers.map(m=>({id:m.id,name:m.name,team:arena.team})));
    const key=JSON.stringify([view.stage,view.mode,ordered,movers,localSeat,localDevice]);
    if(key===last) return;
    last=key;
    const stage=getStage(view.stage),pages=tutorialPages(stage.id,view.mode);
    const active=ordered.filter(seat=>seat.online && !seat.done);
    const reader=active.find(seat=>seat.seat===localSeat)??active[0];
    const page=reader?.page??0,content=pages[page];
    if(!content) return;
    const readerId=reader?'P'+String(reader.seat):'';
    el.dataset.page=String(page);
    el.dataset.readerSeat=reader?String(reader.seat):'';
    location.textContent='Job '+String(stage.id).padStart(2,'0')+'  /  '+stage.location;
    title.textContent=stage.name;
    chapter.textContent='Tutorial '+String(page+1)+' of '+String(pages.length)+'  /  '+(chapterNames[page]??'Job route');
    heading.textContent=content.title;
    body.textContent=content.body;
    const ref=String(stage.id);
    const detail=page===1 ? 'hazard' : page===2 ? 'route' : page===3 ? 'district' : '';
    const src=details['./art/tutorial/'+detail+'-'+ref+'.webp']??overview['./art/thumb-'+ref+'.webp'];
    if(src && photo.getAttribute('src')!==src) photo.src=src;
    photo.alt=page===3 ? content.title+' dispatch equipment' : page===1 ? stage.name+' hazard lane' : page===2 && details['./art/tutorial/route-'+ref+'.webp'] ? stage.name+' freight route' : stage.name+' overhead floor plan';
    const live=ordered.filter(s=>s.online);
    const completed=live.filter(s=>s.done).length;
    rosterHeading.textContent=live.length ? String(completed)+' of '+String(live.length)+' ready'+(reader && live.length>1?' · Showing '+readerId+'’s page':'') : 'Waiting for a controller to reconnect';
    const tokens=ordered.map(s=>{
      const mover=movers.find(m=>m.id===s.id),li=element('li','ll-guide-seat');
      const status=s.online?(s.done?'Ready':String(s.page+1)+' / '+String(pages.length)):'Offline';
      li.textContent='P'+String(s.seat)+' · '+status;
      li.dataset.focused=String(s.id===reader?.id);
      li.style.setProperty('--ll-seat','var(--ka-seat-'+String(s.seat)+')');
      li.setAttribute('aria-label',['Player '+String(s.seat),mover?.name,view.mode==='versus'&&mover?crewName(mover.team):undefined,status].filter(Boolean).join(', '));
      return li;
    });
    progress.replaceChildren(...tokens);
    const keyboard=reader?.seat===localSeat && localSeat!==undefined && localDevice==='keyboard';
    const actions=[page>0?(keyboard?'Q Back':'□ Back'):undefined,(keyboard?'E ':'○ ')+(page===pages.length-1?'Ready':'Next'),keyboard?'R Skip tutorial':'△ Skip tutorial'].filter(Boolean).join('    ·    ');
    help.textContent=actions+'   —   The clock starts when everyone is ready.';
  }};
}
