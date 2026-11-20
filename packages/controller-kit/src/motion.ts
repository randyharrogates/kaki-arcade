/// <reference lib="dom" />
/** CTRL-003, CTRL-007: sensor state is scalar; no objects are created per sensor sample. */
export function shakeDetector(threshold = 12, refractory = 500) {
  let armed = true, last = -Infinity;
  return (x: number, y: number, z: number, now: number): boolean => {
    const strength = Math.hypot(x, y, z);
    if (strength < threshold / 2) armed = true;
    if (!armed || strength < threshold) return false;
    armed = false;
    if (now - last < refractory) return false;
    last = now; return true;
  };
}
export function tiltAxis(angle: number, centre: number): number {
  return Math.max(-1, Math.min(1, ((angle - centre + 540) % 360 - 180) / 30));
}
export type MotionState = 'prompt' | 'waiting' | 'active' | 'off';
export interface MotionSource {
  events: EventTarget;
  page: EventTarget & { hidden: boolean };
  available: boolean;
  permission?: (() => Promise<string>) | undefined;
  angle(): number;
  now(): number;
  schedule(callback: () => void, ms: number): unknown;
  cancel(timer: unknown): void;
}
const pageGranted = { tilt:false, shake:false }, pageDenied = { tilt:false, shake:false };
export function browserMotion(kind: 'tilt' | 'shake'): MotionSource {
  const host = window as unknown as Record<string, { requestPermission?: () => Promise<string> } | undefined>;
  const sensor = host[kind === 'tilt' ? 'DeviceOrientationEvent' : 'DeviceMotionEvent'];
  const rotation = window as unknown as { orientation?: number; screen: { orientation?: { angle:number } } };
  return { events: window, page: document, available: !!sensor, permission: pageGranted[kind] ? undefined : sensor?.requestPermission?.bind(sensor),
    angle: () => rotation.screen.orientation?.angle ?? rotation.orientation ?? 0, now: () => performance.now(),
    schedule: (callback, ms) => setTimeout(callback, ms), cancel: timer => { clearTimeout(timer as ReturnType<typeof setTimeout>); } };
}
/** Permission invocation is synchronous with enable(), including WebKit's tap requirement. */
export function motionInput(kind: 'tilt' | 'shake', source: MotionSource, state: (value: MotionState) => void, sample: (x: number, y: number) => void, release: () => void) {
  let permission = source.permission;
  let alive = true, listening = false, generation = 0, timer: unknown, pulse: unknown;
  let beta: number | undefined, gamma = 0;
  let gx: number | undefined, gy = 0, gz = 0;
  const detect = shakeDetector();
  const type = kind === 'tilt' ? 'deviceorientation' : 'devicemotion';
  let lastEvent = 0;
  let status: MotionState = pageDenied[kind] ? 'off' : permission ? 'prompt' : 'waiting';
  const report = (next: MotionState) => { if (status !== next) { status = next; state(next); } };
  const stop = () => {
    generation++; source.cancel(timer); source.cancel(pulse);
    source.events.removeEventListener(type, event); listening = false;
    beta = undefined; gx = undefined; release();
  };
  const off = () => { stop(); report('off'); };
  const decline = () => { pageDenied[kind] = true; off(); };
  const watch = () => { if (source.now() - lastEvent >= 1500) off(); else timer = source.schedule(watch, 1500); };
  const event = (raw: Event) => {
    if (kind === 'tilt') {
      const e = raw as DeviceOrientationEvent;
      if (e.beta === null || e.gamma === null || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
      if (beta === undefined) { beta = e.beta; gamma = e.gamma; }
      const x = tiltAxis(e.gamma, gamma), y = tiltAxis(e.beta, beta);
      const angle = source.angle();
      sample(angle === 90 ? y : angle === 270 || angle === -90 ? -y : angle === 180 ? -x : x,
        angle === 90 ? -x : angle === 270 || angle === -90 ? x : angle === 180 ? -y : y);
    } else {
      const e = raw as DeviceMotionEvent;
      const a = (e.acceleration?.x === null || e.acceleration?.x === undefined) ? e.accelerationIncludingGravity : e.acceleration;
      if (a?.x === null || a?.x === undefined || a.y === null || a.z === null || !Number.isFinite(a.x + a.y + a.z)) return;
      let x = a.x, y = a.y, z = a.z;
      if (a !== e.acceleration) {
        if (gx === undefined) { gx = x; gy = y; gz = z; }
        gx += (x - gx) * 0.1; gy += (y - gy) * 0.1; gz += (z - gz) * 0.1;
        x -= gx; y -= gy; z -= gz;
      }
      if (detect(x, y, z, source.now())) { sample(1, 0); source.cancel(pulse); pulse = source.schedule(release, 100); }
    }
    report('active'); lastEvent = source.now();
  };
  const start = () => {
    if (!alive || source.page.hidden || pageDenied[kind]) { off(); return; }
    if (listening) return;
    if (!source.available) { off(); return; }
    report('waiting'); listening = true; source.events.addEventListener(type, event); lastEvent = source.now(); timer = source.schedule(watch, 1500);
  };
  const enable = () => {
    const current = ++generation;
    if (!permission) { start(); return; }
    try { void permission().then(result => { if (alive && current === generation) { if (result === 'granted') { permission = undefined; pageGranted[kind] = true; start(); } else decline(); } }, () => { if (alive && current === generation) decline(); }); }
    catch { decline(); }
  };
  const hidden = () => { if (source.page.hidden) off(); else if (pageDenied[kind]) off(); else if (!permission) start(); else report(source.available ? 'prompt' : 'off'); };
  source.page.addEventListener('visibilitychange', hidden); source.events.addEventListener('pagehide', off);
  state(status);
  if (pageDenied[kind] || source.page.hidden || !source.available) off(); else if (!permission) start();
  return { enable, decline, stop() { alive = false; stop(); source.page.removeEventListener('visibilitychange', hidden); source.events.removeEventListener('pagehide', off); } };
}
