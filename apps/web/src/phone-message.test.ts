import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { phoneView } from './phone';

it('NFR-A11Y keeps the persistent phone announcement clipped and outside layout', () => {
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  const rule = /\.phone-live\s*\{([^}]+)\}/.exec(css)?.[1] ?? '';
  for (const declaration of ['position: absolute', 'width: 1px', 'height: 1px', 'padding: 0', 'border: 0', 'overflow: hidden', 'white-space: nowrap', 'clip: rect(0, 0, 0, 0)', 'clip-path: inset(50%)']) expect(rule).toContain(declaration);
  expect(rule).not.toMatch(/display:\s*none|visibility:\s*hidden/);
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  expect(route).toContain('const announcement = pickerAnnouncement(view)');
  expect(route.match(/class="phone-live"/g)).toHaveLength(1);
  expect(route).toContain('role="status" aria-live="polite" aria-atomic="true">{announcement}');
});

it('PLAT-004 renders the duplicate-name notice once in the visible message tree', () => {
  const view = phoneView('name-taken', { notice: 'Name taken. The room added a number to your name.' });
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  const message = /<div class="phone-status">(.*?)<\/div>/.exec(route)?.[1] ?? '';
  expect(message).toBe('<h2>{view.title}</h2><p>{view.detail}</p>');
  expect(route).not.toContain('{view.notice}');
  const visible = message.replace('{view.title}', view.title).replace('{view.detail}', view.detail).replace(/<[^>]+>/g, ' ').trim().replace(/\s+/g, ' ');
  expect(visible).toBe('Name taken The room has added a number to your name.');
  expect(visible.match(/number to your name/g)).toHaveLength(1);
  expect(visible).not.toContain(view.notice);
});

it('NFR-DES seated layouts reserve intrinsic header space and never truncate identity', () => {
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  const rules = (selector: string): string => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(match => match[1]?.trim() === selector).map(match => match[2]).join(';');
  expect(rules('.phone-id strong')).not.toMatch(/overflow:\s*hidden|text-overflow:\s*ellipsis|white-space:\s*nowrap/);
  expect(rules('.phone-id strong')).toContain('overflow-wrap: anywhere');
  expect(rules('.phone-page[data-seated="true"] > .overlap')).toContain('min-height: 0');
  expect(css).not.toMatch(/min-height:\s*calc\(100%\s*-/);
  const leave = rules('.phone-page button.phone-leave');
  for (const dimension of ['min-width', 'min-height']) expect(leave).toContain(`${dimension}: var(--ka-space-55)`);
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  const header = /<header class="phone-id">(.*?)<\/header>/.exec(route)?.[1] ?? '';
  expect(header.match(/>Leave<\/button>/g)).toHaveLength(1);
  expect(header).not.toContain("picker.screen");
  expect(route).toContain('role="status" aria-label={view.connected');
});

it('TR-055 RZ-012 gameplay retains Board 4 pills; menu actions retain bordered buttons', () => {
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  expect(route).toContain('header && !consoleMenu && headerAction');
  expect(route).toContain('class="phone-header-action ka-panel ka-pressable"');
  expect(route).toContain('<span class="phone-session-pill">Menu</span>');
  expect(route).toContain('ref={menu} class="phone-session-button ka-panel ka-pressable"');
  expect(route).toContain('header && consoleMenu && !waiting && createPortal(<aside');
  expect(css).toContain('grid-template-rows: var(--ka-space-34)');
  // Direct portal buttons must stay out of grid flow; the shared sizing rule must
  // not override their absolute positioning through :is() specificity.
  const shared = /\.phone-game-page \.ka-controller-shell \.ka-controller-header :is\(\.phone-menu-actions > button, \.phone-menu-actions > div > button, \.phone-session-button, \.phone-header-action\) \{([^}]+)\}/.exec(css)?.[1];
  expect(shared).toBeDefined();
  expect(shared).not.toMatch(/position:|top:/);
  expect(css).toContain('.ka-controller-header > :is(.phone-session-button, .phone-header-action) { position: absolute; top: var(--remote-action-top); }');
  expect(css).toContain('height: var(--remote-action-target)');
  expect(css).not.toContain('[data-menu="false"]');
});

it('PLAT-022 CTRL-005 CTRL-001 portrait gameplay and Results retain the rotate prompt', () => {
  const route = readFileSync(new URL('./phone-route.tsx', import.meta.url), 'utf8');
  expect(route).toContain("selectionRemote={consoleMenu && (view.phase === 'lobby' || view.phase === 'paused')}");
  const css = readFileSync(new URL('./phone.css', import.meta.url), 'utf8');
  expect(css).toContain('.phone-game-page[data-results="true"] .phone-game-controls { display: none; }');
  expect(route).toContain('area && renderedLayout && <LayoutEngine');
});
