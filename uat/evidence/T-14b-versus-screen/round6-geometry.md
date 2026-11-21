# Round 6b — TR-052, TR-058

Option (b). Review-3 measured glyph advances from text-widths.fixture.ts match
scratchpad/widths.json. Unit ink envelopes use the reported 15.29 px step ascent,
0.51 px non-descender descent, and conservative descenders (5 px at 21, 8 at 34).
These are unit measurements, not a new real-canvas or visual acceptance result.

- Kaya toast set at 21 px: 129.78125 px > 128 px title region.
- Grill Spread at 21 px: 111.546875 px > 89 px step region.
- Individual Grill / Spread / Drinks: 42.265625 / 63.453125 / 63.84375 px.
- Kaya fallback: two 21 px title lines, title bottom 55.51; step baselines
  75.80 / 96.80 / 117.80, bottom 122.80. Only 0.20 px to patience y123;
  additionally violates the one-title-line condition for three step lines.
- Chicken rice: two 34 px title lines, title bottom 68.51; step baselines
  88.80 / 109.80, bottom 114.80; title gap 5 px, patience gap 8.20 px.
- All seven recipe names and step strings are checked for completeness.
  Six fit; Kaya alone is explicitly classified unsupported.
- Arena guard derives the union of ARENAS.allowedDishes and requires fit and
  identical width/ink/gap constraints. Current union: chicken-rice.
- Real-canvas versus step geometry is scoped using that same derived union;
  all recipe title, co-op and gold completeness checks remain.

Checks: 45 tests passed across text.test.ts, screen.test.ts and
versus-model.test.ts. TypeScript build, changed-file ESLint and design lint pass.
No git commands, commits, DOM/browser tests or visual UAT were run.
