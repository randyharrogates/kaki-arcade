import { lineHeight, space, EDGE_WIDTH } from '@kaki/ui';
export const SINGLE_OPTION_INSET = 2*(space[13]+EDGE_WIDTH);
export const OPTION_INSET = 2*(EDGE_WIDTH+space[5]);
const PRIVATE_LINE_HEIGHT = lineHeight.body;
// Deterministic grapheme approximation (as protocol/names.ts), never Intl: host conformance and
// every phone must segment identically (purity rule). A pair of regional indicators is one flag.
function segments(text: string): string[] {
  const out: string[] = [];
  let current = '';
  for (const point of text) {
    if (current && (/[\p{Mark}\p{Emoji_Modifier}\u200c]|\u200d|[\u{E0020}-\u{E007F}]/u.test(point) || current.endsWith('\u200d') && /\p{Extended_Pictographic}/u.test(point) || /^\p{Regional_Indicator}$/u.test(current) && /\p{Regional_Indicator}/u.test(point))) current += point;
    else { if (current) out.push(current); current = point; }
  }
  if (current) out.push(current);
  return out;
}
const widthCache = new Map<string, number>();
export const EMOJI_EM = 1.25;
const emojiGlyph = /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3]/u;
const wideGlyph = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\uFF01-\uFF60\uFFE0-\uFFE6]|\uFE0F|\u20E3/u;
/** Conservative wide-glyph advances; DOM measurement proves the final fit. */
export function textWidth(text:string,size:number):number {
  const ascii = !/\P{ASCII}/u.test(text);
  const key = JSON.stringify([text,size]);
  const cached = ascii ? undefined : widthCache.get(key);
  if (cached !== undefined) return cached;
  let width = 0;
  // Keep the common ASCII path allocation-light during placement's search.
  const pieces = ascii ? text : segments(text);
  for (const segment of pieces) {
    const c = ascii ? segment : segment.normalize('NFD').replace(/\p{Mark}/gu,'');
    width += size*(!ascii && emojiGlyph.test(segment) ? EMOJI_EM : !ascii && wideGlyph.test(segment) ? 1 : /\s/.test(c) ? 0.28 : /[ilI.,!':;|]/.test(c) ? 0.28 : /[MW@%]/.test(c) ? 0.9 : /[A-Z0-9]/.test(c) ? 0.65 : c ? 0.53 : 0);
  }
  if (!ascii) {
    if (widthCache.size >= 512) widthCache.clear();
    widthCache.set(key,width);
  }
  return width;
}
export function textHeight(text:string,size:number,width:number,words = false,overhang = 0):number {
  let lines = 1, advance = 0;
  // Normal browser wrapping permits breaks after hyphens, dashes and slashes,
  // and on either side of an em dash. Keep non-breaking spaces/hyphens intact.
  const pieces = words ? text.split(/(?<=[-‐‒–/])(?![0-9])|(?<=[—\u200b])|(?=—)|(?=[ \t\r\n\f])|(?<=[ \t\r\n\f])/u) : segments(text);
  for (const c of pieces) {
    const glyph = textWidth(c.replace(/\u200b/g,''),size);
    if (words && glyph > width+overhang) return Infinity;
    if (c === '\n') { lines++; advance = 0; }
    else { if (advance+glyph > width && advance) { lines++; advance = 0; } advance += glyph; }
  }
  return lines*size*PRIVATE_LINE_HEIGHT;
}
/** R-10: whole words, glyph, gap and button insets share the same step ladder. */
export function optionLabelStep(label:string,width:number,height:number,face = false,single = false):34|21|null {
  for (const step of [34,21] as const) {
    const available = width-(single ? SINGLE_OPTION_INSET : OPTION_INSET)-(face ? (step === 34 ? space[55] : space[21])+space[13] : 0);
    const needed = textHeight(label,step,available,true);
    if (available > 0 && needed <= 3*step*PRIVATE_LINE_HEIGHT && needed+OPTION_INSET <= height) return step;
  }
  return null;
}

/** Preserve two columns where labels fit; narrow tall phones can use full-width rows. */
export function optionColumns(options: readonly { readonly label: string; readonly face?: unknown }[], width: number, height: number, gap: number): number {
  const columns = Math.min(2, options.length);
  const rows = Math.ceil(options.length / Math.max(1,columns));
  // Never choose two cells narrower than the shared in-play width floor.
  if (columns > 1 && (width-gap)/columns < space[89]) return 1;
  if (columns < 2 || options.every(o => optionLabelStep(o.label,(width-gap)/2,(height-(rows-1)*gap)/rows,Boolean(o.face)) !== null)) return columns;
  return options.every(o => optionLabelStep(o.label,width,(height-(options.length-1)*gap)/options.length,Boolean(o.face)) !== null) ? 1 : columns;
}
