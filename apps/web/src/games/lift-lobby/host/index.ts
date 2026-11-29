import { districtFor } from '../src/districts';
import { DISTRICT_BONUS, districtJob } from '../src/district-machines';
import { tutorialBoard } from './tutorial-board';
import { crewName,crewColour,raceHeadline } from './race-layout';
import { cargoState, nextRaceCargo, receiptCargo } from './manifest';
import { CREW } from '../src/crew';
import { claimFigure, crewBoard } from './crew-picker';
import { clientRectToBoard } from '@kaki/ui';
import type { MountedHostScreen, ScreenProps } from '../../../session-adapter';
import { eventsOf } from '../src/feedback';
import { medalTimes } from '../src/rules';
import { moverHazardMessage } from '../src/hazard-feedback';
import { cargoName } from '../src/venue-cargo';
import { FURNITURE, getStage, STAGES } from '../src/stages';
import type { Arena, LiftView, Mover } from '../src/types';
import { playLiftAudio } from './audio';
import { prepareArt } from './artwork';
import { makeScene } from './scene';
import { benchmarkScene, loadBenchmarkAssets } from './benchmark';
import './screen.css';

const furnitureKinds=Object.keys(FURNITURE);

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, title = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = title;
  return el;
}
function setText(el: HTMLElement, text: string) {
  if (el.textContent !== text) el.textContent = text;
}
function clock(seconds: number) {
  const whole = Math.ceil(seconds);
  return String(Math.floor(whole / 60)) + ':' + String(whole % 60).padStart(2, '0');
}
function raceTime(ticks: number) {
  const centiseconds = Math.floor(ticks * 100 / 60);
  return clock(Math.floor(centiseconds / 100)) + '.' + String(centiseconds % 100).padStart(2,'0');
}
export const LiftScreen: MountedHostScreen = {
  benchmarkScene, loadBenchmarkAssets,
  mount(root, initial) {
    const screen = node('section','ll-game');
    const header = node('header','ll-header');
    const job = node('div','ll-job');
    const location = node('small','ll-location');
    const title = node('h1','ll-title');
    const timer = node('time','ll-timer');
    const boards = node('div','ll-boards');
    const brief = node('p','ll-brief');
    brief.setAttribute('role','status');
    job.append(location,title);
    const timeBadge = node('div','ll-time-badge');
    timeBadge.append(node('span','ll-watch'),timer);
    header.append(job,timeBadge);
    const picker = crewBoard();
    const tutorial=tutorialBoard();
    screen.append(header,boards,brief,picker.el,tutorial.el);
    root.append(screen);
    let current = initial;
    let previous: LiftView | null = initial.soundHistory?.previous as LiftView | null ?? null;
    let version = 0;
    let layout = '';
    let played = false;
    let savedClaims:Mover[]=[];
    let contactTime: number | null = null;
    let contactFrame = 0;
    function resetContact() {
      cancelAnimationFrame(contactFrame);
      contactTime = null;
      contactFrame = 0;
      played = false;
    }
    let panels: ReturnType<typeof buildPanel>[] = [];
    function registerChrome() {
      current.contentBounds?.(() => {
        const elements = !tutorial.el.hidden ? Array.from(tutorial.el.children) : !picker.el.hidden ? [picker.el.querySelector('ol') ?? picker.el] : [job,timeBadge,brief,...panels.flatMap(p =>
          [p.tally,p.manifest,p.challenge,p.report,...(panels.length > 1 ? [p.canvas] : [])])];
        return elements.map(el => el.getBoundingClientRect())
          .filter(rect => rect.width > 0 && rect.height > 0)
          .map(rect => clientRectToBoard(rect,current.width,current.height));
      });
    }
    function buildPanel(arena:Arena, split: boolean, stage:number) {
      const team=arena.team;
      const panel = node('article','ll-arena');
      panel.dataset.team = String(team);
      const tally = node('strong','ll-tally');
      const parcel = node('span','ll-parcel');
      const count = node('span','ll-count');
      const label = split ? crewName(team) : 'Lorry';
      panel.setAttribute('aria-label',split?label:'Moving floor');
      panel.style.setProperty('--ll-team',crewColour(team));
      tally.append(parcel,node('small','ll-crew',label),count);
      const seats=node('small','ll-race-seats');
      tally.append(seats);
      const manifest = node('div','ll-manifest');
      const cargoHeading=node('strong','ll-remaining','Still to load');
      manifest.append(cargoHeading);
      const cargoRows=arena.items.map(item=>{
        const row=node('span','ll-cargo');
        row.dataset.item=String(item.id);
        const icon=node('i','ll-cargo-icon');
        if(item.signature) icon.classList.add('ll-venue-cargo-icon');
        const columns=item.signature?STAGES.length:furnitureKinds.length;
        const column=item.signature?stage-1:furnitureKinds.indexOf(item.kind);
        icon.style.backgroundSize=String(columns*100)+'% 100%';
        icon.style.backgroundPosition=String(column*100/(columns-1))+'% center';
        row.append(icon,node('span','ll-cargo-name',cargoName(item,stage)),node('b','ll-loaded','Loaded'));
        manifest.append(row);
        return row;
      });
      const claims=node('div','ll-final-claims');
      claims.setAttribute('aria-live','polite');
      const challenge = node('p','ll-challenge');
      const hero = node('img','ll-lorry');
      hero.alt = 'The moving crew with their loaded lorry';
      const canvas = node('canvas','ll-room');
      canvas.setAttribute('aria-label', split ? label+' moving floor' : 'Moving floor');
      const report = node('div','ll-report');
      const slip = node('small','ll-location',split ? label + ' · Delivery receipt' : 'Delivery receipt');
      const seal = node('span','ll-seal');
      seal.setAttribute('aria-hidden','true');
      const heading = node('h2','ll-outcome');
      const detail = node('p','ll-detail');
      const metrics = node('dl','ll-metrics');
      const rows = ['Crew score','Elapsed','Previous best','Challenge','Gold time','Silver time'].map(label => {
        const value = node('dd','ll-value');
        metrics.append(node('dt','ll-key',label), value);
        return value;
      });
      const stamp=node('strong','ll-best-stamp','New best');
      const list=node('p','ll-receipt-cargo');
      const lastLoad=node('span','ll-receipt-loaded');
      report.append(seal,slip,heading,stamp,detail,metrics,lastLoad,list);
      report.hidden = true;
      panel.append(canvas,tally,challenge,manifest,hero,report,claims);
      boards.append(panel);
      return {panel,canvas,tally,seats,count,challenge,manifest,cargoHeading,cargoRows,claims,claimUntil:-1,nextManifest:0,lastTick:-1,hero,report,heading,detail,rows,stamp,list,lastLoad,lastDelivered:-1,draw: undefined as ReturnType<typeof makeScene> | undefined};
    }
    function paint(opts: ScreenProps) {
      const v = opts.view as LiftView;
      if (import.meta.env.DEV) Reflect.set(screen,'__liftView',v);
      const claimed=picker.paint(v,opts.localLeader === true);
      if(claimed.length) savedClaims=claimed;
      if(v.crew) savedClaims=[];
      const teaching=Boolean(v.tutorial);
      const tutorialChanged=screen.dataset.tutorial!==String(teaching);
      if (tutorialChanged) screen.dataset.tutorial=String(teaching);
      tutorial.paint(v,opts.localSeat,opts.localDevice);
      const selecting=String(Boolean(v.crew));
      const pickerChanged=screen.dataset.selectingCrew!==selecting;
      if(pickerChanged) screen.dataset.selectingCrew=selecting;
      if(v.crew || teaching) {
        if(screen.dataset.finished==='true') screen.dataset.finished='false';
        if((pickerChanged || tutorialChanged) && panels[0]?.draw) registerChrome();
        return;
      }
      const finalClaims=savedClaims;
      savedClaims=[];
      const stage = getStage(v.stage);
      const split = v.mode === 'versus';
      // Simulation stops on the final placement. Give the hands and load their remaining
      // contact frames without advancing gameplay, the match clock or its audio history.
      if (!v.over) played = true;
      if (v.over && played) {
        if (v.arenas.some(a => a.finishTick === v.tick)) contactTime = performance.now();
        played = false;
      }
      const releaseAge = contactTime === null ? 34 : Math.floor((performance.now()-contactTime)*.06);
      const showReport = v.over;
      const visualTick = v.tick + (v.over ? Math.min(34,releaseAge) : 0);
      if (v.over && releaseAge<34 && !contactFrame) contactFrame = requestAnimationFrame(() => {
        contactFrame = 0;
        paint(current);
      });
      const presentationChanged = screen.dataset.finished !== String(showReport);
      if(presentationChanged) screen.dataset.finished = String(showReport);
      setText(timer,clock(v.over ? Math.floor(v.tick/60) : v.remaining));
      const timeLabel=(v.over ? 'Elapsed ' : 'Remaining ') + timer.textContent;
      if(timer.getAttribute('aria-label')!==timeLabel) timer.setAttribute('aria-label',timeLabel);
      const urgent=String(!v.over && v.remaining<=10);
      if(timer.dataset.urgent!==urgent) timer.dataset.urgent=urgent;
      const quad=v.arenas.length>2;
      let caption = v.over || quad ? stage.challenge : stage.brief;
      if (v.over && split) {
        caption=raceHeadline(v.arenas);
      }
      let danger: string | undefined;
      if (!v.over) {
        for (const arena of v.arenas) {
          if (arena.finishTick !== null) continue;
          for (const mover of arena.movers) {
            danger = moverHazardMessage(stage,mover,v.tick,arena);
            if (danger) break;
          }
          if (danger) break;
        }
      }
      // Alternate the two jobs in the existing footer. Hazard warnings always take priority.
      const bonusWindow=!v.over && v.tick%960<360 && v.arenas.some(a=>!a.districtMachine?.claimed && a.finishTick===null);
      const dispatch=districtJob(stage.id);
      const dispatchCue=dispatch.task+' (+'+String(DISTRICT_BONUS)+') · '+districtFor(stage).directions;
      const signed=v.arenas.find(a=>a.districtMachine?.claimed && v.tick-a.districtMachine.changedAt<180);
      const receipt=signed && !v.over ? (split ? crewName(signed.team)+' · ' : '')+dispatch.name+' dispatched · +'+String(DISTRICT_BONUS) : undefined;
      setText(brief,danger ?? receipt ?? (bonusWindow ? dispatchCue : v.over ? caption : caption+' · Gold corners mark cargo'));
      for (const [i,a] of v.arenas.entries()) {
        const p = panels[i];
        if (!p) continue;
        if (split) {
          setText(p.challenge,stage.challenge);
          if(quad) setText(p.seats,a.movers.map(m=>'P'+String(m.seat)).join(' · '));
        }
        if(finalClaims.length) {
          p.claims.replaceChildren();
          for(const mover of finalClaims) if(a.movers.some(m=>m.id===mover.id)) {
            const index=mover.characterIndex??mover.seat-1;
            const token=node('span','ll-claim-ticket');
            const text=node('span','ll-claim-caption');
            text.append(node('b','',CREW[index]),node('small','','P'+String(mover.seat)+' · '+mover.name));
            token.style.setProperty('--ll-seat','var(--ka-seat-'+String(mover.seat)+')');
            token.append(claimFigure(index),text);p.claims.append(token);
          }
          p.claimUntil=p.claims.childElementCount ? v.tick+72 : -1;
        }
        if(p.claimUntil>=0 && (v.tick>=p.claimUntil || v.over)) {
          p.claims.replaceChildren();p.claimUntil=-1;
        }
        if(p.lastDelivered!==a.delivered || visualTick>=p.nextManifest || visualTick<p.lastTick) {
          setText(p.count,String(a.delivered)+' / '+String(a.total));
          const {opening,stamped,nextChange,relayStamped}=cargoState(a,visualTick);
          p.nextManifest=nextChange;
          let visible=false;
          const next=quad?nextRaceCargo(a,v.stage):undefined;
          a.items.forEach((item,j)=>{
            const row=p.cargoRows[j];if(!row) return;
            const status=stamped.has(item.id)?'loaded':opening!==undefined && item.id===(quad?next:opening)?'first':'pending';
            row.dataset.status=status;
            row.hidden=quad ? !(stamped.size?stamped.has(item.id):item.id===next) : split ? item.delivered && status!=='loaded' : status==='pending';
            visible ||= !row.hidden;
          });
          p.manifest.dataset.visible=String(visible);
          setText(p.cargoHeading,relayStamped ? 'Relay stamp earned' : quad?(stamped.size?'Loaded':'To load'):split?(stamped.size?'Loading manifest':'Still to load'):stamped.size?'Loading receipt':'First load');
          p.lastDelivered=a.delivered;
        }
        p.lastTick=visualTick;
        const closing=showReport && a.finishTick!==null && releaseAge<34;
        if(p.panel.dataset.closing!==String(closing)) p.panel.dataset.closing=String(closing);
        const bump=String(a.impacts>0 && v.tick-a.lastImpactTick<=20);
        if(p.tally.dataset.bump!==bump) p.tally.dataset.bump=bump;
        p.draw?.(a,visualTick);
        if(p.report.hidden===showReport) p.report.hidden=!showReport;
        if (!p.report.hidden) {
          setText(p.heading,a.medal ? a.medal+' medal' : v.remaining===0?'Time’s up':'Race finished');
          const receipt=receiptCargo(a,v.stage);
          p.stamp.hidden=!receipt.record;
          setText(p.list,receipt.label+' · '+receipt.list);
          const delivered=eventsOf(a).filter(e=>e.kind==='delivery' && e.tick===v.tick && e.item!==null)
            .map(e=>a.items.find(item=>item.id===e.item)).filter(item=>item!==undefined);
          p.lastLoad.hidden=!delivered.length;
          if(delivered.length) setText(p.lastLoad,delivered.map(item=>cargoName(item,v.stage)).join(' · ')+'  ✓ Loaded');
          p.detail.textContent = ['Delivered ' + String(a.delivered) + ' of ' + String(a.total), a.skillStamp, a.relayStampTick !== undefined && 'Relay stamp', a.secretFound && 'Secret relic recovered', a.districtMachine?.claimed && dispatch.name+' +'+String(DISTRICT_BONUS)].filter(Boolean).join(' · ');
          const elapsed = a.finishTick ?? v.tick;
          p.report.dataset.medal = a.medal ?? '';
          p.hero.alt = a.finishTick === null ? 'The job floor at the end of the shift' : 'The crew and their loaded lorry';
          p.report.parentElement?.setAttribute('data-cleared',String(a.finishTick !== null));
          const targets = medalTimes(stage,a.startingCrew);
          const values = [String(a.score),raceTime(elapsed),a.bestTicks === null ? 'No clear yet' : raceTime(a.bestTicks),
            a.finishTick === null ? 'Unfinished' : a.challengeMet ? 'Complete' : 'Missed',raceTime(targets.gold),raceTime(targets.silver)];
          p.rows.forEach((row,index) => { row.textContent = values[index] ?? ''; });
        }
      }
      if ((presentationChanged || pickerChanged || tutorialChanged) && panels[0]?.draw) registerChrome();
      if (opts.sound) playLiftAudio(previous,v,opts.sound);
      previous = v;
      if (opts.soundHistory) opts.soundHistory.previous = v;
    }
    async function configure(opts: ScreenProps) {
      const v = opts.view as LiftView;
      const request = ++version;
      resetContact();
      layout = [v.stage,v.mode,v.arenas.length,opts.detail].join('/');
      screen.dataset.liftMode=v.mode;
      screen.dataset.quad=String(v.arenas.length>2);
      screen.dataset.liftStage=String(v.stage);
      const stage=getStage(v.stage);
      setText(location,'JOB ' + String(stage.id).padStart(2,'0') + '  /  ' + stage.location);
      setText(title,stage.name);
      for (const p of panels) p.draw?.dispose();
      boards.replaceChildren();
      panels = v.arenas.map(a => buildPanel(a,v.mode === 'versus',v.stage));
      paint(opts);
      const images = await prepareArt(v.stage);
      if (version !== request) return;
      for (const [i,p] of panels.entries()) {
        p.panel.style.setProperty('--ll-venue-sheet','url('+images.venueCargo.src+')');
        p.hero.src = images.receipt.src;
        p.manifest.style.setProperty('--ll-sheet','url(' + JSON.stringify(images.furniture.src) + ')');
        p.draw = makeScene(p.canvas,images,v.stage,opts.detail === 'half',v.arenas.length>2?'quadrant':v.mode==='versus');
        // Prepare the actual playing context, including its first shadow and lit pass,
        // behind the portrait picker. The last claim reveals these same canvases.
        const arena=v.arenas[i];
        if((v.crew || v.tutorial) && arena) p.draw(arena,v.tick);
      }
      paint(current);
      registerChrome();
    }
    return {
      ready: configure(initial),
      update(opts) {
        current = opts;
        const v = opts.view as LiftView;
        if ([v.stage,v.mode,v.arenas.length,opts.detail].join('/') !== layout) void configure(opts);
        else paint(opts);
      },
      destroy() { for (const p of panels) p.draw?.dispose(); version++; resetContact(); current.contentBounds?.(null); screen.remove(); },
    };
  },
};
