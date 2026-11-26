import { TVSelectionFocus } from './TVSelectionFocus';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { fieldSummary, groupSelection, multiRows } from './game-setup';
import type { FieldView } from './game-setup';
import type { TeamSetupView } from './team-setup';
import { TeamsToggle } from './team-setup-route';
import { duration, easing, exitDuration, reducedMotion } from '@kaki/ui';
import { Icon } from './icons';
import './game-setup.css';
export function GameSetup({ setup, leader, leaderName, change, toggle, start, back }: {
  setup: TeamSetupView; leader: boolean; leaderName: string;
  change: (id: string, value: unknown) => void; toggle: () => void; start: () => void; back: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [group, setGroup] = useState('');
  const refusal = setupRefusal(setup);
  if (!leader) return <section class="phone-picker setup-watcher"><div class="phone-status picker-status"><h2>{leaderName} is setting up</h2><p>Watch the TV.</p></div></section>;
  const fields = setup.settings?.fields ?? [];
  const active = fields.find(f => f.id === expanded);
  const problem = setup.settings?.problem;
  const choose = (field: FieldView, value: unknown) => { change(field.id, value); };
  return <section class="phone-game-setup" data-expanded={Boolean(active)} data-four-rows={fields.length === 4 || undefined} aria-label="Game settings">
    {setup.settings?.loading && <p role="status">Loading settings…</p>}
    {fields.map(field => <div class="setup-field" data-field={field.id} key={field.id} data-expanded={field.id === expanded}>
      {field.kind === 'multi' && field.id === expanded ? <>
        <header class="setup-panel-heading"><div class="setup-tabs" aria-label={field.label}>
          {[...new Set(field.options.map(o => o.group ?? ''))].map(name => <button key={name} class="ka-panel ka-pressable" aria-pressed={group === name} onClick={() => { setGroup(name); }}>{name || field.label}{group !== name && field.options.some(o => (o.group ?? '') === name && o.chosen) ? ` · ${String(field.options.filter(o => (o.group ?? '') === name && o.chosen).length)}` : ''}</button>)}
        </div><button class="ka-panel ka-pressable picker-primary" onClick={() => { setExpanded(null); }}>Done</button></header>
        <div class="setup-option-grid ka-panel">
          {field.noneLabel && group === (field.options[0]?.group ?? '') && <button class="ka-panel ka-pressable" aria-pressed={!field.options.some(o => o.chosen)} onClick={() => { choose(field, []); }}>{!field.options.some(o => o.chosen) && <span aria-hidden="true">✓ </span>}{field.noneLabel}</button>}
          {group && (!field.noneLabel || group !== (field.options[0]?.group ?? '')) && <button class="ka-panel ka-pressable setup-group" aria-pressed={field.options.filter(o => o.group === group).every(o => o.chosen)} onClick={() => { choose(field, groupSelection(field, group)); }}>All of {group}</button>}
          {field.options.filter(o => (o.group ?? '') === group).map(option => <button key={String(option.value)} class="ka-panel ka-pressable" aria-pressed={option.chosen} aria-disabled={Boolean(option.reason)} onClick={() => {
            choose(field, field.options.filter(o => o.value === option.value ? !o.chosen : o.chosen).map(o => o.value));
          }}><span aria-hidden="true">{option.chosen ? '✓ ' : option.reason ? '✕ ' : ''}</span><span class="setup-option-label">{option.label}</span></button>)}
        </div>
      </> : <div class="setup-field-row"><header class="setup-field-heading"><span title={field.help ?? undefined}>{field.label}</span></header>
        {field.kind === 'choice' ? <div class="setup-inline-options">{field.options.map(option => <button key={String(option.value)} class="ka-panel ka-pressable" aria-pressed={option.chosen} aria-disabled={Boolean(option.reason)} onClick={() => { choose(field, option.value); }}><span aria-hidden="true">{option.chosen ? '✓ ' : option.reason ? '✕ ' : ''}</span><span>{option.label}</span></button>)}</div>
          : field.kind === 'toggle' ? <button class="ka-panel ka-pressable" aria-pressed={field.value} onClick={() => { choose(field, !field.value); }}>{field.value ? 'On ✓' : 'Off'}</button>
          : field.kind === 'number' ? <div class="setup-inline-options"><button class="ka-panel ka-pressable" disabled={field.value <= field.min} aria-label={`Decrease ${field.label}`} onClick={() => { choose(field, field.value - field.step); }}>−</button><span>{fieldSummary(field)}</span><button class="ka-panel ka-pressable" disabled={field.value >= field.max} aria-label={`Increase ${field.label}`} onClick={() => { choose(field, field.value + field.step); }}>+</button></div>
          : <button class="ka-panel ka-pressable" onClick={() => { setExpanded(field.id); setGroup(field.options[0]?.group ?? ''); }}>{fieldSummary(field)}</button>}
      </div>}{field.help && <p class="setup-help">{field.help}</p>}
    </div>)}
    {!active && setup.teamsOffered && <fieldset class="setup-teams-row" disabled={Boolean(setup.teamsLocked) || Boolean(setup.teamsReason) && !setup.enabled} aria-disabled={Boolean(setup.teamsLocked) || Boolean(setup.teamsReason) && !setup.enabled}><TeamsToggle enabled={setup.enabled} toggle={toggle}/>{setup.teamsReason && <span>{setup.teamsReason}</span>}</fieldset>}
    {(!active || refusal) && <footer><p role="status">{(refusal?.sentence ?? problem) && <><Icon kind="weak"/>{refusal?.sentence ?? problem}</>}</p>{!active && <><button class="ka-panel ka-pressable picker-primary" disabled={setup.settings?.loading === true || Boolean(problem) || setup.enabled && !setup.teamsLocked && Boolean(setup.teamsReason)} onClick={start}>Start</button><button class="ka-panel ka-pressable" onClick={back}>Back</button></>}</footer>}
  </section>;
}
export interface SetupRefusal { field: string; sentence: string; revision: number }
// The opaque setup envelope preserves additional host state. Validate it at the UI boundary.
function setupRefusal(setup: TeamSetupView): SetupRefusal | null {
  const value: unknown = Reflect.get(setup, 'refusal');
  if (!value || typeof value !== 'object' || !('field' in value) || typeof value.field !== 'string' ||
    !('sentence' in value) || typeof value.sentence !== 'string' || !('revision' in value) ||
    typeof value.revision !== 'number' || !Number.isSafeInteger(value.revision)) return null;
  return value as SetupRefusal;
}
export function GameSetupMirror({ setup, startProblem }: { setup: TeamSetupView | null; startProblem?: string | undefined }) {
  if (!setup && !startProblem) return null;
  const refusal = setup ? setupRefusal(setup) : null;
  const problem = startProblem ?? refusal?.sentence ?? setup?.settings?.problem;
  const focus = setup?.focus ?? { row: 0, option: null };
  const fields = setup?.settings?.fields ?? [];
  const active = fields[focus.row];
  return <><dl class="game-setup-mirror" data-selecting="true">
    {focus.option === null && <TVSelectionFocus revision={setup?.revision ?? 0} direct={setup?.direct}/>}
    {fields.map((field, index) => <div class="setup-mirror-row" data-focused={focus.row === index} data-refused={refusal?.field === field.id} data-field={field.id} key={field.id}>
      <dt>{field.label}</dt><dd><MirrorValue value={fieldSummary(field)} direct={setup?.direct}/></dd>
    </div>)}
    {setup?.teamsOffered && <div class="setup-mirror-row" data-focused={focus.row === fields.length}><dt>Teams</dt><dd>{setup.enabled ? 'On' : 'Off'}{setup.teamsReason && ` · ${setup.teamsReason}`}{setup.teamsLocked && ' · Required'}</dd></div>}
    {setup && !setup.teamsOffered && <div class="setup-mirror-row"><dt>Teams</dt><dd>Unavailable</dd></div>}
    {setup && <div class="setup-mirror-row" data-focused={focus.row === fields.length + Number(Boolean(setup.teamsOffered))} aria-disabled={Boolean(problem) || setup.settings?.loading}><dt>○ Start</dt><dd>Confirm</dd></div>}
    {setup && <div class="setup-mirror-row" data-focused={focus.row === fields.length + Number(Boolean(setup.teamsOffered)) + 1}><dt>× Back</dt><dd>Return to games</dd></div>}
    {active?.kind === 'multi' && focus.option !== null && <TVMultiChoices field={active} option={focus.option}/>}

  </dl><MirrorProblem text={problem ?? (setup?.settings?.loading ? 'Loading settings…' : '')} warning={Boolean(problem)}/></>;
}

function TVMultiChoices({ field, option }: { field: Extract<FieldView, { kind: 'multi' | 'choice' }>; option: number }) {
  const list = useRef<HTMLDivElement>(null);
  const rows = multiRows(field);
  const groups = [...new Set(rows.map(row => row.group))];
  const group = rows[option]?.group ?? groups[0] ?? '';
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    // Scroll only this viewport: scrollIntoView can also move the TV stage.
    const reveal = () => {
      const focused = el.querySelector<HTMLElement>('[data-focused="true"]');
      if (!focused) return;
      const row = focused.getBoundingClientRect();
      const viewport = el.getBoundingClientRect();
      const scale = Number(getComputedStyle(el).getPropertyValue('--screen-scale')) || 1;
      // Scroll offsets are in unscaled CSS pixels. Round outward to reveal the whole border.
      if (row.bottom > viewport.bottom) el.scrollTop += Math.ceil((row.bottom - viewport.bottom) / scale);
      else if (row.top < viewport.top) el.scrollTop -= Math.ceil((viewport.top - row.top) / scale);
    };
    reveal();
    const observer = new ResizeObserver(reveal); observer.observe(el);
    return () => { observer.disconnect(); };
  }, [option, field]);
  return <div class="tv-setting-choices ka-panel" aria-label={field.label}>
    <strong>{field.label} · ← → tab · ↑ ↓ move · ○ toggle · × back</strong>
    <div class="tv-setting-tabs" role="tablist" aria-label={field.label}>{groups.map(name => <span role="tab" aria-selected={name === group} key={name}>{name || field.label}</span>)}</div>
    <div class="tv-setting-list" role="tabpanel" aria-label={group || field.label} ref={list}>
      {rows.map((row, index) => row.group === group && <div class="tv-setting-option" data-focused={option === index} key={row.label}>{row.chosen ? '✓' : '□'} {row.label}</div>)}
    </div>
  </div>;
}

