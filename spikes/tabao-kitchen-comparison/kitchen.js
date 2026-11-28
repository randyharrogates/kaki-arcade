import { surroundings } from './stall.js';
import { geometry } from './geometry.js';
import { colourFor } from '../../games/tabao-rush/host/view-model.ts';
const steel = 'bfccc3', wood = '996449', dark = '49352e', cream = 'fff1d6';
export function kitchen(canvas) {
    const scene = geometry(canvas), part = scene.part;
    function counter(x, z, tile) {
        part('box', x, .26, z, .96, .52, .94, wood);
        part('box', x, .54, z, .98, .09, .98, 'e4c18f');
        part('box', x, .28, z + .475, .68, .21, .025, '734b38');
        part('box', x, .34, z + .495, .21, .027, .03, steel);
        const type = tile.stationType;
        if (tile.ingredient) {
            part('box', x, .67, z, .77, .15, .64, '875941');
            for (let i = -1; i <= 1; i++)
                part('oval', x + i * .19, .79, z, .21, .18, .36, tile.ingredient === 'rice' ? 'fff2cb' : tile.ingredient === 'chicken' ? 'dc9f75' : '749947');
        }
        else if (type === 'chop') {
            part('box', x, .63, z, .78, .09, .61, 'b58456');
            part('box', x + .12, .70, z, .33, .05, .14, steel, -.28);
        }
        else if (type === 'sink') {
            part('box', x, .61, z, .77, .07, .68, steel);
            part('box', x, .65, z, .57, .02, .46, '699a98');
            part('roll', x + .27, .79, z - .21, .06, .34, .06, steel);
            part('box', x+.21,.95,z-.21,.17,.055,.065,steel);
        }
        else if (['rice', 'wok', 'pot', 'grill'].includes(type)) {
            part('box', x, .63, z, .79, .11, .69, dark);
            part('bowl', x, .81, z, .67, .28, .67, steel);
        }
        else if (type === 'dish-rack') {
            for (let i = 0; i < 3; i++)
                part('bowl', x, .64 + i * .065, z, .52, .13, .52, cream);
        }
        else if (type === 'serving') {
            part('box', x, .62, z, .8, .05, .56, '639b88');
            part('oval', x + .25, .72, z, .17, .16, .17, 'deb264');
        }
    }
    function cook(c, index, view) {
        const angle = c.facing * Math.PI / 4, dx = Math.cos(angle), dz = Math.sin(angle);
        const colour = colourFor(view, index).slice(1), skin = index % 2 ? 'b77955' : 'e7ae82';
        const stride = Math.min(1, Math.hypot(c.vx, c.vy)) * Math.sin(view.tick * .28);
        const at = (kind, forward, side, h, w, height, depth, mat) => part(kind, c.x + forward * dx - side * dz, h, c.y + forward * dz + side * dx, w, height, depth, mat, angle);
        at('oval', 0, 0, .018, .40, .018, .33, 'bb9c79');
        for (const side of [-1, 1]) {
            at('oval', stride * .08 * side, side * .13, .095, .23, .18, .16, dark);
            at('oval', .18, side * .19, .43, .17, .18, .16, skin);
        }
        at('oval', 0, 0, .40, .47, .56, .49, cream);
        at('oval', .12, 0, .37, .31, .44, .47, colour);
        at('oval', -.13, 0, .78, .30, .32, .49, '473528');
        at('oval', .018, 0, .83, .51, .50, .51, skin);
        at('oval', .006, 0, 1.027, .55, .19, .55, colour);
        at('oval', .19, 0, 1.02, .36, .065, .48, colour);
        for (const side of [-1, 1])
            at('oval', .245, side * .092, .84, .046, .065, .046, dark);
        at('oval', .257, 0, .785, .10, .095, .105, skin);
    }
    function item(i, view) {
        const loc = i.place;
        let x, z, y;
        if (loc.kind === 'held') {
            const c = view.cooks.find(c => c.id === loc.cook);
            if (!c)
                return;
            const angle = c.facing * Math.PI / 4;
            x = c.x + .39 * Math.cos(angle);
            z = c.y + .39 * Math.sin(angle);
            y = .48;
        }
        else if (loc.kind === 'flight') {
            const t = Math.max(0, Math.min(1, (view.tick - loc.startStep) / loc.duration));
            x = loc.start.x + (loc.end.x - loc.start.x) * t;
            z = loc.start.y + (loc.end.y - loc.start.y) * t;
            y = .25 + 2 * t * (1 - t);
        }
        else {
            x = loc.tile % view.level.width + .5;
            z = Math.floor(loc.tile / view.level.width) + .5;
            y = loc.kind === 'counter' ? .60 : 0;
        }
        if (['dirty-plate', 'plate', 'dish'].includes(i.kind)) {
            const h = i.container === 'bowl' ? .24 : i.container === 'cup' ? .32 : .09;
            part('bowl', x, y + h / 2, z, .44, h, .44, 'ecf1df');
            if (i.contents?.length)
                part('oval', x, y + h * .86, z, .33, .14, .33, 'dda957');
        }
        else
            part('oval', x, y + .12, z, .28, .24, .31, i.ingredient === 'cucumber' ? '659850' : 'e9b07b');
    }
    return view => {
        const { width, height, tiles } = view.level;
        surroundings(part,width,height);
        part('box', width / 2, -.15, height / 2, width + .18, .28, height + .18, dark);
        for (let i = 0; i < tiles.length; i++) {
            const x = i % width + .5, z = Math.floor(i / width) + .5, tile = tiles[i];
            // Small glazed pavers supply a stable scale under feet and worktops.
            for(let row=0;row<3;row++)for(let col=0;col<3;col++){
                const tone=['e9cda1','e3c496','e8c99b','dfbf93'][(i*7+row*3+col*5)%4];
                part('box',x+(col-1)/3,-.018,z+(row-1)/3,.327,.032,.327,tone);
            }
            if (tile.kind !== 'floor')
                counter(x, z, tile);
        }
        view.cooks.forEach((c, i) => cook(c, i, view));
        for (const obj of view.items)
            item(obj, view);
        for (const station of view.stations) {
            if (station.contents && !view.items.some(i => i.id === station.contents.id))
                item({ ...station.contents, place: { kind: 'counter', tile: station.tile } }, view);
        }
        scene.draw(width, height);
    };
}
