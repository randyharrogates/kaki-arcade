import { describe, expect, it } from 'vitest';
import { tutorialPages } from './stage-guide';
import { STAGES } from './stages';
import { venueForce } from './venue-forces';

describe('job tutorials', () => {
  it.each(STAGES)('teaches the current hazard and fits both layouts in $name', stage => {
    for (const mode of ['coop', 'versus'] as const) {
      const pages = tutorialPages(stage.id, mode);
      expect(pages).toHaveLength(4);
      expect(pages[0]?.title).toContain(mode === 'coop' ? 'before time' : 'your crew');
      expect(pages[1]?.title).toBe(venueForce(stage).name);
      expect(pages[1]?.body).toMatch(/lamp/);
      expect(pages[3]?.body).toMatch(/Use/);
      expect(pages[3]?.body).toContain('150');
      for (const page of pages) {
        expect(page.title.length).toBeLessThanOrEqual(55);
        expect(page.body.length).toBeLessThanOrEqual(205);
        const blocks = page.body.split('\n');
        expect(blocks).toHaveLength(2);
        for (const block of blocks) expect(block.length).toBeLessThanOrEqual(120);
      }
    }
  });

  it.each([
    [2, /hoist/i, /third-floor exhaust/],
    [6, /both banquet tables/i, /gold latch/],
    [10, /balcony/i, /catch it/],
  ] as const)('teaches how to operate the crew shortcut in job %d', (id, feature, action) => {
    const guide = tutorialPages(id).map(page => [page.title, page.body].join(' ')).join(' ');
    expect(guide).toMatch(feature);
    expect(guide).toMatch(action);
  });
});
