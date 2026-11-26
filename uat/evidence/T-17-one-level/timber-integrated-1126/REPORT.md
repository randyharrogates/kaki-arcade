# T-17-one-level UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-17-one-level --phones 8 --timeout-min 30 --max-mb 64 --out timber-integrated-1126`
Commit: `2277d7c82ef6b8006dcb4bc9eafce1dea03a9069`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1190.5 | completed |
| TV expands game | 424.3 | completed |
| Focus ○ Start | 171.1 | completed |
| Focus ○ Start | 163.7 | completed |
| Start selected game | 164.9 | completed |
| Ready seat 1 with own Circle | 122.5 | completed |
| Solo level 1, tutorial skipped | 4722.4 | completed |
| Cook and serve chicken rice using the paired phone | 41327.1 | completed |
| Solo results | 169181.4 | completed |
| Create room through host page | 862.1 | completed |
| TV expands game | 583.2 | completed |
| Focus ○ Start | 196.6 | completed |
| Focus ○ Start | 211.2 | completed |
| Start selected game | 234.5 | completed |
| Ready seat 1 with own Circle | 123.6 | completed |
| Ready seat 2 with own Circle | 131.1 | completed |
| Ready seat 3 with own Circle | 117.5 | completed |
| Results play again | 225.2 | completed |
| Ready seat 1 with own Circle | 114.2 | completed |
| Ready seat 2 with own Circle | 115.3 | completed |
| Ready seat 3 with own Circle | 118.1 | completed |
| Ready seat 4 with own Circle | 131.1 | completed |
| Ready seat 5 with own Circle | 115.5 | completed |
| Ready seat 6 with own Circle | 133.4 | completed |
| Ready seat 7 with own Circle | 126.9 | completed |
| Ready seat 8 with own Circle | 127.9 | completed |
| New room: three cooks, fourth phone joins mid-round, eight phones connected | 221453.2 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Solo results: Round completion game seconds per real second: 0.998587879873416
- Solo results: Round completion longest host frame gap ms: 19 — retried
- Solo results: Round completion long-task count: 0
- Solo results: Round completion frame gaps over 50 ms: -1
- Solo results: Round completion count source: longtask: 1
- Solo results: Round completion realSeconds: 5.057141291 — retried
- Solo results: Round completion tick: 2831 — retried
- Solo results: Round completion remaining: 9769 — retried
- Solo results: Round completion visibility: visible: 1
- Solo results: Round completion browserNow: 51745 — retried
- Solo results: Round completion game seconds per real second #2: 0.9997675540436839
- Solo results: Round completion longest host frame gap ms #2: 23 — retried
- Solo results: Round completion long-task count #2: 0
- Solo results: Round completion frame gaps over 50 ms #2: -1
- Solo results: Round completion count source: longtask #2: 1
- Solo results: Round completion realSeconds #2: 5.051174125000005 — retried
- Solo results: Round completion tick #2: 3134 — retried
- Solo results: Round completion remaining #2: 9466 — retried
- Solo results: Round completion visibility: visible #2: 1
- Solo results: Round completion browserNow #2: 56795 — retried
- Solo results: Round completion game seconds per real second #3: 1.0002991569928936 — retried
- Solo results: Round completion longest host frame gap ms #3: 19 — retried
- Solo results: Round completion long-task count #3: 0
- Solo results: Round completion frame gaps over 50 ms #3: -1
- Solo results: Round completion count source: longtask #3: 1
- Solo results: Round completion realSeconds #3: 5.048489709000001 — retried
- Solo results: Round completion tick #3: 3437 — retried
- Solo results: Round completion remaining #3: 9163 — retried
- Solo results: Round completion visibility: visible #3: 1
- Solo results: Round completion browserNow #3: 61844 — retried
- Solo results: Round completion game seconds per real second #4: 1.0004557257492486 — retried
- Solo results: Round completion longest host frame gap ms #4: 18 — retried
- Solo results: Round completion long-task count #4: 0
- Solo results: Round completion frame gaps over 50 ms #4: -1
- Solo results: Round completion count source: longtask #4: 1
- Solo results: Round completion realSeconds #4: 5.064358707999999 — retried
- Solo results: Round completion tick #4: 3741 — retried
- Solo results: Round completion remaining #4: 8859 — retried
- Solo results: Round completion visibility: visible #4: 1
- Solo results: Round completion browserNow #4: 66909 — retried
- Solo results: Round completion game seconds per real second #5: 0.9981088391076387
- Solo results: Round completion longest host frame gap ms #5: 18 — retried
- Solo results: Round completion long-task count #5: 0
- Solo results: Round completion frame gaps over 50 ms #5: -1
- Solo results: Round completion count source: longtask #5: 1
- Solo results: Round completion realSeconds #5: 5.059568457999994 — retried
- Solo results: Round completion tick #5: 4044 — retried
- Solo results: Round completion remaining #5: 8556 — retried
- Solo results: Round completion visibility: visible #5: 1
- Solo results: Round completion browserNow #5: 71968 — retried
- Solo results: Round completion game seconds per real second #6: 1.0009695739657187 — retried
- Solo results: Round completion longest host frame gap ms #6: 19 — retried
- Solo results: Round completion long-task count #6: 0
- Solo results: Round completion frame gaps over 50 ms #6: -1
- Solo results: Round completion count source: longtask #6: 1
- Solo results: Round completion realSeconds #6: 5.061758916999999 — retried
- Solo results: Round completion tick #6: 4348 — retried
- Solo results: Round completion remaining #6: 8252 — retried
- Solo results: Round completion visibility: visible #6: 1
- Solo results: Round completion browserNow #6: 77030 — retried
- Solo results: Round completion game seconds per real second #7: 1.000736978380712 — retried
- Solo results: Round completion longest host frame gap ms #7: 19 — retried
- Solo results: Round completion long-task count #7: 0
- Solo results: Round completion frame gaps over 50 ms #7: -1
- Solo results: Round completion count source: longtask #7: 1
- Solo results: Round completion realSeconds #7: 5.046281000000002 — retried
- Solo results: Round completion tick #7: 4651 — retried
- Solo results: Round completion remaining #7: 7949 — retried
- Solo results: Round completion visibility: visible #7: 1
- Solo results: Round completion browserNow #7: 82076 — retried
- Solo results: Round completion game seconds per real second #8: 1.001346761986315 — retried
- Solo results: Round completion longest host frame gap ms #8: 19 — retried
- Solo results: Round completion long-task count #8: 0
- Solo results: Round completion frame gaps over 50 ms #8: -1
- Solo results: Round completion count source: longtask #8: 1
- Solo results: Round completion realSeconds #8: 5.059852249999996 — retried
- Solo results: Round completion tick #8: 4955 — retried
- Solo results: Round completion remaining #8: 7645 — retried
- Solo results: Round completion visibility: visible #8: 1
- Solo results: Round completion browserNow #8: 87136 — retried
- Solo results: Round completion game seconds per real second #9: 0.999102110494454
- Solo results: Round completion longest host frame gap ms #9: 20 — retried
- Solo results: Round completion long-task count #9: 0
- Solo results: Round completion frame gaps over 50 ms #9: -1
- Solo results: Round completion count source: longtask #9: 1
- Solo results: Round completion realSeconds #9: 5.054538417000003 — retried
- Solo results: Round completion tick #9: 5258 — retried
- Solo results: Round completion remaining #9: 7342 — retried
- Solo results: Round completion visibility: visible #9: 1
- Solo results: Round completion browserNow #9: 92191 — retried
- Solo results: Round completion game seconds per real second #10: 0.9984240799193601
- Solo results: Round completion longest host frame gap ms #10: 19 — retried
- Solo results: Round completion long-task count #10: 0
- Solo results: Round completion frame gaps over 50 ms #10: -1
- Solo results: Round completion count source: longtask #10: 1
- Solo results: Round completion realSeconds #10: 5.057970958000006 — retried
- Solo results: Round completion tick #10: 5561 — retried
- Solo results: Round completion remaining #10: 7039 — retried
- Solo results: Round completion visibility: visible #10: 1
- Solo results: Round completion browserNow #10: 97248 — retried
- Solo results: Round completion game seconds per real second #11: 1.0024411337671881 — retried
- Solo results: Round completion longest host frame gap ms #11: 18 — retried
- Solo results: Round completion long-task count #11: 0
- Solo results: Round completion frame gaps over 50 ms #11: -1
- Solo results: Round completion count source: longtask #11: 1
- Solo results: Round completion realSeconds #11: 5.054328374999997 — retried
- Solo results: Round completion tick #11: 5865 — retried
- Solo results: Round completion remaining #11: 6735 — retried
- Solo results: Round completion visibility: visible #11: 1
- Solo results: Round completion browserNow #11: 102303 — retried
- Solo results: Round completion game seconds per real second #12: 0.9989940163884479
- Solo results: Round completion longest host frame gap ms #12: 19 — retried
- Solo results: Round completion long-task count #12: 0
- Solo results: Round completion frame gaps over 50 ms #12: -1
- Solo results: Round completion count source: longtask #12: 1
- Solo results: Round completion realSeconds #12: 5.055085332999996 — retried
- Solo results: Round completion tick #12: 6168 — retried
- Solo results: Round completion remaining #12: 6432 — retried
- Solo results: Round completion visibility: visible #12: 1
- Solo results: Round completion browserNow #12: 107358 — retried
- Solo results: Round completion game seconds per real second #13: 0.9986880107059349
- Solo results: Round completion longest host frame gap ms #13: 18 — retried
- Solo results: Round completion long-task count #13: 0
- Solo results: Round completion frame gaps over 50 ms #13: -1
- Solo results: Round completion count source: longtask #13: 1
- Solo results: Round completion realSeconds #13: 5.056634250000003 — retried
- Solo results: Round completion tick #13: 6471 — retried
- Solo results: Round completion remaining #13: 6129 — retried
- Solo results: Round completion visibility: visible #13: 1
- Solo results: Round completion browserNow #13: 112415 — retried
- Solo results: Round completion game seconds per real second #14: 1.0001624685699653 — retried
- Solo results: Round completion longest host frame gap ms #14: 18 — retried
- Solo results: Round completion long-task count #14: 0
- Solo results: Round completion frame gaps over 50 ms #14: -1
- Solo results: Round completion count source: longtask #14: 1
- Solo results: Round completion realSeconds #14: 5.049179667000004 — retried
- Solo results: Round completion tick #14: 6774 — retried
- Solo results: Round completion remaining #14: 5826 — retried
- Solo results: Round completion visibility: visible #14: 1
- Solo results: Round completion browserNow #14: 117464 — retried
- Solo results: Round completion game seconds per real second #15: 0.9990531004388892
- Solo results: Round completion longest host frame gap ms #15: 19 — retried
- Solo results: Round completion long-task count #15: 0
- Solo results: Round completion frame gaps over 50 ms #15: -1
- Solo results: Round completion count source: longtask #15: 1
- Solo results: Round completion realSeconds #15: 5.054786374999996 — retried
- Solo results: Round completion tick #15: 7077 — retried
- Solo results: Round completion remaining #15: 5523 — retried
- Solo results: Round completion visibility: visible #15: 1
- Solo results: Round completion browserNow #15: 122518 — retried
- Solo results: Round completion game seconds per real second #16: 1.0021210270629637 — retried
- Solo results: Round completion longest host frame gap ms #16: 18 — retried
- Solo results: Round completion long-task count #16: 0
- Solo results: Round completion frame gaps over 50 ms #16: -1
- Solo results: Round completion count source: longtask #16: 1
- Solo results: Round completion realSeconds #16: 5.055942874999993 — retried
- Solo results: Round completion tick #16: 7381 — retried
- Solo results: Round completion remaining #16: 5219 — retried
- Solo results: Round completion visibility: visible #16: 1
- Solo results: Round completion browserNow #16: 127574 — retried
- Solo results: Round completion game seconds per real second #17: 0.9989685566569987
- Solo results: Round completion longest host frame gap ms #17: 19 — retried
- Solo results: Round completion long-task count #17: 0
- Solo results: Round completion frame gaps over 50 ms #17: -1
- Solo results: Round completion count source: longtask #17: 1
- Solo results: Round completion realSeconds #17: 5.055214166999998 — retried
- Solo results: Round completion tick #17: 7684 — retried
- Solo results: Round completion remaining #17: 4916 — retried
- Solo results: Round completion visibility: visible #17: 1
- Solo results: Round completion browserNow #17: 132629 — retried
- Solo results: Round completion game seconds per real second #18: 1.000019655057366 — retried
- Solo results: Round completion longest host frame gap ms #18: 19 — retried
- Solo results: Round completion long-task count #18: 0
- Solo results: Round completion frame gaps over 50 ms #18: -1
- Solo results: Round completion count source: longtask #18: 1
- Solo results: Round completion realSeconds #18: 5.066567083000002 — retried
- Solo results: Round completion tick #18: 7988 — retried
- Solo results: Round completion remaining #18: 4612 — retried
- Solo results: Round completion visibility: visible #18: 1
- Solo results: Round completion browserNow #18: 137696 — retried
- Solo results: Round completion game seconds per real second #19: 0.9996226754968289
- Solo results: Round completion longest host frame gap ms #19: 19 — retried
- Solo results: Round completion long-task count #19: 0
- Solo results: Round completion frame gaps over 50 ms #19: -1
- Solo results: Round completion count source: longtask #19: 1
- Solo results: Round completion realSeconds #19: 5.051906208 — retried
- Solo results: Round completion tick #19: 8291 — retried
- Solo results: Round completion remaining #19: 4309 — retried
- Solo results: Round completion visibility: visible #19: 1
- Solo results: Round completion browserNow #19: 142748 — retried
- Solo results: Round completion game seconds per real second #20: 1.001720174181115 — retried
- Solo results: Round completion longest host frame gap ms #20: 18 — retried
- Solo results: Round completion long-task count #20: 0
- Solo results: Round completion frame gaps over 50 ms #20: -1
- Solo results: Round completion count source: longtask #20: 1
- Solo results: Round completion realSeconds #20: 5.0579660840000145 — retried
- Solo results: Round completion tick #20: 8595 — retried
- Solo results: Round completion remaining #20: 4005 — retried
- Solo results: Round completion visibility: visible #20: 1
- Solo results: Round completion browserNow #20: 147806 — retried
- Solo results: Round completion game seconds per real second #21: 0.9993019151875877
- Solo results: Round completion longest host frame gap ms #21: 21 — retried
- Solo results: Round completion long-task count #21: 0
- Solo results: Round completion frame gaps over 50 ms #21: -1
- Solo results: Round completion count source: longtask #21: 1
- Solo results: Round completion realSeconds #21: 5.0535277910000005 — retried
- Solo results: Round completion tick #21: 8898 — retried
- Solo results: Round completion remaining #21: 3702 — retried
- Solo results: Round completion visibility: visible #21: 1
- Solo results: Round completion browserNow #21: 152859 — retried
- Solo results: Round completion game seconds per real second #22: 1.0016669268499816 — retried
- Solo results: Round completion longest host frame gap ms #22: 18 — retried
- Solo results: Round completion long-task count #22: 0
- Solo results: Round completion frame gaps over 50 ms #22: -1
- Solo results: Round completion count source: longtask #22: 1
- Solo results: Round completion realSeconds #22: 5.058234958999994 — retried
- Solo results: Round completion tick #22: 9202 — retried
- Solo results: Round completion remaining #22: 3398 — retried
- Solo results: Round completion visibility: visible #22: 1
- Solo results: Round completion browserNow #22: 157918 — retried
- Solo results: Round completion game seconds per real second #23: 0.9969250128302745
- Solo results: Round completion longest host frame gap ms #23: 19 — retried
- Solo results: Round completion long-task count #23: 0
- Solo results: Round completion frame gaps over 50 ms #23: -1
- Solo results: Round completion count source: longtask #23: 1
- Solo results: Round completion realSeconds #23: 5.065576582999987 — retried
- Solo results: Round completion tick #23: 9505 — retried
- Solo results: Round completion remaining #23: 3095 — retried
- Solo results: Round completion visibility: visible #23: 1
- Solo results: Round completion browserNow #23: 162984 — retried
- Solo results: Round completion game seconds per real second #24: 0.9999262635953492
- Solo results: Round completion longest host frame gap ms #24: 19 — retried
- Solo results: Round completion long-task count #24: 0
- Solo results: Round completion frame gaps over 50 ms #24: -1
- Solo results: Round completion count source: longtask #24: 1
- Solo results: Round completion realSeconds #24: 5.067040292000019 — retried
- Solo results: Round completion tick #24: 9809 — retried
- Solo results: Round completion remaining #24: 2791 — retried
- Solo results: Round completion visibility: visible #24: 1
- Solo results: Round completion browserNow #24: 168050 — retried
- Solo results: Round completion game seconds per real second #25: 1.0028273795629488 — retried
- Solo results: Round completion longest host frame gap ms #25: 19 — retried
- Solo results: Round completion long-task count #25: 0
- Solo results: Round completion frame gaps over 50 ms #25: -1
- Solo results: Round completion count source: longtask #25: 1
- Solo results: Round completion realSeconds #25: 5.052381666000001 — retried
- Solo results: Round completion tick #25: 10113 — retried
- Solo results: Round completion remaining #25: 2487 — retried
- Solo results: Round completion visibility: visible #25: 1
- Solo results: Round completion browserNow #25: 173103 — retried
- Solo results: Round completion game seconds per real second #26: 0.9985199987986785
- Solo results: Round completion longest host frame gap ms #26: 19 — retried
- Solo results: Round completion long-task count #26: 0
- Solo results: Round completion frame gaps over 50 ms #26: -1
- Solo results: Round completion count source: longtask #26: 1
- Solo results: Round completion realSeconds #26: 5.057485083999985 — retried
- Solo results: Round completion tick #26: 10416 — retried
- Solo results: Round completion remaining #26: 2184 — retried
- Solo results: Round completion visibility: visible #26: 1
- Solo results: Round completion browserNow #26: 178160 — retried
- Solo results: Round completion game seconds per real second #27: 0.9999672701801846
- Solo results: Round completion longest host frame gap ms #27: 18 — retried
- Solo results: Round completion long-task count #27: 0
- Solo results: Round completion frame gaps over 50 ms #27: -1
- Solo results: Round completion count source: longtask #27: 1
- Solo results: Round completion realSeconds #27: 5.050165291000012 — retried
- Solo results: Round completion tick #27: 10719 — retried
- Solo results: Round completion remaining #27: 1881 — retried
- Solo results: Round completion visibility: visible #27: 1
- Solo results: Round completion browserNow #27: 183211 — retried
- Solo results: Round completion game seconds per real second #28: 1.000823829820073 — retried
- Solo results: Round completion longest host frame gap ms #28: 19 — retried
- Solo results: Round completion long-task count #28: 0
- Solo results: Round completion frame gaps over 50 ms #28: -1
- Solo results: Round completion count source: longtask #28: 1
- Solo results: Round completion realSeconds #28: 5.045843083999992 — retried
- Solo results: Round completion tick #28: 11022 — retried
- Solo results: Round completion remaining #28: 1578 — retried
- Solo results: Round completion visibility: visible #28: 1
- Solo results: Round completion browserNow #28: 188257 — retried
- Solo results: Round completion game seconds per real second #29: 0.9995215161850717
- Solo results: Round completion longest host frame gap ms #29: 19 — retried
- Solo results: Round completion long-task count #29: 0
- Solo results: Round completion frame gaps over 50 ms #29: -1
- Solo results: Round completion count source: longtask #29: 1
- Solo results: Round completion realSeconds #29: 5.05241750000001 — retried
- Solo results: Round completion tick #29: 11325 — retried
- Solo results: Round completion remaining #29: 1275 — retried
- Solo results: Round completion visibility: visible #29: 1
- Solo results: Round completion browserNow #29: 193309 — retried
- Solo results: Round completion game seconds per real second #30: 0.998355548212392
- Solo results: Round completion longest host frame gap ms #30: 22 — retried
- Solo results: Round completion long-task count #30: 0
- Solo results: Round completion frame gaps over 50 ms #30: -1
- Solo results: Round completion count source: longtask #30: 1
- Solo results: Round completion realSeconds #30: 5.041624041000003 — retried
- Solo results: Round completion tick #30: 11627 — retried
- Solo results: Round completion remaining #30: 973 — retried
- Solo results: Round completion visibility: visible #30: 1
- Solo results: Round completion browserNow #30: 198350 — retried
- Solo results: Round completion game seconds per real second #31: 1.0025307552648728 — retried
- Solo results: Round completion longest host frame gap ms #31: 18 — retried
- Solo results: Round completion long-task count #31: 0
- Solo results: Round completion frame gaps over 50 ms #31: -1
- Solo results: Round completion count source: longtask #31: 1
- Solo results: Round completion realSeconds #31: 5.053876541999983 — retried
- Solo results: Round completion tick #31: 11931 — retried
- Solo results: Round completion remaining #31: 669 — retried
- Solo results: Round completion visibility: visible #31: 1
- Solo results: Round completion browserNow #31: 203405 — retried
- Solo results: Round completion game seconds per real second #32: 0.9965064611771327
- Solo results: Round completion longest host frame gap ms #32: 19 — retried
- Solo results: Round completion long-task count #32: 0
- Solo results: Round completion frame gaps over 50 ms #32: -1
- Solo results: Round completion count source: longtask #32: 1
- Solo results: Round completion realSeconds #32: 5.050979125000013 — retried
- Solo results: Round completion tick #32: 12233 — retried
- Solo results: Round completion remaining #32: 367 — retried
- Solo results: Round completion visibility: visible #32: 1
- Solo results: Round completion browserNow #32: 208455 — retried
- Solo results: Round completion game seconds per real second #33: 1.0033877455707791 — retried
- Solo results: Round completion longest host frame gap ms #33: 30 — retried
- Solo results: Round completion long-task count #33: 0
- Solo results: Round completion frame gaps over 50 ms #33: -1
- Solo results: Round completion count source: longtask #33: 1
- Solo results: Round completion realSeconds #33: 5.049560041999998 — retried
- Solo results: Round completion tick #33: 12537 — retried
- Solo results: Round completion remaining #33: 63 — retried
- Solo results: Round completion visibility: visible #33: 1
- Solo results: Round completion browserNow #33: 213505 — retried
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Results play again: Results play again presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Ready seat 4 with own Circle: seat 4 Circle presses: 1
- Ready seat 5 with own Circle: seat 5 Circle presses: 1
- Ready seat 6 with own Circle: seat 6 Circle presses: 1
- Ready seat 7 with own Circle: seat 7 Circle presses: 1
- Ready seat 8 with own Circle: seat 8 Circle presses: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second: 0.9959035058543191
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds: 5.054037167000002 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick: 570 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining: 12030 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow: 230884 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #2: 1.0022668208683452 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #2: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #2: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #2: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #2: 5.055207416999997 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #2: 874 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #2: 11726 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #2: 235939 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #3: 1.0015446098629261 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #3: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #3: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #3: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #3: 5.0422117499999874 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #3: 1177 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #3: 11423 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #3: 240981 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #4: 0.99958109139954
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #4: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #4: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #4: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #4: 5.052116375000012 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #4: 1480 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #4: 11120 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #4: 246033 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #5: 0.9980224006289873
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #5: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #5: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #5: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #5: 5.060006666000001 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #5: 1783 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #5: 10817 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #5: 251094 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #6: 0.9999501262498937
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #6: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #6: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #6: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #6: 5.050251874999987 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #6: 2086 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #6: 10514 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #6: 256143 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #7: 1.0014571200437707 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #7: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #7: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #7: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #7: 5.059294667000039 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #7: 2390 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #7: 10210 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #7: 261203 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #8: 1.0002251908975464 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #8: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #8: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #8: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #8: 5.048863041999983 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #8: 2693 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #8: 9907 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #8: 266252 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #9: 0.998293831826586
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #9: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #9: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #9: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #9: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #9: 5.058630874999974 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #9: 2996 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #9: 9604 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #9: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #9: 271310 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #10: 0.9996437738729639
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #10: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #10: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #10: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #10: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #10: 5.051799583000014 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #10: 3299 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #10: 9301 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #10: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #10: 276362 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #11: 1.002378737067422 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #11: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #11: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #11: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #11: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #11: 5.054642999999982 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #11: 3603 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #11: 8997 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #11: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #11: 281417 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #12: 0.9972790245019871
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #12: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #12: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #12: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #12: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #12: 5.063778417000023 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #12: 3906 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #12: 8694 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #12: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #12: 286481 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #13: 1.0016483459283023 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #13: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #13: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #13: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #13: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #13: 5.058328791000007 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #13: 4210 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #13: 8390 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #13: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #13: 291539 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #14: 0.9992078474091496
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #14: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #14: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #14: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #14: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #14: 5.054003541999962 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #14: 4513 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #14: 8087 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #14: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #14: 296593 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #15: 0.9998480593270952
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #15: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #15: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #15: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #15: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #15: 5.050767417000024 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #15: 4816 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #15: 7784 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #15: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #15: 301643 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #16: 1.0014595862343814 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #16: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #16: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #16: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #16: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #16: 5.059282208000019 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #16: 5120 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #16: 7480 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #16: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #16: 306703 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #17: 0.9978209057523568
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #17: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #17: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #17: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #17: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #17: 5.061028457999986 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #17: 5423 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #17: 7177 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #17: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #17: 311764 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #18: 1.0044772431105116 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #18: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #18: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #18: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #18: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #18: 5.060675458999991 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #18: 5728 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #18: 6872 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #18: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #18: 316825 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #19: 0.9954951866318386
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #19: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #19: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #19: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #19: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #19: 5.056110166000027 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #19: 6030 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #19: 6570 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #19: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #19: 321881 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #20: 1.0025544525492838 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #20: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #20: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #20: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #20: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #20: 5.053757083999982 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #20: 6334 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #20: 6266 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #20: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #20: 326934 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #21: 1.0010187589187303 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #21: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #21: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #21: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #21: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #21: 5.061510208000022 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #21: 6638 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #21: 5962 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #21: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #21: 331996 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #22: 0.9982357008273627
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #22: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #22: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #22: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #22: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #22: 5.058925457999983 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #22: 6941 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #22: 5659 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #22: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #22: 337055 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #23: 0.999136950053066
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #23: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #23: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #23: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #23: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #23: 5.054362167000014 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #23: 7244 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #23: 5356 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #23: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #23: 342109 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #24: 1.0031154381712726 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #24: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #24: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #24: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #24: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #24: 5.067545707999962 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #24: 7549 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #24: 5051 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #24: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #24: 347177 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #25: 0.9991957957798052
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #25: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #25: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #25: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #25: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #25: 5.054064500000036 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #25: 7852 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #25: 4748 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #25: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #25: 352231 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #26: 0.9961571346817483
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #26: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #26: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #26: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #26: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #26: 5.069481333999953 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #26: 8155 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #26: 4445 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #26: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #26: 357301 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #27: 1.0036260696925114 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #27: 18 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #27: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #27: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #27: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #27: 5.048360958000004 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #27: 8459 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #27: 4141 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #27: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #27: 362349 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #28: 0.9994317917570281
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #28: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #28: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #28: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #28: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #28: 5.052871083000035 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #28: 8762 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #28: 3838 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #28: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #28: 367402 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #29: 0.9965212581288766
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #29: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #29: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #29: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #29: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #29: 5.050904125000001 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #29: 9064 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #29: 3536 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #29: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #29: 372452 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #30: 1.002006699700261 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #30: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #30: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #30: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #30: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #30: 5.056519749999977 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #30: 9368 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #30: 3232 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #30: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #30: 377509 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #31: 0.9999664284538214
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #31: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #31: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #31: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #31: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #31: 5.050169541999988 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #31: 9671 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #31: 2929 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #31: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #31: 382559 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #32: 0.9989846705554976
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #32: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #32: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #32: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #32: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #32: 5.055132625000027 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #32: 9974 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #32: 2626 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #32: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #32: 387614 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #33: 1.0029402728862218 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #33: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #33: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #33: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #33: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #33: 5.051812957999995 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #33: 10278 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #33: 2322 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #33: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #33: 392666 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #34: 0.9990881917569938
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #34: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #34: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #34: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #34: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #34: 5.054608834000013 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #34: 10581 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #34: 2019 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #34: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #34: 397721 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #35: 1.0012828195043881 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #35: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #35: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #35: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #35: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #35: 5.060175374999992 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #35: 10885 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #35: 1715 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #35: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #35: 402781 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #36: 0.9984639719227959
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #36: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #36: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #36: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #36: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #36: 5.057768875000009 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #36: 11188 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #36: 1412 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #36: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #36: 407839 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #37: 0.9990410114329508
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #37: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #37: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #37: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #37: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #37: 5.054847540999996 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #37: 11491 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #37: 1109 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #37: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #37: 412894 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #38: 1.0009453005782123 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #38: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #38: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #38: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #38: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #38: 5.061881667000009 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #38: 11795 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #38: 805 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #38: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #38: 417956 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #39: 1.000454001469352 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #39: 19 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #39: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #39: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #39: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #39: 5.047708332999958 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #39: 12098 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #39: 502 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #39: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #39: 423003 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #40: 0.9986802999492612
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #40: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #40: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #40: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #40: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #40: 5.0566732920000215 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #40: 12401 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #40: 199 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #40: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #40: 428060 — retried

