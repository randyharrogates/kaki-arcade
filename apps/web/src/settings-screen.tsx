import type { PhoneSettings } from './phone-settings';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { hashHostUserAgent } from '@kaki/platform';
import type { Sound } from '@kaki/platform';
import { browserDetailStorage, setDetailSetting } from './detail-preparation';
import { hostSettings } from './host-settings';
import type { SettingsRemote } from './host-settings';
import './settings-screen.css';
/** DATA-002 / PERF-002 / PLAT-006: event-driven TV preferences, no recurring work. */
export function SettingsScreen({ sound, remote, authorised, present }: { present?: (view: PhoneSettings) => void; sound: Sound; remote: SettingsRemote; authorised: boolean }) {
  const [open, setOpen] = useState(false);
  const [selected, select] = useState(0);
  const [values, setValues] = useState(() => hostSettings(browserDetailStorage).read());
  const refresh = (): void => { setValues({ ...hostSettings(browserDetailStorage).read(), music: sound.getLevel('music'), effects: sound.getLevel('effects') }); };
  const change = (index: number, direction: -1 | 1): void => {
    if (!authorised) return;
    if (index === 0) {
      const modes = ['auto', 'full', 'lower'] as const;
      const current = hostSettings(browserDetailStorage).read().detailMode;
      setDetailSetting(browserDetailStorage, modes[(modes.indexOf(current) + direction + 3) % 3] ?? 'auto');
    } else {
      const channel = index === 1 ? 'music' : 'effects';
      sound.setLevel(channel, Math.max(0, Math.min(100, sound.getLevel(channel) + direction * 5)));
    }
    refresh();
  };
  // A rendered enabled trigger and the remote must see the same authority.
  // Keep the subscription stable, including while a phone sends consecutive commands.
  const current = useRef({ authorised, open, selected, refresh, change });
  current.current = { authorised, open, selected, refresh, change };
  useLayoutEffect(() => remote.subscribe(action => {
    const state = current.current;
    if (!state.authorised) return;
    if (action === 'open') { state.refresh(); state.open = true; setOpen(true); }
    else if (action === 'close') { state.open = false; setOpen(false); }
    else if (state.open && (action === 'previous' || action === 'next')) {
      state.selected = (state.selected + (action === 'next' ? 1 : 2)) % 3;
      select(state.selected);
    } else if (state.open) state.change(state.selected, action === 'raise' ? 1 : -1);
  }), [remote]);
  useLayoutEffect(() => { if (!authorised) { current.current.open = false; setOpen(false); } }, [authorised]);
  useLayoutEffect(() => {
    present?.({ kind: 'console-settings', screen: open && authorised ? 'settings' : 'lobby', selected, detail: values.detailMode === 'auto' ? 'Auto' : values.detailMode === 'full' ? 'Full' : 'Lower', music: values.music, effects: values.effects });
  }, [open, authorised, selected, values, present]);
  useLayoutEffect(() => () => { present?.({ kind: 'console-settings', screen: 'lobby', selected: 0, detail: 'Auto', music: 0, effects: 0 }); }, []);
  if (!open) return <button class="ka-panel ka-pressable settings-trigger" onKeyDown={event => { event.stopPropagation(); }} disabled={!authorised} onClick={() => { remote.command('open'); }}>Settings</button>;
  const measured = values.measurement;
  const resolved = measured?.userAgentHash === hashHostUserAgent(navigator.userAgent)
    && measured.screen.width === screen.width && measured.screen.height === screen.height
    && measured.screen.devicePixelRatio === window.devicePixelRatio ? measured.mode : null;
  const previewDetail = values.detailMode === 'auto' ? resolved : values.detailMode;
  const row = (index: number) => <div class="ka-panel settings-row" data-selected={index === selected} key={index}>
    <label for={`setting-${String(index)}`}>{['Detail level', 'Music', 'Effects'][index]}</label>
    {index === 0 ? <select id="setting-0" class="ka-panel" value={values.detailMode} onFocus={() => { select(index); }} onChange={event => { if (authorised) { setDetailSetting(browserDetailStorage, event.currentTarget.value as 'auto' | 'full' | 'lower'); refresh(); } }}><option value="auto">Auto</option><option value="full">Full</option><option value="lower">Lower</option></select> : <div class="settings-volume"><button class="ka-panel ka-pressable" aria-label={`Lower ${index === 1 ? 'music' : 'effects'}`} onFocus={() => { select(index); }} onClick={() => { change(index, -1); }}>−</button><output id={`setting-${String(index)}`}>{index === 1 ? values.music : values.effects}%</output><button class="ka-panel ka-pressable" aria-label={`Raise ${index === 1 ? 'music' : 'effects'}`} onFocus={() => { select(index); }} onClick={() => { change(index, 1); }}>+</button></div>}
  </div>;
  return <main class="screen ka-surface settings-screen" aria-label="Settings" onKeyDown={event => { event.stopPropagation(); if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); remote.command('close'); } }}>
    <header><div><h1>Settings</h1><p>Saved on this TV · Leader controls</p></div><button autoFocus class="ka-panel ka-pressable" onClick={() => { remote.command('close'); }}>Back to lobby</button></header>
    <div class="settings-body"><section class="settings-list" aria-label="Settings">{[0, 1, 2].map(row)}</section>
    <aside class="ka-panel settings-preview"><h2>Live preview</h2><div class="ka-surface settings-table" data-theme="peek-poker" data-detail={previewDetail ?? 'auto'} aria-label="Illustrative table detail preview">{previewDetail !== 'lower' && <span aria-hidden="true">✦</span>}<div class="ka-panel">♠</div><div class="ka-panel">♥</div><div class="ka-panel">♣</div>{previewDetail !== 'lower' && <span aria-hidden="true">✦</span>}</div><p>{values.detailMode === 'auto' ? `Auto · ${resolved ? `last resolved to ${resolved === 'lower' ? 'Lower' : 'Full'} on this TV; checked per game` : 'checked as each game prepares'}` : values.detailMode === 'lower' ? 'Lower · half resolution, 30 fps' : 'Full · full resolution'}</p>{(['music', 'effects'] as const).map(channel => <div class="settings-meter" key={channel}>{channel === 'music' ? 'Music' : 'Effects'}<span class="settings-meter-track" role="meter" aria-label={channel === 'music' ? 'Music' : 'Effects'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={values[channel]}><span class="settings-meter-fill" style={{ width: `${String(values[channel])}%` }}/></span><span>{values[channel]}%</span></div>)}</aside></div>
    <footer>Use your phone to choose a row and adjust it, or Tab on this keyboard.</footer>
  </main>;
}
