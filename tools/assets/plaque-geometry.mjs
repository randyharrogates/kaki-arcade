#!/usr/bin/env node
// TR-058: export real production plaque and pantry-stock rectangles for Python's sweep.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const { build } = await /** @type {Promise<typeof import('../../apps/web/node_modules/vite/dist/node/index.js')>} */ (import(require.resolve('vite')));
import { fileURLToPath } from 'node:url';
/** @param {string} name */
const path = name => fileURLToPath(new URL(name, import.meta.url));
const entry = path('./plaque-geometry-entry.ts');
const result = await build({ configFile: false, logLevel: 'silent', plugins: [{
  name: 'x28-plaque-geometry',
  resolveId: id => id === entry ? id : undefined,
  load: id => id === entry ? `
    import {createRound} from '${path('../../games/tabao-rush/src/rules/game.ts')}';
    import {plaqueNameLayout, displayName} from '${path('../../games/tabao-rush/host/text.ts')}';
    import {plaqueFillRect,floorTagRun,floorTagLeader,floorTags} from '${path('../../games/tabao-rush/host/floor-tags.ts')}';
    import {PLAQUE_Y} from '${path('../../games/tabao-rush/host/plaque-layout.ts')}';
    import {kitchenFit} from '${path('../../games/tabao-rush/host/content-bounds.ts')}';
    export default Object.fromEntries([1,2,3].map(arena=>{
      const game=createRound({versus:true,levelId:'arena-'+arena});
      const level=game.publicView(game.init(808,[{id:'a',name:'A',seat:1,colour:'seat-1',team:0},{id:'b',name:'B',seat:2,colour:'seat-2',team:1}],{}, {data:{},saved:null,teams:true})).level;
      const fit=kitchenFit(level.width,level.height,true).scale;
      return [arena,(level.twists??[]).flatMap(twist=>(twist.tiles??[]).map((tile,index)=>{
        const name=twist.kind==='shared-pantry'?displayName(index===0?twist.ingredient:'plates'):twist.kind==='gold-order'?'Gold order':twist.kind==='trade-across'?'Throw across':'Sabo hatch';
        const l=plaqueNameLayout(level,tile,name,fit);
        const boxes=floorTags(level,tile,l.height-13).flatMap(tag=>{
          const leader=floorTagLeader(level,tile,tag.x,PLAQUE_Y+tag.top);
          return [plaqueFillRect(tag,PLAQUE_Y),...(leader?[leader]:[])];
        });
        return {tile,name,first:floorTagRun(level,tile)?.first===tile,boxes};
      }))];
    }));` : undefined,
}], build: { write: false, ssr: entry, minify: false, rolldownOptions: { output: { codeSplitting: false } } } });
const output = Array.isArray(result) ? result[0] : result;
if (!output || !('output' in output)) throw Error('Missing geometry output');
const chunk = output.output.find(item => item.type === 'chunk');
if (!chunk) throw Error('Missing geometry chunk');
const { default: geometry } = await /** @type {Promise<{default: unknown}>} */ (import(`data:text/javascript;base64,${Buffer.from(chunk.code).toString('base64')}`));
process.stdout.write(JSON.stringify(geometry) + '\n');
