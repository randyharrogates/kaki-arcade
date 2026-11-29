import { joinCookStatus } from './cook-status';
import { colourTokenVar, crossfade, pulse, reducedMotion } from '../../../packages/ui/src/index';
import { cookName, HEADS, FESTIVAL_HEADS } from '../src/rules/cook-picker';
import type { View } from './model';
import './cook-picker.css';
function assign<T extends object, K extends keyof T>(target: T, key: K, value: T[K]) {
  if (target[key] !== value) target[key] = value;
}
function label(target: HTMLElement, value: string) {
  if (target.getAttribute('aria-label') !== value) target.setAttribute('aria-label', value);
}
export function createCookPicker(root: HTMLElement, portraits: ReadonlyMap<string,string>) {
  const screen = document.createElement('section'); screen.className = 'tr-cook-picker'; screen.setAttribute('aria-label', 'Cook picker');
  const header = document.createElement('header'); screen.append(header);
  const heading = document.createElement('h1'); heading.textContent = 'Pick your cook'; header.append(heading);
  const hint = document.createElement('span'); hint.className = 'tr-cook-hint'; hint.textContent = 'Stick moves · Circle takes + readies · Cross releases'; header.append(hint);
  const grid = document.createElement('div'); grid.className = 'tr-cook-grid'; screen.append(grid);
  function createCell(head: string, index: number) {
    const cell = document.createElement('div'); cell.className = 'tr-cook-card';
    const name = document.createElement('strong'); name.textContent = cookName(index);
    const art = document.createElement('div'); art.className = 'tr-cook-art';
    if (index < HEADS.length) {
      const image = document.createElement('img'); image.src = portraits.get(head) ?? ''; image.alt = cookName(index);
      art.append(image);
    } else {
      const ns = 'http://www.w3.org/2000/svg';
      const crop = document.createElementNS(ns, 'svg');
      crop.setAttribute('viewBox', [128 * (index % 4), 170 * Math.floor((index - HEADS.length) / 4), 128, 170].join(' '));
      crop.setAttribute('aria-hidden', 'true');
      const image = document.createElementNS(ns, 'image');
      image.setAttribute('href', portraits.get('festival') ?? '');
      image.setAttribute('width', '512'); image.setAttribute('height', '340');
      crop.append(image); art.append(crop);
    }
    const tint = document.createElement('span'); tint.className = 'tr-cook-apron';
    const mask = portraits.get(`${head}-mask`); if (mask) tint.style.maskImage = `url("${mask}")`; else tint.hidden = true;
    const taken = document.createElement('span'); taken.className = 'tr-cook-taken';
    const owner = document.createElement('span'); owner.className = 'tr-cook-seat tr-cook-owner'; owner.hidden = true;
    art.append(tint); cell.append(name,art,taken,owner); grid.append(cell); return { cell,tint,taken,mask,owner };
  }
  const cells = HEADS.map(createCell);
  // Allocate all seat nodes at mount. Publication only changes text/styles, never a draw loop.
  const cursors = Array.from({length:8}, () => {
    const layer = document.createElement('div'); layer.className = 'tr-cook-cursor';
    const badge = document.createElement('span'); badge.className = 'tr-cook-seat'; layer.append(badge); grid.append(layer);
    return { layer,badge,ready:false };
  });
  const rail = document.createElement('div'); rail.className = 'tr-cook-rail'; screen.append(rail);
  const seats = Array.from({length:8}, () => {
    const row = document.createElement('div'); row.className = 'tr-cook-person';
    const badge = document.createElement('span'); badge.className = 'tr-cook-seat';
    const text = document.createElement('span');
    const identity = document.createElement('span');
    const status = document.createElement('span'); status.className = 'tr-cook-status';
    text.append(identity,status); row.append(badge,text); rail.append(row); return { row,badge,text,identity,status };
  });
  const team = document.createElement('div'); team.className = 'tr-cook-team'; screen.append(team);
  screen.hidden = true; root.append(screen);
  let visible = false, previous: View | undefined, scale = 0;
  return {
    update(view: View, width: number, height: number) {
      const nextScale = Math.min(width/1920,height/1080);
      if (scale !== nextScale) { scale = nextScale; assign(screen.style, 'transform', `translateX(-50%) scale(${String(scale)})`); }
      const picking = view.phase === 'pick';
      if (visible && !picking && !reducedMotion()) {
        const motion = crossfade({ exitOnly: true });
        void screen.animate(motion.outgoing.keyframes,motion.outgoing.options).finished.then(() => { if (!visible) assign(screen, 'hidden', true); }, () => { /* Destroy cancels the fade. */ });
      } else if (picking || reducedMotion()) assign(screen, 'hidden', !picking);
      visible = picking;
      if (view.festivalUnlocked && cells.length === HEADS.length) {
        for (const head of FESTIVAL_HEADS) cells.push(createCell(head, cells.length));
      } else if (!view.festivalUnlocked && cells.length > HEADS.length) {
        for (const { cell } of cells.splice(HEADS.length)) cell.remove();
      }
      const teamRow = cells.length;
      assign(grid.dataset, 'expanded', String(Boolean(view.festivalUnlocked)));
      if (previous && previous.festivalUnlocked === view.festivalUnlocked && previous.picks === view.picks && previous.players === view.players && previous.pickLeader === view.pickLeader) return;
      previous = view;
      cells.forEach(({cell,tint,taken,mask,owner},index) => {
        const pick = view.picks?.find(p => p.head === index && p.ready);
        const player = view.players.find(p => p.id === pick?.player);
        assign(cell.dataset, 'taken', String(Boolean(player)));
        assign(tint, 'hidden', !player || !mask);
        assign(owner, 'hidden', !player);
        if (player) {
          assign(owner, 'textContent', String(player.seat)); assign(owner.style, 'backgroundColor', colourTokenVar(player.colour));
          label(owner, `Taken by Seat ${String(player.seat)}`);
        }
        if (player) assign(tint.style, 'backgroundColor', colourTokenVar(player.team === undefined ? player.colour : player.team === 0 ? 'team-red' : 'team-blue'));
        assign(taken, 'textContent', player ? `✓ Taken · Seat ${String(player.seat)}` : 'Available');
      });
      cursors.forEach((cursor,index) => {
        const player = view.players[index], row = seats[index];
        if (!player) assign(cursor.layer, 'hidden', true);
        if (!row) return;
        assign(row.row, 'hidden', !player);
        if (!player) return;
        const pick = view.picks?.find(p => p.player === player.id);
        const focus = pick?.cursor ?? pick?.head ?? 0;
        let stack = 0;
        for (let i=0;i<index;i++) {
          const other = view.players[i], otherPick = view.picks?.find(p => p.player === other?.id);
          if (other && !other.bot && !other.spectating && (otherPick?.cursor ?? otherPick?.head) === focus) stack++;
        }
        // The expanded grid has shorter cards, so stack eight seats on two rows.
        const transform = `translate(calc(${String(focus%4)} * (100% + var(--ka-space-8)) / 4), calc(${String(Math.floor(focus/4))} * (100% + var(--ka-space-8)) / ${String(teamRow / 4)}))`;
        assign(cursor.layer.dataset, 'held', String(pick?.held === true));
        assign(cursor.layer, 'hidden', !!player.bot || player.spectating || focus === teamRow);
        assign(cursor.layer.style, 'transform', transform);
        const columns = view.festivalUnlocked ? 4 : 2;
        const size = view.festivalUnlocked ? 'var(--ka-space-34)' : 'var(--ka-space-55)';
        const gap = view.festivalUnlocked ? 'var(--ka-space-8)' : 'var(--ka-space-13)';
        assign(cursor.badge.style, 'left', `calc(var(--ka-space-13) + ${String(stack % columns)} * (${size} + ${gap}))`);
        assign(cursor.badge.style, 'top', `calc(${size} + ${String(Math.floor(stack / columns))} * (${size} + var(--ka-space-5)))`);
        for (const badge of [cursor.badge,row.badge]) {
          assign(badge.style, 'backgroundColor', colourTokenVar(player.colour)); assign(badge, 'textContent', String(player.seat));
          label(badge, `Seat ${String(player.seat)}`);
        }
        const copy = joinCookStatus(player.bot ? `Bot ${String(player.seat)}` : player.name, player.spectating ? 'watching' : pick?.ready ? `${cookName(pick.head)} · ✓ Ready` : 'choosing');
        const statusStart = copy.lastIndexOf(' · ');
        assign(row.identity, 'textContent', copy.slice(0,statusStart));
        assign(row.status, 'textContent', copy.slice(statusStart));
        if (pick?.ready && !cursor.ready && !reducedMotion()) {
          const motion = pulse(); cursor.badge.animate(motion.keyframes,motion.options);
        }
        cursor.ready = pick?.ready === true;
      });
      const sizeEditor = view.picks?.find(p => p.player === view.pickLeader);
      assign(team, 'hidden', view.versus === true);
      assign(team.dataset, 'focus', String(sizeEditor?.cursor === teamRow));
      const count = Math.max(view.players.filter(p => !p.bot).length, sizeEditor?.cursor === teamRow ? sizeEditor.teamChoice ?? view.players.length : view.players.length);
      assign(team, 'textContent', sizeEditor?.cursor === teamRow
        ? `Team size ‹ ${String(count)} › · ‹ › to change · Circle confirms · Cross returns`
        : `↓ for Team size · ${String(count)} ${count === 1 ? 'cook' : 'cooks'}`);
    },
    destroy() { screen.remove(); },
  };
}
