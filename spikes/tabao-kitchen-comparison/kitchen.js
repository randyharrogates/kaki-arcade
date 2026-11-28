import { surroundings } from './stall.js';
import { geometry } from './geometry.js';
import { colourFor } from '../../games/tabao-rush/host/view-model.ts';
const ingredients = { rice:'fff2cb', chicken:'dfab77', cucumber:'739648', satay:'b97245', 'kway-teow':'e0bb84', noodles:'eec982', 'laksa-broth':'c06738', pineapple:'e4b84e', turnip:'dac9b1', bread:'b88a58', kopi:'654531', teh:'a86f42', kaya:'8b9c59' };
const steel = 'bfccc3', wood = '996449', dark = '49352e', cream = 'fff1d6';
export function kitchen(canvas) {
    const scene = geometry(canvas), part = scene.part;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function food(x,y,z,ingredient,state='raw',scale=1){
        const mat=state==='burnt'?'4b372c':ingredients[ingredient]??'dda957';
        if(state==='chopped'||ingredient==='kway-teow'||ingredient==='noodles'){
            for(let i=-1;i<=1;i++)part('oval',x+i*.09*scale,y+.045*scale,z,.09*scale,.08*scale,.28*scale,mat,.18);
        } else if(ingredient==='bread')part('box',x,y+.05*scale,z,.30*scale,.10*scale,.24*scale,mat);
        else part('oval',x,y+.11*scale,z,.28*scale,.22*scale,.31*scale,mat);
    }
    function counter(x, z, tile) {
        part('box', x, .26, z, .96, .52, .94, wood);
        part('box', x, .54, z, .98, .09, .98, 'e4c18f');
        part('box', x, .28, z + .475, .68, .21, .025, '734b38');
        part('box', x, .34, z + .495, .21, .027, .03, steel);
        const type = tile.stationType;
        if (tile.ingredient) {
            part('box', x, .67, z, .77, .15, .64, '875941');
            for (let i = -1; i <= 1; i++)
                part('oval', x + i * .19, .79, z, .21, .18, .36, ingredients[tile.ingredient]??'749947');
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
        else if(type==='drinks'){
            part('roll',x,.81,z,.44,.45,.44,steel);
            part('roll',x,1.04,z,.47,.05,.47,dark);
            part('box',x,.78,z+.23,.08,.07,.14,wood);
        }else if(type==='bin'||type==='return-counter'){
            part('box',x,.62,z,.67,.08,.51,type==='bin'?dark:'979b93');
        }else if(type==='plating'){
            part('box',x,.62,z,.74,.045,.61,'a3c9ae');
        }
        else if (type === 'serving') {
            part('box', x, .62, z, .8, .05, .56, '639b88');
            part('oval', x + .25, .72, z, .17, .16, .17, 'deb264');
        }
    }
    function cook(c, index, view) {
        const angle = c.facing * Math.PI / 4, dx = Math.cos(angle), dz = Math.sin(angle);
        const colour = colourFor(view, index).slice(1), skin = index % 2 ? 'b77955' : 'e7ae82';
        const stride = reduced.matches?0: Math.min(1, Math.hypot(c.vx, c.vy)) * Math.sin(view.tick * .28);
        const at = (kind, forward, side, h, w, height, depth, mat) => part(kind, c.x + forward * dx - side * dz, h, c.y + forward * dz + side * dx, w, height, depth, mat, angle);
        at('oval', 0, 0, .018, .40, .018, .33, 'bb9c79');
        for (const side of [-1, 1]) {
            at('oval', stride * .08 * side, side * .13, .095, .23, .18, .16, dark);
            const player=view.players.find(p=>p.id===c.id);
            const working=view.stations.some(s=>s.worker===player?.seat);
            const work=working&&!reduced.matches?Math.sin(view.tick*.36+side)*.10:0;
            at('oval', working ? .28 : .18, side * .19, .43+work, .17, .18, .16, skin);
        }
        at('oval', 0, 0, .40, .47, .56, .49, cream);
        at('oval', .12, 0, .37, .31, .44, .47, colour);
        at('oval', -.13, 0, .78, .30, .32, .49, '473528');
        at('oval', .018, 0, .83, .51, .50, .51, skin);
        const style=view.heads?.[c.id]??'cap';
        if(style==='bun'||style==='auntie'){
            at('oval',-.04,0,1.01,.49,.18,.52,'514034');
            if(style==='bun')at('oval',-.23,0,1.08,.22,.22,.22,'514034');
            else at('oval',-.04,0,1.06,.46,.07,.55,colour);
        }else if(style==='turban'||style==='makcik'){
            at('oval',-.035,0,.99,.59,.32,.55,colour);
            if(style==='turban')at('oval',.12,0,1.08,.38,.13,.48,cream);
            else at('oval',-.15,0,.81,.34,.37,.54,colour);
        }else if(style==='songkok'){
            at('roll',0,0,1.07,.49,.23,.46,dark);
        }else{
            at('oval', .006, 0, 1.027, .55, .19, .55, style==='uncle'?cream:colour);
            if(style!=='specs')at('oval', .19, 0, 1.02, .36, .065, .48, colour);
            if(style==='uncle')at('oval',.25,0,.74,.08,.045,.17,dark);
        }
        if(style==='specs')for(const side of [-1,1]){
            at('oval',.24,.106*side,.84,.06,.15,.17,dark);
            at('oval',.263,.106*side,.84,.035,.105,.12,'bfc9ad');
        }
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
            const contents=[...(i.contents??[]),...(i.cup?.contents??[])];
            contents.forEach((piece,n)=>food(x+(n%2-.5)*.12,y+h*.82,z+(Math.floor(n/2)-.5)*.1,piece.ingredient,piece.kind,.68));
            if(i.kind==='dirty-plate')part('oval',x,y+h*.96,z,.22,.03,.14,'937149');
        }
        else if(i.kind==='extinguisher'){
            part('roll',x,y+.21,z,.22,.42,.22,'b84632');part('box',x,y+.45,z,.24,.07,.08,dark);
        }else food(x,y,z,i.ingredient,i.kind);
    }
    function draw(view) {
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
        const stock=new Set();
        for(const s of view.stations){
            if(s.type==='dish-rack'){
                s.supply.forEach(i=>stock.add(i.id));
                for(let n=0;n<Math.min(4,s.supply.length);n++)
                    part('bowl',s.tile%width+.5,.65+n*.06,Math.floor(s.tile/width)+.5,.46,.13,.46,cream);
            }
            if(s.fire){
                const flicker=reduced.matches?0:Math.sin(view.tick*.25)*.08;
                part('oval',s.tile%width+.5,.95,Math.floor(s.tile/width)+.5,.44,.8+flicker,.38,'e36935');
                part('oval',s.tile%width+.55,.9,Math.floor(s.tile/width)+.62,.24,.50-flicker,.23,'f7c254');
            }
        }
        if(view.trolley){
            const x=view.trolley.tile%width+.5,z=Math.floor(view.trolley.tile/width)+.5;
            part('box',x,.32,z,.76,.45,.70,'7b9d88');part('box',x,.57,z,.84,.09,.76,steel);
            for(const side of [-1,1])part('oval',x+side*.25,.1,z+.23,.15,.18,.12,dark);
        }
        for (const obj of view.items)if(!stock.has(obj.id))item(obj,view);
        for (const station of view.stations) {
            if (station.contents && !view.items.some(i => i.id === station.contents.id))
                item({ ...station.contents, place: { kind: 'counter', tile: station.tile } }, view);
        }
        scene.draw(width, height);
    }
    draw.destroy=scene.destroy;
    return draw;
}
