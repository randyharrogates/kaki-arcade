import { buttonSizes, space } from '@kaki/ui';
import { expect, it } from 'vitest';
import { checkPrivatePhoneFit } from './conformance';
import { PHONE } from './layout';
import { optionColumns, optionLabelStep } from './option-metrics';
import { motionStatusHeight, placeController, controlContentFits } from './private-placement';
import type { Layout, Rect } from './phone-placement-types';
const plain:Layout = { revision:1,controls:[{ id:'stick',kind:'stick' },
  ...(['face-top','face-left','face-right','face-bottom'] as const).map(button => ({ id:button,kind:'button' as const,button,label:button }))] };
const motion:Layout = { ...plain,controls:[...plain.controls,{ id:'shake',kind:'shake',button:'face-bottom' }] };
const areas = [[844,301],[874,301],[874,290],[844,322]] as const;
const overlap = (a:Rect,b:Rect) => a.left < b.left+b.width && b.left < a.left+a.width && a.top < b.top+b.height && b.top < a.top+a.height;
it.each(areas)('CTRL-007 CTRL-002 motion floors and conformance at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  const placed = placeController(motion,null,area,false,{},viewport,motionStatusHeight(motion,false));
  expect(placed.fits).toBe(height !== 290);
  expect(checkPrivatePhoneFit(motion,null,area,viewport).length === 0).toBe(placed.fits);
  const scale = Math.min(1,width/placed.required.width,height/placed.required.height);
  if (!placed.fits) expect(scale).toBeLessThan(1);
  else expect(scale).toBe(1);
  const floor = width >= 844 ? 110 : 89;
  for (const p of placed.fits ? placed.parts : []) {
    expect(p.width).toBeGreaterThanOrEqual(floor);
    expect(p.height).toBeGreaterThanOrEqual(floor);
  }
  const boxes = [...placed.parts,...(placed.status ? [placed.status] : [])];
  for (const p of boxes) {
    expect(p.left).toBeGreaterThanOrEqual(0); expect(p.top).toBeGreaterThanOrEqual(0);
    // D-328 scales from the top centre, including the persistent row.
    expect((1-scale)*width/2+(p.left+p.width)*scale).toBeLessThanOrEqual(width);
    expect((p.top+p.height)*scale).toBeLessThanOrEqual(height);
  }
  // Faces are circular; their enclosing rectangles intersect at the diamond corners.
  for (const [i,a] of placed.parts.entries()) for (const b of placed.parts.slice(i+1)) {
    if (a.control.kind === 'button' && b.control.kind === 'button')
      expect(Math.hypot(a.left-b.left,a.top-b.top)).toBeGreaterThanOrEqual((a.width+b.width)/2);
    else expect(overlap(a,b)).toBe(false);
  }
  if (!placed.status) throw Error('Missing status row');
  for (const p of placed.parts) expect(overlap(p,placed.status)).toBe(false);
  const baseline = placeController(plain,null,area,false,{},viewport);
  expect(placed.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height }))).toEqual(baseline.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height })));
});
it.each([[844,322],[844,390]])('CTRL-001 CTRL-007 status never moves standard slots at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  const before = placeController(plain,null,area,false,{},viewport);
  const after = placeController(motion,null,area,false,{},viewport,21);
  expect(after.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height }))).toEqual(before.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height })));
  expect(after.required).toEqual(before.required);
  expect(after.fits).toBe(true);
  if (!after.status) throw Error('Missing status');
  expect(after.status.height).toBe(21);
  for (const part of after.parts) expect(overlap(part,after.status)).toBe(false);
});
it.each(areas)('CTRL-002 no motion preserves placement at %i × %i', (width,height) => {
  const area = { width,height }, viewport = { width,height:height+68 };
  expect(motionStatusHeight(plain,false)).toBe(0);
  const placed = placeController(plain,null,area,false,{},viewport,0);
  // D-465(1) standard motion-row boxes (supersedes D-384; 844 × 322): stick, then top/left/right/bottom face boxes.
  const goldens:Readonly<Record<string,readonly number[]>> = {
    '844,301':[8,115,178,178,552,8,110,13],
    '874,301':[8,115,178,178,582,8,110,13],
    '874,290':[5,107,178,178,585,5,110,13],
    '844,322':[8,136,178,178,552,29,110,13],
    '390,776':[13,34,178,178,(390-(110+2*(110+13)/Math.SQRT2))/2,225,110,13],
  };
  const golden = goldens[`${String(width)},${String(height)}`];
  if (!golden) throw Error('Missing baseline');
  const [left,top,stickWidth,stickHeight,faceLeft,faceTop,size,gap] = golden as [number,number,number,number,number,number,number,number];
  expect(placed.parts[0]).toMatchObject({left,top,width:stickWidth,height:stickHeight});
  const step = width < height ? (size+gap)/Math.SQRT2 : Math.ceil((size+gap)/Math.SQRT2*64)/64;
  for (const [i,offset] of [[step,0],[0,step],[2*step,step],[step,2*step]].entries()) {
    expect(placed.parts[i+1]?.left).toBeCloseTo(faceLeft+(offset[0] ?? 0));
    expect(placed.parts[i+1]?.top).toBeCloseTo(faceTop+(offset[1] ?? 0));
    expect(placed.parts[i+1]?.width).toBeCloseTo(size);
  }
});
it('CTRL-007 only visible motion reserves a row', () => {
  const layout:Layout = { ...plain,controls:[...plain.controls,{id:'tilt',kind:'tilt',audience:'leader'}] };
  expect(motionStatusHeight(layout,false)).toBe(0);
  expect(motionStatusHeight(layout,true)).toBe(21);
});

