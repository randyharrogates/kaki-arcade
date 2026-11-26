# A-17 · Self-host the approved lettering

OQ-076, DESIGN §4.2, PERF-020, PERF-022, PERF-023 and DATA-004. The approved faces are DM Sans for body text, DM Serif Display for headings and JetBrains Mono for codes and numbers.

## Close-out

The normal web entry imports the shared font stylesheet and requests all three faces through the CSS Font Loading API before mounting a route. This also prepares mono on the landing, before the lobby uses it. The controller join form uses all three families. The browser reuses each Latin WOFF2 across weights. The existing host round-loading gate waits for `document.fonts.ready`. The token stacks use adjusted local Arial and Georgia fallbacks matched by x-height and Courier New matched by cell width. The original system stacks follow them for devices without those faces and for other scripts and symbols.

Credits links to the complete copyright and SIL Open Font License 1.1 notice for each font. All notices and font files are emitted by Vite under content-hashed same-origin URLs. The source binaries and upstream notices are kept together in `packages/ui/fonts/`. The Google Fonts Latin files are DM Sans v17 (400–700, 36,980 bytes), DM Serif Display v17 (400, 17,844 bytes) and JetBrains Mono v24 (400–700, 31,340 bytes). Together they add 86,164 raw font bytes.

With DM Sans the original Privacy page overflowed the 1080 px TV board by 78 px. Shorter explanations of reporting and room limits keep the same disclosures. The TV title uses the 13 px spacing token below it. The phone retains 21 px. The existing Privacy and Credits browser test passed all six viewport sizes, including its TV no-scroll and clearance checks.

- `pnpm exec tsc -b`, ESLint on changed TypeScript files, `pnpm lint:design` and the production web build passed.
- The generated UI, token, browser support, legal copy, legal download and legal DOM tests passed (92 checks across six files). The landing DOM test checks readiness for all three families before navigation.
- [Production transfer report](../../uat/evidence/A-17-webfonts/production-budgets.json) records 272,222 bytes gzip against 300,000 on the controller and 948,431 against 1,500,000 for the host shell. The manifest and stylesheet closure charge all three WOFF2 files on both routes. Every game round passed the existing transfer-size check.
- [Production Chromium checks](../../uat/evidence/A-17-webfonts/production-browser.json) cover the 1920×1080 and 1280×720 landing and the 390×844 and 844×390 phone join form. A cold context held the font requests until the fallback rendered, then released them. There was one same-origin request per family. Chromium reported custom glyphs for the heading, body and phone room-code text. The measured headings, copy and controls stayed within the viewport width. All three production Credits links returned their OFL notices.
- [Development fixture geometry](../../uat/evidence/A-17-webfonts/dev-layout.json) covers the eight-seat lobby with long names, wide-name picker and expanded start view at 1920×1080. [Rabakz measurements](../../uat/evidence/A-17-webfonts/rabakz-layout.json) cover long questions and reveals, wide team names and Unicode standings/podium at 1920×1080 and 1280×720. The independent Rabakz fixtures were given the shipped font stylesheet explicitly. All measured TV states passed their overflow checks, and all four maximum-length answer labels fit at 667×375 and 844×390.

## Review follow-up

Wok Kaki’s renderer and level selector, Ali Bomb’s table and Rabakz’s screen wait for font loads to settle before final paint or text measurement. A missing font uses its local fallback. Regression tests cover partial font failure, a rejected preview and a failed atlas. Rabakz refits when any face loads and preserves the measured fallback when all fail. Image, atlas and warm-up failures still propagate.

Privacy now explicitly limits the smoothness band to a finished match after 600 frames. The TV Privacy page keeps its 34 px body text and uses 13 px between sections and 8 px between a section heading and its body. The legal DOM test passed at six sizes after this revision. Targeted game tests, TypeScript, changed-file ESLint, design lint and the production build passed.

## Requests

Integrator to record the font source and approval under OQ-076, arrange independent review, and review the normal-route lobby, picker, controller label fitting and Rabakz screens in the merged UAT batch. The timings for a physical controller on Wi-Fi remain part of PERF-020. This issue measures production transfer size and browser loading.

Review: clean. Independent reviewer confirmed the production font paths, OFL notices, transfer figures, fallback readiness and corrected Privacy disclosure.
