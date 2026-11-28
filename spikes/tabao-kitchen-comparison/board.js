import { kitchen } from './kitchen.js';
import { ConsoleScreen } from '../../games/tabao-rush/host/index.ts';
import { tabaoRush } from '../../games/tabao-rush/src/rules/game.ts';
import { FIRST_KITCHEN } from '../../games/tabao-rush/src/levels/catalogue.ts';
import { loadLevel } from '../../games/tabao-rush/src/levels/loader.ts';
import { createTick, BUTTON } from '../../packages/platform/src/index.ts';
const params = new URLSearchParams(location.search);
const mode = params.get('mode') || 'both';
const status = document.querySelector('#status');
const display = (id, on) => { document.getElementById(id).hidden = !on; };
const options = view => ({ view, width: 1920, height: 1080, detail: 'full' });
function nearestRank(values, p) {
    const sorted = values.slice().sort((a, b) => a - b);
    return sorted[Math.ceil(sorted.length * p) - 1] ?? null;
}
// Only the comparison entry calls this. Keep all rack stock and simulation-owned item IDs.
function seedHandoff(state) {
    const humans = state.cooks.filter(cook => state.players.some(p => p.id === cook.id && !p.bot));
    if (humans.length !== 2 || state.inventory.held[humans[0].id]) return state;
    const id = Math.max(700, state.nextItemId);
    const bowl = { id, kind: 'plate', container: 'bowl', contents: [], place: { kind: 'held', cook: humans[0].id } };
    return { ...state, nextItemId: id + 1,
        cooks: state.cooks.map(cook => cook === humans[0] ? { ...cook, x: 6.5, y: 1.5 }
            : cook === humans[1] ? { ...cook, x: 9, y: 2.5 } : cook),
        inventory: { ...state.inventory, held: { ...state.inventory.held, [humans[0].id]: bowl } }
    };
}
async function board() {
    display('sprite', mode !== 'mesh');
    display('mesh', mode !== 'sprite');
    document.querySelector('a[href="?mode=' + mode + '"]')?.setAttribute('aria-current', 'page');
    const draw = mode === 'sprite' ? null : kitchen(document.querySelector('#mesh canvas'));
    const players = ['Red', 'Blue'].map((name, i) => ({ id: 'cook-' + i, name, seat: i + 1, colour: 'seat-' + (i + 1) }));
    function seed() {
        const { state, problems } = loadLevel(FIRST_KITCHEN, 707, players);
        if (!state)
            throw Error(problems.join(', '));
        return seedHandoff(state);
    }
    let state = seed(), view = tabaoRush.publicView(state), stage = 0;
    const sprite = mode === 'mesh' ? null : ConsoleScreen.mount(document.querySelector('#sprite .stage'), options(view));
    await sprite?.ready;
    let last = 0, debt = 0, frames = [], timing = false, sequence = 0;
    const cross = 1 << BUTTON.FACE_BOTTOM;
    function reset() {
        state = seed();
        stage = 0;
        debt = 0;
        status.value = 'Two cooks cross the aisle.';
    }
    document.querySelector('#replay').onclick = reset;
    // Drive the same stick and action bits as the phone. Ownership changes only in game.step.
    function route() {
        const a = state.cooks[0], b = state.cooks[1], axes = [[0, 0], [0, 0]];
        function walk(i, x, y) {
            const c = state.cooks[i], dx = x - c.x, dy = y - c.y;
            if (Math.hypot(dx, dy) < .055)
                return true;
            const scale = Math.max(.2, Math.hypot(dx, dy));
            axes[i] = [dx / scale, dy / scale];
            return false;
        }
        let action = -1;
        if (stage === 0) {
            const left = walk(0, 8.5, 1.5), right = walk(1, 7.1, 2.5);
            if (left && right)
                stage++;
        }
        else if (stage === 1) {
            axes[0] = [0, -1];
            if (a.targetTile === 8) {
                action = 0;
                stage++;
            }
        }
        else if (stage === 2) {
            if (state.inventory.counters[8]?.id !== 700)
                throw Error('Bowl did not reach handoff counter');
            status.value = 'Bowl on the counter.';
            if (walk(0, 6.3, 1.5))
                stage++;
        }
        else if (stage === 3) {
            if (walk(1, 8.5, 1.5))
                stage++;
        }
        else if (stage === 4) {
            axes[1] = [0, -1];
            if (b.targetTile === 8) {
                action = 1;
                stage++;
            }
        }
        else if (stage === 5) {
            if (state.inventory.held[b.id]?.id !== 700)
                throw Error('Second cook did not receive bowl');
            status.value = 'Blue cook has the bowl.';
            if (walk(1, 7.5, 2.5))
                stage++;
        }
        return { axes, action };
    }
    function tick() {
        const {axes,action}=route();
        const inputs=new Map(players.map((player,i)=>{
            const pressed=action===i?cross:0;
            return [player.id,{axes:[...axes[i],0,0],held:pressed,pressed,released:0,seq:sequence,age:0}];
        }));
        sequence++;
        state=tabaoRush.step(state,createTick({frames:inputs}),1/60);
    }
    function render(time) {
        const elapsed = last ? time - last : 0;
        last = time;
        if (timing && elapsed > 0)
            frames.push(elapsed);
        debt += Math.min(elapsed, 100);
        while (debt >= 1000 / 60) {
            tick();
            debt -= 1000 / 60;
        }
        view = tabaoRush.publicView(state);
        sprite?.update(options(view));
        draw?.(view);
        requestAnimationFrame(render);
    }
    window.kitchenTrial = { start() { frames = []; timing = true; }, stop() {
            timing = false;
            const summary = v => ({ n: v.length, p50: nearestRank(v, .5), p95: nearestRank(v, .95), max: v.length ? Math.max(...v) : null });
            return { frameMs: summary(frames), framesOver50: frames.filter(t => t > 50).length };
        },
        state: () => ({ stage, x: state.cooks[0].x, target: state.cooks[0].targetTile, owner: state.inventory.held[players[1].id]?.id, tick: state.tick }) };
    reset();
    requestAnimationFrame(render);
}
async function phoneRoom() {
    document.documentElement.dataset.spriteComparison="true";
    // Use the real lobby, pairing transport and game. Only mirror the public play view.
    document.body.innerHTML = '<div id="app"></div><aside hidden style="position:fixed;right:1vw;bottom:1vh;width:48vw;background:var(--ka-ink);color:var(--ka-bg);z-index:1000;padding:8px;pointer-events:none">Live 3D · paired kitchen<canvas width="1280" height="720" style="width:100%;display:block"></canvas></aside>';
    const aside = document.querySelector('aside'), draw = kitchen(aside.querySelector('canvas'));
    const step = tabaoRush.step.bind(tabaoRush);
    tabaoRush.step = (state, inputs, dt) => {
        const firstTick = state.phase === 'play' && state.tick === 0 && state.level.id === FIRST_KITCHEN.id;
        return step(firstTick ? seedHandoff(state) : state, inputs, dt);
    };
    const mount = ConsoleScreen.mount.bind(ConsoleScreen);
    ConsoleScreen.mount = (root, initial) => {
        const screen = mount(root, initial);
        function mirror(o) { aside.hidden = o.view.phase !== 'play' || o.view.level.id !== FIRST_KITCHEN.id; if (!aside.hidden)
            draw(o.view); }
        mirror(initial);
        return { ...screen, update(o) { screen.update(o); mirror(o); }, destroy() { aside.hidden = true; screen.destroy(); } };
    };
    document.getElementById('board-style')?.remove();
    document.body.className = 'ka-surface';
    await import('../../apps/web/src/main.tsx');
}
(params.get('room')==='full' || params.has('shift') ? import('./full-shift.js').then(m=>m.fullRoom())

    : params.has('room') ? phoneRoom() : board()).catch(error => { document.body.append(String(error)); console.error(error); });
