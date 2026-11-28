import { clientRectToBoard } from '@kaki/ui';
import type { MountedHostScreen, ScreenProps } from '../../../session-adapter';
import { getStage } from '../src/stages';
import type { LiftView } from '../src/types';
import { playLiftAudio } from './audio';
import { prepareArt } from './artwork';
import { makeScene } from './scene';
import { benchmarkScene, loadBenchmarkAssets } from './benchmark';
import './screen.css';

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, title = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = title;
  return el;
}
function clock(seconds: number) {
  const whole = Math.ceil(seconds);
  return String(Math.floor(whole / 60)) + ':' + String(whole % 60).padStart(2, '0');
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
    header.append(job,timer);
    screen.append(header,boards,brief);
    root.append(screen);
    let current = initial;
    let previous: LiftView | null = initial.soundHistory?.previous as LiftView | null ?? null;
    let version = 0;
    let layout = '';
    let panels: ReturnType<typeof buildPanel>[] = [];
    function buildPanel(team: number, split: boolean) {
      const panel = node('article','ll-arena');
      panel.dataset.team = String(team);
      const tally = node('strong','ll-tally');
      const canvas = node('canvas','ll-room');
      canvas.setAttribute('aria-label', split ? 'Crew ' + String(team+1) + ' moving floor' : 'Moving floor');
      const report = node('div','ll-report');
      const slip = node('small','ll-location','Delivery receipt');
      const heading = node('h2','ll-outcome');
      const detail = node('p','ll-detail');
      const metrics = node('dl','ll-metrics');
      const rows = ['Crew score','Elapsed','Previous best','Challenge'].map(label => {
        const value = node('dd','ll-value');
        metrics.append(node('dt','ll-key',label), value);
        return value;
      });
      report.append(slip,heading,detail,metrics);
      report.hidden = true;
      panel.append(canvas,tally,report);
      boards.append(panel);
      return {canvas,tally,report,heading,detail,rows,draw: undefined as ReturnType<typeof makeScene> | undefined};
    }
    function paint(opts: ScreenProps) {
      const v = opts.view as LiftView;
      const stage = getStage(v.stage);
      const split = v.mode === 'versus';
      screen.dataset.liftMode = v.mode;
      screen.dataset.finished = String(v.over);
      screen.dataset.liftStage = String(v.stage);
      if (import.meta.env.DEV) Reflect.set(screen,'__liftView',v);
      location.textContent = 'JOB ' + String(stage.id).padStart(2,'0') + '  /  ' + stage.location;
      title.textContent = stage.name;
      timer.textContent = clock(v.remaining);
      timer.dataset.urgent = String(!v.over && v.remaining <= 10);
      let caption = v.over ? stage.challenge : stage.brief;
      if (v.over && split) {
        const [red,blue] = v.arenas;
        if (red && blue) caption = red.score === blue.score ? 'Both crews share first place' : red.score > blue.score ? 'Red crew wins' : 'Blue crew wins';
      }
      brief.textContent = caption;
      for (const [i,a] of v.arenas.entries()) {
        const p = panels[i];
        if (!p) continue;
        p.tally.textContent = (split ? (a.team === 0 ? 'Red crew' : 'Blue crew') + '   ·   ' : '') + String(a.delivered) + ' / ' + String(a.total) + ' loaded';
        p.tally.dataset.bump = String(a.impacts > 0 && v.tick - a.lastImpactTick <= 20);
        p.draw?.(a,v.tick);
        p.report.hidden = !v.over && a.finishTick === null;
        if (!p.report.hidden) {
          p.heading.textContent = a.medal ? a.medal + ' medal' : v.remaining === 0 ? 'Time’s up' : 'Race finished';
          p.detail.textContent = 'Delivered ' + String(a.delivered) + ' of ' + String(a.total);
          const elapsed = a.finishTick === null ? stage.seconds - v.remaining : a.finishTick / 60;
          const values = [String(a.score),clock(elapsed),a.bestTicks === null ? 'No clear yet' : clock(a.bestTicks / 60),
            a.finishTick === null ? 'Unfinished' : a.challengeMet ? 'Complete' : 'Missed'];
          p.rows.forEach((row,index) => { row.textContent = values[index] ?? ''; });
        }
      }
      if (opts.sound) playLiftAudio(previous,v,opts.sound);
      previous = v;
      if (opts.soundHistory) opts.soundHistory.previous = v;
    }
    async function configure(opts: ScreenProps) {
      const v = opts.view as LiftView;
      const request = ++version;
      layout = [v.stage,v.mode,opts.detail].join('/');
      boards.replaceChildren();
      panels = v.arenas.map(a => buildPanel(a.team,v.mode === 'versus'));
      paint(opts);
      const images = await prepareArt(v.stage,opts.detail === 'half');
      if (version !== request) return;
      for (const p of panels) p.draw = makeScene(p.canvas,images,v.stage,opts.detail === 'half',v.mode === 'versus');
      paint(current);
      opts.contentBounds?.(() => [title,timer,...panels.map(p => p.tally)].map(el => clientRectToBoard(el.getBoundingClientRect(),current.width,current.height)));
    }
    return {
      ready: configure(initial),
      update(opts) {
        current = opts;
        const v = opts.view as LiftView;
        if ([v.stage,v.mode,opts.detail].join('/') !== layout) void configure(opts);
        else paint(opts);
      },
      destroy() { version++; current.contentBounds?.(null); screen.remove(); },
    };
  },
};
