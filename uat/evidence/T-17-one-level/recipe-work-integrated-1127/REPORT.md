# T-17-one-level UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-17-one-level --phones 8 --timeout-min 50 --max-mb 128 --out recipe-work-integrated-1127`
Commit: `f5697423249de4809f49ff6deb9d2f4a669a7b5a`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1436.1 | completed |
| TV expands game | 437.4 | completed |
| Focus ○ Start | 168.8 | completed |
| Focus ○ Start | 163.1 | completed |
| Start selected game | 166.9 | completed |
| Ready seat 1 with own Circle | 123.5 | completed |
| Solo level 1, tutorial skipped | 4713.0 | completed |
| Cook and serve chicken rice using the paired phone | 40906.5 | completed |
| Solo results | 169214.2 | completed |
| Create room through host page | 892.3 | completed |
| TV expands game | 651.4 | completed |
| Focus ○ Start | 211.7 | completed |
| Focus ○ Start | 198.6 | completed |
| Start selected game | 223.8 | completed |
| Ready seat 1 with own Circle | 134.9 | completed |
| Ready seat 2 with own Circle | 146.8 | completed |
| Ready seat 3 with own Circle | 145.9 | completed |
| Results play again | 273.6 | completed |
| Ready seat 1 with own Circle | 129.7 | completed |
| Ready seat 2 with own Circle | 66.5 | completed |
| Ready seat 3 with own Circle | 46.0 | completed |
| Ready seat 4 with own Circle | 130.4 | completed |
| Ready seat 5 with own Circle | 186.0 | completed |
| Ready seat 6 with own Circle | 171.0 | completed |
| Ready seat 7 with own Circle | 66.2 | completed |
| Ready seat 8 with own Circle | 198.0 | completed |
| New room: three cooks, fourth phone joins mid-round, eight phones connected | 222212.8 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Solo results: Round completion game seconds per real second: 0.9975335489174525
- Solo results: Round completion longest host frame gap ms: 19 — retried
- Solo results: Round completion long-task count: 0
- Solo results: Round completion frame gaps over 50 ms: -1
- Solo results: Round completion count source: longtask: 1
- Solo results: Round completion realSeconds: 5.062486375000001 — retried
- Solo results: Round completion tick: 2805 — retried
- Solo results: Round completion remaining: 9795 — retried
- Solo results: Round completion visibility: visible: 1
- Solo results: Round completion browserNow: 51334 — retried
- Solo results: Round completion game seconds per real second #2: 0.9991842881073155
- Solo results: Round completion longest host frame gap ms #2: 19 — retried
- Solo results: Round completion long-task count #2: 0
- Solo results: Round completion frame gaps over 50 ms #2: -1
- Solo results: Round completion count source: longtask #2: 1
- Solo results: Round completion realSeconds #2: 5.054122708000002 — retried
- Solo results: Round completion tick #2: 3108 — retried
- Solo results: Round completion remaining #2: 9492 — retried
- Solo results: Round completion visibility: visible #2: 1
- Solo results: Round completion browserNow #2: 56387 — retried
- Solo results: Round completion game seconds per real second #3: 1.0039608146852346 — retried
- Solo results: Round completion longest host frame gap ms #3: 25 — retried
- Solo results: Round completion long-task count #3: 0
- Solo results: Round completion frame gaps over 50 ms #3: -1
- Solo results: Round completion count source: longtask #3: 1
- Solo results: Round completion realSeconds #3: 5.063278624999999 — retried
- Solo results: Round completion tick #3: 3413 — retried
- Solo results: Round completion remaining #3: 9187 — retried
- Solo results: Round completion visibility: visible #3: 1
- Solo results: Round completion browserNow #3: 61451 — retried
- Solo results: Round completion game seconds per real second #4: 0.9986639736908842
- Solo results: Round completion longest host frame gap ms #4: 19 — retried
- Solo results: Round completion long-task count #4: 0
- Solo results: Round completion frame gaps over 50 ms #4: -1
- Solo results: Round completion count source: longtask #4: 1
- Solo results: Round completion realSeconds #4: 5.056755959000002 — retried
- Solo results: Round completion tick #4: 3716 — retried
- Solo results: Round completion remaining #4: 8884 — retried
- Solo results: Round completion visibility: visible #4: 1
- Solo results: Round completion browserNow #4: 66507 — retried
- Solo results: Round completion game seconds per real second #5: 0.9976370736749803
- Solo results: Round completion longest host frame gap ms #5: 19 — retried
- Solo results: Round completion long-task count #5: 0
- Solo results: Round completion frame gaps over 50 ms #5: -1
- Solo results: Round completion count source: longtask #5: 1
- Solo results: Round completion realSeconds #5: 5.061961041000003 — retried
- Solo results: Round completion tick #5: 4019 — retried
- Solo results: Round completion remaining #5: 8581 — retried
- Solo results: Round completion visibility: visible #5: 1
- Solo results: Round completion browserNow #5: 71570 — retried
- Solo results: Round completion game seconds per real second #6: 1.0018021894123226 — retried
- Solo results: Round completion longest host frame gap ms #6: 19 — retried
- Solo results: Round completion long-task count #6: 0
- Solo results: Round completion frame gaps over 50 ms #6: -1
- Solo results: Round completion count source: longtask #6: 1
- Solo results: Round completion realSeconds #6: 5.057551999999996 — retried
- Solo results: Round completion tick #6: 4323 — retried
- Solo results: Round completion remaining #6: 8277 — retried
- Solo results: Round completion visibility: visible #6: 1
- Solo results: Round completion browserNow #6: 76627 — retried
- Solo results: Round completion game seconds per real second #7: 0.9986514825390914
- Solo results: Round completion longest host frame gap ms #7: 19 — retried
- Solo results: Round completion long-task count #7: 0
- Solo results: Round completion frame gaps over 50 ms #7: -1
- Solo results: Round completion count source: longtask #7: 1
- Solo results: Round completion realSeconds #7: 5.056819208999994 — retried
- Solo results: Round completion tick #7: 4626 — retried
- Solo results: Round completion remaining #7: 7974 — retried
- Solo results: Round completion visibility: visible #7: 1
- Solo results: Round completion browserNow #7: 81684 — retried
- Solo results: Round completion game seconds per real second #8: 1.0005064528002445 — retried
- Solo results: Round completion longest host frame gap ms #8: 19 — retried
- Solo results: Round completion long-task count #8: 0
- Solo results: Round completion frame gaps over 50 ms #8: -1
- Solo results: Round completion count source: longtask #8: 1
- Solo results: Round completion realSeconds #8: 5.0474437080000065 — retried
- Solo results: Round completion tick #8: 4929 — retried
- Solo results: Round completion remaining #8: 7671 — retried
- Solo results: Round completion visibility: visible #8: 1
- Solo results: Round completion browserNow #8: 86731 — retried
- Solo results: Round completion game seconds per real second #9: 1.0023111348836091 — retried
- Solo results: Round completion longest host frame gap ms #9: 19 — retried
- Solo results: Round completion long-task count #9: 0
- Solo results: Round completion frame gaps over 50 ms #9: -1
- Solo results: Round completion count source: longtask #9: 1
- Solo results: Round completion realSeconds #9: 5.054983917000005 — retried
- Solo results: Round completion tick #9: 5233 — retried
- Solo results: Round completion remaining #9: 7367 — retried
- Solo results: Round completion visibility: visible #9: 1
- Solo results: Round completion browserNow #9: 91786 — retried
- Solo results: Round completion game seconds per real second #10: 0.9972347635771611
- Solo results: Round completion longest host frame gap ms #10: 19 — retried
- Solo results: Round completion long-task count #10: 0
- Solo results: Round completion frame gaps over 50 ms #10: -1
- Solo results: Round completion count source: longtask #10: 1
- Solo results: Round completion realSeconds #10: 5.064003165999995 — retried
- Solo results: Round completion tick #10: 5536 — retried
- Solo results: Round completion remaining #10: 7064 — retried
- Solo results: Round completion visibility: visible #10: 1
- Solo results: Round completion browserNow #10: 96850 — retried
- Solo results: Round completion game seconds per real second #11: 1.0030731818267515 — retried
- Solo results: Round completion longest host frame gap ms #11: 19 — retried
- Solo results: Round completion long-task count #11: 0
- Solo results: Round completion frame gaps over 50 ms #11: -1
- Solo results: Round completion count source: longtask #11: 1
- Solo results: Round completion realSeconds #11: 5.0511435840000045 — retried
- Solo results: Round completion tick #11: 5840 — retried
- Solo results: Round completion remaining #11: 6760 — retried
- Solo results: Round completion visibility: visible #11: 1
- Solo results: Round completion browserNow #11: 101901 — retried
- Solo results: Round completion game seconds per real second #12: 0.9988813517851457
- Solo results: Round completion longest host frame gap ms #12: 20 — retried
- Solo results: Round completion long-task count #12: 0
- Solo results: Round completion frame gaps over 50 ms #12: -1
- Solo results: Round completion count source: longtask #12: 1
- Solo results: Round completion realSeconds #12: 5.055655499999993 — retried
- Solo results: Round completion tick #12: 6143 — retried
- Solo results: Round completion remaining #12: 6457 — retried
- Solo results: Round completion visibility: visible #12: 1
- Solo results: Round completion browserNow #12: 106957 — retried
- Solo results: Round completion game seconds per real second #13: 0.9973489855679455
- Solo results: Round completion longest host frame gap ms #13: 19 — retried
- Solo results: Round completion long-task count #13: 0
- Solo results: Round completion frame gaps over 50 ms #13: -1
- Solo results: Round completion count source: longtask #13: 1
- Solo results: Round completion realSeconds #13: 5.063423208000008 — retried
- Solo results: Round completion tick #13: 6446 — retried
- Solo results: Round completion remaining #13: 6154 — retried
- Solo results: Round completion visibility: visible #13: 1
- Solo results: Round completion browserNow #13: 112020 — retried
- Solo results: Round completion game seconds per real second #14: 1.001880173219933 — retried
- Solo results: Round completion longest host frame gap ms #14: 19 — retried
- Solo results: Round completion long-task count #14: 0
- Solo results: Round completion frame gaps over 50 ms #14: -1
- Solo results: Round completion count source: longtask #14: 1
- Solo results: Round completion realSeconds #14: 5.057158332999999 — retried
- Solo results: Round completion tick #14: 6750 — retried
- Solo results: Round completion remaining #14: 5850 — retried
- Solo results: Round completion visibility: visible #14: 1
- Solo results: Round completion browserNow #14: 117077 — retried
- Solo results: Round completion game seconds per real second #15: 1.0017360101531896 — retried
- Solo results: Round completion longest host frame gap ms #15: 20 — retried
- Solo results: Round completion long-task count #15: 0
- Solo results: Round completion frame gaps over 50 ms #15: -1
- Solo results: Round completion count source: longtask #15: 1
- Solo results: Round completion realSeconds #15: 5.05788612499999 — retried
- Solo results: Round completion tick #15: 7054 — retried
- Solo results: Round completion remaining #15: 5546 — retried
- Solo results: Round completion visibility: visible #15: 1
- Solo results: Round completion browserNow #15: 122135 — retried
- Solo results: Round completion game seconds per real second #16: 0.9974054330639011
- Solo results: Round completion longest host frame gap ms #16: 19 — retried
- Solo results: Round completion long-task count #16: 0
- Solo results: Round completion frame gaps over 50 ms #16: -1
- Solo results: Round completion count source: longtask #16: 1
- Solo results: Round completion realSeconds #16: 5.046426625000008 — retried
- Solo results: Round completion tick #16: 7356 — retried
- Solo results: Round completion remaining #16: 5244 — retried
- Solo results: Round completion visibility: visible #16: 1
- Solo results: Round completion browserNow #16: 127182 — retried
- Solo results: Round completion game seconds per real second #17: 1.0040733031780522 — retried
- Solo results: Round completion longest host frame gap ms #17: 19 — retried
- Solo results: Round completion long-task count #17: 0
- Solo results: Round completion frame gaps over 50 ms #17: -1
- Solo results: Round completion count source: longtask #17: 1
- Solo results: Round completion realSeconds #17: 5.062711374999984 — retried
- Solo results: Round completion tick #17: 7661 — retried
- Solo results: Round completion remaining #17: 4939 — retried
- Solo results: Round completion visibility: visible #17: 1
- Solo results: Round completion browserNow #17: 132246 — retried
- Solo results: Round completion game seconds per real second #18: 0.9971814730825631
- Solo results: Round completion longest host frame gap ms #18: 20 — retried
- Solo results: Round completion long-task count #18: 0
- Solo results: Round completion frame gaps over 50 ms #18: -1
- Solo results: Round completion count source: longtask #18: 1
- Solo results: Round completion realSeconds #18: 5.064273792000022 — retried
- Solo results: Round completion tick #18: 7964 — retried
- Solo results: Round completion remaining #18: 4636 — retried
- Solo results: Round completion visibility: visible #18: 1
- Solo results: Round completion browserNow #18: 137308 — retried
- Solo results: Round completion game seconds per real second #19: 0.9986530338701399
- Solo results: Round completion longest host frame gap ms #19: 20 — retried
- Solo results: Round completion long-task count #19: 0
- Solo results: Round completion frame gaps over 50 ms #19: -1
- Solo results: Round completion count source: longtask #19: 1
- Solo results: Round completion realSeconds #19: 5.073500499999994 — retried
- Solo results: Round completion tick #19: 8268 — retried
- Solo results: Round completion remaining #19: 4332 — retried
- Solo results: Round completion visibility: visible #19: 1
- Solo results: Round completion browserNow #19: 142382 — retried
- Solo results: Round completion game seconds per real second #20: 1.001419396699826 — retried
- Solo results: Round completion longest host frame gap ms #20: 19 — retried
- Solo results: Round completion long-task count #20: 0
- Solo results: Round completion frame gaps over 50 ms #20: -1
- Solo results: Round completion count source: longtask #20: 1
- Solo results: Round completion realSeconds #20: 5.059485249999998 — retried
- Solo results: Round completion tick #20: 8572 — retried
- Solo results: Round completion remaining #20: 4028 — retried
- Solo results: Round completion visibility: visible #20: 1
- Solo results: Round completion browserNow #20: 147442 — retried
- Solo results: Round completion game seconds per real second #21: 0.9988116621712695
- Solo results: Round completion longest host frame gap ms #21: 19 — retried
- Solo results: Round completion long-task count #21: 0
- Solo results: Round completion frame gaps over 50 ms #21: -1
- Solo results: Round completion count source: longtask #21: 1
- Solo results: Round completion realSeconds #21: 5.039321750000003 — retried
- Solo results: Round completion tick #21: 8874 — retried
- Solo results: Round completion remaining #21: 3726 — retried
- Solo results: Round completion visibility: visible #21: 1
- Solo results: Round completion browserNow #21: 152481 — retried
- Solo results: Round completion game seconds per real second #22: 0.9994587420297353
- Solo results: Round completion longest host frame gap ms #22: 20 — retried
- Solo results: Round completion long-task count #22: 0
- Solo results: Round completion frame gaps over 50 ms #22: -1
- Solo results: Round completion count source: longtask #22: 1
- Solo results: Round completion realSeconds #22: 5.052734832999995 — retried
- Solo results: Round completion tick #22: 9177 — retried
- Solo results: Round completion remaining #22: 3423 — retried
- Solo results: Round completion visibility: visible #22: 1
- Solo results: Round completion browserNow #22: 157534 — retried
- Solo results: Round completion game seconds per real second #23: 1.001026233461583 — retried
- Solo results: Round completion longest host frame gap ms #23: 19 — retried
- Solo results: Round completion long-task count #23: 0
- Solo results: Round completion frame gaps over 50 ms #23: -1
- Solo results: Round completion count source: longtask #23: 1
- Solo results: Round completion realSeconds #23: 5.044822833999992 — retried
- Solo results: Round completion tick #23: 9480 — retried
- Solo results: Round completion remaining #23: 3120 — retried
- Solo results: Round completion visibility: visible #23: 1
- Solo results: Round completion browserNow #23: 162579 — retried
- Solo results: Round completion game seconds per real second #24: 1.0015092234017602 — retried
- Solo results: Round completion longest host frame gap ms #24: 19 — retried
- Solo results: Round completion long-task count #24: 0
- Solo results: Round completion frame gaps over 50 ms #24: -1
- Solo results: Round completion count source: longtask #24: 1
- Solo results: Round completion realSeconds #24: 5.059031458000012 — retried
- Solo results: Round completion tick #24: 9784 — retried
- Solo results: Round completion remaining #24: 2816 — retried
- Solo results: Round completion visibility: visible #24: 1
- Solo results: Round completion browserNow #24: 167637 — retried
- Solo results: Round completion game seconds per real second #25: 0.9992671351007619
- Solo results: Round completion longest host frame gap ms #25: 20 — retried
- Solo results: Round completion long-task count #25: 0
- Solo results: Round completion frame gaps over 50 ms #25: -1
- Solo results: Round completion count source: longtask #25: 1
- Solo results: Round completion realSeconds #25: 5.037024791999982 — retried
- Solo results: Round completion tick #25: 10086 — retried
- Solo results: Round completion remaining #25: 2514 — retried
- Solo results: Round completion visibility: visible #25: 1
- Solo results: Round completion browserNow #25: 172674 — retried
- Solo results: Round completion game seconds per real second #26: 0.9982409298794289
- Solo results: Round completion longest host frame gap ms #26: 19 — retried
- Solo results: Round completion long-task count #26: 0
- Solo results: Round completion frame gaps over 50 ms #26: -1
- Solo results: Round completion count source: longtask #26: 1
- Solo results: Round completion realSeconds #26: 5.058898958000006 — retried
- Solo results: Round completion tick #26: 10389 — retried
- Solo results: Round completion remaining #26: 2211 — retried
- Solo results: Round completion visibility: visible #26: 1
- Solo results: Round completion browserNow #26: 177734 — retried
- Solo results: Round completion game seconds per real second #27: 0.9994164381689958
- Solo results: Round completion longest host frame gap ms #27: 19 — retried
- Solo results: Round completion long-task count #27: 0
- Solo results: Round completion frame gaps over 50 ms #27: -1
- Solo results: Round completion count source: longtask #27: 1
- Solo results: Round completion realSeconds #27: 5.05294870800001 — retried
- Solo results: Round completion tick #27: 10692 — retried
- Solo results: Round completion remaining #27: 1908 — retried
- Solo results: Round completion visibility: visible #27: 1
- Solo results: Round completion browserNow #27: 182787 — retried
- Solo results: Round completion game seconds per real second #28: 1.0018462228495875 — retried
- Solo results: Round completion longest host frame gap ms #28: 19 — retried
- Solo results: Round completion long-task count #28: 0
- Solo results: Round completion frame gaps over 50 ms #28: -1
- Solo results: Round completion count source: longtask #28: 1
- Solo results: Round completion realSeconds #28: 5.057329709000013 — retried
- Solo results: Round completion tick #28: 10996 — retried
- Solo results: Round completion remaining #28: 1604 — retried
- Solo results: Round completion visibility: visible #28: 1
- Solo results: Round completion browserNow #28: 187844 — retried
- Solo results: Round completion game seconds per real second #29: 0.9996895354280909
- Solo results: Round completion longest host frame gap ms #29: 20 — retried
- Solo results: Round completion long-task count #29: 0
- Solo results: Round completion frame gaps over 50 ms #29: -1
- Solo results: Round completion count source: longtask #29: 1
- Solo results: Round completion realSeconds #29: 5.051568332999974 — retried
- Solo results: Round completion tick #29: 11299 — retried
- Solo results: Round completion remaining #29: 1301 — retried
- Solo results: Round completion visibility: visible #29: 1
- Solo results: Round completion browserNow #29: 192895 — retried
- Solo results: Round completion game seconds per real second #30: 0.9987939316049653
- Solo results: Round completion longest host frame gap ms #30: 18 — retried
- Solo results: Round completion long-task count #30: 0
- Solo results: Round completion frame gaps over 50 ms #30: -1
- Solo results: Round completion count source: longtask #30: 1
- Solo results: Round completion realSeconds #30: 5.056097999999998 — retried
- Solo results: Round completion tick #30: 11602 — retried
- Solo results: Round completion remaining #30: 998 — retried
- Solo results: Round completion visibility: visible #30: 1
- Solo results: Round completion browserNow #30: 197951 — retried
- Solo results: Round completion game seconds per real second #31: 1.0021428113306128 — retried
- Solo results: Round completion longest host frame gap ms #31: 21 — retried
- Solo results: Round completion long-task count #31: 0
- Solo results: Round completion frame gaps over 50 ms #31: -1
- Solo results: Round completion count source: longtask #31: 1
- Solo results: Round completion realSeconds #31: 5.072464000000007 — retried
- Solo results: Round completion tick #31: 11907 — retried
- Solo results: Round completion remaining #31: 693 — retried
- Solo results: Round completion visibility: visible #31: 1
- Solo results: Round completion browserNow #31: 203024 — retried
- Solo results: Round completion game seconds per real second #32: 1.0005289594521571 — retried
- Solo results: Round completion longest host frame gap ms #32: 19 — retried
- Solo results: Round completion long-task count #32: 0
- Solo results: Round completion frame gaps over 50 ms #32: -1
- Solo results: Round completion count source: longtask #32: 1
- Solo results: Round completion realSeconds #32: 5.047330167000007 — retried
- Solo results: Round completion tick #32: 12210 — retried
- Solo results: Round completion remaining #32: 390 — retried
- Solo results: Round completion visibility: visible #32: 1
- Solo results: Round completion browserNow #32: 208071 — retried
- Solo results: Round completion game seconds per real second #33: 0.9983675701744914
- Solo results: Round completion longest host frame gap ms #33: 31 — retried
- Solo results: Round completion long-task count #33: 0
- Solo results: Round completion frame gaps over 50 ms #33: -1
- Solo results: Round completion count source: longtask #33: 1
- Solo results: Round completion realSeconds #33: 5.058257249999995 — retried
- Solo results: Round completion tick #33: 12513 — retried
- Solo results: Round completion remaining #33: 87 — retried
- Solo results: Round completion visibility: visible #33: 1
- Solo results: Round completion browserNow #33: 213129 — retried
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
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second: 0.9977701231343982
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds: 5.077989958999999 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick: 577 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining: 12023 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow: 230878 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #2: 0.9966456788434411
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #2: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #2: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #2: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #2: 5.066996332999988 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #2: 880 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #2: 11720 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #2: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #2: 235945 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #3: 1.0025166618842798 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #3: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #3: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #3: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #3: 5.070572416999989 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #3: 1185 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #3: 11415 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #3: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #3: 241017 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #4: 1.0016980506850257 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #4: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #4: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #4: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #4: 5.074716208000027 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #4: 1490 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #4: 11110 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #4: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #4: 246090 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #5: 0.996972362741587
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #5: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #5: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #5: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #5: 5.065335999999981 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #5: 1793 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #5: 10807 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #5: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #5: 251156 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #6: 0.9992918210910252
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #6: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #6: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #6: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #6: 5.120292749999993 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #6: 2100 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #6: 10500 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #6: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #6: 256277 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #7: 1.0033482840482442 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #7: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #7: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #7: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #7: 5.116202833000018 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #7: 2408 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #7: 10192 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #7: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #7: 261392 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #8: 0.9980303968932248
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #8: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #8: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #8: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #8: 5.059966124999977 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #8: 2711 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #8: 9889 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #8: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #8: 266452 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #9: 1.0000513804615898 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #9: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #9: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #9: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #9: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #9: 5.049740542000043 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #9: 3014 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #9: 9586 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #9: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #9: 271502 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #10: 0.9997709970146393
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #10: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #10: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #10: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #10: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #10: 5.117838667000004 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #10: 3321 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #10: 9279 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #10: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #10: 276624 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #11: 1.0017325882386376 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #11: 22 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #11: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #11: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #11: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #11: 5.091179082999996 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #11: 3627 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #11: 8973 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #11: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #11: 281711 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #12: 0.9984718684629033
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #12: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #12: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #12: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #12: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #12: 5.057728874999972 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #12: 3930 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #12: 8670 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #12: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #12: 286769 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #13: 0.9984466107853917
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #13: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #13: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #13: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #13: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #13: 5.074549417000031 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #13: 4234 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #13: 8366 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #13: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #13: 291843 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #14: 1.0017450528918244 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #14: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #14: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #14: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #14: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #14: 5.124390999999945 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #14: 4542 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #14: 8058 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #14: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #14: 296968 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #15: 1.0010021509732356 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #15: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #15: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #15: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #15: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #15: 5.078244166000048 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #15: 4847 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #15: 7753 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #15: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #15: 302046 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #16: 0.9970137638571313
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #16: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #16: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #16: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #16: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #16: 5.098558833999967 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #16: 5152 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #16: 7448 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #16: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #16: 307144 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #17: 1.0003547010623512 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #17: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #17: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #17: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #17: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #17: 5.098191665999999 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #17: 5458 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #17: 7142 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #17: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #17: 312243 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #18: 1.0043187345974942 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #18: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #18: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #18: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #18: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #18: 5.078069167000009 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #18: 5764 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #18: 6836 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #18: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #18: 317321 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #19: 0.9975492059007838
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #19: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #19: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #19: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #19: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #19: 5.062406917000015 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #19: 6067 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #19: 6533 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #19: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #19: 322383 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #20: 1.0024073222666976 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #20: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #20: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #20: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #20: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #20: 5.071125499999965 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #20: 6372 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #20: 6228 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #20: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #20: 327454 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #21: 0.9990090076302207
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #21: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #21: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #21: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #21: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #21: 5.088375875000027 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #21: 6677 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #21: 5923 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #21: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #21: 332543 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #22: 1.0000794225574474 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #22: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #22: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #22: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #22: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #22: 5.06626429099997 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #22: 6981 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #22: 5619 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #22: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #22: 337609 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #23: 0.9963110185755996
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #23: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #23: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #23: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #23: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #23: 5.068698334000016 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #23: 7284 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #23: 5316 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #23: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #23: 342677 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #24: 1.003326413588434 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #24: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #24: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #24: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #24: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #24: 5.066480125000002 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #24: 7589 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #24: 5011 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #24: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #24: 347744 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #25: 0.9988291849148101
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #25: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #25: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #25: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #25: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #25: 5.072605749999988 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #25: 7893 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #25: 4707 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #25: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #25: 352817 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #26: 0.9974387479098851
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #26: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #26: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #26: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #26: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #26: 5.079677000000025 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #26: 8197 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #26: 4403 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #26: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #26: 357898 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #27: 1.0039503051539362 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #27: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #27: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #27: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #27: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #27: 5.046730541000026 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #27: 8501 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #27: 4099 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #27: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #27: 362943 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #28: 1.0005725068528768 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #28: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #28: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #28: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #28: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #28: 5.063767624999978 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #28: 8805 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #28: 3795 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #28: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #28: 368007 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #29: 0.9944067664510927
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #29: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #29: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #29: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #29: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #29: 5.061644291999983 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #29: 9107 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #29: 3493 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #29: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #29: 373069 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #30: 1.003685401162194 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #30: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #30: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #30: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #30: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #30: 5.0646680000000055 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #30: 9412 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #30: 3188 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #30: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #30: 378133 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #31: 0.9999518526472227
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #31: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #31: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #31: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #31: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #31: 5.066910625000019 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #31: 9716 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #31: 2884 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #31: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #31: 383200 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #32: 1.00211181054285 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #32: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #32: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #32: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #32: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #32: 5.055989375000005 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #32: 10020 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #32: 2580 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #32: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #32: 388256 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #33: 0.9991381200567795
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #33: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #33: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #33: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #33: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #33: 5.071037291999964 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #33: 10324 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #33: 2276 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #33: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #33: 393327 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #34: 0.9971865718821367
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #34: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #34: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #34: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #34: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #34: 5.047534207999997 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #34: 10626 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #34: 1974 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #34: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #34: 398375 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #35: 0.9995854104426337
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #35: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #35: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #35: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #35: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #35: 5.068768125000003 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #35: 10930 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #35: 1670 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #35: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #35: 403443 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #36: 1.0009909320491661 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #36: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #36: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #36: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #36: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #36: 5.111601416999998 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #36: 11237 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #36: 1363 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #36: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #36: 408556 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #37: 1.000140568937168 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #37: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #37: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #37: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #37: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #37: 5.082618875000044 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #37: 11542 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #37: 1058 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #37: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #37: 413638 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #38: 0.9986172765451685
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #38: 21 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #38: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #38: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #38: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #38: 5.073682165999955 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #38: 11846 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #38: 754 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #38: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #38: 418712 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #39: 1.0043774087480324 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #39: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #39: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #39: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #39: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #39: 5.094366542000032 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #39: 12153 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #39: 447 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #39: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #39: 423806 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion game seconds per real second #40: 0.9976999148652577
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion longest host frame gap ms #40: 20 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion long-task count #40: 0
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion frame gaps over 50 ms #40: -1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion count source: longtask #40: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion realSeconds #40: 5.061642208000005 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion tick #40: 12456 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion remaining #40: 144 — retried
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion visibility: visible #40: 1
- New room: three cooks, fourth phone joins mid-round, eight phones connected: Round completion browserNow #40: 428867 — retried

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
