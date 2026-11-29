// Plan each swing from a stationary support foot. Anchors are in world space so
// a change of facing cannot rotate both feet around the cook during a step.
export function footwork(){
    const cooks=new Map();
    return function step(c,view,angle,quiet,dash){
        const forward=[Math.cos(angle),Math.sin(angle)];
        const stance=side=>[c.x-forward[1]*side*.101,c.y+forward[0]*side*.101];
        let state=cooks.get(c.id);
        if(!state||state.level!==view.level.id||view.tick<state.tick||view.tick-state.tick>30||quiet){
            state={level:view.level.id,tick:view.tick,x:c.x,z:c.y,feet:[stance(-1),stance(1)],next:0,swing:null,weight:0,armSwing:0,forearmSwing:0};
            cooks.set(c.id,state);
        }
        const dt=view.tick-state.tick,travel=Math.hypot(c.x-state.x,c.y-state.z);
        const speed=dt?Math.min(.15,travel/dt):0;
        const feet=state.feet.map(p=>[p[0],.083,p[1]]);
        let wave=0,lift=0,pitch=0;
        if(!quiet){
            if(!state.swing && dt){
                const gaps=state.feet.map((p,i)=>Math.hypot(p[0]-stance(i*2-1)[0],p[1]-stance(i*2-1)[1]));
                let i=state.next;
                if(gaps[1-i]>gaps[i]+.15)i=1-i;
                if(gaps[i]>(speed>.004?.09:.12)){
                    const goal=stance(i*2-1);
                    const support=state.feet[1-i];
                    const trailing=travel?((c.x-support[0])*(c.x-state.x)+(c.y-support[1])*(c.y-state.z))/travel:0;
                    const remaining=Math.max(3,Math.floor((.23-trailing)/Math.max(.01,speed))+dt);
                    const duration=Math.min(remaining,dash?5:Math.max(7,Math.min(13,Math.round(.42/Math.max(.034,speed)))));
                    // Travel during the swing, then half of the following stance.
                    const lead=Math.min(.76,speed*(duration*1.52-dt));
                    const dx=travel?(c.x-state.x)/travel:0,dz=travel?(c.y-state.z)/travel:0;
                    state.swing={i,start:state.tick,duration,
                        end:[goal[0]+dx*lead,goal[1]+dz*lead]};
                }
            }
            const swing=state.swing;
            if(swing){
                const t=Math.min(1,(view.tick-swing.start)/swing.duration),s=t*t*(3-2*t);
                const start=state.feet[swing.i];
                lift=Math.sin(Math.PI*t);
                feet[swing.i]=[start[0]+(swing.end[0]-start[0])*s,.083+lift*(dash?.145:.079),start[1]+(swing.end[1]-start[1])*s];
                wave=(swing.i?1:-1)*lift;
                pitch=.29*Math.sin(2*Math.PI*t);
                if(t===1){state.feet[swing.i]=swing.end;state.next=1-swing.i;state.swing=null;}
            }
        }
        state.x=c.x;state.z=c.y;state.tick=view.tick;
        state.weight+=(wave-state.weight)*(1-Math.pow(.72,dt));
        // A foot is farthest forward at contact. Shoulder swing follows the
        // opposing foot's fore/aft position, through the full stance phase.
        const separation=(feet[1][0]-feet[0][0])*forward[0]+(feet[1][2]-feet[0][2])*forward[1];
        const armTarget=speed>.002?Math.max(-1,Math.min(1,separation/.42)):0;
        state.armSwing+=(armTarget-state.armSwing)*(1-Math.pow(.66,dt));
        state.forearmSwing+=(state.armSwing-state.forearmSwing)*(1-Math.pow(.64,dt));
        return {feet,armSwing:state.armSwing,forearmSwing:state.forearmSwing,wave,weight:state.weight,lift,pitches:feet.map(f=>f[1]>.083?pitch:0)};
    };
}
