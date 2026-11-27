import { buttonSizes, lineHeight, space, EDGE_WIDTH } from '@kaki/ui';
import { PHONE } from './layout';
import { placeLayout, packLayout, isHeaderControl, faceFloor, avoidHeaderZones } from './phone-placement';
import type { PlacedPart } from './phone-placement';
import { visibleParts } from './phone-placement-types';
import type { Rect,Size,Layout,PanelBlock,PrivateView } from './phone-placement-types';
export const PRIVATE_TEXT_STEPS = [34,21,13] as const;
export const PRIVATE_STAT_STEPS = [89,55,34,21] as const;
export const PRIVATE_CARD_FLOOR = PHONE.tappable;
export const PRIVATE_CARD_MAX = PHONE.optionWidth;
export const PRIVATE_LINE_HEIGHT = lineHeight.body;
import { OPTION_INSET,textWidth,textHeight,optionLabelStep,optionColumns } from './option-metrics';
export { textWidth,textHeight,optionLabelStep,optionColumns,SINGLE_OPTION_INSET } from './option-metrics';
export function privateBlocks(view:PrivateView | null | undefined, leader:boolean):readonly PanelBlock[] {
  return view?.blocks.filter(b => !b.audience || b.audience === 'everyone' || (b.audience === 'leader') === leader) ?? [];
}
function gridLabelFits(cells:readonly { readonly label?:string; readonly faceDown?:boolean; readonly face?:unknown }[],width:number,height:number,steps:readonly number[],glyphs = false):boolean {
  return cells.every(cell => cell.faceDown === true || steps.some(step => Math.ceil(textHeight(cell.label ?? '',step,width-OPTION_INSET-(glyphs && cell.face ? (step === 34 ? 55 : 21)+13 : 0),true)) <= height-OPTION_INSET));
}
/** Reserve every floor, independently grow each block, then share remaining space.
 * Grid geometry keeps square cells inside its box; labels are measured inside each cell. */