it.each([874,844])('CTRL-007 CTRL-002 short %i × 290 keeps the no-motion scale', width => {
  const area = { width,height:290 }, viewport = { width,height:358 };
  const before = placeController(plain,null,area,false,{},viewport);
  const after = placeController(motion,null,area,false,{},viewport,21);
  const scale = (p:typeof before) => Math.min(1,area.width/p.required.width,area.height/p.required.height);
  expect(after.fits).toBe(false);
  expect(scale(after)).toBeCloseTo(scale(before),3);
  expect(after.required).toEqual(before.required);
  const stick = before.parts[0];
  if (!stick || !after.status) throw Error('Missing stick or status');
  expect(after.status).toEqual({ left:188,top:5,width:width-482,height:21 });
  expect(after.parts[0]).toMatchObject({ left:stick.left, top:stick.top, width:stick.width, height:stick.height });
  expect(after.parts[0]?.height).toBeGreaterThanOrEqual(110);
  expect(after.parts.slice(1)).toEqual(before.parts.slice(1));
  for (const part of after.parts) expect(overlap(part,after.status)).toBe(false);
});
it('CTRL-001 CTRL-007 retains control floors when the canvas is too short', () => {
  const area = { width:874,height:130 }, viewport = { width:874,height:198 };
  const before = placeController(plain,null,area,false,{},viewport);
  const after = placeController(motion,null,area,false,{},viewport,21);
  expect(after.fits).toBe(false);
  expect(after.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height }))).toEqual(before.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height })));
  expect(after.required).toEqual(before.required);
  expect(after.status).toEqual({left:188,top:5,width:392,height:21});
});

// Unique old T-08b case: tilt uses the same physical-control diamond as shake.
it.each([[844,322]])('CTRL-003 CTRL-007 tilt geometry at %i × %i', (width,height) => {
  const tilt:Layout = { ...plain,controls:[...plain.controls,{ id:'tilt',kind:'tilt' }] };
  const area = { width,height }, viewport = { width,height:height+68 };
  const placed = placeController(tilt,null,area,true,{},viewport,motionStatusHeight(tilt,true));
  const shake = placeController(motion,null,area,true,{},viewport,motionStatusHeight(motion,true));
  expect(placed).toEqual(shake);
  expect(placed.fits).toBe(true);
  expect(placed.parts).toHaveLength(5);
});

