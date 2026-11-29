import { FestivalPicker } from './festival-picker';
import { PhoneMenuPanel, PhoneMenuHeading, PhoneMenuStats } from './phone-menu-panel';
import { menuScreen, controllerLayout, selectionStatus, scoreboardRemote, gameplayWatchHeading } from './menu-controller';
import { TEAM_LABELS } from '@kaki/platform';
import { isSelectionRemote, phoneHeaderHeading } from './phone-heading';
import '../../../packages/controller-kit/src/layout.css';
import '../../../games/rabakz/controller.css';
import '../../../packages/controller-kit/src/buttons.css';
import '../../../packages/controller-kit/src/stick.css';
import type { ComponentChildren } from 'preact';
import { createPortal } from 'preact/compat';
import { installPhoneFullscreen } from './phone-fullscreen';
import { pageWake, shellAfterWake } from './phone-wake';
import type { LayoutOutput } from '@kaki/controller-kit';
import { ControllerShell, LayoutEngine, phoneFeedback } from '@kaki/controller-kit';
import '@kaki/controller-kit/shell.css';
import { pickerAnnouncement } from './picker-announcement';
import { useEffect, useLayoutEffect, useRef, useState, useMemo } from 'preact/hooks';
import { createPhone, phoneView, phoneController } from './phone';
import type { PhoneView } from './phone';
import { phoneBrowserDependencies } from './phone-browser';
import { Icon } from './icons';
import { Overlap } from './Overlap';
import './phone.css';
import { PhonePlayers } from './remove-player';
import { preloadControllerImages } from './controller-images';
export function PhonePage() {
  const params = new URLSearchParams(location.search);
  const [view, setView] = useState<PhoneView>(() => phoneView('entry', { code: params.get('code') ?? '' }));
  useEffect(() => { if (view.picker?.game?.id && view.picker.screen !== 'picker' && view.picker.screen !== 'lobby') void preloadControllerImages(view.picker.game.id).catch(() => { /* The controller retries; labelled controls remain usable. */ }); }, [view.picker?.game?.id, view.picker?.screen]);
  // Keep acknowledgement identity above GameController: shell remounts must not buzz again.
  const feedbackSeen = useRef<string | null>(null);
  useEffect(() => {
    const cue = view.gameLayout?.feedback;
    const key = `${view.picker?.game?.id ?? ''}:${String(view.gameLayout?.revision)}:${String(view.gameLayout?.inputEpoch)}:${cue ?? ''}`;
    if (!cue) feedbackSeen.current = null;
    else if (feedbackSeen.current !== key) { feedbackSeen.current = key; phoneFeedback(cue); }
  }, [view.gameLayout, view.picker?.game?.id]);
  const [code, setCode] = useState(params.get('code') ?? '');
  const [name, setName] = useState('');
  const lastView = useRef(view);
  useEffect(() => {
    const stopFullscreen = installPhoneFullscreen(document, window, () => lastView.current.seat !== null, location.pathname);
    return () => { stopFullscreen(); };
  }, []);
  const [page, setPage] = useState<HTMLElement | null>(null);
  const phone = useRef<ReturnType<typeof createPhone>>(null);
  useEffect(() => {
    let alive = true;
    const present = (next: PhoneView): void => {
      if (!alive) return;
      if (next.code !== lastView.current.code) setCode(next.code);
      if (next.name !== lastView.current.name) setName(next.name);
      lastView.current = next; setView(next);
    };
    if (import.meta.env.DEV && params.has('demo')) {
      void import('./phone-demo').then(({ phoneDemo }) => { present(phoneDemo(params.get('demo') ?? '', params)); });
    } else phone.current = createPhone(phoneBrowserDependencies(String(import.meta.env.KAKI_SIGNAL_URL)), params.get('code'), present);
    return () => { alive = false; phone.current?.stop(); };
  }, []);
  useLayoutEffect(() => {
    if (!page) return;
    const viewport = window.visualViewport;
    const resize = (): void => {
      // CSS follows orientation immediately; only a shrunken visual viewport
      // (keyboard/zoom) needs an additional cap. Never freeze the layout height.
      page.style.setProperty('--phone-visual-height', `${String(Math.min(viewport?.height ?? window.innerHeight, window.innerHeight))}px`);
      if (document.activeElement instanceof HTMLInputElement) document.activeElement.closest('.phone-name-row')?.scrollIntoView({ block: 'nearest' });
    };
    resize();
    viewport?.addEventListener('resize', resize);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, [page]);
  const controller = phoneController(view);
  const [wakeReady, setWakeReady] = useState(false);
  const releaseWake = useRef<Promise<void>>(Promise.resolve());
  // Reacquire on foreground; releasing on cleanup prevents a stale page keeping it alive.
  useEffect(() => {
    if (controller) {
      const cancel = shellAfterWake(releaseWake.current, () => { setWakeReady(true); });
      return () => { cancel(); setWakeReady(false); };
    }
    setWakeReady(false);
    const wake = pageWake(navigator, () => view.connected && !document.hidden);
    // The shell's unmount cleanup runs before this passive effect reacquires for the page.
    const acquire = (): void => { wake.acquire(); };
    acquire(); document.addEventListener('visibilitychange', acquire);
    return () => { document.removeEventListener('visibilitychange', acquire); releaseWake.current = wake.stop(); };
  }, [!controller && view.connected, controller !== null]);
  const results = view.connected && view.phase === 'results';
  const picker = view.connected && !view.renaming && !results ? view.picker : null;
  const ownTeam = view.teamSetup?.screen === 'teams' ? view.teamSetup.players.find(p => p.seat === view.seat)?.team : undefined;
  const announcement = pickerAnnouncement(view);
  const teamAnnouncement = ownTeam === undefined ? '' : ` Your team is ${TEAM_LABELS[ownTeam]}. ${view.teamSetup?.notice ?? ''}`;
  const form = view.action === 'Join' && !view.renaming;
  if (view.rejoinSeats) return <main ref={setPage} class="phone-page ka-surface" data-theme="console"><section class="phone-join ka-panel"><h1>Are you one of these players?</h1><div class="phone-fields">{view.rejoinSeats.map(player => <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable rejoin-choice" key={player.seat} onClick={() => { phone.current?.claimSeat(player.seat); }}><span class="rejoin-colour" style={{ background: `var(--ka-seat-${String(player.colour + 1)})` }}>{player.seat}</span>{player.name}</button>)}<button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { phone.current?.claimSeat(null); }}>I'm new</button></div></section></main>;
  if (controller && wakeReady) return <GameController festivalCook={key=>phone.current?.festivalCook(key)} removePlayer={seat => { phone.current?.removePlayer(seat); }} leave={() => { phone.current?.leave(); }} sessionCommand={action => { phone.current?.sessionCommand(action); }} lobbyAction={action => { if (action === 'settings') phone.current?.consoleSettings('open'); else { setName(view.name); phone.current?.changeName(); } }} controller={controller} view={view} send={output => { phone.current?.controllerInput(output); }}/>;
  return <main ref={setPage} class="phone-page ka-surface" data-seated={view.seat !== null} data-setup={view.teamSetup?.screen === 'choice' && picker?.screen === 'start'} data-theme={view.theme} data-results={results} data-leader={view.leader} aria-label="Phone lobby">
    <PhoneLive announcement={announcement}><span>{teamAnnouncement}</span></PhoneLive>
    {view.seat !== null && <header class="phone-id"><span class="phone-badge" style={{ backgroundColor: view.colour }}>{view.seat}</span><strong>{view.name}</strong><span class="phone-connection" role="status" aria-label={view.connected ? 'Connected' : 'Disconnected'} data-connected={view.connected}><Icon kind={view.connected ? 'good' : 'weak'}/><span aria-hidden="true">{view.connected ? 'Connected' : 'Disconnected'}{ownTeam === undefined ? '' : ` · on ${TEAM_LABELS[ownTeam]}`}</span></span><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="phone-leave ka-panel ka-pressable" onClick={() => { phone.current?.leave(); }}>Leave</button></header>}
    <Overlap fade identity={view.settings ? 'settings' : view.teamSetup?.screen === 'teams' ? 'teams' : results ? 'results' : picker && picker.screen !== 'lobby' ? 'picker' : view.renaming ? 'rename' : form ? 'form' : 'lobby'}>{() => view.connected && view.settings ? <section class="phone-settings" aria-label="TV Settings">
      <div class="phone-status" aria-live="polite"><h2>TV Settings</h2><strong>{['Detail level', 'Music', 'Effects'][view.settings.selected]}</strong><output>{view.settings.selected === 0 ? view.settings.detail : `${String(view.settings.selected === 1 ? view.settings.music : view.settings.effects)}%`}</output></div>
      <div class="phone-settings-controls">{([['previous', '↑ Previous'], ['next', '↓ Next'], ['lower', '−'], ['raise', '+'], ['close', 'Back']] as const).map(([action, label]) => <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" aria-label={action === 'lower' ? 'Decrease' : action === 'raise' ? 'Increase' : label} onClick={() => { phone.current?.consoleSettings(action); }}>{label}</button>)}</div>
    </section> : view.renaming ? <section class="phone-join ka-panel">
      <div class="phone-intro"><h1>Change your name</h1></div>
      <form class="phone-fields" onSubmit={event => { event.preventDefault(); phone.current?.saveName(name); }}>
        <label for="rename">Your name</label>
        <input id="rename" class="ka-panel" value={name} autoFocus ref={element => { element?.focus(); }} onInput={event => { setName(event.currentTarget.value); }}/>
        <div class="phone-actions">
          <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} type="submit" class="ka-panel ka-pressable">Save name</button>
          <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} type="button" class="ka-panel ka-pressable" onClick={() => { setName(view.name); phone.current?.cancelName(); }}>Cancel</button>
        </div>
        {view.state !== 'rename' && view.state !== 'lobby' && <p>{view.title}. {view.detail}</p>}
      </form>
    </section> : picker && picker.screen !== 'lobby' ? <section class="phone-picker">
      <div class="phone-status picker-status"><h2>{picker.screen === 'starting' ? `Starting ${picker.game?.name ?? 'the game'}` : picker.screen === 'start' ? 'Ready to start?' : 'Choose a game'}</h2><p>Watch the TV.</p><strong>{picker.screen !== 'starting' && !picker.failed && picker.game?.name}{picker.reason && <span class="phone-picker-reason"><Icon kind="weak"/>{picker.reason}</span>}</strong></div>
    </section> : results ? <section class="phone-picker phone-results-picker"><div class="phone-status phone-results"><h2>Results</h2>{view.resultStats?.map(stat => <p key={stat.label}>{stat.label} <strong>{stat.value}</strong></p>)}<p>Watch the TV.</p></div></section> : form ? <section class="phone-join ka-panel">
      <div class="phone-intro"><h1>Kaki Arcade</h1><p>Join the room on the TV</p></div>
      <form class="phone-fields" onSubmit={event => { event.preventDefault(); phone.current?.join(code, name); }}>
        <label for="room-code">Room code</label>
        <input onPointerDown={event => {
          // PERF-020: observational only; the cold-load probe dispatches after paint.
          if (!event.isTrusted && !performance.getEntriesByName('kaki-controller-interactive').length) performance.mark('kaki-controller-interactive');
        }} id="room-code" name="code" class="phone-code ka-panel" value={code} onInput={event => { setCode(event.currentTarget.value); }} autoCapitalize="characters" autoCorrect="off" spellcheck={false} enterKeyHint="next" aria-describedby="code-help"/>
        <span id="code-help" class="phone-help">8 characters, as shown on the TV</span>
        <label for="nickname">Your name</label>
        <div class="phone-name-row"><input id="nickname" name="nickname" class="ka-panel" value={name} onInput={event => { setName(event.currentTarget.value); }} autoComplete="nickname" enterKeyHint="go" aria-describedby="name-help"/><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" type="submit">Join</button></div>
        <span id="name-help" class="phone-help">1 to 12 visible characters</span>
        <div class="phone-feedback">{view.state !== 'entry' && <><strong>{view.title}</strong><p>{view.detail}</p></>}</div>
      </form>
    </section> : <section class="phone-lobby" data-players={view.connected && view.leader} data-seated={view.seat !== null} data-setup={view.teamSetup?.screen === 'choice' && picker?.screen === 'start'}>
      {view.connected && view.leader && <PhonePlayers players={view.players ?? []} ownSeat={view.seat} remove={seat => { phone.current?.removePlayer(seat); }}/>}
      <div class="phone-message">{view.connected && view.phase==='lobby' && <FestivalPicker room={view.code+String(view.seat)} choose={key=>phone.current?.festivalCook(key)}/>}<Overlap fade identity={view.state}><div class="phone-status"><h2>{view.title}</h2><p>{view.detail}</p></div></Overlap>
        {view.connected && picker?.screen === 'lobby' && <div class="phone-actions phone-lobby-actions"><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { phone.current?.pickerInput('open'); }}>Pick a game</button><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { phone.current?.consoleSettings('open'); }}>Settings</button></div>}
        {(view.connected || ['waiting-for-lobby', 'hold-over'].includes(view.state)) && <div class="phone-actions">{view.connected && <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { setName(view.name); phone.current?.changeName(); }}>Change name</button>}{view.seat === null && <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable phone-leave" onClick={() => { phone.current?.leave(); }}>Leave</button>}</div>}
        {view.action && <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { if (view.action === 'Reload') location.reload(); else if (view.action === 'Try again') phone.current?.retry(); else if (view.action === 'Retry now' || view.action === 'Join again') phone.current?.rejoin(); else phone.current?.edit(); }}>{view.action}</button>}
      </div>
    </section>}</Overlap>
  </main>;
}

/** PLAT-022, D-377: orientation is read at render, so a rotation never waits for the controller's re-measure. */
export function GameController({ controller, view, send, sessionCommand, removePlayer, leave, lobbyAction, festivalCook }: { festivalCook?: (key:string)=>void; lobbyAction?: (action: 'settings' | 'rename') => void; leave?: () => void; removePlayer?: (seat: number) => void; controller: NonNullable<ReturnType<typeof phoneController>>; view: PhoneView; send: (output: LayoutOutput) => void; sessionCommand?: (action?: 'quit' | 'setup') => void }) {
  const controls = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState<{ width: number; height: number; viewport: { width: number; height: number } } | null>(null);
  const [pictures, setPictures] = useState<{ id: string; urls: Readonly<Record<string,string>> } | null>(null);
  const lobbyHome = view.phase === 'lobby' && view.picker?.screen === 'lobby' && !view.settings && !view.teamSetup;
  const gameId = view.picker?.game?.id ?? '';
  useEffect(() => { let active = true; if (gameId) void preloadControllerImages(gameId).then(urls => { if (active) setPictures({ id: gameId, urls }); }, () => { if (active) setPictures({ id: gameId, urls: {} }); /* Failed pictures retain their accessible text fallback. */ }); return () => { active = false; }; }, [gameId]);
  useLayoutEffect(() => {
    const board = controls.current;
    if (!board) return;
    // Read the live box: observer entries can precede the shell's final grid layout.
    const measure = () => {
      const { width, height } = board.getBoundingClientRect();
      const viewport = { width: innerWidth, height: innerHeight };
      setArea(old => old?.width === width && old.height === height
        && old.viewport.width === viewport.width && old.viewport.height === viewport.height
        ? old : { width, height, viewport });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(board);
    measure();
    window.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, []);
  const [header, setHeader] = useState<Element | null>(null);
  useEffect(() => { setHeader(document.querySelector('.ka-controller-header')); }, []);
  const needsPictures = !menuScreen(view) && view.gameLayout?.controls.some(c => c.kind === 'grid' && c.cells.some(cell => cell.image)) === true;
  const headerHeading = phoneHeaderHeading(view.gameLayout,view.leader);
  const headerAction = view.gameLayout?.controls.find(c => c.id === 'header-action' && c.kind === 'options' && c.options.length === 1 && (!c.audience || c.audience === 'everyone' || (c.audience === 'leader') === view.leader));
  const pictureHeading = menuScreen(view) ? undefined : headerHeading ?? (needsPictures ? view.gameLayout?.controls.find(c => c.kind === 'text' && c.tone === 'note') : undefined);
  const consoleMenu = menuScreen(view);
  const scoreboard = scoreboardRemote(view);
  const summary = scoreboard ? view.gamePrivateView?.blocks.flatMap(block => {
    if (block.kind === 'stat') return [{ label: block.label, value: block.value }];
    if (block.kind === 'text' && block.text.startsWith('Your points ')) return [{ label: 'Your points', value: block.text.slice('Your points '.length) }];
    return [];
  }) : view.phase === 'results' ? view.resultStats : undefined;
  const audienceLayout = useMemo(() => controllerLayout(view),
    [view.gameLayout, view.leader, consoleMenu, view.phase, view.teamSetup?.screen, view.picker?.screen, Boolean(view.settings)]);
  const renderedLayout = useMemo(() => {
    // The TV seat uses the stick and face buttons on its pad; phones can touch a portrait directly.
    if (!consoleMenu && gameId === 'lift-lobby' && audienceLayout?.controls.some(c => c.id === 'crew-pick'))
      return { ...audienceLayout, controls: audienceLayout.controls.filter(c => c.id === 'crew-pick') };
    if (consoleMenu || !audienceLayout?.controls.some(c => c === pictureHeading || c === headerAction)) return audienceLayout;
    return { ...audienceLayout, controls: audienceLayout.controls.filter(c => c !== pictureHeading && c !== headerAction) };
  }, [consoleMenu, audienceLayout, pictureHeading, headerAction, gameId]);
  // Every picture preload settles before controls unlock; failures keep labelled fallbacks.
  const picturesPending = needsPictures && pictures?.id !== gameId;
  const waiting = Boolean(view.waiting);
  const countdown = typeof view.waiting?.countdown === 'number';
  const blocked = !view.connected;
  const controlsInert = blocked || picturesPending || waiting || view.phase === 'paused' && !consoleMenu;
  const veil = !view.connected ? 'lost' : waiting ? countdown ? 'countdown' : 'waiting' : view.phase === 'paused' ? 'paused' : 'playing';
  const veils = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const focusInVeil = useRef(false);
  useLayoutEffect(() => {
    // Keep the last focused location even if an outgoing layer becomes inert.
    const trackFocus = (event: FocusEvent) => { focusInVeil.current = event.target instanceof Node && Boolean(veils.current?.contains(event.target)); };
    document.addEventListener('focusin', trackFocus);
    return () => { document.removeEventListener('focusin', trackFocus); };
  }, []);
  useLayoutEffect(() => {
    if (blocked) {
      const dialog = veils.current?.querySelector<HTMLElement>('.incoming > .phone-game-veil');
      const resume = dialog?.querySelector<HTMLButtonElement>('button:not(:disabled)');
      (resume ?? dialog)?.focus();
    } else if (focusInVeil.current) {
      menu.current?.focus();
    }
  }, [veil, view.leader, header]);
  const notice = !view.connected ? 'Host disconnected. Reconnecting to your seat…' : view.phase === 'paused' ? (countdown ? `Back in ${String(view.waiting?.countdown)}` : view.waiting?.message) ?? 'Paused.' : '';
  return <div class="phone-game-page" data-selection-heading={Boolean(headerHeading && isSelectionRemote(view.gameLayout))} data-lobby-home={lobbyHome} data-menu={consoleMenu} data-results={view.phase === 'results'} data-score-summary={scoreboard || view.phase === 'results'} data-paused={view.phase === 'paused'} data-console-controls={Boolean(sessionCommand)} data-waiting={Boolean(view.waiting?.message)} data-blocked={blocked} data-theme={controller.theme}>
    <PhoneLive announcement={notice}>{lobbyHome && <><span>{view.title}</span>{' '}<span>{view.detail}</span></>}</PhoneLive>
    <ControllerShell {...controller} selectionRemote={consoleMenu ? view.phase === 'lobby' || view.phase === 'paused' : Boolean(view.gameLayout?.privatePick && view.gameLayout.portraitRemote)} badge={view.gamePrivateView?.headerBadge} {...(consoleMenu ? { heading: <PhoneMenuHeading stats={[]} status={typeof view.waiting?.countdown === 'number' ? `Back in ${String(view.waiting.countdown)}` : view.waiting?.message ?? (view.phase === 'results' ? view.picker?.screen === 'starting' ? '○ Continue' : '○ Play again · ✕ Game picker' : scoreboard ? '○ Continue' : selectionStatus(view) ?? (view.phase === 'paused' ? 'Paused' : 'Watch the TV'))}/> } : { heading: pictureHeading?.kind === 'text' ? pictureHeading.text : gameplayWatchHeading(view) })}>

      {header && !consoleMenu && headerAction?.kind === 'options' && createPortal(<button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="phone-header-action ka-panel ka-pressable" disabled={blocked} onClick={() => { const option = headerAction.options[0]; if (option && view.gameLayout) send({ control: headerAction.id, revision: view.gameLayout.revision, phase: 'choose', value: option.id }); }}><span class="phone-session-pill">{headerAction.options[0]?.label}</span></button>, header)}
      {header && !consoleMenu && sessionCommand && createPortal(<button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} ref={menu} class="phone-session-button ka-pressable" disabled={blocked} onClick={() => { sessionCommand(); }}><span class="phone-session-pill">Menu</span></button>, header)}
      {summary && <div class="phone-results-summary"><PhoneMenuStats stats={summary}/></div>}
      <div ref={controls} data-soak-private={import.meta.env.DEV ? (view.gamePrivateView ? view.gameSourceRevision : null) ?? 'null' : undefined} data-soak-private-at={import.meta.env.DEV && view.gamePrivateView ? view.gameSourceReceivedMs : undefined} data-soak-phase={import.meta.env.DEV ? view.phase : undefined} class="phone-game-controls" inert={controlsInert} aria-busy={picturesPending} aria-hidden={controlsInert}>{area && renderedLayout && <LayoutEngine images={pictures?.urls ?? {}} layout={renderedLayout} privateView={consoleMenu ? null : view.gamePrivateView} area={area} viewport={area.viewport} isLeader={view.leader} onOutput={output => { if (!controlsInert) send(output); }}/>}</div>
    </ControllerShell>
    {header && consoleMenu && !waiting && createPortal(<aside class="phone-menu-actions">
      {scoreboardRemote(view) && sessionCommand && <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} ref={menu} class="phone-session-button ka-panel ka-pressable" disabled={blocked} onClick={() => { sessionCommand(); }}>Menu</button>}
      <PhoneMenuPanel available={lobbyHome || view.phase === 'paused' && (view.leader || Boolean(view.waiting?.message))} initialOpen={Boolean(view.waiting?.message)} label={view.phase === 'paused' ? 'Players' : 'Options'}>
          {lobbyHome && <>{festivalCook && <FestivalPicker room={view.code+String(view.seat)} choose={festivalCook}/>} {view.leader && <PhonePlayers players={view.players ?? []} ownSeat={view.seat} remove={removePlayer}/>}<button class="ka-panel ka-pressable" onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} onClick={() => { lobbyAction?.('settings'); }}>Settings</button><button class="ka-panel ka-pressable" onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} onClick={() => { lobbyAction?.('rename'); }}>Change name</button></>}
          {view.phase === 'paused' && <>{view.waiting?.message && <p role="status">{view.waiting.countdown ?? view.waiting.message}</p>}
            {(view.leader || view.waiting?.message) && <PhonePlayers waiting={Boolean(view.waiting?.message)} players={view.players ?? []} ownSeat={view.seat} remove={removePlayer}/>}
          </>}
      </PhoneMenuPanel>
      <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={leave}>Leave</button>
    </aside>, header)}
      <div ref={veils} class="phone-game-veils"><Overlap fade tempo="base" identity={veil}>{waiting && !blocked ? <section class="phone-game-veil phone-waiting-veil" role="region" aria-labelledby="phone-waiting-heading">
        <div class="phone-waiting-actions">
          <h2 id="phone-waiting-heading">{countdown ? `Back in ${String(view.waiting?.countdown)}` : view.waiting?.message}</h2>
          <p role="status">{view.waiting?.countdown}</p>
          {countdown ? <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { sessionCommand?.(); }}>Resume</button> : <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" disabled={view.waiting?.countdown !== null} onClick={() => { sessionCommand?.(); }}>Carry on without them</button>}
          <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={() => { veils.current?.querySelector<HTMLElement>('.phone-players [data-seat]')?.focus(); }}>Players</button>
          <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={leave}>Leave</button>
        </div>
        <PhonePlayers waiting players={view.players ?? []} ownSeat={view.seat} remove={view.leader ? removePlayer : undefined}/>
      </section> : (blocked || view.phase === 'paused' && !consoleMenu) && <section class="phone-game-veil" tabIndex={-1} role="dialog" aria-modal="true" aria-label={view.connected ? 'Paused' : 'Connection lost'}>
        <h1>{view.connected ? view.waiting?.countdown ?? view.waiting?.message ?? 'Paused' : 'Reconnecting…'}</h1>
        {view.connected ? <><div class="phone-veil-actions"><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-pressable" onClick={() => { sessionCommand?.(); }}>{view.waiting?.message && view.waiting.countdown === null ? 'Carry on without them' : 'Resume'}</button><button class="ka-pressable" onClick={() => { sessionCommand?.('setup'); }}>Back to game setup</button><button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-pressable" onClick={() => { sessionCommand?.('quit'); }}>Quit to picker</button></div>{(Boolean(view.waiting?.message) || view.leader && Boolean(removePlayer)) && <PhonePlayers waiting={Boolean(view.waiting?.message)} players={view.players ?? []} ownSeat={view.seat} remove={removePlayer}/>}</> : <><p>Reconnecting to your seat…</p><p>Host disconnected</p>{view.phase !== 'playing' && <button onPointerDown={event => { if (!event.currentTarget.disabled) phoneFeedback(); }} class="ka-panel ka-pressable" onClick={leave}>Leave</button>}</>}
      </section>}</Overlap></div>
  </div>;
}

function PhoneLive({ announcement, children }: { announcement: string; children?: ComponentChildren }) {
  return <div class="phone-live" role="status" aria-live="polite" aria-atomic="true">{announcement}{children}</div>;
}