export function panelMetrics(blocks:readonly PanelBlock[],width:number,height:number,gap:number,titlePadding:number = space[5]): { fits:boolean; step:number; steps:number[]; heights:number[]; widths?:number[] } {
  const gridGap = gap === 5 ? 5 : 8;
  const steps: number[] = blocks.map(b => b.kind === 'stat' ? 21 : 13);
  // Preserve private-panel pixel reservations; K-17's exact line-box rule
  // applies to option labels, not the panel's floor/slack allocation (D-132).
  const need = (b:PanelBlock,step:number) => {
    if (b.kind === 'text') return Math.ceil(textHeight(b.text,step,width-(b.tone === 'title' ? 2*space[21] : 0),true))+(b.tone === 'title' ? 2*titlePadding : 0);
    if (b.kind === 'stat') return Math.ceil(textHeight(b.label,13,width,true))+(textWidth(String(b.value),step) <= width ? Math.ceil(step*PRIVATE_LINE_HEIGHT) : Infinity);
    if (b.kind === 'cards') return PRIVATE_CARD_FLOOR*PHONE.card.height/PHONE.card.width;
    // CSS cells use space-5 padding and panel-edge on both sides. Reserve
    // 10% glyph headroom so estimated whole words also fit the real font.
    const cell = Math.max(PHONE.cellShown,...b.cells.filter(c => !c.faceDown).flatMap(c => (c.label ?? '').split(/\s+/).map(word => Math.ceil(textWidth(word,13)*1.1)+2*(space[5]+EDGE_WIDTH))));
    if (b.cols*cell+(b.cols-1)*gridGap > width) return Infinity;
    return gridLabelFits(b.cells,cell,cell,[13]) ? b.rows*cell+(b.rows-1)*gridGap : Infinity;
  };
  const heights = blocks.map((b,i) => need(b,steps[i] ?? 13));
  const total = () => heights.reduce((a,b) => a+b,0)+Math.max(0,blocks.length-1)*gap;
  const fits = width > 0 && total() <= height && blocks.every(b => b.kind === 'cards' ? b.cards.length*PRIVATE_CARD_FLOOR+Math.max(0,b.cards.length-1)*gap <= width : b.kind !== 'grid' || b.cols*PHONE.cellShown+(b.cols-1)*gridGap <= width);
  if (!fits) return { fits:false,step:13,steps,heights };
  const titled = blocks.some(b => b.kind === 'text' && b.tone === 'title');
  // Fair rounds allow figures to use 89 -> 55 -> 34 -> 21 without coupling text.
  for (const level of [21,34,55,89]) blocks.forEach((b,i) => {
    if (b.kind !== 'text' && b.kind !== 'stat' || b.kind === 'text' && (b.tone === 'note' || level > 34)) return;
    const options:readonly number[] = b.kind === 'stat' ? (titled ? [34,21] : PRIVATE_STAT_STEPS) :
      titled ? ({ title: [34,21,13], body: [21,13], note: [13] })[b.tone ?? 'body'] : PRIVATE_TEXT_STEPS;
    const ceiling = titled && !(b.kind === 'text' && b.tone === 'title') ? Math.min(...blocks.flatMap((block,index) => block.kind === 'text' && block.tone === 'title' ? [steps[index] ?? 13] : [])) : Infinity;
    const next = options.filter(s => s <= ceiling && s <= level && s > (steps[i] ?? 13)).sort((a,b) => b-a)[0];
    if (!next) return;
    const h = need(b,next);
    if (total()-(heights[i] ?? 0)+h <= height) { heights[i] = h; steps[i] = next; }
  });
  const slack = Math.max(0,height-total())/Math.max(1,blocks.length);
  blocks.forEach((b,i) => {
    const available = (heights[i] ?? 0)+slack;
    if (b.kind === 'cards') heights[i] = Math.min(PRIVATE_CARD_MAX*PHONE.card.height/PHONE.card.width, (width-Math.max(0,b.cards.length-1)*gap)/Math.max(1,b.cards.length)*PHONE.card.height/PHONE.card.width,available);
    else if (b.kind === 'grid') {
      heights[i] = Math.min(available, (width-(b.cols-1)*gridGap)/b.cols*b.rows+(b.rows-1)*gridGap);
      const cell = ((heights[i] ?? 0)-(b.rows-1)*gridGap)/b.rows;
      steps[i] = PRIVATE_TEXT_STEPS.find(step => gridLabelFits(b.cells,cell,cell,[step])) ?? 13;
    }
    else heights[i] = available;
  });
  return { fits:true,step:Math.min(34,...steps),steps,heights };
}
/** Content floor shared by conformance and the renderer. Insets include both borders. */
export function controlContentFits(parts:ReturnType<typeof packLayout>['parts'],gap:number,viewport?:Size):boolean {
  return parts.every(({ control:c,width,height }) => {
    if (c.kind === 'text') return Math.ceil(textHeight(c.text,{ title:34,body:21,note:13 }[c.tone ?? 'body'],width,true,1)) <= height;
    if (c.kind === 'grid') {
      const gridGap = gap === 5 ? 5 : 8;
      return gridLabelFits(c.cells,(width-(c.cols-1)*gridGap)/c.cols,(height-(c.rows-1)*gridGap)/c.rows,[34,21],true);
    }
    if (c.kind !== 'options') return true;
    const columns = optionColumns(c.options,width,height,gap), rows = Math.ceil(c.options.length/Math.max(1,columns));
    // Face-bearing options keep the same viewport floor as physical faces.
    const face = viewport && viewport.width > viewport.height && c.options.some(o => o.face) ? faceFloor(viewport) : 0;
    return (width-(columns-1)*gap)/columns >= Math.max(PHONE.inPlay.width,face) &&
      (height-(rows-1)*gap)/rows >= Math.max(PHONE.inPlay.height,face) &&
      c.options.every(o => optionLabelStep(o.label,(width-(columns-1)*gap)/columns,(height-(rows-1)*gap)/rows,Boolean(o.face),c.options.length === 1) !== null);
  });
}
/** The kit and conformance reserve the same persistent row for visible motion. */
export function motionStatusHeight(layout:Layout,leader:boolean):number {
  return visibleParts(layout,leader).some(c => c.kind === 'tilt' || c.kind === 'shake') ? space[21] : 0;
}
// Keep panel/metrics narrowing while exposing the same readonly part list in every variant.
type ReadonlyParts<T> = T extends { parts:readonly PlacedPart[] } ? Omit<T, 'parts'> & { readonly parts:readonly PlacedPart[] } : never;
type ControllerPlacement = ReadonlyParts<ReturnType<typeof placeControls>> & { readonly status:Rect | null };
/** D-341: try the full-width row first, then reserve only the stick column. */
function placeControllerBase(layout:Layout,view:PrivateView | null | undefined,area:Size,leader:boolean,widths:Readonly<Record<string,number>>,viewport:Size,statusHeight = 0):ControllerPlacement {
  const timers = visibleParts(layout, leader).filter(c => c.kind === 'timer');
  if (timers.length) {
    const reserve = timers.length * (PHONE.line.note + space[5]);
    const body = placeControllerBase({ ...layout, controls: layout.controls.filter(c => c.kind !== 'timer') }, view,
      { ...area, height: area.height - reserve }, leader, widths, viewport, statusHeight);
    return { ...body, parts: [...timers.map((control, i) => ({ control, left: body.margin,
      top: body.margin + i * (PHONE.line.note + space[5]), width: area.width - 2 * body.margin, height: PHONE.line.note })),
      ...body.parts.map(p => ({ ...p, top: p.top + reserve }))],
      ...(body.panel ? { panel: { ...body.panel, top: body.panel.top + reserve } } : {}),
      ...(body.status ? { status: { ...body.status, top: body.status.top + reserve } } : {}),
      required: { ...body.required, height: body.required.height + reserve } } as ControllerPlacement;
  }
  const full = placeControls(layout,view,{ ...area,height:area.height-statusHeight },leader,widths,viewport);
  const result = {
    ...full,
    parts:full.parts.map(p => ({ ...p,top:p.top+statusHeight })),
    panel:full.panel ? { ...full.panel,top:full.panel.top+statusHeight } : null,
    required:{ ...full.required,height:full.required.height+statusHeight },
    status:statusHeight > 0 ? { left:full.margin,top:0,width:Math.max(0,area.width-2*full.margin),height:statusHeight } : null,
  } as ControllerPlacement;
  if (!statusHeight || full.fits) return result;
  const column = placeControls(layout,view,area,leader,widths,viewport);
  const stick = column.parts.find(p => p.control.kind === 'stick');
  const controls = visibleParts(layout,leader).filter(c => c.kind !== 'tilt' && c.kind !== 'shake');
  const diamond = !privateBlocks(view,leader).length && controls.length === 5 && controls.filter(c => c.kind === 'button' && c.button.startsWith('face')).length === 4;
  const minimum = diamond ? (viewport.width >= PHONE.width ? PHONE.face : PHONE.inPlay.width) : 2*PHONE.inPlay.width;
  // Preserve the no-row required canvas even when D-328 must scale it.
  if (!stick || stick.height-statusHeight < minimum) return result;
  const status = { left:stick.left,top:stick.top,width:stick.width,height:statusHeight };
  // Other columns must stay clear of the row as well as the shortened stick.
  const overlaps = (p:{ left:number; top:number; width:number; height:number }) =>
    p.left < status.left+status.width && status.left < p.left+p.width && p.top < status.top+status.height && status.top < p.top+p.height;
  if (column.parts.some(p => p !== stick && overlaps(p)) || column.panel && overlaps(column.panel)) return result;
  return { ...column,parts:column.parts.map(p => p === stick ? { ...p,top:p.top+statusHeight,height:p.height-statusHeight } : p),status };
}
function placeControls(layout:Layout,view:PrivateView | null | undefined,area:Size,leader:boolean,widths:Readonly<Record<string,number>>,viewport:Size) {
  const blocks = privateBlocks(view,leader);
  if (!blocks.length) {
    const result = { ...placeLayout(layout,area,leader,widths,viewport),panel:null,metrics:null };
    const controls = visibleParts(layout,leader).filter(c => c.kind !== 'tilt' && c.kind !== 'shake');
    const stick = controls.find(c => c.kind === 'stick');
    const faces = controls.filter(c => c.kind === 'button' && c.button.startsWith('face'));
    // Header words live in the shell; optional body text gets its own full-width row.
    // Two faces use a vertical column so the stick retains its 178 px floor in portrait.
    const body = controls.filter(c => !isHeaderControl(c));
    const words = body.filter(c => c.kind === 'text');
    if (stick && faces.length === 2 && body.length === 3+words.length) {
      const compact = (margin:13|8|5) => {
        const gap = margin;
        const face = faceFloor(viewport);
        const width = area.width-2*margin;
        const heights = words.map(c => Math.ceil(textHeight(c.text,{ title:34,body:21,note:13 }[c.tone ?? 'body'],width,true,1)));
        let top:number = margin;
        const parts:PlacedPart[] = words.map((control,i) => {
          const height = heights[i] ?? 0;
          const part = {control,left:margin,top,width,height};
          top += height+gap;
          return part;
        });
        const horizontal = area.width >= area.height;
        const faceWidth = horizontal ? 2*face+gap : face;
        const faceHeight = horizontal ? face : 2*face+gap;
        const height = Math.max(2*PHONE.inPlay.width,faceHeight,area.height-margin-top);
        const stickWidth = Math.max(2*PHONE.inPlay.width,width-faceWidth-gap);
        parts.push({control:stick,left:margin,top,width:stickWidth,height});
        faces.forEach((control,i) => parts.push({control,left:margin+stickWidth+gap+(horizontal ? i*(face+gap) : 0),top:top+(height-faceHeight)/2+(horizontal ? 0 : i*(face+gap)),width:face,height:face}));
        const required = {width:2*margin+stickWidth+gap+faceWidth,height:top+height+margin};
        return {...result,parts,margin,gap,required,fits:required.width <= area.width && required.height <= area.height};
      };
      const candidates = [13,8,5] as const;
      for (const margin of candidates) {
        const placed = compact(margin);
        if (placed.fits || margin === 5) return placed;
      }
    }
    // Narrow canvases stack movement above two faces instead of scaling their floors.
    // This depends only on control kinds, not console or game control IDs.
    const movement = body.filter(c => c.kind === 'stick' || c.kind === 'dpad');
    if (!result.fits && faces.length === 2 && body.length === movement.length+faces.length && movement.length) {
      const margin = space[13], gap = space[13], face = Math.max(PHONE.face,faceFloor(viewport));
      const width = area.width-2*margin;
      let top:number = margin;
      const parts:PlacedPart[] = movement.map(control => {
        const height = control.kind === 'dpad' ? 3*PHONE.inPlay.height+2*gap : 2*PHONE.inPlay.width;
        const controlWidth = control.kind === 'dpad' ? 3*PHONE.inPlay.width+2*gap : width;
        const part = {control,left:margin+(width-controlWidth)/2,top,width:controlWidth,height};
        top += height+gap;
        return part;
      });
      faces.forEach((control,i) => parts.push({control,left:margin+(width-2*face-gap)/2+i*(face+gap),top,width:face,height:face}));
      const required = {width:2*margin+Math.max(2*face+gap,...parts.map(p => p.width)),height:top+face+margin};
      if (required.width <= area.width && required.height <= area.height) {
        const offset = (area.height-required.height)/2;
        return {...result,parts:parts.map(part => ({...part,top:part.top+offset})),margin,gap,required,fits:true};
      }
    }

    if (!stick || faces.length !== 4 || controls.length !== 5) return result;
    // Face floor: 110 px from 844 px wide; below that it reuses the 89 px in-play control floor (D-306).
    const minimum = viewport.width >= PHONE.width ? PHONE.face : PHONE.inPlay.width;
    const desired = buttonSizes(viewport).face;
    const span = (size: number, gap: number) => Math.ceil(size + 2 * Math.ceil((size + gap) / Math.SQRT2 * 64) / 64);
    const availableAt = (margin: number) => Math.floor(Math.min(area.height - 2 * margin, area.width - 3 * margin - minimum));
    // Exhaust ring gaps and diameter slack before yielding edge clearance; floors never yield.
    const margin = [space[13], space[8], space[5]].find(m => Math.ceil(span(minimum, space[13])) <= availableAt(m)) ?? space[5];
    const available = availableAt(margin);
    const gap = [space[34], space[21], space[13]].find(g => span(desired, g) <= available) ?? space[13];
    let size = desired;
    while (size > minimum && span(size, gap) > available) size--;
    size = Math.max(minimum, size);
    // Browser layout uses fractional CSS pixels. Round outward so quantisation cannot
    // reduce D-306's clearance between the outer edges of the white border rings.
    const step = Math.ceil((size + gap) / Math.SQRT2 * 64) / 64;
    const extent = Math.ceil(size+2*step);
    const left = area.width - margin - extent;
    const top = margin + Math.max(0,Math.floor((area.height - 2 * margin - extent) / 2));
    const parts = [{ control: stick, left: margin, top: margin, width: left - 2 * margin, height: area.height - 2 * margin },
      ...faces.map(control => {
        const offset = control.kind === 'button' ? ({ 'face-top':[step,0], 'face-left':[0,step], 'face-right':[2*step,step], 'face-bottom':[step,2*step] }[control.button as 'face-top' | 'face-left' | 'face-right' | 'face-bottom']) : undefined;
        return { control, left: left + (offset?.[0] ?? 0), top: top + (offset?.[1] ?? 0), width: size, height: size };
      })];
    const required = { width: Math.max(...parts.map(p => p.left+p.width+margin)), height: Math.max(...parts.map(p => p.top+p.height+margin)) };
    return { ...result, parts, margin, gap, required, fits: (parts[0]?.width ?? 0) >= minimum && (parts[0]?.height ?? 0) >= minimum && parts.every(p => p.left >= margin && p.top >= margin && p.left + p.width <= area.width - margin + 0.001 && p.top + p.height <= area.height - margin + 0.001) };
  }
  // Preserve the existing private text measurements; only lone option widths affect this rule.
  const loneWidths:Record<string,number> = {};
  for (const c of layout.controls) {
    const width = widths[c.id];
    if (c.kind === 'options' && c.options.length === 1 && width !== undefined) loneWidths[c.id] = width;
  }
  const visible = visibleParts(layout, leader);
  const body = visible.filter(control => !isHeaderControl(control));
  const entry = body[0];
  if (entry?.kind === 'text-entry' && body.length === 1) {
    const margin = space[13], gap = space[13];
    const width = area.width - 2 * margin, height = area.height - 2 * margin;
    const portrait = area.width < area.height;
    const formHeight = PHONE.line.body + 2 * PHONE.tappable + 2 * gap;
    const formWidth = portrait ? width : Math.max(PHONE.optionWidth, Math.floor((width - gap) / 2));
    const panel = { left: margin, top: margin, width: portrait ? width : width - gap - formWidth,
      height: portrait ? height - gap - formHeight : height };
    const metrics = panelMetrics(blocks, panel.width, panel.height, gap);
    const part: PlacedPart = { control: entry, left: portrait ? margin : margin + panel.width + gap,
      top: portrait ? margin + panel.height + gap : margin, width: formWidth,
      height: portrait ? formHeight : height };
    return { parts: [part], margin, gap, required: { width: Math.max(area.width, 2 * margin + PHONE.optionWidth),
      height: Math.max(area.height, 2 * margin + formHeight) }, panel, metrics,
      fits: formWidth >= PHONE.optionWidth && part.height >= formHeight && panel.width > 0 && panel.height > 0 && metrics.fits };
  }
  const choices = visible.find(c => c.kind === 'options' && c.options.length === 4);
  const auxiliary = visible.find(c => c.kind === 'options' && c.options.length === 1);
  if (area.width < area.height && choices?.kind === 'options' && visible.every(c => c === choices || c === auxiliary)) {
    const margin = space[13], gap = space[8], width = area.width - 2 * margin;
    const heights = [space[55],space[89],space[144],space[233]];
    const fits = (height: number, title = false) => {
      const measured = panelMetrics(blocks,width,height,gap);
      return measured.fits && (!title || blocks.every((block,i) => block.kind !== 'text' || block.tone !== 'title' || measured.steps[i] === 34));
    };
    const panelHeight = heights.find(height => fits(height,true)) ?? heights.find(height => fits(height)) ?? space[233];
    const metrics = panelMetrics(blocks,width,panelHeight,gap);
    const actionHeight = auxiliary ? PHONE.inPlay.height : 0;
    const top = margin + panelHeight + gap;
    const answerHeight = area.height - margin - top - (auxiliary ? actionHeight + gap : 0);
    const parts = [{ control: choices,left:margin,top,width,height:answerHeight },
      ...(auxiliary ? [{control:auxiliary,left:margin,top:top+answerHeight+gap,width,height:actionHeight}] : [])];
    return { parts, margin, gap, required:{width:area.width,height:area.height},
      panel:{left:margin,top:margin,width,height:panelHeight},metrics,
      fits:metrics.fits && answerHeight >= 2*PHONE.inPlay.height+gap && controlContentFits(parts,gap,viewport) };
  }
  const hasControls = layout.controls.some(c => !c.audience || c.audience === 'everyone' || (c.audience === 'leader') === leader);
  const pack = (margin:13|8,gap:13|8|5) => {
    const contentWidths:Record<string,number> = {};
    for (const c of layout.controls) {
      if (c.kind !== 'text' && c.kind !== 'options') continue;
      let low = c.kind === 'text' ? 1 : PHONE.optionWidth, high = Math.ceil(area.width);
      const fits = (width:number) => {
        if (c.kind === 'text') return Math.ceil(textHeight(c.text,{ title:34,body:21,note:13 }[c.tone ?? 'body'],width,true,1)) <= area.height-2*margin;
        const rows = Math.ceil(c.options.length/2);
        const h = c.options.length === 1 ? (c.size === 'large' ? PHONE.optionWidth : PHONE.inPlay.height) : (area.height-2*margin-(rows-1)*gap)/rows;
        return c.options.every(o => optionLabelStep(o.label,width,h,Boolean(o.face),c.options.length === 1) !== null);
      };
      while (low < high) { const mid = Math.floor((low+high)/2); if (fits(mid)) high = mid; else low = mid+1; }
      contentWidths[c.id] = high;
    }
    const controlsAt = (width:number) => {
      const packed = packLayout(layout,{ width,height:area.height },leader,loneWidths,margin,gap,viewport,contentWidths);
      return { ...packed,fits:packed.fits && controlContentFits(packed.parts,gap,viewport) };
    };
    let low = 0,high = Math.floor(area.width);
    if (hasControls) while (low < high) {
      const mid = Math.floor((low+high)/2);
      if (controlsAt(mid).fits) high = mid; else low = mid+1;
    }
    const controlWidth = hasControls ? high : 0;
    const controls = controlsAt(hasControls ? controlWidth : area.width);
    const left = hasControls ? controlWidth-margin+gap : margin;
    const panel = { left,top:margin,width:Math.max(0,area.width-margin-left),height:Math.max(0,area.height-2*margin) };
    const metrics = panelMetrics(blocks,panel.width,panel.height,gap);
    return { ...controls,panel,metrics,fits:controls.fits && metrics.fits };
  };
  let result = pack(13,13);
  for (const [margin,gap] of [[8,8],[8,5]] as const) {
    if (result.fits && result.metrics.step === 34) break;
    const candidate = pack(margin,gap);
    if (!result.fits || candidate.fits && candidate.metrics.step > result.metrics.step) result = candidate;
  }
  const answers = result.parts.find(p => p.control.kind === 'options' && p.control.options.length === 4);
  const action = result.parts.find(p => p.control.kind === 'options' && p.control.options.length === 1 && !p.control.options[0]?.face);
  // Four-option grids with only an optional plain action prefer text above
  // the controls, leaving their full width available to option labels.
  const strip = (compact = false, short = false, tight = false) => {
    if (!answers || result.parts.some(p => p !== answers && p !== action) || !blocks.every(b => b.kind === 'text')) return null;
    const margin = tight ? space[5] : compact ? space[8] : space[13], gap = compact ? space[5] : space[8];
    // On short landscape screens the timer keeps its readable row; the private
    // strip yields spare height before answer targets or labels can shrink.
    const height = short ? space[34] : space[55];
    const separation = compact ? space[5] : space[13];
    const actionGap = compact ? space[13] : space[34];
    const width = area.width-2*margin;
    const widths = blocks.map(() => (width-(blocks.length-1)*gap)/blocks.length);
    const measured = blocks.map((block,i) => panelMetrics([block],widths[i] ?? 0,height,gap,short ? 0 : space[5]));
    if (!measured.every(m => m.fits)) return null;
    const answerWidth = width-(action ? action.width+actionGap : space[5]);
    const parts = result.parts.map(p => p === answers ? {
      ...p,left:margin,top:margin+height+separation,width:answerWidth,
      height:area.height-2*margin-height-separation,
    } : p === action ? { ...p,left:area.width-margin-p.width,top:margin+height+separation+(area.height-2*margin-height-separation-p.height)/2 } : p);
    const boxes = [...parts,{left:margin,top:margin,width,height}];
    if (boxes.some(p => p.width <= 0 || p.height <= 0 || p.left < 0 || p.top < 0 || p.left+p.width > area.width || p.top+p.height > area.height) ||
      boxes.some((a,i) => boxes.slice(i+1).some(b => a.left < b.left+b.width && b.left < a.left+a.width && a.top < b.top+b.height && b.top < a.top+a.height)) || !controlContentFits(parts,gap,viewport)) return null;
    const steps = measured.map(m => m.steps[0] ?? 13);
    return { ...result,parts,margin,gap,fits:true,
      panel:{left:margin,top:margin,width,height},
      metrics:{fits:true,step:Math.min(...steps),steps,heights:blocks.map(() => height),widths},
    };
  };
  const preferredStrip = strip() ?? strip(true) ?? (viewport.width > viewport.height ? strip(true,false,true) ?? strip(true,true) : null);
  if (preferredStrip) return preferredStrip;
  if (answers && action) {
    const left = answers.left+answers.width+space[34];
    const actionLeft = area.width-result.margin-action.width;
    const panel = { ...result.panel,left,width:Math.max(0,actionLeft-result.gap-left) };
    const metrics = panelMetrics(blocks,panel.width,panel.height,result.gap);
    return { ...result,panel,metrics,parts:result.parts.map(p => p === action ? { ...p,left:actionLeft } : p),fits:result.fits && metrics.fits && actionLeft >= left };
  }
  return result;
}

