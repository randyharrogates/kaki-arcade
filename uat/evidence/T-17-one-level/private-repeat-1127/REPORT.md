# T-17-one-level UAT evidence

Status: **failed**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-17-one-level --phones 8 --timeout-min 45 --max-mb 96 --out private-repeat-1127`
Commit: `dfd6fd570fbd0e8795baae5114cea704c47ced3f`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 5295.8 | completed |
| TV expands game | 571.1 | completed |
| Focus ○ Start | 291.7 | completed |
| Focus ○ Start | 178.5 | completed |
| Start selected game | 214.3 | completed |
| Ready seat 1 with own Circle | 144.5 | completed |
| Solo level 1, tutorial skipped | 8662.1 | completed |
| Cook and serve chicken rice using the paired phone | 43535.9 | completed |
| Solo results | 166416.2 | completed |
| Create room through host page | 883.7 | completed |
| TV expands game | 681.6 | completed |
| Focus ○ Start | 224.3 | completed |
| Focus ○ Start | 264.9 | completed |
| Start selected game | 248.2 | completed |
| Ready seat 1 with own Circle | 157.0 | completed |
| Ready seat 2 with own Circle | 66.5 | completed |
| Ready seat 3 with own Circle | 66.9 | completed |
| New room: three cooks, fourth phone joins mid-round, eight phones connected | 71284.1 | failed |
| Fatal / aborted: Error: Round completion state empty for 15 s; game seconds per real second=0.9998249490795541; last game seconds per real second=0.9998249490795541<br>    at waitForRoundEnd (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/round-end.ts:97:27)<br>    at async finish (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:235:3)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:291:5<br>    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)<br>    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:194:26)<br>    at async oneLevel (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:272:3)<br>    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)<br>    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)<br>    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8 | 0.0 | failed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Solo results: Round completion game seconds per real second: 0.9956888148851983
- Solo results: Round completion longest host frame gap ms: 19 — retried
- Solo results: Round completion long-task count: 0
- Solo results: Round completion frame gaps over 50 ms: -1
- Solo results: Round completion count source: longtask: 1
- Solo results: Round completion realSeconds: 5.0886045830000075 — retried
- Solo results: Round completion tick: 2969 — retried
- Solo results: Round completion remaining: 9631 — retried
- Solo results: Round completion visibility: visible: 1
- Solo results: Round completion browserNow: 57616 — retried
- Solo results: Round completion game seconds per real second #2: 0.9986137402794748
- Solo results: Round completion longest host frame gap ms #2: 19 — retried
- Solo results: Round completion long-task count #2: 0
- Solo results: Round completion frame gaps over 50 ms #2: -1
- Solo results: Round completion count source: longtask #2: 1
- Solo results: Round completion realSeconds #2: 5.1237695419999945 — retried
- Solo results: Round completion tick #2: 3276 — retried
- Solo results: Round completion remaining #2: 9324 — retried
- Solo results: Round completion visibility: visible #2: 1
- Solo results: Round completion browserNow #2: 62738 — retried
- Solo results: Round completion game seconds per real second #3: 1.001362927688756 — retried
- Solo results: Round completion longest host frame gap ms #3: 70 — retried
- Solo results: Round completion long-task count #3: 0
- Solo results: Round completion frame gaps over 50 ms #3: -1
- Solo results: Round completion count source: longtask #3: 1
- Solo results: Round completion realSeconds #3: 5.159634458 — retried
- Solo results: Round completion tick #3: 3586 — retried
- Solo results: Round completion remaining #3: 9014 — retried
- Solo results: Round completion visibility: visible #3: 1
- Solo results: Round completion browserNow #3: 67897 — retried
- Solo results: Round completion game seconds per real second #4: 1.0009309645072224 — retried
- Solo results: Round completion longest host frame gap ms #4: 20 — retried
- Solo results: Round completion long-task count #4: 0
- Solo results: Round completion frame gaps over 50 ms #4: -1
- Solo results: Round completion count source: longtask #4: 1
- Solo results: Round completion realSeconds #4: 5.061954167000003 — retried
- Solo results: Round completion tick #4: 3890 — retried
- Solo results: Round completion remaining #4: 8710 — retried
- Solo results: Round completion visibility: visible #4: 1
- Solo results: Round completion browserNow #4: 72979 — retried
- Solo results: Round completion game seconds per real second #5: 1.0016317813890128 — retried
- Solo results: Round completion longest host frame gap ms #5: 19 — retried
- Solo results: Round completion long-task count #5: 0
- Solo results: Round completion frame gaps over 50 ms #5: -1
- Solo results: Round completion count source: longtask #5: 1
- Solo results: Round completion realSeconds #5: 5.075051957999996 — retried
- Solo results: Round completion tick #5: 4195 — retried
- Solo results: Round completion remaining #5: 8405 — retried
- Solo results: Round completion visibility: visible #5: 1
- Solo results: Round completion browserNow #5: 78033 — retried
- Solo results: Round completion game seconds per real second #6: 1.0017147445260002 — retried
- Solo results: Round completion longest host frame gap ms #6: 19 — retried
- Solo results: Round completion long-task count #6: 0
- Solo results: Round completion frame gaps over 50 ms #6: -1
- Solo results: Round completion count source: longtask #6: 1
- Solo results: Round completion realSeconds #6: 5.057993499999997 — retried
- Solo results: Round completion tick #6: 4499 — retried
- Solo results: Round completion remaining #6: 8101 — retried
- Solo results: Round completion visibility: visible #6: 1
- Solo results: Round completion browserNow #6: 83093 — retried
- Solo results: Round completion game seconds per real second #7: 0.998031498535042
- Solo results: Round completion longest host frame gap ms #7: 18 — retried
- Solo results: Round completion long-task count #7: 0
- Solo results: Round completion frame gaps over 50 ms #7: -1
- Solo results: Round completion count source: longtask #7: 1
- Solo results: Round completion realSeconds #7: 5.043260999999998 — retried
- Solo results: Round completion tick #7: 4801 — retried
- Solo results: Round completion remaining #7: 7799 — retried
- Solo results: Round completion visibility: visible #7: 1
- Solo results: Round completion browserNow #7: 88134 — retried
- Solo results: Round completion game seconds per real second #8: 0.9974543504231548
- Solo results: Round completion longest host frame gap ms #8: 18 — retried
- Solo results: Round completion long-task count #8: 0
- Solo results: Round completion frame gaps over 50 ms #8: -1
- Solo results: Round completion count source: longtask #8: 1
- Solo results: Round completion realSeconds #8: 5.079597542000003 — retried
- Solo results: Round completion tick #8: 5105 — retried
- Solo results: Round completion remaining #8: 7495 — retried
- Solo results: Round completion visibility: visible #8: 1
- Solo results: Round completion browserNow #8: 93217 — retried
- Solo results: Round completion game seconds per real second #9: 1.0034300911315444 — retried
- Solo results: Round completion longest host frame gap ms #9: 19 — retried
- Solo results: Round completion long-task count #9: 0
- Solo results: Round completion frame gaps over 50 ms #9: -1
- Solo results: Round completion count source: longtask #9: 1
- Solo results: Round completion realSeconds #9: 5.132395416 — retried
- Solo results: Round completion tick #9: 5414 — retried
- Solo results: Round completion remaining #9: 7186 — retried
- Solo results: Round completion visibility: visible #9: 1
- Solo results: Round completion browserNow #9: 98347 — retried
- Solo results: Round completion game seconds per real second #10: 0.9954581239425315
- Solo results: Round completion longest host frame gap ms #10: 18 — retried
- Solo results: Round completion long-task count #10: 0
- Solo results: Round completion frame gaps over 50 ms #10: -1
- Solo results: Round completion count source: longtask #10: 1
- Solo results: Round completion realSeconds #10: 5.089783834000001 — retried
- Solo results: Round completion tick #10: 5718 — retried
- Solo results: Round completion remaining #10: 6882 — retried
- Solo results: Round completion visibility: visible #10: 1
- Solo results: Round completion browserNow #10: 103437 — retried
- Solo results: Round completion game seconds per real second #11: 1.004210274641419 — retried
- Solo results: Round completion longest host frame gap ms #11: 18 — retried
- Solo results: Round completion long-task count #11: 0
- Solo results: Round completion frame gaps over 50 ms #11: -1
- Solo results: Round completion count source: longtask #11: 1
- Solo results: Round completion realSeconds #11: 5.078617624999999 — retried
- Solo results: Round completion tick #11: 6024 — retried
- Solo results: Round completion remaining #11: 6576 — retried
- Solo results: Round completion visibility: visible #11: 1
- Solo results: Round completion browserNow #11: 108516 — retried
- Solo results: Round completion game seconds per real second #12: 0.997829753133526
- Solo results: Round completion longest host frame gap ms #12: 20 — retried
- Solo results: Round completion long-task count #12: 0
- Solo results: Round completion frame gaps over 50 ms #12: -1
- Solo results: Round completion count source: longtask #12: 1
- Solo results: Round completion realSeconds #12: 5.094389416000006 — retried
- Solo results: Round completion tick #12: 6329 — retried
- Solo results: Round completion remaining #12: 6271 — retried
- Solo results: Round completion visibility: visible #12: 1
- Solo results: Round completion browserNow #12: 113610 — retried
- Solo results: Round completion game seconds per real second #13: 1.000541878375109 — retried
- Solo results: Round completion longest host frame gap ms #13: 18 — retried
- Solo results: Round completion long-task count #13: 0
- Solo results: Round completion frame gaps over 50 ms #13: -1
- Solo results: Round completion count source: longtask #13: 1
- Solo results: Round completion realSeconds #13: 5.097237916999991 — retried
- Solo results: Round completion tick #13: 6635 — retried
- Solo results: Round completion remaining #13: 5965 — retried
- Solo results: Round completion visibility: visible #13: 1
- Solo results: Round completion browserNow #13: 118707 — retried
- Solo results: Round completion game seconds per real second #14: 1.0019811312383013 — retried
- Solo results: Round completion longest host frame gap ms #14: 18 — retried
- Solo results: Round completion long-task count #14: 0
- Solo results: Round completion frame gaps over 50 ms #14: -1
- Solo results: Round completion count source: longtask #14: 1
- Solo results: Round completion realSeconds #14: 5.089916207999995 — retried
- Solo results: Round completion tick #14: 6941 — retried
- Solo results: Round completion remaining #14: 5659 — retried
- Solo results: Round completion visibility: visible #14: 1
- Solo results: Round completion browserNow #14: 123797 — retried
- Solo results: Round completion game seconds per real second #15: 0.9998670831118668
- Solo results: Round completion longest host frame gap ms #15: 20 — retried
- Solo results: Round completion long-task count #15: 0
- Solo results: Round completion frame gaps over 50 ms #15: -1
- Solo results: Round completion count source: longtask #15: 1
- Solo results: Round completion realSeconds #15: 5.084009084000019 — retried
- Solo results: Round completion tick #15: 7246 — retried
- Solo results: Round completion remaining #15: 5354 — retried
- Solo results: Round completion visibility: visible #15: 1
- Solo results: Round completion browserNow #15: 128882 — retried
- Solo results: Round completion game seconds per real second #16: 0.9972222293063169
- Solo results: Round completion longest host frame gap ms #16: 22 — retried
- Solo results: Round completion long-task count #16: 0
- Solo results: Round completion frame gaps over 50 ms #16: -1
- Solo results: Round completion count source: longtask #16: 1
- Solo results: Round completion realSeconds #16: 5.097492999999988 — retried
- Solo results: Round completion tick #16: 7551 — retried
- Solo results: Round completion remaining #16: 5049 — retried
- Solo results: Round completion visibility: visible #16: 1
- Solo results: Round completion browserNow #16: 133978 — retried
- Solo results: Round completion game seconds per real second #17: 0.999203257188401
- Solo results: Round completion longest host frame gap ms #17: 18 — retried
- Solo results: Round completion long-task count #17: 0
- Solo results: Round completion frame gaps over 50 ms #17: -1
- Solo results: Round completion count source: longtask #17: 1
- Solo results: Round completion realSeconds #17: 5.137426540999994 — retried
- Solo results: Round completion tick #17: 7859 — retried
- Solo results: Round completion remaining #17: 4741 — retried
- Solo results: Round completion visibility: visible #17: 1
- Solo results: Round completion browserNow #17: 139128 — retried
- Solo results: Round completion game seconds per real second #18: 1.000504999991811 — retried
- Solo results: Round completion longest host frame gap ms #18: 21 — retried
- Solo results: Round completion long-task count #18: 0
- Solo results: Round completion frame gaps over 50 ms #18: -1
- Solo results: Round completion count source: longtask #18: 1
- Solo results: Round completion realSeconds #18: 5.230691833999997 — retried
- Solo results: Round completion tick #18: 8173 — retried
- Solo results: Round completion remaining #18: 4427 — retried
- Solo results: Round completion visibility: visible #18: 1
- Solo results: Round completion browserNow #18: 144350 — retried
- Solo results: Round completion game seconds per real second #19: 1.001314566791172 — retried
- Solo results: Round completion longest host frame gap ms #19: 21 — retried
- Solo results: Round completion long-task count #19: 0
- Solo results: Round completion frame gaps over 50 ms #19: -1
- Solo results: Round completion count source: longtask #19: 1
- Solo results: Round completion realSeconds #19: 5.126594083000003 — retried
- Solo results: Round completion tick #19: 8481 — retried
- Solo results: Round completion remaining #19: 4119 — retried
- Solo results: Round completion visibility: visible #19: 1
- Solo results: Round completion browserNow #19: 149473 — retried
- Solo results: Round completion game seconds per real second #20: 0.9984927129064745
- Solo results: Round completion longest host frame gap ms #20: 26 — retried
- Solo results: Round completion long-task count #20: 0
- Solo results: Round completion frame gaps over 50 ms #20: -1
- Solo results: Round completion count source: longtask #20: 1
- Solo results: Round completion realSeconds #20: 5.341384333000024 — retried
- Solo results: Round completion tick #20: 8801 — retried
- Solo results: Round completion remaining #20: 3799 — retried
- Solo results: Round completion visibility: visible #20: 1
- Solo results: Round completion browserNow #20: 154819 — retried
- Solo results: Round completion game seconds per real second #21: 1.0011602161649684 — retried
- Solo results: Round completion longest host frame gap ms #21: 22 — retried
- Solo results: Round completion long-task count #21: 0
- Solo results: Round completion frame gaps over 50 ms #21: -1
- Solo results: Round completion count source: longtask #21: 1
- Solo results: Round completion realSeconds #21: 5.127384458999994 — retried
- Solo results: Round completion tick #21: 9109 — retried
- Solo results: Round completion remaining #21: 3491 — retried
- Solo results: Round completion visibility: visible #21: 1
- Solo results: Round completion browserNow #21: 159942 — retried
- Solo results: Round completion game seconds per real second #22: 1.0025906202010004 — retried
- Solo results: Round completion longest host frame gap ms #22: 22 — retried
- Solo results: Round completion long-task count #22: 0
- Solo results: Round completion frame gaps over 50 ms #22: -1
- Solo results: Round completion count source: longtask #22: 1
- Solo results: Round completion realSeconds #22: 5.070198374999978 — retried
- Solo results: Round completion tick #22: 9414 — retried
- Solo results: Round completion remaining #22: 3186 — retried
- Solo results: Round completion visibility: visible #22: 1
- Solo results: Round completion browserNow #22: 165012 — retried
- Solo results: Round completion game seconds per real second #23: 1.0002608575683978 — retried
- Solo results: Round completion longest host frame gap ms #23: 21 — retried
- Solo results: Round completion long-task count #23: 0
- Solo results: Round completion frame gaps over 50 ms #23: -1
- Solo results: Round completion count source: longtask #23: 1
- Solo results: Round completion realSeconds #23: 5.065345333000005 — retried
- Solo results: Round completion tick #23: 9718 — retried
- Solo results: Round completion remaining #23: 2882 — retried
- Solo results: Round completion visibility: visible #23: 1
- Solo results: Round completion browserNow #23: 170078 — retried
- Solo results: Round completion game seconds per real second #24: 0.9989834267905885
- Solo results: Round completion longest host frame gap ms #24: 21 — retried
- Solo results: Round completion long-task count #24: 0
- Solo results: Round completion frame gaps over 50 ms #24: -1
- Solo results: Round completion count source: longtask #24: 1
- Solo results: Round completion realSeconds #24: 5.038455291999998 — retried
- Solo results: Round completion tick #24: 10020 — retried
- Solo results: Round completion remaining #24: 2580 — retried
- Solo results: Round completion visibility: visible #24: 1
- Solo results: Round completion browserNow #24: 175115 — retried
- Solo results: Round completion game seconds per real second #25: 1.0010964071286637 — retried
- Solo results: Round completion longest host frame gap ms #25: 22 — retried
- Solo results: Round completion long-task count #25: 0
- Solo results: Round completion frame gaps over 50 ms #25: -1
- Solo results: Round completion count source: longtask #25: 1
- Solo results: Round completion realSeconds #25: 5.044469208000024 — retried
- Solo results: Round completion tick #25: 10323 — retried
- Solo results: Round completion remaining #25: 2277 — retried
- Solo results: Round completion visibility: visible #25: 1
- Solo results: Round completion browserNow #25: 180160 — retried
- Solo results: Round completion game seconds per real second #26: 0.9990613951180514
- Solo results: Round completion longest host frame gap ms #26: 21 — retried
- Solo results: Round completion long-task count #26: 0
- Solo results: Round completion frame gaps over 50 ms #26: -1
- Solo results: Round completion count source: longtask #26: 1
- Solo results: Round completion realSeconds #26: 5.038062082999997 — retried
- Solo results: Round completion tick #26: 10625 — retried
- Solo results: Round completion remaining #26: 1975 — retried
- Solo results: Round completion visibility: visible #26: 1
- Solo results: Round completion browserNow #26: 185198 — retried
- Solo results: Round completion game seconds per real second #27: 0.9976703573337411
- Solo results: Round completion longest host frame gap ms #27: 22 — retried
- Solo results: Round completion long-task count #27: 0
- Solo results: Round completion frame gaps over 50 ms #27: -1
- Solo results: Round completion count source: longtask #27: 1
- Solo results: Round completion realSeconds #27: 5.061792166999978 — retried
- Solo results: Round completion tick #27: 10928 — retried
- Solo results: Round completion remaining #27: 1672 — retried
- Solo results: Round completion visibility: visible #27: 1
- Solo results: Round completion browserNow #27: 190260 — retried
- Solo results: Round completion game seconds per real second #28: 1.0043951486421538 — retried
- Solo results: Round completion longest host frame gap ms #28: 22 — retried
- Solo results: Round completion long-task count #28: 0
- Solo results: Round completion frame gaps over 50 ms #28: -1
- Solo results: Round completion count source: longtask #28: 1
- Solo results: Round completion realSeconds #28: 5.027901624999998 — retried
- Solo results: Round completion tick #28: 11231 — retried
- Solo results: Round completion remaining #28: 1369 — retried
- Solo results: Round completion visibility: visible #28: 1
- Solo results: Round completion browserNow #28: 195287 — retried
- Solo results: Round completion game seconds per real second #29: 0.9981672759357813
- Solo results: Round completion longest host frame gap ms #29: 21 — retried
- Solo results: Round completion long-task count #29: 0
- Solo results: Round completion frame gaps over 50 ms #29: -1
- Solo results: Round completion count source: longtask #29: 1
- Solo results: Round completion realSeconds #29: 5.059272250000009 — retried
- Solo results: Round completion tick #29: 11534 — retried
- Solo results: Round completion remaining #29: 1066 — retried
- Solo results: Round completion visibility: visible #29: 1
- Solo results: Round completion browserNow #29: 200347 — retried
- Solo results: Round completion game seconds per real second #30: 0.9984880085994267
- Solo results: Round completion longest host frame gap ms #30: 22 — retried
- Solo results: Round completion long-task count #30: 0
- Solo results: Round completion frame gaps over 50 ms #30: -1
- Solo results: Round completion count source: longtask #30: 1
- Solo results: Round completion realSeconds #30: 5.1077228330000075 — retried
- Solo results: Round completion tick #30: 11840 — retried
- Solo results: Round completion remaining #30: 760 — retried
- Solo results: Round completion visibility: visible #30: 1
- Solo results: Round completion browserNow #30: 205455 — retried
- Solo results: Round completion game seconds per real second #31: 1.0024057079017132 — retried
- Solo results: Round completion longest host frame gap ms #31: 22 — retried
- Solo results: Round completion long-task count #31: 0
- Solo results: Round completion frame gaps over 50 ms #31: -1
- Solo results: Round completion count source: longtask #31: 1
- Solo results: Round completion realSeconds #31: 5.071133666999987 — retried
- Solo results: Round completion tick #31: 12145 — retried
- Solo results: Round completion remaining #31: 455 — retried
- Solo results: Round completion visibility: visible #31: 1
- Solo results: Round completion browserNow #31: 210526 — retried
- Solo results: Round completion game seconds per real second #32: 0.997422761230234
- Solo results: Round completion longest host frame gap ms #32: 32 — retried
- Solo results: Round completion long-task count #32: 0
- Solo results: Round completion frame gaps over 50 ms #32: -1
- Solo results: Round completion count source: longtask #32: 1
- Solo results: Round completion realSeconds #32: 5.079758417000004 — retried
- Solo results: Round completion tick #32: 12449 — retried
- Solo results: Round completion remaining #32: 151 — retried
- Solo results: Round completion visibility: visible #32: 1
- Solo results: Round completion browserNow #32: 215606 — retried
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second: 0.9988734916326082
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds: 5.0890662089999825 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick: 699 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining: 11901 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow: 237185 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #2: 1.0004217371932203 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #2: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #2: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #2: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #2: 5.047871125000005 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #2: 1002 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #2: 11598 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #2: 242233 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #3: 1.0021326141540259 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #3: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #3: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #3: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #3: 5.055884415999986 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #3: 1306 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #3: 11294 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #3: 247289 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #4: 0.9970588002801113
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #4: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #4: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #4: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #4: 5.048181042000011 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #4: 1608 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #4: 10992 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #4: 252337 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #5: 0.999367255129361
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #5: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #5: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #5: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #5: 5.103229042000021 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #5: 1914 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #5: 10686 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #5: 257440 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #6: 0.9991437435122414
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #6: 22 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #6: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #6: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #6: 5.154413499999966 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #6: 2223 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #6: 10377 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #6: 262596 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #7: 0.9999754566284507
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #7: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #7: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #7: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #7: 5.116792249999999 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #7: 2530 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #7: 10070 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #7: 267712 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #8: 0.9998249490795541
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #8: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #8: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #8: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #8: 5.100892916000041 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #8: 2836 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #8: 9764 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #8: 272813 — retried

Soft check failures:
None

Independent step failures:
- Fatal / aborted: Error: Round completion state empty for 15 s; game seconds per real second=0.9998249490795541; last game seconds per real second=0.9998249490795541
    at waitForRoundEnd (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/round-end.ts:97:27)
    at async finish (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:235:3)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:291:5
    at async deadline (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/core.ts:235:16)
    at async Harness.step (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/harness.ts:194:26)
    at async oneLevel (file:///Users/randy/projects/personal/web-apps/kaki-arcade/uat/slices/T-17-one-level.mjs:272:3)
    at async work (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:121:7)
    at async Module.run (file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/runner.ts:131:5)
    at async file:///Users/randy/projects/personal/web-apps/kaki-arcade/tools/uat/run.mjs:36:8

Room creation failure diagnostics (console, pairing requests and WebSockets, including timing):
None

Expected errors (count):
None

## Real server

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![01-host-tv-solo-start.jpg](01-host-tv-solo-start.jpg) | | |
| ![02-phone1-phone-1-solo-start.jpg](02-phone1-phone-1-solo-start.jpg) | | |
| ![03-host-tv-plate-ready.jpg](03-host-tv-plate-ready.jpg) | | |
| ![04-phone1-phone-1-plate-ready.jpg](04-phone1-phone-1-plate-ready.jpg) | | |
| ![05-host-tv-timber-rice-hint-1080.jpg](05-host-tv-timber-rice-hint-1080.jpg) | | |
| ![06-host-tv-timber-rice-hint-720.jpg](06-host-tv-timber-rice-hint-720.jpg) | | |
| ![07-host-tv-rice-added.jpg](07-host-tv-rice-added.jpg) | | |
| ![08-phone1-phone-1-rice-added.jpg](08-phone1-phone-1-rice-added.jpg) | | |
| ![09-host-tv-chicken-added.jpg](09-host-tv-chicken-added.jpg) | | |
| ![10-phone1-phone-1-chicken-added.jpg](10-phone1-phone-1-chicken-added.jpg) | | |
| ![11-host-tv-cucumber-added.jpg](11-host-tv-cucumber-added.jpg) | | |
| ![12-phone1-phone-1-cucumber-added.jpg](12-phone1-phone-1-cucumber-added.jpg) | | |
| ![22-host-tv-served.jpg](22-host-tv-served.jpg) | | |
| ![23-phone1-phone-1-served.jpg](23-phone1-phone-1-served.jpg) | | |
| ![24-host-tv-solo-results.jpg](24-host-tv-solo-results.jpg) | | |
| ![25-phone1-phone-1-solo-results.jpg](25-phone1-phone-1-solo-results.jpg) | | |
| ![26-host-tv-three-cooks.jpg](26-host-tv-three-cooks.jpg) | | |
| ![27-phone1-phone-1-three-cooks.jpg](27-phone1-phone-1-three-cooks.jpg) | | |
| ![28-phone2-phone-2-three-cooks.jpg](28-phone2-phone-2-three-cooks.jpg) | | |
| ![29-phone3-phone-3-three-cooks.jpg](29-phone3-phone-3-three-cooks.jpg) | | |
| ![30-host-tv-fourth-watching.jpg](30-host-tv-fourth-watching.jpg) | | |
| ![31-phone4-phone-1-fourth-watching.jpg](31-phone4-phone-1-fourth-watching.jpg) | | |
| ![41-host-tv-eight-phones-five-watching.jpg](41-host-tv-eight-phones-five-watching.jpg) | | |
| ![42-phone1-phone-1-eight-phones-five-watching.jpg](42-phone1-phone-1-eight-phones-five-watching.jpg) | | |
| ![43-phone2-phone-2-eight-phones-five-watching.jpg](43-phone2-phone-2-eight-phones-five-watching.jpg) | | |
| ![44-phone3-phone-3-eight-phones-five-watching.jpg](44-phone3-phone-3-eight-phones-five-watching.jpg) | | |
| ![45-phone4-phone-4-eight-phones-five-watching.jpg](45-phone4-phone-4-eight-phones-five-watching.jpg) | | |
| ![46-phone5-phone-5-eight-phones-five-watching.jpg](46-phone5-phone-5-eight-phones-five-watching.jpg) | | |
| ![47-phone6-phone-6-eight-phones-five-watching.jpg](47-phone6-phone-6-eight-phones-five-watching.jpg) | | |
| ![48-phone7-phone-7-eight-phones-five-watching.jpg](48-phone7-phone-7-eight-phones-five-watching.jpg) | | |
| ![49-phone8-phone-8-eight-phones-five-watching.jpg](49-phone8-phone-8-eight-phones-five-watching.jpg) | | |
| ![50-host-failure.png](50-host-failure.png) | | |
| ![51-phone1-failure.png](51-phone1-failure.png) | | |
| ![54-phone4-failure.png](54-phone4-failure.png) | | |
| ![52-phone2-failure.png](52-phone2-failure.png) | | |
| ![53-phone3-failure.png](53-phone3-failure.png) | | |
| ![57-phone7-failure.png](57-phone7-failure.png) | | |
| ![56-phone6-failure.png](56-phone6-failure.png) | | |
| ![55-phone5-failure.png](55-phone5-failure.png) | | |
| ![58-phone8-failure.png](58-phone8-failure.png) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![21-strip-dish-served.jpg](21-strip-dish-served.jpg) | | |
| ![40-strip-cooks-moving.jpg](40-strip-cooks-moving.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