it('CTRL-002 read-only clock reserves a thin full-width row above controls and private content', () => {
  for (const [width,height] of [[844,390]] as const) {
    const layout:Layout = {revision:1,controls:[{kind:'timer',id:'clock',totalMs:20000,remainingMs:5000},
      {kind:'options',id:'answers',options:['One','Two','Three','Four'].map((label,i) => ({id:String(i),label}))}]};
    const placed = placeController(layout,{revision:1,blocks:[{kind:'text',tone:'note',text:'Score 0'}]}, {width,height:height-68},false,{}, {width,height});
    expect(placed.fits).toBe(true);
    const clock = placed.parts.find(p => p.control.kind === 'timer');
    expect(clock?.width).toBe(width-2*placed.margin);
    expect(clock?.height).toBe(21);
    for (const part of placed.parts.filter(p => p !== clock)) expect(part.top).toBeGreaterThanOrEqual((clock?.top ?? 0)+21);
  }
});

it('CTRL-002 narrow tall phones retain readable long options in full-width rows', async () => {
  const { optionColumns } = await import('./private-placement');
  const options = ['Another long reply with forty characters','These words fill the last lengthy option','A lovely hot bowl of noodles with prawns','The top place to meet friends for dinner'].map((label,i) => ({id:String(i),label,face:'face-bottom' as const}));
  const layout:Layout = {revision:1,controls:[{kind:'timer',id:'clock',totalMs:20000,remainingMs:5000},{kind:'options',id:'answers',options},{kind:'options',id:'action',options:[{id:'skip',label:'Skip'}]}]};
  const placed = placeController(layout,{revision:1,blocks:[{kind:'text',text:'Score 0',tone:'note'}]}, {width:390,height:776},true,{}, {width:390,height:844});
  expect(placed.fits).toBe(true);
  const answers = placed.parts.find(p => p.control.id === 'answers');
  if (!answers) throw new Error('Missing answers');
  expect(optionColumns(options,answers.width,answers.height,placed.gap)).toBe(1);
  expect((answers.height-3*placed.gap)/4).toBeGreaterThanOrEqual(68);
});


it.each([[667,375],[740,360],[812,375],[844,390],[932,430]])('RZ-003 RZ-004 RZ-005 CTRL-002 question targets retain their floors at %i × %i', (width,height) => {
  for (const leader of [true,false]) for (const longLabels of [true,false]) {
    const options = (longLabels ? ['Another long reply with forty characters','These words fill the last lengthy option','A lovely hot bowl of noodles with prawns','The top place to meet friends for dinner'] : ['One','Two','Three','Four'])
      .map((label,i) => ({id:String(i),label,face:'face-bottom' as const}));
    const layout:Layout = {revision:1,controls:[
      {kind:'timer',id:'clock',totalMs:20000,remainingMs:5000},
      {kind:'options',id:'answers',options},
      {kind:'options',id:'skip',audience:'leader',options:[{id:'skip',label:'Skip'}]},
    ]};
    const area = {width,height:height-68};
    const placed = placeController(layout,{revision:1,blocks:[
      {kind:'text',text:'Score 0',tone:'note'},
      {kind:'text',text:'Streak 0',tone:'note'},
      {kind:'text',text:'Choose an answer',tone:'note'},
    ]},area,leader,{}, {width,height});
    expect(placed.fits).toBe(true);
    expect(placed.required.width).toBeLessThanOrEqual(area.width);
    expect(placed.required.height).toBeLessThanOrEqual(area.height);
    const answers = placed.parts.find(p => p.control.id === 'answers');
    if (!answers) throw Error('Missing answers');
    const columns = optionColumns(options,answers.width,answers.height,placed.gap);
    const rows = Math.ceil(options.length/columns);
    const cellWidth = (answers.width-(columns-1)*placed.gap)/columns;
    const cellHeight = (answers.height-(rows-1)*placed.gap)/rows;
    const face = width > height ? Math.max(PHONE.inPlay.width,PHONE.face*Math.min(1,Math.max(width,height)/PHONE.width)) : 0;
    for (const option of options) {
      expect(cellWidth).toBeGreaterThanOrEqual(Math.max(PHONE.inPlay.width,face));
      expect(cellHeight).toBeGreaterThanOrEqual(Math.max(PHONE.inPlay.height,face));
      expect(optionLabelStep(option.label,cellWidth,cellHeight,true,false)).not.toBeNull();
    }
    const clock = placed.parts.find(p => p.control.id === 'clock');
    expect(clock?.height).toBe(PHONE.line.note);
    const skip = placed.parts.find(p => p.control.id === 'skip');
    if (leader) {
      expect(skip?.width).toBeGreaterThanOrEqual(PHONE.inPlay.width);
      expect(skip?.height).toBeGreaterThanOrEqual(PHONE.inPlay.height);
    }
    const boxes = [...placed.parts,...(placed.panel ? [placed.panel] : [])];
    for (const [i,box] of boxes.entries()) {
      expect(box.left+box.width).toBeLessThanOrEqual(area.width);
      expect(box.top+box.height).toBeLessThanOrEqual(area.height);
      for (const other of boxes.slice(i+1)) expect(overlap(box,other)).toBe(false);
    }
  }
});