function MirrorValue({ value, direct = false }: { value: string; direct?: boolean | undefined }) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useLayoutEffect(() => {
    const el = node.current;
    const oldValue = previous.current; previous.current = value;
    if (!el || oldValue === value || direct || reducedMotion()) return;
    const old = document.createElement('strong'); old.textContent = oldValue;
    old.className = 'setup-value-outgoing'; old.setAttribute('aria-hidden', 'true'); el.append(old);
    const incoming = el.firstElementChild;
    const options = { duration: duration.base, easing: easing.out };
    const a = incoming?.animate([{ opacity: 0 }, { opacity: 1 }], options);
    const b = old.animate([{ opacity: 1 }, { opacity: 0 }], options);
    b.onfinish = () => { old.remove(); };
    return () => { a?.cancel(); b.cancel(); old.remove(); };
  }, [value, direct]);
  return <span class="setup-mirror-value" ref={node}><strong>{value}</strong></span>;
}

/** Keep the live region mounted; only the decorative exit copy retains old text. */
function MirrorProblem({ text, warning }: { text: string; warning: boolean }) {
  const node = useRef<HTMLParagraphElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const el = node.current;
    if (!el) return;
    const old = previous.current;
    previous.current = text ? el.cloneNode(true) as HTMLElement : null;
    if (reducedMotion()) return;
    // Refusals must be readable on the first frame, including reduced motion.
    // Only the decorative previous notice fades; the live region stays opaque.
    let outgoing: Animation | null = null;
    if (old && old.textContent !== el.textContent) {
      old.removeAttribute('role'); old.setAttribute('aria-hidden', 'true');
      old.classList.add('setup-problem-outgoing');
      el.parentElement?.append(old);
      // reduced-motion: this effect returns on reducedMotion() in the enclosing useLayoutEffect.
      outgoing = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: exitDuration('base'), easing: easing.inOut, fill: 'forwards' });
      outgoing.onfinish = () => { old.remove(); };
    }
    return () => { outgoing?.cancel(); old?.remove(); };
  }, [text]);
  return <div class="setup-mirror-problem"><p role="status" ref={node}>{text && <>{warning && <Icon kind="weak"/>}{text}</>}</p></div>;
}