/** D-441: zones never change the baseline required canvas or its D-328 scale.
 * Solve in that canvas, converting physical zones through the baseline transform. */
function legacyPlacement(layout:Layout,view:PrivateView | null | undefined,area:Size,leader:boolean,widths:Readonly<Record<string,number>>,viewport:Size,statusHeight = 0,zones:readonly Rect[] = []):ControllerPlacement {
  let baseline = placeControllerBase(layout,view,area,leader,widths,viewport,statusHeight);
  // D-328/D-329: preserve private content in the unscaled design canvas before
  // rejecting it. layoutFit scales this whole required canvas on both axes.
  if (!baseline.fits && privateBlocks(view,leader).length && area.height < PHONE.play.height) {
    const design = { ...area,height:PHONE.play.height };
    const candidate = placeControllerBase(layout,view,design,leader,widths,viewport,statusHeight);
    if (candidate.fits) baseline = { ...candidate,required:design };
  }
  if (!zones.length) return baseline;
  const scale = Math.min(1,area.width/baseline.required.width,area.height/baseline.required.height);
  const offset = { left:scale < 1 ? (area.width-baseline.required.width*scale)/2 : 0, top:scale < 1 ? (area.height-baseline.required.height*scale)/2 : 0 };
  const obstacles = zones.map(z => ({ left:(z.left-offset.left)/scale,top:(z.top-offset.top)/scale,width:z.width/scale,height:z.height/scale }));
  const canvas = { width:(area.width-offset.left)/scale,height:(area.height-offset.top)/scale };
  const parts = avoidHeaderZones(baseline.parts,obstacles,canvas,viewport,{left:-offset.left/scale,top:-offset.top/scale},baseline.gap,[...(baseline.panel ? [baseline.panel] : []),...(baseline.status ? [baseline.status] : [])]);
  // No zone-clear packing: keep the baseline (fits unchanged) so the private panel never disappears.
  return { ...baseline,parts:parts ?? baseline.parts };
}