it.each([[390,844],[844,390],[844,369],[750,369],[667,354]])('CTRL-002 two faces reserve words above control floors at %i × %i', (width,height) => {
  for (const buttons of [['face-right','face-bottom'],['face-left','face-top']] as const) {
    const layout:Layout = {revision:1,controls:[
      {id:'header-heading',kind:'text',text:'Choose an item'},
      {id:'title',kind:'text',tone:'title',text:'Watch the TV.\n8. A long current item name'},
      {id:'stick',kind:'stick'},
      ...buttons.map(button => ({id:button,kind:'button' as const,button,label:'Select'})),
    ]};
    const area = {width,height:height-68};
    // Narrow landscape areas retain the 844 px viewport floor after insets.
    const viewport = {width:width === 390 ? width : Math.max(width,844),height};
    const placed = placeController(layout,null,area,true,{}, viewport);
    expect(placed.fits).toBe(true);
    expect(placed.margin).toBe(height === 369 ? 8 : height === 354 ? 5 : 13);
    expect(placed.gap).toBe(placed.margin);
    expect(placed.parts.map(p => p.control.id)).not.toContain('header-heading');
    expect(controlContentFits(placed.parts,placed.gap)).toBe(true);
    const stick = placed.parts.find(p => p.control.kind === 'stick');
    expect(stick?.width).toBeGreaterThanOrEqual(178);
    expect(stick?.height).toBeGreaterThanOrEqual(178);
    for (const part of placed.parts) {
      if (part.control.kind === 'button') {
        expect(part.width).toBeGreaterThanOrEqual(110);
        expect(part.height).toBe(part.width);
      }
      expect(part.left+part.width).toBeLessThanOrEqual(area.width);
      expect(part.top+part.height).toBeLessThanOrEqual(area.height);
      for (const other of placed.parts) if (other !== part) expect(overlap(part,other)).toBe(false);
    }
    // The route removes header controls before passing the layout to the kit.
    expect(placeController({...layout,controls:layout.controls.filter(c => c.id !== 'header-heading')},null,area,true,{}, viewport)).toEqual(placed);
    expect(placeController(layout,null,{width:250,height:200},true,{}, {width:250,height:268}).fits).toBe(false);
  }
});

it.each([[390,776,241,750],[375,599,247,573]])('CTRL-002 keeps the compact two-face stick at %i × %i', (width,height,stickWidth,stickHeight) => {
  const layout:Layout = { revision:1,controls:[{ id:'stick',kind:'stick' },
    { id:'choose',kind:'button',button:'face-right',label:'Choose' },
    { id:'back',kind:'button',button:'face-bottom',label:'Back' }] };
  const placed = placeController(layout,null,{width,height},false,{}, {width,height:height+68});
  expect(placed.fits).toBe(true);
  expect(placed.parts.find(p => p.control.kind === 'stick')).toMatchObject({left:13,top:13,width:stickWidth,height:stickHeight});
});

