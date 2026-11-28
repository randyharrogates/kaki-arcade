import { crewBoard } from './crew-picker';
import { clientRectToBoard } from '@kaki/ui';
import type { MountedHostScreen, ScreenProps } from '../../../session-adapter';
import { eventsOf } from '../src/feedback';
import { medalTimes } from '../src/rules';
import { FURNITURE, getStage } from '../src/stages';
import type { LiftView } from '../src/types';
import { playLiftAudio } from './audio';
import { art, prepareArt } from './artwork';
import { makeScene } from './scene';
import { benchmarkScene, loadBenchmarkAssets } from './benchmark';
import './screen.css';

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
    job.append(location,title);
    const timeBadge = node('div','ll-time-badge');
    timeBadge.append(node('span','ll-watch'),timer);
    header.append(job,timeBadge);
    const picker = crewBoard();
    screen.append(header,boards,brief,picker.el);
    root.append(screen);
    let current = initial;
    let previous: LiftView | null = initial.soundHistory?.previous as LiftView | null ?? null;
    let version = 0;
    let layout = '';
    let played = false;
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
        const elements = !picker.el.hidden ? [picker.el.querySelector('ol') ?? picker.el] : [job,timeBadge,brief,...panels.flatMap(p =>
          [p.tally,p.manifest,p.challenge,p.report,...(panels.length > 1 ? [p.canvas] : [])])];
        return elements.map(el => el.getBoundingClientRect())
          .filter(rect => rect.width > 0 && rect.height > 0)
          .map(rect => clientRectToBoard(rect,current.width,current.height));
      });
    }
    function buildPanel(team: number, split: boolean) {
      const panel = node('article','ll-arena');
      panel.dataset.team = String(team);
      const tally = node('strong','ll-tally');
      const parcel = node('span','ll-parcel');
      const count = node('span','ll-count');
      const crewName = split ? (team === 0 ? 'Red crew' : 'Blue crew') : 'Lorry';
      tally.append(parcel,node('small','ll-crew',crewName),count);
      const manifest = node('div','ll-manifest');
      const challenge = node('p','ll-challenge');
      const hero = node('img','ll-lorry');
      hero.alt = 'The moving crew with their loaded lorry';
      const canvas = node('canvas','ll-room');
      canvas.setAttribute('aria-label', split ? 'Crew ' + String(team+1) + ' moving floor' : 'Moving floor');
      const report = node('div','ll-report');
      const slip = node('small','ll-location',split ? crewName + ' · Delivery receipt' : 'Delivery receipt');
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
      report.append(seal,slip,heading,detail,metrics);
      report.hidden = true;
      panel.append(canvas,tally,challenge,manifest,hero,report);
      boards.append(panel);
      return {canvas,tally,count,challenge,manifest,hero,report,heading,detail,rows,lastDelivered:-1,draw: undefined as ReturnType<typeof makeScene> | undefined};
    }
    function paint(opts: ScreenProps) {
      const v = opts.view as LiftView;
      picker.paint(v,opts.localLeader === true);
      const selecting=String(Boolean(v.crew));
      if(screen.dataset.selectingCrew!==selecting) screen.dataset.selectingCrew=selecting;
      if(v.crew) {
        if(screen.dataset.finished==='true') screen.dataset.finished='false';
        return;
      }
      const stage = getStage(v.stage);
      const split = v.mode === 'versus';
      // Simulation stops on the final placement. Give the hands and load their remaining
      // contact frames without advancing gameplay, the match clock or its audio history.
      if (!v.over) played = true;
      if (v.over && played) {
        if (v.arenas.some(a => a.finishTick === v.tick)) contactTime = performance.now();
        played = false;
      }
      const releaseAge = contactTime === null ? 20 : Math.floor((performance.now()-contactTime)*.06);
      const showReport = v.over && releaseAge >= 20;
      const visualTick = v.tick + (contactTime === null ? 0 : Math.min(20,releaseAge));
      if (v.over && !showReport && !contactFrame) contactFrame = requestAnimationFrame(() => {
        contactFrame = 0;
        paint(current);
      });
      const presentationChanged = screen.dataset.finished !== String(showReport);
      if(presentationChanged) screen.dataset.finished = String(showReport);
      if (import.meta.env.DEV) Reflect.set(screen,'__liftView',v);
      setText(timer,clock(v.over ? Math.floor(v.tick/60) : v.remaining));
      const timeLabel=(v.over ? 'Elapsed ' : 'Remaining ') + timer.textContent;
      if(timer.getAttribute('aria-label')!==timeLabel) timer.setAttribute('aria-label',timeLabel);
      const urgent=String(!v.over && v.remaining<=10);
      if(timer.dataset.urgent!==urgent) timer.dataset.urgent=urgent;
      let caption = v.over ? stage.challenge : stage.brief;
      if (v.over && split) {
        const [red,blue] = v.arenas;
        if (red && blue) caption = red.score === blue.score ? 'Both crews share first place' : red.score > blue.score ? 'Red crew wins' : 'Blue crew wins';
      }
      setText(brief,caption);
      for (const [i,a] of v.arenas.entries()) {
        const p = panels[i];
        if (!p) continue;
        // Let the hands open and the load settle before the printed counter advances.
        if (split) setText(p.challenge,stage.challenge);
        const settling = showReport ? [] : eventsOf(a).filter(e => e.kind === 'delivery' && visualTick-e.tick < 12);
        const printed = a.delivered - settling.length;
        if (p.lastDelivered !== printed) {
          p.count.textContent = String(printed) + ' / ' + String(a.total);
          p.manifest.replaceChildren();
          if (split) {
            const remaining = a.items.filter(item => !item.delivered || settling.some(e => e.item === item.id));
            const kinds = new Set(remaining.map(item => item.kind));
            p.manifest.append(node('strong','ll-remaining','Still to load'));
            for (const kind of kinds) {
              const amount = remaining.filter(item => item.kind === kind).length;
              const cargo = node('span','ll-cargo');
              const icon = node('i','ll-cargo-icon');
              // A CSS window on the decoded game atlas keeps the manifest tied to the actual load.
              const row = art.furnitureRows[kind];
              icon.style.setProperty('--ll-cell-row',String(row));
              cargo.append(icon,node('span','ll-cargo-name',FURNITURE[kind].name + (amount > 1 ? ' ×' + String(amount) : '')));
              p.manifest.append(cargo);
            }
          }
          p.lastDelivered = printed;
        }
        const bump=String(a.impacts>0 && v.tick-a.lastImpactTick<=20);
        if(p.tally.dataset.bump!==bump) p.tally.dataset.bump=bump;
        p.draw?.(a,visualTick);
        if(p.report.hidden===showReport) p.report.hidden=!showReport;
        if (!p.report.hidden) {
          p.heading.textContent = a.medal ? a.medal + ' medal' : v.remaining === 0 ? 'Time’s up' : 'Race finished';
          p.detail.textContent = 'Delivered ' + String(a.delivered) + ' of ' + String(a.total);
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
      if (presentationChanged && panels[0]?.draw) registerChrome();
      if (opts.sound) playLiftAudio(previous,v,opts.sound);
      previous = v;
      if (opts.soundHistory) opts.soundHistory.previous = v;
    }
    async function configure(opts: ScreenProps) {
      const v = opts.view as LiftView;
      const request = ++version;
      resetContact();
      layout = [v.stage,v.mode,opts.detail].join('/');
      screen.dataset.liftMode=v.mode;
      screen.dataset.liftStage=String(v.stage);
      const stage=getStage(v.stage);
      setText(location,'JOB ' + String(stage.id).padStart(2,'0') + '  /  ' + stage.location);
      setText(title,stage.name);
      for (const p of panels) p.draw?.dispose();
      boards.replaceChildren();
      panels = v.arenas.map(a => buildPanel(a.team,v.mode === 'versus'));
      paint(opts);
      const images = await prepareArt(v.stage);
      if (version !== request) return;
      for (const [i,p] of panels.entries()) {
        p.hero.src = images.receipt.src;
        p.manifest.style.setProperty('--ll-sheet','url(' + JSON.stringify(images.furniture.src) + ')');
        p.manifest.style.setProperty('--ll-cols',String(art.furnitureDirections));
        p.manifest.style.setProperty('--ll-rows',String(images.furniture.height / (art.cell.h * .5)));
        p.draw = makeScene(p.canvas,images,v.stage,opts.detail === 'half',v.mode === 'versus');
        // Prepare the actual playing context, including its first shadow and lit pass,
        // behind the portrait picker. The last claim reveals these same canvases.
        const arena=v.arenas[i];
        if(v.crew && arena) p.draw(arena,v.tick);
      }
      paint(current);
      registerChrome();
    }
    return {
      ready: configure(initial),
      update(opts) {
        current = opts;
        const v = opts.view as LiftView;
        if ([v.stage,v.mode,opts.detail].join('/') !== layout) void configure(opts);
        else paint(opts);
      },
      destroy() { for (const p of panels) p.draw?.dispose(); version++; resetContact(); current.contentBounds?.(null); screen.remove(); },
    };
  },
};
