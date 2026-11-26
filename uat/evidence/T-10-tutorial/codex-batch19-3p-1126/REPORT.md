# T-10-tutorial UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Visual review complete. All 32 captures were inspected. Nine tutorial stages lead to a served Satay dish, followed by the first real kitchen. Replay skips the completed tutorial, and the leader can skip it in a fresh room. All three phones exchanged actual inputs and received ten Wok Kaki layouts and three empty private views each.

Command: `node tools/uat/run.mjs T-10-tutorial --phones 3 --timeout-min 30 --max-mb 48 --out codex-batch19-3p-1126`
Commit: `73a8ec0b1f960707d5a4db62949c40432166e11b`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1322.0 | completed |
| TV expands game | 449.8 | completed |
| Focus ○ Start | 164.9 | completed |
| Start selected game | 169.0 | completed |
| Ready seat 1 with own Circle | 123.6 | completed |
| Ready seat 2 with own Circle | 122.6 | completed |
| Ready seat 3 with own Circle | 125.5 | completed |
| Start and capture the first lesson | 5421.3 | completed |
| Pick satay, chop and grill through paired controls | 15934.7 | completed |
| Chop cucumber and set out a plate | 17298.8 | completed |
| Combine cooked satay and chopped cucumber, then serve | 16871.2 | completed |
| NET-001 phones receive Wok Kaki controls during the first dish | 13.2 | completed |
| Results play again | 361.7 | completed |
| Ready seat 1 with own Circle | 119.2 | completed |
| Ready seat 2 with own Circle | 119.8 | completed |
| Ready seat 3 with own Circle | 126.9 | completed |
| After a completed real round the same room has no tutorial | 212594.5 | completed |
| Create room through host page | 862.9 | completed |
| TV expands game | 206.2 | completed |
| Focus ○ Start | 201.0 | completed |
| Start selected game | 233.4 | completed |
| Ready seat 1 with own Circle | 118.6 | completed |
| Ready seat 2 with own Circle | 23.3 | completed |
| Ready seat 3 with own Circle | 128.2 | completed |
| New room with reduced motion and leader skip at step two | 7736.6 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- Pick satay, chop and grill through paired controls: seat-1 counter square-up pushes: 1
- Pick satay, chop and grill through paired controls: seat-1 pick satay cross presses: 1
- Pick satay, chop and grill through paired controls: seat-1 counter square-up pushes #2: 1
- Pick satay, chop and grill through paired controls: seat-1 place satay cross presses: 1
- Pick satay, chop and grill through paired controls: seat-1 chop holds: 1
- Pick satay, chop and grill through paired controls: seat-1 take chopped satay cross presses: 1
- Pick satay, chop and grill through paired controls: seat-1 counter square-up pushes #3: 1
- Pick satay, chop and grill through paired controls: seat-1 place at Grill cross presses: 1
- Chop cucumber and set out a plate: seat-1 counter square-up pushes: 1
- Chop cucumber and set out a plate: seat-1 pick cucumber cross presses: 1
- Chop cucumber and set out a plate: seat-1 counter square-up pushes #2: 1
- Chop cucumber and set out a plate: seat-1 place cucumber cross presses: 1
- Chop cucumber and set out a plate: seat-1 chop holds: 1
- Chop cucumber and set out a plate: seat-1 counter square-up pushes #3: 1
- Chop cucumber and set out a plate: seat-1 take plate cross presses: 1
- Chop cucumber and set out a plate: seat-1 counter square-up pushes #4: 1
- Chop cucumber and set out a plate: seat-1 set plate cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 counter square-up pushes: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 take satay cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 counter square-up pushes #2: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 add satay cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 counter square-up pushes #3: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 take cucumber cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 counter square-up pushes #4: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 add cucumber cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 take complete dish cross presses: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 counter square-up pushes #5: 1
- Combine cooked satay and chopped cucumber, then serve: seat-1 serve satay cross presses: 1
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 input messages: 2300 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 control messages: 42 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 empty private views: 3 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 input messages: 80 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 control messages: 37 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 empty private views: 3 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 input messages: 314 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 control messages: 34 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 empty private views: 3 — retried
- Results play again: Results play again presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- After a completed real round the same room has no tutorial: Round completion game seconds per real second: 1.003932965059162 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds: 5.063419083 — retried
- After a completed real round the same room has no tutorial: Round completion tick: 343 — retried
- After a completed real round the same room has no tutorial: Round completion remaining: 12257 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible: 1
- After a completed real round the same room has no tutorial: Round completion browserNow: 62008 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #2: 0.9968125352012799
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #2: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #2: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #2: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #2: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #2: 5.0494282079999975 — retried
- After a completed real round the same room has no tutorial: Round completion tick #2: 645 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #2: 11955 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #2: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #2: 67058 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #3: 0.9982741470840797
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #3: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #3: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #3: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #3: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #3: 5.0587306250000115 — retried
- After a completed real round the same room has no tutorial: Round completion tick #3: 948 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #3: 11652 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #3: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #3: 72117 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #4: 1.0028248507461686 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #4: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #4: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #4: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #4: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #4: 5.069014124999987 — retried
- After a completed real round the same room has no tutorial: Round completion tick #4: 1253 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #4: 11347 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #4: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #4: 77186 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #5: 0.9985375435506606
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #5: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #5: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #5: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #5: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #5: 5.090778375000009 — retried
- After a completed real round the same room has no tutorial: Round completion tick #5: 1558 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #5: 11042 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #5: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #5: 82276 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #6: 1.0012621748270776 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #6: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #6: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #6: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #6: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #6: 5.060279708999995 — retried
- After a completed real round the same room has no tutorial: Round completion tick #6: 1862 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #6: 10738 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #6: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #6: 87336 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #7: 1.0006683165460708 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #7: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #7: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #7: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #7: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #7: 5.063282791000005 — retried
- After a completed real round the same room has no tutorial: Round completion tick #7: 2166 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #7: 10434 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #7: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #7: 92399 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #8: 0.9999348396408878
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #8: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #8: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #8: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #8: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #8: 5.0669968339999905 — retried
- After a completed real round the same room has no tutorial: Round completion tick #8: 2470 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #8: 10130 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #8: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #8: 97466 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #9: 0.9994728850361946
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #9: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #9: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #9: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #9: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #9: 5.069338791000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #9: 2774 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #9: 9826 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #9: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #9: 102535 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #10: 0.999436992008045
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #10: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #10: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #10: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #10: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #10: 5.052844792000004 — retried
- After a completed real round the same room has no tutorial: Round completion tick #10: 3077 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #10: 9523 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #10: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #10: 107589 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #11: 1.000061689660643 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #11: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #11: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #11: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #11: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #11: 5.066354124999998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #11: 3381 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #11: 9219 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #11: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #11: 112655 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #12: 0.9979433609316133
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #12: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #12: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #12: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #12: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #12: 5.043706417000008 — retried
- After a completed real round the same room has no tutorial: Round completion tick #12: 3683 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #12: 8917 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #12: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #12: 117699 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #13: 1.0038227711737229 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #13: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #13: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #13: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #13: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #13: 5.063974915999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #13: 3988 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #13: 8612 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #13: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #13: 122762 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #14: 0.9971929760006955
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #14: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #14: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #14: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #14: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #14: 5.04750179200001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #14: 4290 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #14: 8310 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #14: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #14: 127810 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #15: 1.0044533215139009 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #15: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #15: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #15: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #15: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #15: 5.044203207999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #15: 4594 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #15: 8006 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #15: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #15: 132854 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #16: 0.9959678635473911
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #16: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #16: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #16: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #16: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #16: 5.053710584000015 — retried
- After a completed real round the same room has no tutorial: Round completion tick #16: 4896 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #16: 7704 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #16: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #16: 137908 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #17: 0.9979915913279807
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #17: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #17: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #17: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #17: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #17: 5.06016287499998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #17: 5199 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #17: 7401 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #17: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #17: 142968 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #18: 1.0050165400597078 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #18: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #18: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #18: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #18: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #18: 5.057959875000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #18: 5504 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #18: 7096 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #18: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #18: 148026 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #19: 0.9970825514437306
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #19: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #19: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #19: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #19: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #19: 5.048060790999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #19: 5806 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #19: 6794 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #19: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #19: 153074 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #20: 0.9992009194364267
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #20: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #20: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #20: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #20: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #20: 5.054038584000024 — retried
- After a completed real round the same room has no tutorial: Round completion tick #20: 6109 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #20: 6491 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #20: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #20: 158128 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #21: 1.0030172011181169 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #21: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #21: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #21: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #21: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #21: 5.051425499999983 — retried
- After a completed real round the same room has no tutorial: Round completion tick #21: 6413 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #21: 6187 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #21: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #21: 163180 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #22: 0.998128599596752
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #22: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #22: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #22: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #22: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #22: 5.059468290999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #22: 6716 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #22: 5884 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #22: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #22: 168239 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #23: 0.9994653602499901
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #23: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #23: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #23: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #23: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #23: 5.052701375000004 — retried
- After a completed real round the same room has no tutorial: Round completion tick #23: 7019 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #23: 5581 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #23: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #23: 173292 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #24: 1.0008478233929716 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #24: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #24: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #24: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #24: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #24: 5.062374666999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #24: 7323 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #24: 5277 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #24: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #24: 178354 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #25: 0.9982227928015351
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #25: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #25: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #25: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #25: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #25: 5.058990875000018 — retried
- After a completed real round the same room has no tutorial: Round completion tick #25: 7626 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #25: 4974 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #25: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #25: 183413 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #26: 1.0015699444146813 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #26: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #26: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #26: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #26: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #26: 5.058724749999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #26: 7930 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #26: 4670 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #26: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #26: 188472 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #27: 1.0020838647117873 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #27: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #27: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #27: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #27: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #27: 5.0561303750000075 — retried
- After a completed real round the same room has no tutorial: Round completion tick #27: 8234 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #27: 4366 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #27: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #27: 193528 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #28: 0.9965699842428714
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #28: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #28: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #28: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #28: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #28: 5.050657166999998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #28: 8536 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #28: 4064 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #28: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #28: 198579 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #29: 1.0038181660329613 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #29: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #29: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #29: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #29: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #29: 5.047394874999998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #29: 8840 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #29: 3760 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #29: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #29: 203626 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #30: 0.9970057639641389
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #30: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #30: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #30: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #30: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #30: 5.04844958299998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #30: 9142 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #30: 3458 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #30: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #30: 208674 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #31: 0.997840443644485
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #31: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #31: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #31: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #31: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #31: 5.04422662500001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #31: 9444 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #31: 3156 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #31: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #31: 213719 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #32: 1.0031266782771306 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #32: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #32: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #32: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #32: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #32: 5.0508742079999935 — retried
- After a completed real round the same room has no tutorial: Round completion tick #32: 9748 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #32: 2852 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #32: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #32: 218769 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #33: 0.9996696896672815
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #33: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #33: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #33: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #33: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #33: 5.0683407920000025 — retried
- After a completed real round the same room has no tutorial: Round completion tick #33: 10052 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #33: 2548 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #33: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #33: 223839 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #34: 0.9985578584195586
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #34: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #34: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #34: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #34: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #34: 5.0572933330000085 — retried
- After a completed real round the same room has no tutorial: Round completion tick #34: 10355 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #34: 2245 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #34: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #34: 228895 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #35: 1.0032776402634964 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #35: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #35: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #35: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #35: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #35: 5.050114208999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #35: 10659 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #35: 1941 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #35: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #35: 233945 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #36: 0.9959572134472571
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #36: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #36: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #36: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #36: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #36: 5.053764625000011 — retried
- After a completed real round the same room has no tutorial: Round completion tick #36: 10961 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #36: 1639 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #36: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #36: 238999 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #37: 1.0046049196908875 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #37: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #37: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #37: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #37: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #37: 5.060032290999981 — retried
- After a completed real round the same room has no tutorial: Round completion tick #37: 11266 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #37: 1334 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #37: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #37: 244059 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #38: 0.999193868194555
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #38: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #38: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #38: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #38: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #38: 5.0540742500000055 — retried
- After a completed real round the same room has no tutorial: Round completion tick #38: 11569 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #38: 1031 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #38: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #38: 249113 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #39: 0.9979858635468393
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #39: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #39: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #39: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #39: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #39: 5.060191917000019 — retried
- After a completed real round the same room has no tutorial: Round completion tick #39: 11872 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #39: 728 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #39: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #39: 254173 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #40: 1.0029247462342792 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #40: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #40: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #40: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #40: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #40: 5.051891166999995 — retried
- After a completed real round the same room has no tutorial: Round completion tick #40: 12176 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #40: 424 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #40: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #40: 259225 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #41: 0.9959906429647333
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #41: 31 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #41: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #41: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #41: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #41: 5.053594999999972 — retried
- After a completed real round the same room has no tutorial: Round completion tick #41: 12478 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #41: 122 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #41: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #41: 264279 — retried
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- New room with reduced motion and leader skip at step two: newRoom load event ms (bound 15000): 84.67324999999255 — retried
- New room with reduced motion and leader skip at step two: seat-1 counter square-up pushes: 1
- New room with reduced motion and leader skip at step two: seat-1 pick satay cross presses: 1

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
| ![01-host-tv-step-1.jpg](01-host-tv-step-1.jpg) | | |
| ![02-phone1-phone-leader-step-1.jpg](02-phone1-phone-leader-step-1.jpg) | | |
| ![03-phone2-phone-cook-step-1.jpg](03-phone2-phone-cook-step-1.jpg) | | |
| ![04-host-tv-step-1-1280.jpg](04-host-tv-step-1-1280.jpg) | | |
| ![05-host-tv-step-2.jpg](05-host-tv-step-2.jpg) | | |
| ![06-phone1-phone-leader-step-2.jpg](06-phone1-phone-leader-step-2.jpg) | | |
| ![07-phone2-phone-cook-step-2.jpg](07-phone2-phone-cook-step-2.jpg) | | |
| ![08-host-tv-step-3.jpg](08-host-tv-step-3.jpg) | | |
| ![09-phone1-phone-leader-step-3.jpg](09-phone1-phone-leader-step-3.jpg) | | |
| ![10-phone2-phone-cook-step-3.jpg](10-phone2-phone-cook-step-3.jpg) | | |
| ![11-host-tv-step-4.jpg](11-host-tv-step-4.jpg) | | |
| ![12-phone1-phone-leader-step-4.jpg](12-phone1-phone-leader-step-4.jpg) | | |
| ![13-phone2-phone-cook-step-4.jpg](13-phone2-phone-cook-step-4.jpg) | | |
| ![14-host-tv-step-5.jpg](14-host-tv-step-5.jpg) | | |
| ![15-phone1-phone-leader-step-5.jpg](15-phone1-phone-leader-step-5.jpg) | | |
| ![16-phone2-phone-cook-step-5.jpg](16-phone2-phone-cook-step-5.jpg) | | |
| ![17-host-tv-step-6.jpg](17-host-tv-step-6.jpg) | | |
| ![18-phone1-phone-leader-step-6.jpg](18-phone1-phone-leader-step-6.jpg) | | |
| ![19-phone2-phone-cook-step-6.jpg](19-phone2-phone-cook-step-6.jpg) | | |
| ![20-host-tv-step-7.jpg](20-host-tv-step-7.jpg) | | |
| ![21-phone1-phone-leader-step-7.jpg](21-phone1-phone-leader-step-7.jpg) | | |
| ![22-phone2-phone-cook-step-7.jpg](22-phone2-phone-cook-step-7.jpg) | | |
| ![23-host-tv-step-8.jpg](23-host-tv-step-8.jpg) | | |
| ![24-phone1-phone-leader-step-8.jpg](24-phone1-phone-leader-step-8.jpg) | | |
| ![25-phone2-phone-cook-step-8.jpg](25-phone2-phone-cook-step-8.jpg) | | |
| ![26-host-tv-step-9.jpg](26-host-tv-step-9.jpg) | | |
| ![27-phone1-phone-leader-step-9.jpg](27-phone1-phone-leader-step-9.jpg) | | |
| ![28-phone2-phone-cook-step-9.jpg](28-phone2-phone-cook-step-9.jpg) | | |
| ![29-host-tv-first-real-round.jpg](29-host-tv-first-real-round.jpg) | | |
| ![30-host-tv-second-round-no-tutorial.jpg](30-host-tv-second-round-no-tutorial.jpg) | | |
| ![31-host-tv-skip-step-2.jpg](31-host-tv-skip-step-2.jpg) | | |
| ![32-host-tv-skipped-real-round.jpg](32-host-tv-skipped-real-round.jpg) | | |

| Acceptance statement | Pass / fail | Evidence |
|---|---|---|
| | | |