// D-306 exhausts ring gaps before shrinking the D-122 preferred face.
it.each([[667,375,307,110,260,13,100,13],[844,390,322,110,285,13,110,8],[932,430,362,121,315,13,121,13]])(
  'CTRL-002 D-465 preferred face at %i × %i', (width,height,playHeight,preferred,available,gap,face,margin) => {
    const viewport = {width,height};
    const placed = placeController(plain,null,{width,height:playHeight},false,{},viewport);
    expect(buttonSizes(viewport).face).toBe(preferred);
    expect(placed.margin).toBe(margin);
    const floor = width >= PHONE.width ? PHONE.face : PHONE.inPlay.width;
    expect(Math.floor(Math.min(playHeight-21-2*placed.margin,width-3*placed.margin-floor))).toBe(available);
    expect(placed.fits).toBe(true);
    expect(placed.gap).toBe(gap);
    for (const part of placed.parts) {
      if (part.control.kind === 'button') expect(part.width).toBe(face);
      expect(part.width).toBeGreaterThanOrEqual(floor);
      expect(part.height).toBeGreaterThanOrEqual(floor);
      expect(part.left).toBeGreaterThanOrEqual(margin);
      expect(part.top).toBeGreaterThanOrEqual(margin);
      expect(part.left+part.width).toBeLessThanOrEqual(width-margin);
      expect(part.top+part.height).toBeLessThanOrEqual(playHeight-margin);
    }
  });

it('CTRL-001 CTRL-002 D-441 keeps zone packing independent of uniform scaling', () => {
  const layout:Layout = {revision:1,controls:[{kind:'stick',id:'move'},
    {kind:'button',id:'choose',button:'face-right',label:'Choose'},
    {kind:'button',id:'back',button:'face-bottom',label:'Back'}]};
  const area = {width:568,height:249}, viewport = {width:568,height:320};
  const zone = {left:458,top:-89,width:131,height:110};
  const before = placeController(layout,null,area,true,{},viewport);
  const after = placeController(layout,null,area,true,{},viewport,0,[zone]);
  expect(before.fits).toBe(true);
  expect(after.fits).toBe(true);
  expect(after.required).toEqual(before.required);
  for (const p of after.parts) {
    expect(overlap(p,zone)).toBe(false);
    expect(p.width).toBeGreaterThanOrEqual(89);
    expect(p.height).toBeGreaterThanOrEqual(68);
    if (p.control.kind === 'stick') expect(p.height).toBeGreaterThanOrEqual(178);
  }
});

it('CTRL-001 compact schema spacing matches the shared UI token', () => {
  expect(PHONE.compactGap).toBe(space[5]);
});

it('CTRL-001 CTRL-007 rejects a portrait canvas that fits controls but cannot fit status', () => {
  const area = {width:390,height:525}, viewport = {width:390,height:844};
  const before = placeController(plain,null,area,false,{},viewport);
  const after = placeController(motion,null,area,false,{},viewport,21);
  expect(before.fits).toBe(true);
  expect(after.fits).toBe(false);
  expect(after.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height }))).toEqual(before.parts.map(({ control, left, top, width, height }) => ({ control, left, top, width, height })));
  expect((after.status?.top ?? 0)+(after.status?.height ?? 0)).toBeGreaterThan(area.height);
});

