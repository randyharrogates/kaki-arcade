import { expect, it, vi } from 'vitest';
import type { Page } from 'playwright';
import { waitForRoundEnd, type RoundRateSample } from './round-end';
import { assertClockRunning, resumeClock } from './helpers';
vi.mock('./helpers', () => ({
  resumeClock: vi.fn(() => Promise.resolve()), assertClockRunning: vi.fn(() => Promise.resolve()),
  until: async (_host: Page, predicate: () => Promise<boolean>) => { for (let i = 0; i < 3; i++) if (await predicate()) return; throw new Error('No Results'); },
}));
function fixture(visible = false) {
  const isVisible = vi.fn(() => Promise.resolve(visible));
  const getByRole = vi.fn(() => ({ isVisible }));
  return { host: { getByRole, evaluate: () => Promise.resolve({visibility:'visible',browserNow:5000,longestFrameGapMs:72,longTaskCount:2}) } as unknown as Page, getByRole, isVisible };
}
it('TR-005 resumes every device and requires actual TV Results after simulation progress', async () => {
  const { host, getByRole, isVisible } = fixture(); const phone = {} as Page;
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const read = vi.fn().mockResolvedValueOnce({ tick: 1, timer: { remaining: 2 } }).mockResolvedValue({ tick: 2, timer: { remaining: 1 } });
  await waitForRoundEnd(host, [phone], read, 240000);
  expect(resumeClock).toHaveBeenCalledWith(host); expect(resumeClock).toHaveBeenCalledWith(phone);
  expect(assertClockRunning).toHaveBeenCalledWith(host, 'Round completion');
  expect(getByRole).toHaveBeenCalledWith('main', { name: 'Results', exact: true });
  expect(read).toHaveBeenCalledTimes(2);
});
it('TR-055 fails stalled simulation with phase, tick and remaining time instead of hanging', async () => {
  const { host } = fixture();
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(15001);
  try {
    await expect(waitForRoundEnd(host, [], () => Promise.resolve({ phase: 'play', tick: 42, timer: { remaining: 700 } }), 240000)).rejects.toThrow(/stalled for 15 s: phase=play, tick=42, remaining=700/);
  } finally { now.mockRestore(); }
});
it('TR-005 does not accept a running kitchen as a completed round', async () => {
  const { host } = fixture(); let tick = 0;
  await expect(waitForRoundEnd(host, [], () => Promise.resolve({ tick: ++tick, timer: { remaining: 700 } }), 240000)).rejects.toThrow('No Results');
});

it('TR-005 undefined observations wait for a real snapshot or Results', async () => {
  const { host, isVisible } = fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  await expect(waitForRoundEnd(host, [], () => Promise.resolve(undefined), 240000)).resolves.toBeUndefined();
});
it.each([0.3820780599269742, 0.4874673596588469, 0.8333913445478985, 0.5, 0.94, 0.95, 1])('TR-055 enforces sampled real-time rate %s', async rate => {
  const { host, isVisible } = fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(5000);
  const diagnostic = vi.fn();
  const read = vi.fn().mockResolvedValueOnce({tick:0,timer:{remaining:12600}}).mockResolvedValue({tick:300*rate,timer:{remaining:12450}});
  try {
    const result = waitForRoundEnd(host, [], read, 240000, diagnostic);
    if (rate < 0.95) await expect(result).rejects.toThrow(`slow clock: game seconds per real second=${String(((300*rate)/60)/5)}`);
    else await expect(result).resolves.toBeUndefined();
    expect(diagnostic).toHaveBeenCalledWith({realSeconds:5,gameSeconds:(300*rate)/60,gameSecondsPerRealSecond:((300*rate)/60)/5,tick:300*rate,remaining:12450,document:{visibility:'visible',browserNow:5000,longestFrameGapMs:72,longTaskCount:2}});
  } finally { now.mockRestore(); }
});

it('TR-055 bounds undefined state reads at 15 s', async () => {
  const { host } = fixture();
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(15000);
  try { await expect(waitForRoundEnd(host, [], () => Promise.resolve(undefined), 240000)).rejects.toThrow(/empty for 15 s.*real second=undefined/); }
  finally { now.mockRestore(); }
});

it('TR-055 starts the empty-state bound on the first missing observation', async () => {
  const { host } = fixture();
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValueOnce(10000).mockReturnValueOnce(24999).mockReturnValue(25000);
  const read = vi.fn().mockResolvedValueOnce({tick:1,timer:{remaining:700}}).mockResolvedValue(undefined);
  try {
    await expect(waitForRoundEnd(host, [], read, 240000)).rejects.toThrow(/empty for 15 s/);
    expect(read).toHaveBeenCalledTimes(4);
  } finally { now.mockRestore(); }
});

