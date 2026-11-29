// Called inside the paired host by test-festival-room. Capture the actual WebGL
// bone palette along with the kitchen image for repeatable animation review.
export async function captureJunActions({renderer,actorKey,style,roster=false}){
    const {kitchen}=await import(renderer);
    const {modelSource,modelBytes}=await import(new URL('../../apps/web/src/kitchen-model-data.ts',globalThis.location.origin+renderer).pathname);
    const bytes=await modelBytes(modelSource(style,actorKey));
    const length=new DataView(bytes).getUint32(12,true);
    const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
    const skin=doc.skins[0],names=skin.joints.map(id=>doc.nodes[id].name);
    const hand=names.indexOf('hand_r'),index=names.indexOf('middle_01_r');
    const inv=doc.accessors[skin.inverseBindMatrices];
    const binds=new Float32Array(bytes,28+length+doc.bufferViews[inv.bufferView].byteOffset);
    const rest=[12,13,14].map(i=>-binds[index*16+i]);
    const original=document.querySelector('[data-full-stage]').currentView;
    const base=style?{...original,heads:{...original.heads,[original.cooks[1].id]:style}}:original;
    const canvas=document.createElement('canvas');canvas.width=roster?640:1920;canvas.height=roster?300:900;
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:false});
    let bones,bob=0,lean=0,uploads=0;
    const locations=new Map(),location=gl.getUniformLocation.bind(gl);
    gl.getUniformLocation=(program,name)=>{const loc=location(program,name);locations.set(loc,name);return loc;};
    // Programs already exist; the skinned cook is the only mat4 array in this renderer.
    const set=gl.uniformMatrix4fv.bind(gl);
    gl.uniformMatrix4fv=(loc,transpose,data)=>{if(data.length===53*16){bones=Array.from(data);uploads++;}set(loc,transpose,data);};
    const scalar=gl.uniform1f.bind(gl);
    gl.uniform1f=(loc,val)=>{
        if(locations.get(loc)==='bob')bob=val;
        if(locations.get(loc)==='lean')lean=val;
        scalar(loc,val);
    };
    let placement;
    const vector=gl.uniform4f.bind(gl);
    gl.uniform4f=(loc,...values)=>{if(locations.get(loc)==='placement')placement=values;vector(loc,...values);};
    const draw=kitchen(canvas);
    const jun=base.cooks[1],seat=base.players.find(p=>p.id===jun.id).seat;
    const {festivalCostumes}=await import('/src/festival-costumes.ts');
    const previous=festivalCostumes.get(seat);
    if(roster){
        if(actorKey)festivalCostumes.set(seat,actorKey);
        else festivalCostumes.delete(seat);
    }
    const w=base.level.width,tile=Math.floor(base.level.height/2)*w+Math.floor(w/2);
    const x=tile%w+.5,z=Math.floor(tile/w)+.5;
    const raw={id:790,kind:'raw',ingredient:'cucumber'},plate={id:791,kind:'plate',container:'plate',contents:[]};
    const broth={...raw,ingredient:'laksa-broth',kind:'cooked'},bowl={...plate,container:'bowl'};
    const prepared={...plate,kind:'dish',contents:[{...raw,ingredient:'bread',kind:'cooked',processes:['grill','spread']}],cup:{id:794,kind:'dish',container:'cup',contents:[]}};
    const rows=[
        ['Idle'],['Walk'],['Dash'],['Carry ingredient'],['Carry set'],['Carry bowl'],['Dash carrying'],
        ['Pick up'],['Floor pickup'],['Place'],['Handoff'],['Receive handoff'],['Catch'],['Throw'],
        ['Chop','chop'],['Wok toss','wok'],['Stir broth','pot'],['Grill','grill'],['Scoop rice','rice'],
        ['Brew drink','drinks'],['Spread kaya','plating'],['Plate ingredients','plating'],['Pour broth','plating'],
        ['Wash plate','sink'],['Extinguish','wok'],['Discard','bin'],['Serve','serving'],
        ['Collect plate','dish-rack'],['Collect return','return-counter'],['Shared pantry'],['Refused service','serving'],['Sabo hatch'],['Gold order','serving']
    ];
    const {footwork}=await import(new URL('footwork.js',globalThis.location.origin+renderer).pathname);
    const probe=footwork();
    let plantedSamples=0,maxSlip=0;
    const clips=[];
    const crop=document.createElement('canvas');crop.width=200;crop.height=180;
    const ctx=crop.getContext('2d');
    try{
        for(const [label,type] of rows){
            const station={...base.stations.find(s=>s.type==='chop'),type:type??'plating',tile,contents:null,worker:null,supply:[]};
            const tiles=base.level.tiles.map((t,i)=>i===tile?{kind:'station',stationType:station.type}:t);
            const movingProp=['Handoff','Receive handoff','Throw','Catch'].includes(label);
            const c={...jun,x:x-(movingProp?1.65:.73),y:z+.02,facing:0,targetTile:tile,vx:0,vy:0,dashReadyAt:undefined};
            const level={...base.level,id:'jun-'+label,tiles},frames=[];
            const extended=movingProp||['Walk','Dash','Carry ingredient','Carry set','Carry bowl','Dash carrying'].includes(label);
            for(let tick=0;tick<=(extended?54:24);tick+=2){
                const moving=['Walk','Carry ingredient','Carry set','Carry bowl','Dash','Dash carrying'].includes(label);
                const cook={...c,vx:moving&&tick<40?3:0,x:moving?c.x-1.55+.05*Math.min(40,tick):c.x,y:c.y+(moving?1:0)};
                const dash=label.startsWith('Dash');
                if(dash && tick>=6){cook.dashReadyAt=66;cook.x+=.90;}
                const contents=label==='Spread kaya'?{...prepared,contents:[{...raw,ingredient:'bread',processes:['grill']}]}:
                    label==='Wash plate'?{...plate,kind:'dirty-plate'}:type==='wok'?{...raw,ingredient:'kway-teow',kind:'chopped'}:type==='pot'?broth:raw;
                const st={...station,progress:90+tick,total:180,status:'working'};
                const items=[],orderEvents=[],serviceEvents=[];
                const held=item=>items.push({...item,place:{kind:'held',cook:cook.id}});
                const counter=item=>{st.contents={...item,place:{kind:'counter',tile}};items.push(st.contents);};
                if(type && !['Collect plate','Collect return','Discard','Serve','Gold order','Pour broth'].includes(label)){
                    st.worker=seat;counter(contents);
                }
                if(label==='Extinguish'){st.fire=true;held({...raw,kind:'extinguisher'});}
                if(['Carry set','Dash carrying'].includes(label))held(prepared);
                if(label==='Carry ingredient')held(raw);
                if(label==='Carry bowl')held(bowl);
                if(['Pick up','Floor pickup','Collect plate','Collect return','Shared pantry'].includes(label)){
                    const item=label.startsWith('Collect')?plate:raw;
                    if(tick>=4)held(item);
                    else if(label==='Floor pickup')items.push({...item,place:{kind:'floor',tile:tile-1}});
                    else if(label!=='Shared pantry')counter(item);
                }
                if(label==='Place'||label==='Discard'||label==='Sabo hatch'){
                    const item=label==='Sabo hatch'?{...plate,kind:'dirty-plate'}:raw;
                    if(tick<4)held(item);else if(label==='Place')counter(item);
                }
                if(label==='Receive handoff')items.push({...raw,place:{kind:'held',cook:tick<12?base.cooks[0].id:cook.id}});
                if(label==='Handoff')items.push({...raw,place:{kind:'held',cook:tick<12?cook.id:base.cooks[0].id}});
                if(label==='Pour broth'){
                    counter(tick<4?bowl:{...bowl,contents:[broth]});if(tick<4)held(broth);
                }
                if(label==='Catch'||label==='Throw'){
                    const outgoing=label==='Throw';
                    if(outgoing?tick<12:tick>=16)held(raw);
                    else if(outgoing&&tick>=34)items.push({...raw,place:{kind:'floor',tile:tile-1}});
                    else items.push({...raw,place:{kind:'flight',thrower:outgoing?cook.id:base.cooks[0].id,duration:22,startStep:outgoing?12:0,start:{x:cook.x-(outgoing?0:.85),y:cook.y},end:{x:cook.x+(outgoing?1.6:.10),y:cook.y}}});
                }
                if(label==='Serve'||label==='Gold order'){
                    if(tick<4)held(prepared);
                    if(tick===4){
                        orderEvents.push({type:'served',cook:cook.id,kitchen:base.kitchens[0].id,order:label==='Gold order'?-1:800,step:4,dish:'kaya-toast'});
                        serviceEvents.push({type:'served',cook:cook.id,counter:tile,step:4});
                    }
                }
                if(label==='Refused service'){
                    st.worker=null;held(prepared);
                    if(tick===4)serviceEvents.push({type:'rejected',cook:cook.id,counter:tile,step:3});
                }
                if(['Scoop rice','Stir broth'].includes(label)){
                    items.length=0;st.worker=null;st.contents=null;
                    if(tick<4)held(contents);else counter(contents);
                }
                if(label==='Grill'){st.turned=tick>=4;st.worker=tick===4?seat:null;}
                if(label==='Wok toss')st.worker=tick===4?seat:null;
                const other={...c,id:base.cooks[0].id,x:c.x+(label==='Receive handoff'?-.60:.60),facing:label==='Receive handoff'?0:4};
                if(label==='Receive handoff')cook.facing=4;
                const participants=['Receive handoff','Handoff'].includes(label)?[other,cook]:[cook];
                const view={...base,level,tick,cooks:participants,items,stations:label==='Gold order'?[]:[st],orderEvents,serviceEvents};
                if(!clips.length&&!frames.length){
                    for(let n=0;n<150&&!bones;n++){draw(view);await new Promise(r=>setTimeout(r,25));}
                }
                if(label==='Handoff'&&!frames.length){
                    let ready=false;
                    for(let n=0;n<150&&!ready;n++){
                        uploads=0;draw(view);ready=uploads>=4;
                        if(!ready)await new Promise(r=>setTimeout(r,25));
                    }
                    if(!ready)throw Error('Handoff partner skin did not load');
                }
                bones=null;draw(view);
                if(!bones)throw Error('No Jun bone palette in '+label);
                if(label==='Walk'){
                    const targets=probe(cook,view,0,false,false).feet;
                    for(let side=0;side<2;side++){
                        if(targets[side][1]>.084)continue;
                        const b=names.indexOf(side?'foot_r':'foot_l'),rest=[12,13,14].map(i=>-binds[b*16+i]);
                        const m=bones.slice(b*16,b*16+16);
                        const p=[0,1,2].map(i=>.72*(m[i]*rest[0]+m[4+i]*rest[1]+m[8+i]*rest[2]+m[12+i]));
                        const [cx,cz,cs,sn]=placement,f=p[2]+lean*p[1];
                        const actual=[cx+cs*f+sn*p[0],p[1]+bob,cz+sn*f-cs*p[0]];
                        const slip=Math.hypot(...actual.map((v,i)=>v-targets[side][i]));
                        maxSlip=Math.max(maxSlip,slip);plantedSamples++;
                    }
                }
                const scale=Math.min(1.52/w,1.55/(base.level.height*.74+1.5)*900/1920);
                const dz=cook.y-base.level.height/2+.6,h=.64,f=scale*960/(1-(dz*.66913+h*.74314)/14);
                const sx=960+((moving?cook.x:c.x)+.18-w/2)*f,sy=450-(h*.66913-dz*.74314-.20)*f;
                if(!roster)ctx.drawImage(canvas,sx-100,sy-90,200,180,0,0,200,180);
                frames.push({tick,bob,lean,bones:bones.map(v=>Math.round(v*100000)/100000),...(!roster?{image:crop.toDataURL('image/jpeg',.9).split(',')[1]}:{})});
            }
            clips.push({label,frames});
        }
        // Check the edge height and its overlap with the ingredient using the actual
        // GPU hand transform, at the stationary contact phase of a stroke.
        for(let facing=0;facing<8;facing++){
            const a=facing*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
            for(const distance of [.68,1.35]){
                const c={...jun,x:x-dx*distance,y:z-dz*distance,facing,targetTile:tile,vx:0,vy:0};
                const food={...raw,place:{kind:'counter',tile}};
                const st={...base.stations.find(s=>s.type==='chop'),tile,contents:food,worker:seat,progress:108,total:180};
                const view={...base,tick:108,level:{...base.level,id:'contact'+facing+distance},cooks:[c],stations:[st],items:[food]};
                draw(view);
                const m=bones.slice(hand*16,hand*16+16);
                const local=[0,1,2].map(i=>.72*(m[i]*rest[0]+m[4+i]*rest[1]+m[8+i]*rest[2]+m[12+i]));
                const [cx,cz,cs,sn]=placement;
                const forward=local[2]+lean*local[1];
                const gx=cx+forward*cs+local[0]*sn,gz=cz+forward*sn-local[0]*cs;
                const edge=local[1]+bob+Math.sin(.04)*.15-Math.cos(.04)*.113;
                const fx=Math.cos(a-.68),fz=Math.sin(a-.68);
                const bx=x-.21*dx-gx,bz=z-.21*dz-gz;
                const reach=bx*fx+bz*fz, cross=Math.abs(bz*fx-bx*fz);
                if(Math.abs(edge-.675)>.025||reach<.045||reach>.285||cross>.055)
                    throw Error('Board contact failed '+JSON.stringify({facing,distance,edge,reach,cross}));
            }
        }
        if(plantedSamples<10||maxSlip>.035)throw Error('Planted ankle error '+JSON.stringify({plantedSamples,maxSlip}));
        return clips;
    }finally{
        if(roster){if(previous)festivalCostumes.set(seat,previous);else festivalCostumes.delete(seat);}
        draw.destroy();
        gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
}
