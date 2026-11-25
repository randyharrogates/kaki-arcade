/** Host presentation only (PERF-002, PERF-023); never called by simulation or conformance.
 * Assets are already decoded round resources. draw must render synchronously,
 * forcing GPU work each frame (WebGL flush or a 1-pixel read). width and height are
 * the TV viewport multiplied by devicePixelRatio (backing pixels). Never
 * schedule frames or load resources. The shell owns timing and always calls destroy.
 */
export type BenchmarkScene<Target, Assets> = (target: Target, options: { width: number; height: number; assets: Assets }) => {
    draw(timestamp: number): void;
    destroy(): void;
};
/** Optional declaration on a game's host presentation, separate from its pure module. */
export interface GamePresentation<Target, Assets> {
  /** PLAT-034: opt in on pre-play screens where players can still join. */
  /** Must be pure and cheap: called on every display publish. */
  showsJoinAddress?(view: unknown): boolean;
  benchmarkScene?: BenchmarkScene<Target, Assets>;
  /** Resolve from the round's resource cache; the eventual renderer reuses these resources.
   * Omit for scenes whose already prepared resources are captured by their closure. */
  loadBenchmarkAssets?(detail: 'full' | 'half'): Promise<Assets>;
}

/** PLAT-034 (C-33): a box of game content in TV board coordinates, the tv.width × tv.height
 * design space before the shell's fit scale and letterbox offset. */
export interface ContentBox { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
/** Where the game's visible content is now. Synchronous, read-only and cheap: the shell calls
 * it immediately and again after the settled delay on screen or viewport changes, never per frame. The game leaves out
 * hidden, inert and outgoing (fading-out) content itself. */
export type ContentBounds = () => readonly ContentBox[];
/** Passed by the shell to every host screen, component or mounted. A screen registers its
 * provider once its content can be measured, registers again whenever its layout changes in a
 * way the shell should re-measure, and passes null to withdraw it. A screen that never
 * registers gets the shell's compact fallback. */
export interface ContentBoundsProps {
  contentBounds?: ((provider: ContentBounds | null) => void) | undefined;
}
