# T-57 Timber stall for the first chicken-rice shift

TR-036, TR-041, TR-042 · D-561

## Close-out

`kopitiam-first-shift` loads the approved Timber stall through its existing preloaded kitchen atlas. The Blender job fits the selected B scene’s basket, rice grains, chicken fillets, sliced and whole cucumbers, round blocks, steel cooker, service tray, sink and bin to the catalogue’s station tiles. The cabinets use the selected joinery and pulls. Each board has a resting cleaver at its rear edge. Simulation-owned ingredients, clean and dirty dishes, cooks, steam and state cues still draw separately. The north-edge cooker uses its baked body throughout play. Other tall appliances keep their depth silhouettes.

The reproducible source is `design-gate/wok-kaki-kitchen-preview/B-kitchen.blend`. The bake is `assets/src/tabao-rush/levels/kopitiam-first-shift/terrazzo/background.png`, 1920 × 1080 RGBA. The production crop is 1360 × 746 at full detail (99,448 bytes) and 680 × 373 at half detail (26,260 bytes). This saves 2,626 and 9,766 transfer bytes respectively. Decoded memory remains 4,058,240 and 1,014,560 bytes. Both encoded crops were opened and inspected. The original level export, collision and station anchors are byte-identical. The production floor meets its existing contrast test.

Targeted checks cover asset generation and projection, required render dependencies, the station depth pass and the catalogue. The export and render-stamp checks pass, along with TypeScript, changed-file ESLint and design lint.

## Requests

The integrator owns independent review, the main checkout’s asset pack, batch verify and in-game TV UAT. Inspect the rice cooker in service, items on the blocks, clean and dirty plate handling, and the complete HUD at both TV sizes before closing the requirements.

Review: clean. Independent review confirmed station geometry, catalogue alignment, depth selection and packed level costs. Merged into local main and refreshed both the full/half level atlas and the level picker preview. In-game verification with the icon and ticket changes is pending.