it('TR-055 drops a partial rate sample across missing snapshots', async () => {
  const { host, isVisible } = fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValueOnce(4000).mockReturnValue(9000);
  const read = vi.fn().mockResolvedValueOnce({ tick: 0, timer: { remaining: 700 } }).mockResolvedValueOnce(undefined)
    .mockResolvedValue({ tick: 240, timer: { remaining: 460 } });
  const diagnostic = vi.fn();
  try {
    await expect(waitForRoundEnd(host, [], read, 240000, diagnostic)).resolves.toBeUndefined();
    expect(diagnostic).not.toHaveBeenCalled();
  } finally { now.mockRestore(); }
});
it('TR-055 skips rate sampling after the completed clock stops while waiting for Results', async () => {
  const { host, isVisible } = fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(5000);
  const diagnostic = vi.fn();
  try {
    await expect(waitForRoundEnd(host, [], () => Promise.resolve({ tick: 12600, timer: { remaining: 0 } }), 240000, diagnostic)).resolves.toBeUndefined();
    expect(diagnostic).not.toHaveBeenCalled();
  } finally { now.mockRestore(); }
});

it('TR-055 skips the final partial sample when tick advances to a zero timer', async () => {
  const { host, isVisible } = fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(5000);
  const diagnostic = vi.fn();
  const read = vi.fn().mockResolvedValueOnce({ tick: 0, timer: { remaining: 240 } })
    .mockResolvedValue({ tick: 240, timer: { remaining: 0 } });
  try {
    await expect(waitForRoundEnd(host, [], read, 240000, diagnostic)).resolves.toBeUndefined();
    expect(diagnostic).not.toHaveBeenCalled();
  } finally { now.mockRestore(); }
});

it('TR-055 samples safely when a reload removed the frame probe', async () => {
  const {host,isVisible}=fixture();
  isVisible.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  const now=vi.spyOn(performance,'now').mockReturnValueOnce(0).mockReturnValue(5000);
  vi.stubGlobal('window',{});vi.stubGlobal('document',{visibilityState:'visible'});
  let calls=0;
  host.evaluate=vi.fn((fn: unknown)=>{calls++; return Promise.resolve(calls===2 ? (fn as ()=>unknown)() : undefined);}) as Page['evaluate'];
  const read=vi.fn().mockResolvedValueOnce({tick:0,timer:{remaining:700}}).mockResolvedValue({tick:300,timer:{remaining:400}});
  const diagnostic=vi.fn<(sample: RoundRateSample) => void>();
  try {
    await expect(waitForRoundEnd(host,[],read,240000,diagnostic)).resolves.toBeUndefined();
    expect(diagnostic.mock.calls[0]?.[0].document).toEqual({visibility:'visible',browserNow:5000});
  } finally {now.mockRestore();vi.unstubAllGlobals();}
});
it.each([true,false])('TR-055 cleanup on a closed host preserves outcome: Results=%s',async visible=>{
  const {host}=fixture(visible);let calls=0;
  host.evaluate=vi.fn(()=>++calls>1 ? Promise.reject(new Error('Page closed')) : Promise.resolve(undefined)) as Page['evaluate'];
  const result=waitForRoundEnd(host,[],()=>Promise.resolve({tick:1,timer:{remaining:700}}),240000);
  if(visible)await expect(result).resolves.toBeUndefined();
  else await expect(result).rejects.toThrow('No Results');
});

it('TR-052/058 records diagnostics through the harness hook before rejecting a slow window', async () => {
  const { registerRoundDiagnostics } = await import('./round-end');
  const { host } = fixture();
  const notes = vi.fn(); registerRoundDiagnostics(host, notes);
  const now = vi.spyOn(performance, 'now').mockReturnValueOnce(0).mockReturnValue(5000);
  const read = vi.fn().mockResolvedValueOnce({tick:0,timer:{remaining:700}}).mockResolvedValue({tick:280,timer:{remaining:420}});
  try {
    await expect(waitForRoundEnd(host, [], read, 240000)).rejects.toThrow('slow clock');
    for (const [key, value] of Object.entries({
      'Round completion longest host frame gap ms':72, 'Round completion long-task count':2,
      'Round completion realSeconds':5, 'Round completion tick':280, 'Round completion remaining':420,
      'Round completion browserNow':5000, 'Round completion visibility: visible':1,
    })) expect(notes).toHaveBeenCalledWith(key, value);
    expect(notes).toHaveBeenCalledWith('Round completion game seconds per real second', (280/60)/5);
  } finally { now.mockRestore(); }
});

it('TR-052/058 replacing the frame probe leaves one rAF and disconnects the old observer', async () => {
  const { installRoundFrameProbe } = await import('./round-end');
  const pending = new Map<number, FrameRequestCallback>(); let next = 0;
  const disconnect = vi.fn();
  class Observer {
    static supportedEntryTypes = ['longtask'];
    observe() { /* fake subscription */ }
    disconnect = disconnect;
    takeRecords() { return []; }
  }
  const target = {};
  vi.stubGlobal('window', target); vi.stubGlobal('document', {visibilityState:'visible'});
  vi.stubGlobal('PerformanceObserver', Observer);
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { pending.set(++next, fn); return next; });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => pending.delete(id));
  try {
    installRoundFrameProbe(); installRoundFrameProbe();
    expect(pending.size).toBe(1); expect(disconnect).toHaveBeenCalledTimes(1);
    const probe = Reflect.get(target, '__roundFrameProbe') as { stop(): void };
    probe.stop(); expect(pending.size).toBe(0); expect(disconnect).toHaveBeenCalledTimes(2);
    expect(Reflect.has(target, '__roundFrameProbe')).toBe(false);
  } finally { vi.unstubAllGlobals(); }
});