it.each([
  'Ångström Éclair 漢字テスト 😀 Ñandú Ölgemälde Zoë Ÿ',
  'Ångström Éclair 漢字テスト 😀 Ñandú Zoë Ÿ',
  'Ångström Éclair 漢字 😀 Ñandú Zoë Ÿ',
])('CTRL-002 never accepts overflowing eight-option tall labels: %s', async label => {
  const { privateFixtures } = await import('../../../../apps/web/src/private-fixtures');
  const layout:Layout = {revision:1,controls:[{kind:'options',id:'eight',options:Array.from({length:8},(_,i) => ({id:String(i),label}))}]};
  const placed = placeController(layout,privateFixtures.text ?? null,{width:667,height:307},false,{}, {width:667,height:375});
  expect(controlContentFits(placed.parts,placed.gap) || !placed.fits).toBe(true);
  if (placed.fits) {
    const part = placed.parts[0];
    if (part?.control.kind !== 'options') throw Error('Missing options');
    const columns = optionColumns(part.control.options,part.width,part.height,placed.gap);
    const rows = Math.ceil(8/columns);
    expect(optionLabelStep(label,(part.width-(columns-1)*placed.gap)/columns,(part.height-(rows-1)*placed.gap)/rows)).not.toBeNull();
  }
});

// The host and phone consume this same placement and required canvas.
it.each([false,true])('CTRL-002 CTRL-003 D-328 keeps private text at design size, leader %s', async leader => {
  const { privateFixtures } = await import('../../../../apps/web/src/private-fixtures');
  const layoutFit = (area: {width:number;height:number}, needed: {width:number;height:number}) => ({scale:Math.min(1,area.width/needed.width,area.height/needed.height)});
  const layout:Layout = {privatePick:true,revision:1,controls:[{kind:'options',id:'eight',options:Array.from({length:8},(_,i) => ({id:String(i),label:'Word '.repeat(8).trim()}))}]};
  const area = {width:667,height:307}, viewport = {width:667,height:375};
  const placed = placeController(layout,privateFixtures.text,area,leader,{},viewport);
  expect(placed.fits).toBe(true);
  expect(placed.panel?.width).toBeGreaterThan(0);
  expect(placed.metrics?.fits).toBe(true);
  expect(controlContentFits(placed.parts,placed.gap,viewport)).toBe(true);
  const fit = layoutFit(area,placed.required);
  expect(fit.scale).toBeLessThan(1);
  expect(fit.scale).toBe(area.height/PHONE.play.height);
  expect(checkPrivatePhoneFit(layout,privateFixtures.text ?? null,area,viewport)).toEqual([]);
  const design = { ...area,height:PHONE.play.height };
  const unscaled = placeController(layout,privateFixtures.text,design,leader,{},viewport);
  expect(layoutFit(design,unscaled.required).scale).toBe(1);
  expect(placed.parts).toEqual(unscaled.parts);
  expect(placed.panel).toEqual(unscaled.panel);
});

it('CTRL-002 CTRL-003 D-328 scaling cannot repair an unbreakable design-width failure', async () => {
  const { privateFixtures } = await import('../../../../apps/web/src/private-fixtures');
  const layout:Layout = {privatePick:true,revision:1,controls:[{kind:'options',id:'wide',options:[{id:'one',label:'Supercalifragilistic'.repeat(8),face:'face-left'}]}]};
  const area = {width:667,height:307}, viewport = {width:667,height:375};
  const design = placeController(layout,privateFixtures.text,{...area,height:PHONE.play.height},false,{},viewport);
  const placed = placeController(layout,privateFixtures.text,area,false,{},viewport);
  expect(design.fits).toBe(false);
  expect(placed.fits).toBe(false);
  expect(placed.panel?.width).toBe(0);
  expect(checkPrivatePhoneFit(layout,privateFixtures.text ?? null,area,viewport).length).toBeGreaterThan(0);
});

 it('CTRL-002 rejects a two-line grid label inside the former 12 px inset', () => {
  const control:Layout['controls'][number] = {kind:'grid',id:'grid',cols:1,rows:1,cells:[{id:'one',label:'WW-WW'}]};
  for (const height of [67,69,70.6]) expect(controlContentFits([{control,left:0,top:0,width:76,height}],5)).toBe(false);
  expect(controlContentFits([{control,left:0,top:0,width:76,height:71}],5)).toBe(true);
});
