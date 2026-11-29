import { festivalCostumes } from '../../apps/web/src/festival-costumes';
import {footwork} from './footwork.js';
import { boardPosition,chopStroke } from './work-stroke.js';
import { throwGrip, heldPosition, motionHistory, progress } from './kitchen-motion.js';
import { drawFood } from './food.js';
import { action, flightPose, saboPose, TILE } from '../../games/tabao-rush/host/model.ts';
import { DASH_COOLDOWN } from '../../games/tabao-rush/src/rules/state.ts';
import { teamTheme } from '../../games/tabao-rush/host/versus-model.ts';
import { surroundings } from './stall.js';
import { geometry } from './geometry.js';
import { colourFor } from '../../games/tabao-rush/host/view-model.ts';
const steel = 'bfccc3', wood = '996449', dark = '49352e', cream = 'fff1d6';
export function kitchen(canvas) {
    const scene = geometry(canvas), part = scene.part;
    const history=motionHistory();
    const dashLaunch=new Map(), previousPosition=new Map();
    const workOffsets=new Map(),step=footwork(),renderedCooks=new Map();
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const food=(...args)=>drawFood(part,...args);
    function counter(x, z, tile, tilt=0) {
        part('box', x, .26, z, .96, .52, .94, wood);
        part('box', x, .54, z, .98, .09, .98, 'e4c18f');
        part('box', x, .28, z + .475, .68, .21, .025, '734b38');
        part('box', x, .34, z + .495, .21, .027, .03, steel);
        const type = tile.stationType;
        if (tile.ingredient) {
            part('box', x, .67, z, .77, .15, .64, '875941');
            for(const side of [-1,1])part('box',x+side*.36,.755,z,.045,.12,.64,'a57450');
            for(let n=0;n<3;n++)food(x+(n-1)*.20,.745,z+(n%2-.5)*.13,tile.ingredient,'raw',.73);
        }
        else if (type === 'chop') {
            part('box', x, .63, z, .78, .09, .61, 'b58456');
            for(let n=0;n<4;n++)part('box',x-.24+n*.14,.677,z,.008,.008,.54,'a3714a');
        }
        else if (type === 'sink') {
            part('box', x, .61, z, .77, .07, .68, steel);
            part('box', x, .65, z, .57, .02, .46, '699a98');
            part('roll', x + .27, .79, z - .21, .06, .34, .06, steel);
            part('box', x+.21,.95,z-.21,.17,.055,.065,steel);
        }
        else if (['rice', 'wok', 'pot', 'grill'].includes(type)) {
            part('box', x, .63, z, .79, .11, .69, dark);
            part('roll',x+.25,.65,z+.32,.10,.065,.10,'bc7452');
            if(type==='grill'){
                for(let n=0;n<7;n++)part('box',x+(n-3)*.087,.718,z,.037,.040,.52,steel);
            }else if(type==='wok'){
                part('roll',x,.71,z,.42,.09,.42,'73756c');
                part('bowl',x,.84+tilt*.07,z,.71,.27,.67,'454a44',0,-tilt*.38);
                part('box',x+.34,.935-tilt*.073,z+.06,.25,.047,.06,steel,.17,.16-tilt*.38);
                part('roll',x+.46,.954-tilt*.12,z+.08,.075,.20,.075,'815438',.17,-1.39-tilt*.38);
            }else{
                const rice=type==='rice';
                part('roll',x,.805,z,.56,.22,.52,rice?'b1c7b5':'9baba5');
                part('bowl',x,.918,z,.55,.12,.51,steel);
                for(const side of [-1,1])part('box',x+side*.30,.88,z,.13,.06,.13,dark);
                if(rice)part('box',x,.80,z+.27,.13,.088,.03,cream);
            }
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

        const colour = colourFor(view, index).slice(1), skin = index % 2 ? 'b77955' : 'e7ae82';
        const pose=action(view,index), seat=view.players.find(p=>p.id===c.id)?.seat;
        const held=view.items.find(i=>i.place.kind==='held'&&i.place.cook===c.id);
        const placed=history.clips.get('place'+c.id);
        const gesture=history.clips.get('work'+c.id)??placed;
        const continued=gesture && !held && !history.clips.has('release'+c.id) && gesture.tile===c.targetTile && ['wok','grill','pot','rice'].includes(gesture.kind);
        const station=view.stations.find(s=>s.worker===seat)??(continued?view.stations.find(s=>s.tile===gesture.tile && s.worker==null && !s.fire && s.contents && s.contents.id===gesture.item):null);
        const board=station&&boardPosition(c,station,view.level.width);
        // Step into working distance at the edge of a legal interaction, keeping
        // the authoritative collision position and input targeting untouched.
        const distance=board?Math.hypot(board.x-c.x,board.z-c.y)+.21:0;
        const advance=board?Math.max(0,distance-.70):0;
        let offset=workOffsets.get(c.id);
        if(!offset||offset.level!==view.level.id||offset.tick>view.tick)
            offset={x:0,z:0,tick:view.tick-8,level:view.level.id};
        const blend=reduced.matches?1:1-Math.pow(.48,Math.max(0,view.tick-offset.tick));
        offset.x+=((board?.dx??0)*advance-offset.x)*blend;
        offset.z+=((board?.dz??0)*advance-offset.z)*blend;
        offset.tick=view.tick;workOffsets.set(c.id,offset);
        c={...c,x:c.x+offset.x,y:c.y+offset.z};
        const angle=board?Math.atan2(board.dz,board.dx):c.facing*Math.PI/4;
        const dx=Math.cos(angle),dz=Math.sin(angle);
        const chopping=station?.type==='chop' && pose!=='extinguish';
        const lift=chopping?chopStroke(station.progress,station.total,reduced.matches):0;

        const service=[...history.servings.values()].find(s=>s.cook.id===c.id);
        const pour=station?null:[...history.clips.values()].find(clip=>clip.cook===c.id && clip.tile===c.targetTile && !held && !clip.kind);
        const tick=reduced.matches?0:view.tick, phase=tick*.33+index;
        const stride=tick && Math.hypot(c.vx,c.vy)>.001 ? Math.sin(phase) : 0;
        const dashAge=view.tick-((c.dashReadyAt??-100)-DASH_COOLDOWN);
        const dash=!reduced.matches && dashAge>=0 && dashAge<18;
        const t=dash?dashAge/18:1;
        const drive=dash?Math.pow(1-t,1.7):0;
        const brake=dash?Math.sin(Math.PI*Math.max(0,(t-.36)/.64)):0;
        if(!dash||previousPosition.get(c.id)?.tick>view.tick)dashLaunch.delete(c.id);
        let launch=dashLaunch.get(c.id);
        if(dash && (launch?.ready!==c.dashReadyAt||launch.level!==view.level.id||view.tick<launch.tick)){
            const previous=previousPosition.get(c.id);
            const from=previous?.level===view.level.id && previous.tick<view.tick?previous:c;
            launch={ready:c.dashReadyAt,level:view.level.id,tick:view.tick,x:from.x,z:from.y??c.y,angle,travel:Math.hypot(c.x-from.x,c.y-from.y)};dashLaunch.set(c.id,launch);
        }
        previousPosition.set(c.id,{x:c.x,y:c.y,tick:view.tick,level:view.level.id});
        if(dash && launch){
            const u=Math.min(1,dashAge/8),lag=.85*(1-u)**2;
            c={...c,x:c.x+(launch.x-c.x)*lag,y:c.y+(launch.z-c.y)*lag};
        }
        renderedCooks.set(c.id,c);
        const carry=held&&heldPosition(held,c,view,history);
        const gait=step(c,view,angle,reduced.matches,dash);
        const airborne=dash&&launch.travel>.24?Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.08)/.55))):0;
        const pickup=held&&history.clips.get('carry'+held.id);
        const crouch=pickup?.low?(1-progress(pickup,view.tick))*.21:0;
        const bob=Math.abs(stride)*.045+(chopping?.025*lift:0)-crouch;
        const point=(f,s,h)=>[c.x+f*dx-s*dz,h,c.y+f*dz+s*dx];
        const at=(kind,f,s,h,w,height,d,mat,pitch=0)=>part(kind,...point(f+(drive*.36-brake*.08)*h,s,h*(1-drive*.19-brake*.09)+bob*Math.min(1,h*2)),w,height,d,mat,angle,pitch-drive*.32);
        const link=(a,b,thickness,mat,kind='oval')=>{
            const [x,y,z]=a,[X,Y,Z]=b,run=Math.hypot(X-x,Z-z);
            part(kind,(x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(run,Y-y)+.025,thickness,thickness,mat,Math.atan2(Z-z,X-x),Math.atan2(Y-y,run));
        };
        const flight=view.items.find(i=>i.place.kind==='flight'&&i.place.thrower===c.id);
        const releaseClip=history.clips.get('release'+c.id);
        const passing=releaseClip?.kind==='handoff'&&!held&&!station;
        const passed=passing&&view.items.find(i=>i.id===releaseClip.item&&i.place.kind==='held');
        const receiver=passed&&view.cooks.find(p=>p.id===passed.place.cook);
        const transfer=receiver&&heldPosition(passed,receiver,view,history);
        const throwing=pose==='throw'||(releaseClip?.kind==='throw'&&!held&&!station);
        const release=releaseClip?progress(releaseClip,view.tick):throwing&&flight?Math.min(1,(view.tick-flight.place.startStep)/14):0;
        const beat=reduced.matches?.5:(1+Math.sin(phase))/2;
        at('oval', 0, 0, .018, .40, .018, .33, 'bb9c79');
        if(dash)for(let n=0;n<4;n++){
            const back=.04+n*.075+t*.18,side=(n%2-.5)*.24, alpha=1-t;
            const ca=Math.cos(launch.angle),sa=Math.sin(launch.angle);
            part('oval',launch.x-ca*back-sa*side,.04+.11*t,launch.z-sa*back+ca*side,
                (.18+.13*t)*alpha,.085*alpha,.11*alpha,n%2?'e6c89a':'f4dfb8',launch.angle);
        }
        const style=view.heads?.[c.id]??'cap';
        const model=scene.cook(style,festivalCostumes.get(seat),{x:c.x,z:c.y,c:dx,s:dz,bob,lean:crouch*.80+drive*.32-brake*.08+(chopping?.34-.13*lift:station?.22:0),airborne,armSwing:gait.armSwing,forearmSwing:gait.forearmSwing,gaitFeet:gait.feet,stride:gait.wave,weight:gait.weight,gaitLift:gait.lift,brake,drive,release,throwing,passing,working:!!station,chopping,lift,beat:reduced.matches?0:Math.sin(phase*.28),holding:!!held,serving:!!(service||placed||pour)});
        const limbs=[];
        for(const side of [-1,1]){
            const swing=(model?.jun?gait.wave:stride)*side, foot=model?.jun?gait.feet[(side+1)/2]:point(.15*swing+side*(drive*.43+brake*.22),side*.13,.082+.085*Math.max(0,swing)+(side<0?.12*drive:.035*brake));
            if(model?.jun && airborne>.001){
                const flight=point(side*.19,side*.10,side>0?.24:.18);
                for(let k=0;k<3;k++)foot[k]+=(flight[k]-foot[k])*airborne;
            }
            if(!model){link(point(0,side*.12,.31),foot,.115,'55534b');
            part('oval',...foot,.24,.13,.145,dark,angle);}
            let hand=model?.jun?point(.09-swing*.17,side*.19,.62+.075*Math.abs(swing)):point(.10-swing*.14,side*.25,.42+.05*Math.abs(swing));
            if(pose==='carry-walk')hand=point(.32,side*.16,.51+bob);
            if(carry){
                const vessel=!!held.container||['plate','dirty-plate','dish'].includes(held.kind);
                if(vessel||side>0||pickup?.meet){
                    const rim=held.container==='cup'?.065:held.container==='bowl'?.13:vessel?.17:.03;
                    hand=[carry.x-dz*side*rim,carry.y+(vessel?.055:.037),carry.z+dx*side*rim];
                }else hand=point(.085-swing*.09,-.22,.65+.045*Math.abs(swing));
            }
            if(placed&&!held&&!station){
                const t=progress(placed,view.tick),reach=1-t*t;
                const fx=placed.tile%view.level.width+.5,cx=Math.floor(placed.tile/view.level.width)+.5;
                const aim=point(.16,side*.105,.52);
                hand=[aim[0]+(fx-aim[0])*.68*reach,.52+.17*reach,aim[2]+(cx-aim[2])*.68*reach];
            }
            if(pour){
                const tx=pour.tile%view.level.width+.5,tz=Math.floor(pour.tile/view.level.width)+.5;
                const tilt=Math.sin(Math.PI*progress(pour,view.tick));
                hand=[tx-dx*.15-dz*side*.09,.89+tilt*(side>0?.19:.05),tz-dz*.15+dx*side*.09];
            }
            if(pose==='serve')hand=point(.43,side*.15,.62);
            if(service&&!held){
                const reach=Math.sin(progress(service,view.tick)*Math.PI);
                hand=point(.28+.35*reach,side*.16,.58+.08*reach);
            }
            if(throwing){
                const follow=Math.sin(Math.PI*Math.min(1,release/.46));
                hand=side>0?point(...throwGrip(release))
                    :point(.08-.12*follow,-.23,.64+.035*follow);
            }
            if(transfer && side>0){
                const retreat=Math.max(0,Math.min(1,(release-.45)/.55)),home=point(.09,.21,.57);
                hand=[transfer.x,transfer.y+.035,transfer.z].map((v,i)=>v+(home[i]-v)*retreat);
            }
            if(dash && !held&&!throwing&&!passing)hand=point(.12+side*(drive*.26-brake*.13),side*.19,.64+side*.12*drive);
            if(pose==='extinguish'){
                hand=point(.35,side*.12,.54);
                if(side===1)for(let n=0;n<3;n++)at('oval',.44+n*.13,0,.62+n*.075,.12+n*.045,.08+n*.035,.11+n*.04,'e5e4d2');
            }else if(station){
                const tx=station.tile%view.level.width+.5,tz=Math.floor(station.tile/view.level.width)+.5;
                const near=side===1?.72:.48, chop=chopping, stir=station.type==='wok'||station.type==='pot';
                const chopLift=lift;
                const panBeat=station.type==='wok'&&!reduced.matches?Math.sin(view.tick*.33):0;
                const offset=stir&&side===1?(station.type==='wok'?Math.cos(tick*.33):Math.cos(phase))*.15:0;
                hand=[c.x+(tx-c.x)*near-dz*(side*.11+offset),chop?.77+(side===1?chopLift*.32:0):stir?.99+.10*panBeat:.76+.06*beat,c.y+(tz-c.y)*near+dx*(side*.11+offset)];
                if(station.type==='wok'&&side<0){
                    hand=[tx+.40,.94-.11*Math.max(0,panBeat),tz+.07];
                    if(model){
                        const rim=[tx-dx*.27,.91,tz-dz*.27];
                        hand=model.grip(side,rim);
                        link(hand,rim,.047,wood,'box');
                    }
                }
                if(chop){
                    const f=side>0?-.15-.07*lift:0, lateral=side>0?.15+.09*lift:-.105;
                    hand=[board.x+dx*f-dz*lateral,side>0?.784+.19*lift:.765,board.z+dz*f+dx*lateral];
                }
                if(station.type==='sink')hand=point(.39+side*.052*Math.sin(phase),side*.078,.72+.025*beat);
                if(station.type==='drinks')hand=point(.40,side*.10,side>0?.85+.09*beat:.72);
                if(station.type==='rice')hand=point(.43+.07*beat,side*.12,.88+(side>0?.085*beat:0));
                if(station.type==='grill' && side>0)hand=point(.43+.06*beat,.12,.81+.12*beat);
                if(station.type==='plating')hand=point(.39+.085*beat,side*.13,.74+.07*(1-beat));
                if(side>0 && ['rice','sink'].includes(station.type)){
                    if(model)hand=model.grip(side,hand);
                    if(station.type==='sink'){
                        part('box',hand[0],hand[1]-.032,hand[2],.135,.055,.085,'bca351',angle);
                    }else{
                        const tip=[hand[0]+dx*.14,hand[1]-.055,hand[2]+dz*.14];
                        link(hand,tip,.035,wood,'box');part('oval',...tip,.12,.037,.08,cream,angle);
                    }
                }
                const spreading=station.type==='plating'&&station.contents?.contents?.some(f=>f.ingredient==='bread'&&!f.processes?.includes('spread'));
                if(spreading&&side===1){
                    hand=[tx-.17+beat*.18,.83,tz+.10];
                    const tip=[tx-.09+beat*.22,.80,tz+.015];
                    if(model)hand=model.grip(side,hand);
                    link(hand,tip,.04,wood,'box');
                    part('box',...tip,.14,.022,.055,steel,angle);
                }
                if(side===1&&(chop||stir||station.type==='grill')){
                    if(model)hand=model.grip(side,hand);
                    if(chop){
                        const pitch=.04+.78*lift, forward=Math.cos(pitch), up=Math.sin(pitch);
                        const yaw=angle-.68,fx=Math.cos(yaw),fz=Math.sin(yaw);
                        const along=(l,h)=>[hand[0]+fx*(l*forward-h*up),hand[1]+l*up+h*forward,hand[2]+fz*(l*forward-h*up)];
                        part('roll',...along(0,0),.046,.15,.046,wood,yaw,pitch-Math.PI/2);
                        part('box',...along(.171,-.05),.225,.12,.032,'9cafa9',yaw,pitch);
                        part('box',...along(.171,-.107),.225,.012,.035,'f0ebe1',yaw,pitch);
                    }else{
                        const end=[tx+dx*.025-dz*offset,stir?.92+.15*Math.max(0,panBeat):.77,tz+dz*.025+dx*offset];
                        link(hand,end,.047,'865736','box');
                        if(station.type==='grill')part('box',...end,.14,.025,.11,steel,angle,.55*beat);
                        else part('oval',...end,.16,.035,.12,steel,angle,panBeat*.46);
                    }
                }
            }
            const shoulder=point(.02+drive*.10,side*.20,.57+bob);
            if(!model?.jun && carry && history.clips.has('carry'+held.id)){
                const reach=Math.hypot(hand[0]-shoulder[0],hand[1]-shoulder[1],hand[2]-shoulder[2]);
                if(reach>.57)hand=hand.map((v,i)=>shoulder[i]+(v-shoulder[i])*.57/reach);
            }
            const elbow=station
                ? [(hand[0]+shoulder[0])/2-dz*side*.085,(hand[1]+shoulder[1])/2-.13,(hand[2]+shoulder[2])/2+dx*side*.085]
                : point(.06-swing*.09,side*.28,.445+bob);
            if(model){
                const freeHand=!held || (side<0 && !held.container && !['plate','dish','dirty-plate','extinguisher'].includes(held.kind) && !pickup?.meet);
                const relaxed=freeHand&&pose!=='serve'&&!station&&!dash&&!throwing&&!passing&&!placed&&!service&&!pour;
                limbs.push([side,{hand,foot,relaxed,pitch:gait.pitches[(side+1)/2]}]);continue;
            }
            link(shoulder,elbow,.16,cream);link(elbow,hand,.11,skin);part('oval',...hand,.135,throwing?.065:.13,.13,skin,angle);
            if(throwing)for(let n=-1;n<2;n++)
                part('oval',hand[0]+dx*.07-dz*n*.039,hand[1],hand[2]+dz*.07+dx*n*.039,.11,.035,.031,skin,angle);
        }
        if(model){model(limbs);return;}
        at('oval', 0, 0, .40, .47, .56, .49, cream);
        at('oval', .12, 0, .37, .31, .44, .47, colour);
        at('oval', -.13, 0, .78, .30, .32, .49, '473528');
        at('oval', .018, 0, .83, .51, .50, .51, skin);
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
    function item(i, view, station, placement) {
        const loc = i.place;
        let x, z, y;
        if(placement){({x,z,y}=placement);}
        else if (loc.kind === 'held') {
            const c = renderedCooks.get(loc.cook)??view.cooks.find(c => c.id === loc.cook);
            if (!c)
                return;
            ({x,z,y}=heldPosition(i,c,view,history));
        }
        else if (loc.kind === 'flight') {
            const arc=flightPose(i,view.tick,{});
            x=arc.x;z=arc.y;y=.13+arc.release*.4+arc.height/TILE;
            const shot=history.clips.get('release'+loc.thrower);
            if(shot?.item===i.id && shot.origin){
                const sender=renderedCooks.get(loc.thrower);
                if(sender){
                    const age=view.tick-shot.start,u=Math.min(1,Math.max(0,(age-4)/5)),blend=u*u*(3-2*u);
                    const [f,side,h]=throwGrip(progress(shot,view.tick)),a=sender.facing*Math.PI/4;
                    const gx=sender.x+Math.cos(a)*f-Math.sin(a)*side,gz=sender.y+Math.sin(a)*f+Math.cos(a)*side;
                    x=gx+(x-gx)*blend;z=gz+(z-gz)*blend;y=h-.037+(y-h+.037)*blend;
                }
            }
        }
        else {
            x = loc.tile % view.level.width + .5;
            z = Math.floor(loc.tile / view.level.width) + .5;
            const surface={chop:.68,wok:.922,pot:.96,rice:.96,grill:.748,plating:.65,sink:.68};
            y = loc.kind === 'counter' ? surface[station?.type]??.60 : 0;
        }
        const pour=history.clips.get('pour'+i.id), sink=history.clips.get('noodles'+i.id);
        const fill=pour&&station?progress(pour,view.tick):1;
        const drop=sink?1-progress(sink,view.tick):0;
        if (['dirty-plate', 'plate', 'dish'].includes(i.kind)) {
            function vessel(v,cx,cz,base,scale){
                const shape=v.container??'plate', h=(shape==='bowl'?.24:shape==='cup'?.31:.09)*scale;
                const w=(shape==='cup'?.26:.46)*scale;
                part('bowl',cx,base+h/2,cz,w,h,w,'ecf1df');
                if(shape==='cup')part('bowl',cx+w*.47,base+h*.58,cz,.10*scale,.085*scale,.06*scale,cream,0,1.55);
                const pieces=v.contents??[];
                for(const [n,piece] of pieces.entries()){
                    if(['laksa-broth','kopi','teh'].includes(piece.ingredient)){
                        const tint=piece.ingredient==='laksa-broth'?'cb6637':piece.ingredient==='teh'?'ad734e':'613c2b';
                        const c=loc.kind==='held'&&view.cooks.find(c=>c.id===loc.cook);
                        const age=c?view.tick-(c.dashReadyAt-DASH_COOLDOWN):NaN;
                        const rock=!reduced.matches&&age>=0&&age<18?Math.sin(age*Math.PI/9)*(1-age/18)*.30:0;
                        part('roll',cx,base+h*(.31+.57*fill),cz,w*(.55+.26*fill),.018*scale,w*(.55+.26*fill),tint,c?c.facing*Math.PI/4:0,rock);
                    }else{
                        const offset=shape==='plate'&&pieces.length>1?(n%2-.5)*.16*scale:0;
                        food(cx+offset,base+h*.93+(piece.ingredient==='noodles'?drop*.20:0),cz+(shape==='plate'?Math.floor(n/2)*.07:0)*scale,
                            piece.ingredient,piece.processes?.includes('spread')?'spread':piece.kind,.74*scale);
                        if(piece.ingredient==='bread' && station?.type==='plating' && station.progress>0 && !piece.processes?.includes('spread')){
                            const coverage=Math.min(1,station.progress/Math.max(1,station.total));
                            part('box',cx+offset-.11*(1-coverage),base+h*.93+.081,cz,.22*coverage,.014,.15,'9bab51');
                        }
                    }
                }
                if(v.kind==='dirty-plate')part('oval',cx,base+h*.96,cz,.22*scale,.03*scale,.14*scale,'937149');
            }
            vessel(i,x,z,y,1);
            if(i.cup){
                const seat=history.clips.get('cup'+i.id);
                const settle=seat?(1-progress(seat,view.tick))**2:0;
                vessel(i.cup,x+.16+.10*settle,z+.075,y+.09+.22*settle,.72);
            }
            if(fill<1){
                const tip=Math.sin(fill*Math.PI), height=.95+.09*tip;
                part('bowl',x-.19,height,z,.34,.19,.31,steel,0,-.88*tip);
                part('box',x-.39,height+.10*tip,z,.24,.045,.053,wood,0,-.42*tip);
                if(tip>.1)part('oval',x-.065,(height+y+.13)/2,z,.05*tip,height-y-.09,.044*tip,'d98143',0,.20);
            }
        }
        else if(i.kind==='extinguisher'){
            part('roll',x,y+.21,z,.22,.42,.22,'b84632');part('box',x,y+.45,z,.24,.07,.08,dark);
        }else if(station?.type==='pot' && i.ingredient==='laksa-broth'){
            part('roll',x,y,z,.45,.02,.43,i.kind==='burnt'?dark:'c46736');
            if(i.kind!=='burnt'){
                const heat=station.progress/Math.max(1,station.total),count=2+Math.floor(heat*5);
                for(let n=0;n<count;n++){
                    const t=reduced.matches?.35:(view.tick*(.024+.024*heat)+n*.37)%1;
                    const radius=(.035+.032*heat)*Math.sin(t*Math.PI)+.003;
                    part('oval',x+Math.sin(n*4)*.15,y+.007+t*.028,z+Math.cos(n*2)*.13,radius,radius*.55,radius,'eab178');
                }
            }
            for(const piece of i.contents??[])food(x,y+.01+.22*drop,z,piece.ingredient,piece.kind,.84);
        }else{
            const cooking=station?.type==='wok', heat=cooking?station.progress/Math.max(1,station.total):0;
            const toss=cooking && station.worker!=null && !station.fire && i.kind!=='burnt' && !reduced.matches ? Math.max(0,Math.sin(view.tick*.33)) : 0;
            if(station?.type==='chop' && i.kind==='raw' && station.progress>0){
                const worker=view.players.find(p=>p.seat===station.worker);
                const cook=view.cooks.find(c=>c.id===worker?.id);
                if(cook){const board=boardPosition(cook,station,view.level.width);x=board.x;z=board.z;}
                const cuts=Math.floor(4*station.progress/Math.max(1,station.total));
                const rest=1-cuts*.17;
                food(x-.06*(1-rest),y,z,i.ingredient,'raw',rest);
                for(let n=0;n<cuts;n++)food(x+.09+n*.058,y,z+(n%2)*.04,i.ingredient,'chopped',.36);
            }else food(x+toss*.07,y+toss*.18,z,i.ingredient,i.kind,cooking?1.28:1,heat,toss);
        }
    }
    function draw(view) {
        const { width, height, tiles } = view.level;
        renderedCooks.clear();
        const served=history.update(view,reduced.matches);
        const woks=new Map(view.stations.filter(s=>s.type==='wok'&&s.worker!=null&&!s.fire&&s.contents?.kind!=='burnt')
            .map(s=>[s.tile,reduced.matches?0:Math.max(0,Math.sin(view.tick*.33))]));
        surroundings(part,width,height);
        part('box', width / 2, -.15, height / 2, width + .18, .28, height + .18, dark);
        if(view.versus){
            const span=(width-1)/2;
            for(const team of [0,1])part('box',span/2+team*(span+1),.16,height+.02,span,.17,.09,teamTheme(team).colour.slice(1));
        }
        for (let i = 0; i < tiles.length; i++) {
            const x = i % width + .5, z = Math.floor(i / width) + .5, tile = tiles[i];
            // Small glazed pavers supply a stable scale under feet and worktops.
            for(let row=0;row<3;row++)for(let col=0;col<3;col++){
                const tone=['e9cda1','e3c496','e8c99b','dfbf93'][(i*7+row*3+col*5)%4];
                part('box',x+(col-1)/3,-.018,z+(row-1)/3,.327,.032,.327,tone);
            }
            if (tile.kind !== 'floor')
                counter(x, z, tile,woks.get(i));
        }
        view.cooks.forEach((c, i) => cook(c, i, view));
        const stock=new Set();
        for(const s of view.stations){
            if(s.type==='dish-rack'){
                s.supply.forEach(i=>stock.add(i.id));
                for(let n=0;n<Math.min(4,s.supply.length);n++){
                    const cup=s.supply[n].container==='cup', bowl=s.supply[n].container==='bowl';
                    const w=cup?.26:.46,h=cup?.25:bowl?.19:.08;
                    const cx=s.tile%width+.5,cz=Math.floor(s.tile/width)+.5,base=.60+n*.045;
                    part('bowl',cx,base+h/2,cz,w,h,w,cream);
                    if(cup)part('bowl',cx+.13,base+.14,cz,.09,.08,.06,cream,0,1.55);
                }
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
        for(const station of view.stations){
            if(!station.contents)continue;
            stock.add(station.contents.id);
            item({...station.contents,place:{kind:'counter',tile:station.tile}},view,station);
        }
        for(const obj of view.items)if(!stock.has(obj.id))item(obj,view);
        for(const flight of view.sabo??[]){
            const p=saboPose(flight,view.tick,{});
            item(flight.item,view,null,{x:p.x,z:p.y,y:.62+p.height/TILE});
        }
        for(const clip of history.servings.values()){
            const t=progress(clip,view.tick), c=clip.cook, a=c.facing*Math.PI/4;
            const endX=clip.tile%width+.5+.19*Math.cos(a),endZ=Math.floor(clip.tile/width)+.5+.19*Math.sin(a);
            const {x:startX,z:startZ,y:startY}=clip.origin;
            item(clip.dish,view,null,{x:startX+(endX-startX)*t,z:startZ+(endZ-startZ)*t,y:startY+(.67-startY)*Math.min(1,t*3)});
        }
        scene.draw(width, height);
        return served;
    }
    draw.destroy=scene.destroy;
    return draw;
}
