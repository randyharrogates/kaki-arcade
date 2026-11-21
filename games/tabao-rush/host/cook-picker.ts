import { colourTokenVar, crossfade, pulse, reducedMotion } from '../../../packages/ui/src/index';
import { cookName, HEADS } from '../src/rules/cook-picker';
import type { View } from './model';
import './cook-picker.css';
export function createCookPicker(root: HTMLElement, portraits: ReadonlyMap<string,string>) {
  const screen = document.createElement('section'); screen.className = 'tr-cook-picker'; screen.setAttribute('aria-label', 'Cook picker');
  const heading = document.createElement('h1'); heading.textContent = 'Pick your cook'; screen.append(heading);
  const hint = document.createElement('p'); hint.textContent = 'Stick moves · Circle takes + readies · Cross releases'; screen.append(hint);
  const grid = document.createElement('div'); grid.className = 'tr-cook-grid'; screen.append(grid);
  const cells = HEADS.map((head,index) => {
    const cell = document.createElement('div'); cell.className = 'tr-cook-card';
    const name = document.createElement('strong'); name.textContent = cookName(index);
    const art = document.createElement('div'); art.className = 'tr-cook-art';
    const image = document.createElement('img'); image.src = portraits.get(head) ?? ''; image.alt = cookName(index);
    const tint = document.createElement('span'); tint.className = 'tr-cook-apron';
    const mask = portraits.get(`${head}-mask`); if (mask) tint.style.maskImage = `url("${mask}")`; else tint.hidden = true;
    const taken = document.createElement('span'); taken.className = 'tr-cook-taken';
    const owner = document.createElement('span'); owner.className = 'tr-cook-seat tr-cook-owner'; owner.hidden = true;
    art.append(image,tint); cell.append(name,art,taken,owner); grid.append(cell); return { cell,tint,taken,mask,owner };
  });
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
    const text = document.createElement('span'); row.append(badge,text); rail.append(row); return { row,badge,text };
  });
  const team = document.createElement('div'); team.className = 'tr-cook-team'; screen.append(team);
  screen.hidden = true; root.append(screen);
  let visible = false, previous: View | undefined, scale = 0;
  return {
    update(view: View, width: number, height: number) {
      const nextScale = Math.min(width/1920,height/1080);
      if (scale !== nextScale) { scale = nextScale; screen.style.transform = `translateX(-50%) scale(${String(scale)})`; }
      const picking = view.phase === 'pick';
      if (visible && !picking && !reducedMotion()) {
        const motion = crossfade({ exitOnly: true });
        void screen.animate(motion.outgoing.keyframes,motion.outgoing.options).finished.then(() => { if (!visible) screen.hidden = true; }, () => { /* Destroy cancels the fade. */ });
      } else if (picking || reducedMotion()) screen.hidden = !picking;
      visible = picking;
      if (previous && previous.picks === view.picks && previous.players === view.players && previous.pickLeader === view.pickLeader) return;
      previous = view;
      cells.forEach(({cell,tint,taken,mask,owner},index) => {
        const pick = view.picks?.find(p => p.head === index && p.ready);
        const player = view.players.find(p => p.id === pick?.player);
        cell.dataset.taken = String(Boolean(player));
        tint.hidden = !player || !mask;
        owner.hidden = !player;
        if (player) {
          owner.textContent = String(player.seat); owner.style.backgroundColor = colourTokenVar(player.colour);
          owner.setAttribute('aria-label', `Taken by Seat ${String(player.seat)}`);
        }
        if (player) tint.style.backgroundColor = colourTokenVar(player.team === undefined ? player.colour : player.team === 0 ? 'team-red' : 'team-blue');
        taken.textContent = player ? `✓ Taken · Seat ${String(player.seat)}` : 'Available';
      });
      cursors.forEach((cursor,index) => {
        const player = view.players[index], row = seats[index];
        cursor.layer.hidden = !player || !!player.bot || player.spectating;
        if (!row) return;
        row.row.hidden = !player;
        if (!player) return;
        const pick = view.picks?.find(p => p.player === player.id);
        const focus = pick?.cursor ?? pick?.head ?? 0;
        let stack = 0;
        for (let i=0;i<index;i++) {
          const other = view.players[i], otherPick = view.picks?.find(p => p.player === other?.id);
          if (other && !other.bot && !other.spectating && (otherPick?.cursor ?? otherPick?.head) === focus) stack++;
        }
        // Two rows of four badges occupy the reserved band below the name, above the portrait.
        const transform = `translate(calc(${String(focus%4)} * (100% + var(--ka-space-21)) / 4), calc(${String(Math.floor(focus/4))} * (100% + var(--ka-space-21)) / 2))`;
        cursor.layer.dataset.held = String(pick?.held === true);
        cursor.layer.hidden = cursor.layer.hidden || focus === 8;
        cursor.layer.style.transform = transform;
        cursor.badge.style.left = `calc(var(--ka-space-13) + ${String(stack%4)} * (var(--ka-space-34) + var(--ka-space-13)))`;
        cursor.badge.style.top = `calc(var(--ka-space-55) + ${String(Math.floor(stack/4))} * (var(--ka-space-34) + var(--ka-space-13)))`;
        for (const badge of [cursor.badge,row.badge]) {
          badge.style.backgroundColor = colourTokenVar(player.colour); badge.textContent = String(player.seat);
          badge.setAttribute('aria-label',`Seat ${String(player.seat)}`);
        }
        row.text.textContent = `${player.bot ? `Bot ${String(player.seat)}` : player.name} · ${pick?.ready ? `${cookName(pick.head)} · ✓ Ready` : 'choosing'}`;
        if (pick?.ready && !cursor.ready && !reducedMotion()) {
          const motion = pulse(); cursor.badge.animate(motion.keyframes,motion.options);
        }
        cursor.ready = pick?.ready === true;
      });
      const leaderPick = view.picks?.find(p => p.player === view.pickLeader);
      const leader = view.players.find(p => p.id === view.pickLeader);
      team.hidden = view.versus === true;
      team.dataset.focus = String(leaderPick?.cursor === 8);
      const count = Math.max(view.players.filter(p => !p.bot).length, leaderPick?.cursor === 8 ? leaderPick.teamChoice ?? view.players.length : view.players.length);
      team.textContent = `${leader?.name ?? 'Leader'}: Team size ‹ ${String(count)} cooks › · ↓ to change · Circle confirms · Cross returns`;
    },
    destroy() { screen.remove(); },
  };
}
