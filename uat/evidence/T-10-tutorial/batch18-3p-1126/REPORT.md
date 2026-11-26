# T-10-tutorial UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-10-tutorial --phones 3 --timeout-min 30 --max-mb 48 --out batch18-3p-1126`
Commit: `8bdc5d8f6351b192b690ba14b4f26293b092d69e`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1256.8 | completed |
| TV expands game | 436.2 | completed |
| Focus ○ Start | 167.0 | completed |
| Start selected game | 168.4 | completed |
| Ready seat 1 with own Circle | 124.6 | completed |
| Ready seat 2 with own Circle | 123.2 | completed |
| Ready seat 3 with own Circle | 124.1 | completed |
| Start and capture the first lesson | 5540.3 | completed |
| Pick satay, chop and grill through paired controls | 16084.7 | completed |
| Chop cucumber and set out a plate | 17661.0 | completed |
| Combine cooked satay and chopped cucumber, then serve | 16964.4 | completed |
| Results play again | 184.3 | completed |
| Ready seat 1 with own Circle | 124.2 | completed |
| Ready seat 2 with own Circle | 136.0 | completed |
| Ready seat 3 with own Circle | 124.1 | completed |
| After a completed real round the same room has no tutorial | 213237.4 | completed |
| Create room through host page | 859.1 | completed |
| TV expands game | 231.2 | completed |
| Focus ○ Start | 203.8 | completed |
| Start selected game | 220.4 | completed |
| Ready seat 1 with own Circle | 129.4 | completed |
| Ready seat 2 with own Circle | 126.7 | completed |
| Ready seat 3 with own Circle | 131.6 | completed |
| New room with reduced motion and leader skip at step two | 7490.7 | completed |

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
- Results play again: Results play again presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- After a completed real round the same room has no tutorial: Round completion game seconds per real second: 1.0006946406220167 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds: 5.096459792000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick: 345 — retried
- After a completed real round the same room has no tutorial: Round completion remaining: 12255 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible: 1
- After a completed real round the same room has no tutorial: Round completion browserNow: 62747 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #2: 0.9952978499196268
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #2: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #2: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #2: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #2: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #2: 5.073858041999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #2: 648 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #2: 11952 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #2: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #2: 67821 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #3: 1.0046193035777056 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #3: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #3: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #3: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #3: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #3: 5.076549875000011 — retried
- After a completed real round the same room has no tutorial: Round completion tick #3: 954 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #3: 11646 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #3: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #3: 72897 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #4: 0.9982239003400991
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #4: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #4: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #4: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #4: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #4: 5.075681582999998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #4: 1258 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #4: 11342 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #4: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #4: 77973 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #5: 1.000419356113702 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #5: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #5: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #5: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #5: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #5: 5.0812025 — retried
- After a completed real round the same room has no tutorial: Round completion tick #5: 1563 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #5: 11037 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #5: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #5: 83054 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #6: 1.0021107121035229 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #6: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #6: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #6: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #6: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #6: 5.055994917000004 — retried
- After a completed real round the same room has no tutorial: Round completion tick #6: 1867 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #6: 10733 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #6: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #6: 88110 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #7: 0.9994851337764163
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #7: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #7: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #7: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #7: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #7: 5.069276665999991 — retried
- After a completed real round the same room has no tutorial: Round completion tick #7: 2171 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #7: 10429 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #7: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #7: 93179 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #8: 0.9977836770577442
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #8: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #8: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #8: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #8: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #8: 5.061217292000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #8: 2474 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #8: 10126 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #8: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #8: 98240 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #9: 1.0011623808476593 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #9: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #9: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #9: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #9: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #9: 5.044136792000005 — retried
- After a completed real round the same room has no tutorial: Round completion tick #9: 2777 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #9: 9823 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #9: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #9: 103284 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #10: 1.0007199670585838 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #10: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #10: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #10: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #10: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #10: 5.063021458000003 — retried
- After a completed real round the same room has no tutorial: Round completion tick #10: 3081 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #10: 9519 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #10: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #10: 108347 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #11: 0.9979044910717703
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #11: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #11: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #11: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #11: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #11: 5.060604542000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #11: 3384 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #11: 9216 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #11: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #11: 113408 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #12: 1.0010663647459934 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #12: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #12: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #12: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #12: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #12: 5.094567332999999 — retried
- After a completed real round the same room has no tutorial: Round completion tick #12: 3690 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #12: 8910 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #12: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #12: 118503 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #13: 0.9997488991985978
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #13: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #13: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #13: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #13: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #13: 5.084610082999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #13: 3995 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #13: 8605 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #13: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #13: 123588 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #14: 0.9975275425397045
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #14: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #14: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #14: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #14: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #14: 5.079224834000008 — retried
- After a completed real round the same room has no tutorial: Round completion tick #14: 4299 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #14: 8301 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #14: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #14: 128667 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #15: 1.003487372837412 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #15: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #15: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #15: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #15: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #15: 5.082276207999995 — retried
- After a completed real round the same room has no tutorial: Round completion tick #15: 4605 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #15: 7995 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #15: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #15: 133749 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #16: 0.9983012131559953
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #16: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #16: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #16: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #16: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #16: 5.075288499999995 — retried
- After a completed real round the same room has no tutorial: Round completion tick #16: 4909 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #16: 7691 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #16: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #16: 138824 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #17: 0.9995201399157209
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #17: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #17: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #17: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #17: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #17: 5.069099125000008 — retried
- After a completed real round the same room has no tutorial: Round completion tick #17: 5213 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #17: 7387 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #17: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #17: 143893 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #18: 1.0031007240485883 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #18: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #18: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #18: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #18: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #18: 5.067620041999995 — retried
- After a completed real round the same room has no tutorial: Round completion tick #18: 5518 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #18: 7082 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #18: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #18: 148961 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #19: 0.9973916976770566
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #19: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #19: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #19: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #19: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #19: 5.0799166250000125 — retried
- After a completed real round the same room has no tutorial: Round completion tick #19: 5822 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #19: 6778 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #19: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #19: 154041 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #20: 0.9986477899642024
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #20: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #20: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #20: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #20: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #20: 5.090216374999989 — retried
- After a completed real round the same room has no tutorial: Round completion tick #20: 6127 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #20: 6473 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #20: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #20: 159132 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #21: 1.002412226402271 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #21: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #21: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #21: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #21: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #21: 5.087727249999996 — retried
- After a completed real round the same room has no tutorial: Round completion tick #21: 6433 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #21: 6167 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #21: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #21: 164221 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #22: 0.9996178020000142
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #22: 18 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #22: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #22: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #22: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #22: 5.085276916000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #22: 6738 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #22: 5862 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #22: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #22: 169304 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #23: 0.999960935886723
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #23: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #23: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #23: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #23: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #23: 5.083531916999986 — retried
- After a completed real round the same room has no tutorial: Round completion tick #23: 7043 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #23: 5557 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #23: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #23: 174388 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #24: 0.997721718745909
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #24: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #24: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #24: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #24: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #24: 5.094941042000021 — retried
- After a completed real round the same room has no tutorial: Round completion tick #24: 7348 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #24: 5252 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #24: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #24: 179483 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #25: 1.0031424586212785 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #25: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #25: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #25: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #25: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #25: 5.084023665999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #25: 7654 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #25: 4946 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #25: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #25: 184567 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #26: 0.9978893817629982
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #26: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #26: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #26: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #26: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #26: 5.077383084000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #26: 7958 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #26: 4642 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #26: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #26: 189644 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #27: 0.9998539558238181
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #27: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #27: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #27: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #27: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #27: 5.08407583300001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #27: 8263 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #27: 4337 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #27: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #27: 194728 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #28: 1.0026129408139854 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #28: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #28: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #28: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #28: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #28: 5.070085499999987 — retried
- After a completed real round the same room has no tutorial: Round completion tick #28: 8568 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #28: 4032 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #28: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #28: 199799 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #29: 1.0008609784166422 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #29: 20 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #29: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #29: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #29: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #29: 5.078960458000016 — retried
- After a completed real round the same room has no tutorial: Round completion tick #29: 8873 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #29: 3727 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #29: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #29: 204877 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #30: 0.9964699151189416
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #30: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #30: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #30: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #30: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #30: 5.084615791999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #30: 9177 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #30: 3423 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #30: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #30: 209962 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #31: 1.0019207147944222 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #31: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #31: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #31: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #31: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #31: 5.073588416999992 — retried
- After a completed real round the same room has no tutorial: Round completion tick #31: 9482 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #31: 3118 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #31: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #31: 215036 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #32: 1.0016292239548035 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #32: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #32: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #32: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #32: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #32: 5.075064916000003 — retried
- After a completed real round the same room has no tutorial: Round completion tick #32: 9787 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #32: 2813 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #32: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #32: 220111 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #33: 0.997089082062328
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #33: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #33: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #33: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #33: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #33: 5.081458374999987 — retried
- After a completed real round the same room has no tutorial: Round completion tick #33: 10091 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #33: 2509 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #33: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #33: 225192 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #34: 0.9981236992535778
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #34: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #34: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #34: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #34: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #34: 5.092889125000016 — retried
- After a completed real round the same room has no tutorial: Round completion tick #34: 10396 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #34: 2204 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #34: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #34: 230285 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #35: 1.0037961207413233 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #35: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #35: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #35: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #35: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #35: 5.080712999999989 — retried
- After a completed real round the same room has no tutorial: Round completion tick #35: 10702 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #35: 1898 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #35: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #35: 235366 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #36: 1.0002630691215846 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #36: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #36: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #36: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #36: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #36: 5.081996417000017 — retried
- After a completed real round the same room has no tutorial: Round completion tick #36: 11007 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #36: 1593 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #36: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #36: 240448 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #37: 0.9988346983280186
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #37: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #37: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #37: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #37: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #37: 5.072577749999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #37: 11311 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #37: 1289 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #37: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #37: 245520 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #38: 1.0009969847919609 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #38: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #38: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #38: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #38: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #38: 5.078270374999993 — retried
- After a completed real round the same room has no tutorial: Round completion tick #38: 11616 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #38: 984 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #38: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #38: 250599 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #39: 1.0006176592279528 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #39: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #39: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #39: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #39: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #39: 5.06353912500001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #39: 11920 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #39: 680 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #39: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #39: 255661 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #40: 0.9987519133510979
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #40: 19 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #40: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #40: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #40: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #40: 5.072998207999976 — retried
- After a completed real round the same room has no tutorial: Round completion tick #40: 12224 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #40: 376 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #40: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #40: 260735 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #41: 1.0017403924246664 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #41: 26 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #41: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #41: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #41: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #41: 5.074501709000033 — retried
- After a completed real round the same room has no tutorial: Round completion tick #41: 12529 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #41: 71 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #41: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #41: 265810 — retried
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- New room with reduced motion and leader skip at step two: newRoom load event ms (bound 15000): 78.82591700000921 — retried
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