Soft check failures:
None

Independent step failures:
None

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
| ![59-host-tv-play-again-eight-cooks.jpg](59-host-tv-play-again-eight-cooks.jpg) | | |
| ![60-phone1-phone-1-play-again-eight-cooks.jpg](60-phone1-phone-1-play-again-eight-cooks.jpg) | | |
| ![61-phone2-phone-2-play-again-eight-cooks.jpg](61-phone2-phone-2-play-again-eight-cooks.jpg) | | |
| ![62-phone3-phone-3-play-again-eight-cooks.jpg](62-phone3-phone-3-play-again-eight-cooks.jpg) | | |
| ![63-phone4-phone-4-play-again-eight-cooks.jpg](63-phone4-phone-4-play-again-eight-cooks.jpg) | | |
| ![64-phone5-phone-5-play-again-eight-cooks.jpg](64-phone5-phone-5-play-again-eight-cooks.jpg) | | |
| ![65-phone6-phone-6-play-again-eight-cooks.jpg](65-phone6-phone-6-play-again-eight-cooks.jpg) | | |
| ![66-phone7-phone-7-play-again-eight-cooks.jpg](66-phone7-phone-7-play-again-eight-cooks.jpg) | | |
| ![67-phone8-phone-8-play-again-eight-cooks.jpg](67-phone8-phone-8-play-again-eight-cooks.jpg) | | |

## Strips

| Screenshot | What it shows | Looked at by |
|---|---|---|
| ![21-strip-dish-served.jpg](21-strip-dish-served.jpg) | | |
| ![40-strip-cooks-moving.jpg](40-strip-cooks-moving.jpg) | | |
| ![58-strip-eight-cooks-moving.jpg](58-strip-eight-cooks-moving.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |

## Visual review · 27 November

T-17 completed all 27 steps and produced 43 stills and frame strips. The paired browser cook collected rice, chicken and cucumber, served chicken rice for 106 points, and reached Results. Five phones that joined during the next round watched until replay. All eight cooks moved after replay. Codex inspected the captures, including the first-shift rice hint at 1080p and 720p. Physical TV readability remains open.
