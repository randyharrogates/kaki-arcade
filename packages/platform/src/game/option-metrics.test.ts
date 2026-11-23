import { expect,it,vi } from 'vitest';
import { EDGE_WIDTH, lineHeight, space } from '@kaki/ui';
import { EMOJI_EM,optionColumns,optionLabelStep,textHeight,textWidth } from './option-metrics';

it.each(['Cretaceous-Paleogene','Triassic–Jurassic','alpha/beta','alpha‐beta','alpha‒beta','alpha\u200bbeta'])('wraps %s at browser break opportunities', label => {
  const pieces = label.split(/(?<=[-‐‒–—/\u200b])|(?=—)/u);
  const width = Math.max(...pieces.map(piece => textWidth(piece.replace(/\u200b/g,''),21)));
  expect(textHeight(label,21,width,true)).toBe(2*21*lineHeight.body);
  expect(optionLabelStep(label,width+1+2*(EDGE_WIDTH+space[5]),3*21*lineHeight.body+2*(EDGE_WIDTH+space[5]))).toBe(21);
});

it('permits the browser break before an em dash', () => {
  const width = textWidth('—beta',21);
  expect(textHeight('alpha—beta',21,width,true)).toBe(2*21*lineHeight.body);
  expect(optionLabelStep('alpha—beta',width+1+2*(EDGE_WIDTH+space[5]),100)).toBe(21);
});

it.each(['W'.repeat(40),'alpha‑beta','alpha\u00a0beta','alpha\u202fbeta'])('rejects an unbreakable token: %s', label => {
  expect(textHeight(label,21,textWidth(label,21)-1,true)).toBe(Infinity);
  expect(optionLabelStep(label,textWidth(label,21)+11,200)).toBeNull();
});

it('keeps the three-line limit and 21 px minimum', () => {
  const width = textWidth('WW-',21);
  expect(optionLabelStep('WW-WW-WW-WW',width+1+2*(EDGE_WIDTH+space[5]),200)).toBeNull();
  expect(optionLabelStep('W'.repeat(40),200,200)).toBeNull();
});

it.each(['Catch-22','A350-1000','85-92','3/4','-40'])('keeps numeric punctuation joined: %s', label => {
  expect(textHeight(label,21,textWidth(label,21)-1,true)).toBe(Infinity);
});


it('CTRL-002 columns retain the in-play cell floor even when tiny labels could fit', () => {
  const options = [{ label: 'A' }, { label: 'B' }, { label: 'C' }, { label: 'D' }];
  expect(optionColumns(options,144,600,13)).toBe(1);
  expect(optionColumns(options,390,600,13)).toBe(2);
});

it('CTRL-002 reserves horizontal CSS insets and normal line-box insets', () => {
  const inset = 2*(EDGE_WIDTH+space[5]);
  const word = 'WWWW';
  expect(optionLabelStep(word,textWidth(word,21)+inset-1,100)).toBeNull();
  expect(optionLabelStep(word,textWidth(word,21)+inset,100)).toBe(21);
  expect(optionLabelStep('WW-WW',textWidth('WW-',21)+inset+1,69)).toBeNull();
  expect(optionLabelStep('WW-WW',textWidth('WW-',21)+inset+1,2*21*lineHeight.body+inset)).toBe(21);
});

it.each([2,3])('CTRL-002 pins the exact %i-line step-21 height threshold', lines => {
  const width = textWidth('WW-',21)+2*(EDGE_WIDTH+space[5])+1;
  const label = Array.from({length:lines},() => 'WW').join('-');
  const limit = lines*21*lineHeight.body+2*(EDGE_WIDTH+space[5]);
  expect(optionLabelStep(label,width,limit)).toBe(21);
  expect(optionLabelStep(label,width,limit-0.1)).toBeNull();
  expect(optionLabelStep('WW-WW',width,69)).toBeNull();
  expect(optionLabelStep('WW-WW-WW',width,88)).toBeNull();
});

it('CTRL-002 measures identically with and without Intl.Segmenter', async () => {
  const labels = ['😀','👩🏽‍🚀','🇸🇬','1️⃣','A\u030a','漢字'];
  const before = labels.map(label => [textWidth(label,21),textHeight(label.repeat(2),21,21)]);
  const original = Intl.Segmenter;
  vi.resetModules();
  Object.defineProperty(Intl,'Segmenter',{value:undefined,configurable:true});
  try {
    const metrics = await import('./option-metrics');
    expect(labels.map(label => [metrics.textWidth(label,21),metrics.textHeight(label.repeat(2),21,21)])).toEqual(before);
    expect(metrics.textWidth('👩🏽‍🚀',21)).toBe(21*EMOJI_EM);
    expect(metrics.textWidth('A\u030a',21)).toBe(metrics.textWidth('A',21));
    expect(metrics.textHeight('👩🏽‍🚀👩🏽‍🚀',21,21)).toBe(2*21*lineHeight.body);
  } finally { Object.defineProperty(Intl,'Segmenter',{value:original,configurable:true}); vi.resetModules(); }
});
it('CTRL-002 cached Unicode estimates survive reuse and bounded-cache eviction identically', () => {
  const labels = ['Ångström 漢字 😀','👩🏽‍🚀','A\u030a','🇸🇬'];
  const before = labels.map(label => textWidth(label,21));
  expect(labels.map(label => textWidth(label,21))).toEqual(before);
  for (let i=0;i<513;i++) textWidth(`漢${String(i)}`,34);
  expect(labels.map(label => textWidth(label,21))).toEqual(before);
});

const tallLabels = [
  ['Ångström Éclair 漢字テスト 😀 Ñandú Ölgemälde Zoë Ÿ',244],
  ['Ångström Éclair 漢字テスト 😀 Ñandú Zoë Ÿ',209],
  ['Ångström Éclair 漢字 😀 Ñandú Zoë Ÿ',176],
] as const;
it.each(tallLabels)('CTRL-002 conservatively estimates Chromium tall-label wrapping: %s', (label,width) => {
  // K-05 round 4 candidate-specific cells, less actual border/padding.
  expect(textHeight(label,21,width-2*(EDGE_WIDTH+space[5]),true)).toBeGreaterThanOrEqual(3*21*lineHeight.body);
  expect(optionLabelStep(label,width,69)).toBeNull();
});
it.each(['漢','字','テ','ス','ト','한','글','Ａ','！'])('CTRL-002 budgets a wide grapheme at one em: %s', glyph => {
  expect(textWidth(glyph,21)).toBe(21);
  expect(textHeight(glyph,21,21)).toBe(21*lineHeight.body);
});
it('CTRL-002 measures accented Latin by its base letters', () => {
  expect(textWidth('Å É Ñ Ö Ÿ é ï',21)).toBe(textWidth('A E N O Y e i',21));
  expect(textWidth('A\u030a E\u0301',21)).toBe(textWidth('A E',21));
});

it.each(['😀','👩🏽‍🚀','❤️','🇸🇬','1️⃣'])('CTRL-002 conservatively budgets an emoji grapheme at 1.25 em: %s', glyph => {
  expect(textWidth(glyph,21)).toBe(21*EMOJI_EM);
  expect(textHeight(glyph,21,21*EMOJI_EM)).toBe(21*lineHeight.body);
});
