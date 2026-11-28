# T-86 · Playable Kopitiam camera and handoff comparison

## Close-out

This local design experiment exercises TR-001 and TR-060 and measures aspects of PERF-001, PERF-010 and PERF-012. From the worktree, start `pnpm dev` with the host's LAN IP in `KAKI_HOST`. Open `/kitchen-comparison.html` on the host. Select **Replay handoff** to follow the same two inputs in the shipping sprite renderer and an original, instanced WebGL 2 kitchen. Select **Play from start** for two keyboard players. **Pair phones** opens the normal local lobby. Join with two controllers, start Wok the Fudge, and select Kopitiam first shift. The first human cook begins with the bowl in the comparison room.

The fixed camera looks down at 60 degrees. The worktops, cooks, hands and bowl have geometry and use the depth buffer. The live scene focuses on identifying the carrier and recognising a transfer. Its materials, animation and station detail are prototype quality. The current kitchen includes its normal tickets, HUD and effects. This experiment does not establish visual parity or the cost of a fully featured 3D round.

The benchmark drives the actual simulation, checks the final owner, times three moving handoffs with each renderer in isolation, then times 120 keyboard actions per renderer that each change bowl ownership. A separate run uses two emulated touch controllers, the normal lobby and WebRTC transport. It checks ownership at the handoff counter in the simulation and the receiving player's inventory before recording 100 touch events and their matching input steps. Reported frame intervals come from requestAnimationFrame. The touch timings end at simulation-step entry; the feedback timing samples the pressed control style. Display scan-out, real handset touch hardware and the TV remain unmeasured.

From this worktree with the local stack running, repeat the runs sequentially:

```sh
node spikes/tabao-kitchen-comparison/measure.mjs http://127.0.0.1:5490/kitchen-comparison.html
node --import ./tools/perf/hooks.mjs spikes/tabao-kitchen-comparison/paired.mjs http://192.168.0.8:5490
```

Use the LAN origin advertised by the dev server for the paired run. [Counter handoff](../../uat/evidence/T-86-kitchen-comparison/counter.png) · [Second cook holding bowl](../../uat/evidence/T-86-kitchen-comparison/handoff.png) · [Renderer measurements](../../uat/evidence/T-86-kitchen-comparison/measurements.json) · [Paired input samples](../../uat/evidence/T-86-kitchen-comparison/paired.json)

On the Apple M3 using Chrome 158.0.8127.37, both renderers recorded a 16.7 ms p95 interval during the moving handoffs. The 120 keyboard transfers per renderer took 15.5 ms at p95 in both modes. With both renderers active and two emulated controllers, the 100 presses took 13.1 ms p95 to host simulation-step entry and 16.4 ms p95 to the controller’s pressed-style observation. The prototype does less presentation work than the shipping game.

Review: clean

## Requests

Randy to review the playable board before changing the approved rendering approach. The release assessment requires production Chrome on the reference 60 Hz display, the busiest eight-player level and the separate physical TV and phone checks in PERFORMANCE.md.