type StandardControllerPlacement = Omit<ReturnType<typeof legacyPlacement>, 'panel' | 'metrics'> &
  ({ readonly panel: null; readonly metrics: null } | { readonly panel: Rect; readonly metrics: ReturnType<typeof panelMetrics> }) &
  { readonly blockBoxes?: readonly Rect[] };
/** CTRL-001: standard slots depend on the viewport, never phase or panel contents. */
export function placeController(layout: Layout, view: PrivateView | null | undefined, area: Size, leader: boolean,
  widths: Readonly<Record<string, number>>, viewport: Size, statusHeight = 0, zones: readonly Rect[] = []): StandardControllerPlacement {
  if (layout.privatePick) return legacyPlacement(layout, view, area, leader, widths, viewport, statusHeight, zones);
  const visible = layout.controls.filter(c => !c.audience || c.audience === 'everyone' || (c.audience === 'leader') === leader);
  const core = visible.filter(c => c.kind === 'stick' || c.kind === 'button' && c.button.startsWith('face'));
  // Raw kit diagnostics may still exercise the legacy D-pad. phoneLayout
  // removes it before any standard phone or conformance placement.
  if (visible.some(c => c.kind === 'dpad') || core.length !== 5 || !core.some(c => c.kind === 'stick')) return legacyPlacement(layout, view, area, leader, widths, viewport, statusHeight, zones);
  // D-465(1), extending D-340/D-341: reserve the motion row in every landscape phase so
  // enabling motion cannot move the CTRL-001 slots. The legacy ladder chooses
  // a full row when floors fit and otherwise reserves only the stick column.
  const reservedStatus = area.width >= area.height ? space[21] : 0;
  let base = legacyPlacement({ ...layout, controls: core }, null, area, leader, {}, viewport, reservedStatus, zones);
  // Short, narrow landscape canvases can widen the diamond while retaining
  // every circular rim clearance and face diameter.
  if (!base.fits && area.width < PHONE.width && area.width > area.height) {
    const margin = space[5], gap = space[13];
    const size = Math.max(faceFloor(viewport), ...base.parts.filter(p => p.control.kind === 'button').map(p => p.width));
    const y = (area.height - space[34] - margin - size) / 2;
    const x = Math.sqrt(Math.max(0, (size + gap) ** 2 - y ** 2));
    const extent = size + 2 * x, faceLeft = area.width - margin - extent;
    if (2 * y >= size + gap && faceLeft >= margin + PHONE.stick + gap) {
      const parts = core.map(control => {
        if (control.kind === 'stick') return { control, left: margin, top: area.height - margin - PHONE.stick, width: PHONE.stick, height: PHONE.stick };
        const offset = control.kind === 'button' ? ({ 'face-top': [x, 0], 'face-left': [0, y], 'face-right': [2 * x, y], 'face-bottom': [x, 2 * y] }[control.button as 'face-top' | 'face-left' | 'face-right' | 'face-bottom']) : undefined;
        return { control, left: faceLeft + (offset?.[0] ?? 0), top: space[34] + (offset?.[1] ?? 0), width: size, height: size };
      });
      base = { ...base, panel: null, metrics: null, parts, margin, gap, required: area, fits: true };
    }
  }
  // Lobby, TV picker, team setup and pause remotes remain usable in portrait.
  // Games never opt into this menu-only arrangement (D-454).
  if (area.height > area.width && layout.portraitRemote) {
    const margin = space[13], gap = space[13], size = faceFloor(viewport), step = (size + gap) / Math.SQRT2;
    const extent = size + 2 * step;
    const faceTop = margin + space[21] + PHONE.stick + gap;
    const parts = core.map(control => {
      if (control.kind === 'stick') return { control, left: margin, top: margin + space[21], width: PHONE.stick, height: PHONE.stick };
      const offset = control.kind === 'button' ? ({ 'face-top': [step, 0], 'face-left': [0, step], 'face-right': [2 * step, step], 'face-bottom': [step, 2 * step] }[control.button as 'face-top' | 'face-left' | 'face-right' | 'face-bottom']) : undefined;
      return { control, left: (area.width - extent) / 2 + (offset?.[0] ?? 0), top: faceTop + (offset?.[1] ?? 0), width: size, height: size };
    });
    const required = { width: Math.max(2 * margin + PHONE.stick, extent + 2 * margin), height: faceTop + extent + margin };
    base = { ...base, panel: null, metrics: null, parts, margin, gap, required, fits: required.width <= area.width && required.height <= area.height };
  }
  const stick = base.parts.find(p => p.control.kind === 'stick');
  if (!stick) return base;
  const gap = space[5];
  const stickWidth = Math.min(PHONE.stick, stick.width);
  const left = stick.left + stickWidth + gap;
  const right = Math.min(...base.parts.filter(p => p.control.kind === 'button').map(p => p.left)) - gap;
  const words = visible.filter((c): c is Extract<Layout['controls'][number], { kind: 'text' }> => c.kind === 'text' && c.id !== 'header-heading');
  const wordWidth = area.height > area.width ? area.width - 2 * base.margin : Math.max(0, right - left);
  const wordHeights = words.map(c => Math.ceil(textHeight(c.text, { title:34,body:21,note:13 }[c.tone ?? 'body'], wordWidth, true, 1)));
  const wordsHeight = wordHeights.reduce((sum, h) => sum + h + gap, 0);
  let wordTop = base.margin + statusHeight;
  let panel = { left, top: base.margin + statusHeight + wordsHeight, width: Math.max(0, right - left), height: Math.max(0, area.height - 2 * base.margin - statusHeight - wordsHeight) };
  if (area.height > area.width) {
    const top = Math.max(...base.parts.map(p => p.top + p.height)) + gap;
    wordTop = top + statusHeight;
    panel = { left: base.margin, top: top + statusHeight + wordsHeight, width: area.width - 2 * base.margin, height: Math.max(0, area.height - base.margin - top - statusHeight - wordsHeight) };
  }
  // Non-private auxiliary controls share the free centre column. Completing a
  // controller must not send these layouts back to the pre-standard packer.
  const extras = visible.filter(c => !core.includes(c) && !['text', 'shake', 'tilt'].includes(c.kind) && c.id !== 'header-action');
  let extraTop = panel.top;
  const extraParts = extras.map(control => {
    const rows = control.kind === 'grid' ? control.rows : control.kind === 'options'
      ? Math.ceil(control.options.length / Math.max(1, optionColumns(control.options, panel.width, panel.height, gap))) : 1;
    const height = control.kind === 'timer' ? PHONE.line.note : rows * PHONE.inPlay.height + (rows - 1) * gap;
    const part = { control, left: panel.left, top: extraTop, width: panel.width, height };
    extraTop += height + gap;
    return part;
  });
  const extrasFit = extraParts.every(p => {
    const minimumWidth = p.control.kind === 'grid' ? p.control.cols * PHONE.inPlay.width + (p.control.cols - 1) * gap
      : p.control.kind === 'cards' ? p.control.cards.length * (p.control.tappable ? PHONE.cardTappable.width : PHONE.tappable) + Math.max(0, p.control.cards.length - 1) * gap : PHONE.inPlay.width;
    return p.width >= minimumWidth && p.top + p.height <= area.height - base.margin && controlContentFits([p], gap, viewport);
  });
  panel = { ...panel, top: extraTop, height: Math.max(0, area.height - base.margin - extraTop) };
  const blocks = privateBlocks(view, leader);
  const fixedStick = area.width >= area.height ? { ...stick, width: stickWidth, height: PHONE.stick, top: area.height - base.margin - PHONE.stick } : { ...stick, width: stickWidth };
  const parts = [
    ...base.parts.map(p => p === stick ? { ...fixedStick, ...(!blocks.length && !words.length && !extras.length && area.width >= area.height && stick.control.kind === 'stick' && !stick.control.disabled ? { capture: { left: base.margin, top: base.margin + statusHeight, width: right - base.margin, height: area.height - 2 * base.margin - statusHeight } } : {}) } : p),
    ...extraParts,
    ...words.map((control, i) => ({ control, left: area.height > area.width ? base.margin : left, top: wordTop + wordHeights.slice(0, i).reduce((sum, h) => sum + h + gap, 0), width: wordWidth, height: wordHeights[i] ?? 0 })),
  ];
  const status = statusHeight ? { left: area.height > area.width ? base.margin : left, top: area.height > area.width ? wordTop - statusHeight : base.margin, width: panel.width, height: statusHeight } : null;
  const statusFits = !status || status.left >= 0 && status.top >= 0 && status.width > 0 && status.left + status.width <= area.width && status.top + status.height <= area.height;
  const wordsFit = !words.length || wordWidth >= PHONE.tappable && wordTop + wordsHeight <= area.height - base.margin;
  const cards = blocks.findIndex(b => b.kind === 'cards');
  if (cards >= 0 && area.width >= area.height) {
    const card = blocks[cards];
    if (!card) return base;
    const rest = blocks.filter((_, i) => i !== cards);
    const top = extraTop;
    const full = { left: base.margin, top, width: right - base.margin, height: area.height - base.margin - top };
    const cardHeight = Math.min(space[89], fixedStick.top - top - gap);
    const cardMetrics = panelMetrics([card], full.width, cardHeight, gap);
    const restLeft = fixedStick.left + fixedStick.width + gap;
    const restTop = top + cardHeight + gap;
    const restMetrics = panelMetrics(rest, right - restLeft, area.height - base.margin - restTop, gap);
    let index = 0, y = restTop - top;
    const boxes = blocks.map((_, i) => {
      if (i === cards) {
        // The CSS row fills this box. Its width must match the measured
        // card aspect ratio, otherwise grid tracks stretch cards into the stick/text.
        const height = cardMetrics.heights[0] ?? 0;
        const width = card.kind === 'cards' ? card.cards.length * height * PHONE.card.width / PHONE.card.height + Math.max(0, card.cards.length - 1) * gap : full.width;
        return { left: (full.width - width) / 2, top: 0, width, height };
      }
      const height = restMetrics.heights[index++] ?? 0;
      const box = { left: restLeft - full.left, top: y, width: right - restLeft, height };
      y += height + gap; return box;
    });
    let restIndex = 0;
    const steps = blocks.map((_, i) => i === cards ? cardMetrics.steps[0] ?? 13 : restMetrics.steps[restIndex++] ?? 13);
    return { ...base, gap, parts, status, panel: full,
      metrics: { fits: cardMetrics.fits && restMetrics.fits, step: 13, steps, heights: boxes.map(b => b.height) },
      blockBoxes: boxes, fits: base.fits && extrasFit && cardMetrics.fits && restMetrics.fits && wordsFit && statusFits };
  }
  const metrics = blocks.length ? panelMetrics(blocks, panel.width, panel.height, gap) : null;
  return { ...base, gap: blocks.length || extras.length ? gap : base.gap, parts, panel: blocks.length ? panel : null, metrics, status,
    fits: base.fits && extrasFit && (!metrics || metrics.fits) && wordsFit && statusFits } as StandardControllerPlacement;
}
