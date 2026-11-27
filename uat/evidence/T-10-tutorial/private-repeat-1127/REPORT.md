# T-10-tutorial UAT evidence

Status: **completed-awaiting-visual-review**

Host browser: chromium 156.0.8078.4
Phone browser: chromium (legacy iPhone emulation) 156.0.8078.4

Automated execution only. Visual review and acceptance decisions are pending.

Command: `node tools/uat/run.mjs T-10-tutorial --phones 3 --timeout-min 45 --max-mb 96 --out private-repeat-1127`
Commit: `3f0248ae6d4542ad660e88f10f4a336c4ddfd4fa`
Viewports: 1920×1080, 844×390, 1280×720

| Timing | ms | Status |
|---|---:|---|
| Create room through host page | 1506.6 | completed |
| TV expands game | 454.3 | completed |
| Focus ○ Start | 161.6 | completed |
| Focus ○ Start | 162.7 | completed |
| Start selected game | 164.5 | completed |
| Ready seat 1 with own Circle | 122.2 | completed |
| Ready seat 2 with own Circle | 125.7 | completed |
| Ready seat 3 with own Circle | 130.5 | completed |
| Start and capture the first lesson | 5777.9 | completed |
| Pick satay, chop and grill through paired controls | 15961.5 | completed |
| Chop cucumber and set out a plate | 17460.0 | completed |
| Combine cooked satay and chopped cucumber, then serve | 16738.7 | completed |
| NET-001 phones receive Wok Kaki controls during the first dish | 11.2 | completed |
| Results play again | 420.1 | completed |
| Ready seat 1 with own Circle | 135.2 | completed |
| Ready seat 2 with own Circle | 45.7 | completed |
| Ready seat 3 with own Circle | 138.0 | completed |
| After a completed real round the same room has no tutorial | 213339.7 | completed |
| Create room through host page | 1090.1 | completed |
| TV expands game | 342.1 | completed |
| Focus ○ Start | 270.8 | completed |
| Focus ○ Start | 221.8 | completed |
| Start selected game | 310.3 | completed |
| Ready seat 1 with own Circle | 136.7 | completed |
| Ready seat 2 with own Circle | 128.2 | completed |
| Ready seat 3 with own Circle | 91.3 | completed |
| New room with reduced motion and leader skip at step two | 9892.4 | completed |

Attempt counts (above 1 are retries; flags also mark 0 presses and click timeouts):
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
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
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 input messages: 2362 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 control messages: 43 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 1 empty private views: 3 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 input messages: 80 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 control messages: 38 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 2 empty private views: 3 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 input messages: 317 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 control messages: 35 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 kitchen layouts: 10 — retried
- NET-001 phones receive Wok Kaki controls during the first dish: Wok Kaki seat 3 empty private views: 3 — retried
- Results play again: Results play again presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- After a completed real round the same room has no tutorial: Round completion game seconds per real second: 1.0035647180649858 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds: 5.048669583000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick: 341 — retried
- After a completed real round the same room has no tutorial: Round completion remaining: 12259 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible: 1
- After a completed real round the same room has no tutorial: Round completion browserNow: 62589 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #2: 0.9982152192173951
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #2: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #2: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #2: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #2: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #2: 5.042332791999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #2: 643 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #2: 11957 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #2: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #2: 67631 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #3: 0.9996953805844212
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #3: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #3: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #3: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #3: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #3: 5.068210542000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #3: 947 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #3: 11653 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #3: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #3: 72699 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #4: 0.9996145503336522
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #4: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #4: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #4: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #4: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #4: 5.085293458 — retried
- After a completed real round the same room has no tutorial: Round completion tick #4: 1252 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #4: 11348 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #4: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #4: 77785 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #5: 1.0010276429789924 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #5: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #5: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #5: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #5: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #5: 5.111413958000004 — retried
- After a completed real round the same room has no tutorial: Round completion tick #5: 1559 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #5: 11041 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #5: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #5: 82896 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #6: 0.997909174374467
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #6: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #6: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #6: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #6: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #6: 5.0605807919999934 — retried
- After a completed real round the same room has no tutorial: Round completion tick #6: 1862 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #6: 10738 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #6: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #6: 87956 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #7: 1.0006922740593762 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #7: 23 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #7: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #7: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #7: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #7: 5.079816707999998 — retried
- After a completed real round the same room has no tutorial: Round completion tick #7: 2167 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #7: 10433 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #7: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #7: 93037 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #8: 1.001224045504848 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #8: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #8: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #8: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #8: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #8: 5.077118709000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #8: 2472 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #8: 10128 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #8: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #8: 98114 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #9: 0.9990668420576101
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #9: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #9: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #9: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #9: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #9: 5.071399082999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #9: 2776 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #9: 9824 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #9: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #9: 103185 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #10: 1.0002026069818652 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #10: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #10: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #10: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #10: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #10: 5.048977042000013 — retried
- After a completed real round the same room has no tutorial: Round completion tick #10: 3079 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #10: 9521 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #10: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #10: 108234 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #11: 1.0001849266418723 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #11: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #11: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #11: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #11: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #11: 5.032402707999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #11: 3381 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #11: 9219 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #11: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #11: 113266 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #12: 0.9969360144763071
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #12: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #12: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #12: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #12: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #12: 5.048802792000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #12: 3683 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #12: 8917 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #12: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #12: 118315 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #13: 1.0055845716159464 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #13: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #13: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #13: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #13: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #13: 5.055102749999991 — retried
- After a completed real round the same room has no tutorial: Round completion tick #13: 3988 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #13: 8612 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #13: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #13: 123370 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #14: 0.9959266764370022
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #14: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #14: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #14: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #14: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #14: 5.037184750000015 — retried
- After a completed real round the same room has no tutorial: Round completion tick #14: 4289 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #14: 8311 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #14: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #14: 128408 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #15: 0.9997012813786829
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #15: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #15: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #15: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #15: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #15: 5.034837333000003 — retried
- After a completed real round the same room has no tutorial: Round completion tick #15: 4591 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #15: 8009 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #15: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #15: 133442 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #16: 1.0046668261244815 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #16: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #16: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #16: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #16: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #16: 5.043131249999977 — retried
- After a completed real round the same room has no tutorial: Round completion tick #16: 4895 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #16: 7705 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #16: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #16: 138485 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #17: 0.9975004742476767
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #17: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #17: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #17: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #17: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #17: 5.029237375000026 — retried
- After a completed real round the same room has no tutorial: Round completion tick #17: 5196 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #17: 7404 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #17: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #17: 143514 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #18: 0.9998662926482591
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #18: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #18: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #18: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #18: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #18: 5.034006416999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #18: 5498 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #18: 7102 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #18: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #18: 148549 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #19: 1.0002721546401026 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #19: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #19: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #19: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #19: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #19: 5.0652881249999915 — retried
- After a completed real round the same room has no tutorial: Round completion tick #19: 5802 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #19: 6798 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #19: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #19: 153614 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #20: 0.9979749123480535
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #20: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #20: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #20: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #20: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #20: 5.043546957999991 — retried
- After a completed real round the same room has no tutorial: Round completion tick #20: 6104 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #20: 6496 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #20: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #20: 158658 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #21: 1.0004379723298458 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #21: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #21: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #21: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #21: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #21: 5.047789208000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #21: 6407 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #21: 6193 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #21: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #21: 163705 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #22: 1.0008978531144372 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #22: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #22: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #22: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #22: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #22: 5.062121625 — retried
- After a completed real round the same room has no tutorial: Round completion tick #22: 6711 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #22: 5889 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #22: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #22: 168768 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #23: 0.9980046554783253
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #23: 23 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #23: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #23: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #23: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #23: 5.076796625000017 — retried
- After a completed real round the same room has no tutorial: Round completion tick #23: 7015 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #23: 5585 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #23: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #23: 173844 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #24: 1.0044013855994158 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #24: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #24: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #24: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #24: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #24: 5.061057666999987 — retried
- After a completed real round the same room has no tutorial: Round completion tick #24: 7320 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #24: 5280 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #24: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #24: 178905 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #25: 0.9983029427210276
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #25: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #25: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #25: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #25: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #25: 5.0585847080000095 — retried
- After a completed real round the same room has no tutorial: Round completion tick #25: 7623 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #25: 4977 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #25: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #25: 183964 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #26: 0.9999029630804458
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #26: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #26: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #26: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #26: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #26: 5.05049008399999 — retried
- After a completed real round the same room has no tutorial: Round completion tick #26: 7926 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #26: 4674 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #26: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #26: 189014 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #27: 1.0015553663584857 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #27: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #27: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #27: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #27: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #27: 5.075439165999996 — retried
- After a completed real round the same room has no tutorial: Round completion tick #27: 8231 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #27: 4369 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #27: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #27: 194090 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #28: 0.9967325159547924
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #28: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #28: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #28: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #28: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #28: 5.049833584000007 — retried
- After a completed real round the same room has no tutorial: Round completion tick #28: 8533 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #28: 4067 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #28: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #28: 199140 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #29: 1.003409948957913 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #29: 24 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #29: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #29: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #29: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #29: 5.066058332999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #29: 8838 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #29: 3762 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #29: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #29: 204206 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #30: 0.999940458777156
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #30: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #30: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #30: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #30: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #30: 5.033633042000002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #30: 9140 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #30: 3460 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #30: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #30: 209239 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #31: 0.9964849490670957
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #31: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #31: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #31: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #31: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #31: 5.034362708000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #31: 9441 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #31: 3159 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #31: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #31: 214273 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #32: 1.0018185725183189 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #32: 25 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #32: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #32: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #32: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #32: 5.057469291999994 — retried
- After a completed real round the same room has no tutorial: Round completion tick #32: 9745 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #32: 2855 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #32: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #32: 219332 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #33: 0.9982306691068875
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #33: 22 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #33: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #33: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #33: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #33: 5.075647166000009 — retried
- After a completed real round the same room has no tutorial: Round completion tick #33: 10049 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #33: 2551 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #33: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #33: 224407 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #34: 0.999493565121093
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #34: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #34: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #34: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #34: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #34: 5.052558791999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #34: 10352 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #34: 2248 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #34: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #34: 229459 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #35: 1.0027399290666899 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #35: 25 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #35: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #35: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #35: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #35: 5.052822291999997 — retried
- After a completed real round the same room has no tutorial: Round completion tick #35: 10656 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #35: 1944 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #35: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #35: 234512 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #36: 0.9996083217887625
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #36: 23 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #36: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #36: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #36: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #36: 5.05197875000001 — retried
- After a completed real round the same room has no tutorial: Round completion tick #36: 10959 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #36: 1641 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #36: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #36: 239564 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #37: 0.9990998077866704
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #37: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #37: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #37: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #37: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #37: 5.071231750000006 — retried
- After a completed real round the same room has no tutorial: Round completion tick #37: 11263 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #37: 1337 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #37: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #37: 244635 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #38: 1.0013168630608338 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #38: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #38: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #38: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #38: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #38: 5.076648082999978 — retried
- After a completed real round the same room has no tutorial: Round completion tick #38: 11568 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #38: 1032 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #38: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #38: 249712 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #39: 0.9999698462512961
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #39: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #39: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #39: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #39: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #39: 5.116820957999996 — retried
- After a completed real round the same room has no tutorial: Round completion tick #39: 11875 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #39: 725 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #39: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #39: 254829 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #40: 0.996793063301146
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #40: 21 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #40: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #40: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #40: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #40: 5.09968770900002 — retried
- After a completed real round the same room has no tutorial: Round completion tick #40: 12180 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #40: 420 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #40: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #40: 259929 — retried
- After a completed real round the same room has no tutorial: Round completion game seconds per real second #41: 1.001840586518327 — retried
- After a completed real round the same room has no tutorial: Round completion longest host frame gap ms #41: 34 — retried
- After a completed real round the same room has no tutorial: Round completion long-task count #41: 0
- After a completed real round the same room has no tutorial: Round completion frame gaps over 50 ms #41: -1
- After a completed real round the same room has no tutorial: Round completion count source: longtask #41: 1
- After a completed real round the same room has no tutorial: Round completion realSeconds #41: 5.073994208000018 — retried
- After a completed real round the same room has no tutorial: Round completion tick #41: 12485 — retried
- After a completed real round the same room has no tutorial: Round completion remaining #41: 115 — retried
- After a completed real round the same room has no tutorial: Round completion visibility: visible #41: 1
- After a completed real round the same room has no tutorial: Round completion browserNow #41: 265013 — retried
- TV expands game: TV expands game presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Focus ○ Start: Focus ○ Start presses: 1
- Start selected game: Start selected game presses: 1
- Ready seat 1 with own Circle: seat 1 Circle presses: 1
- Ready seat 2 with own Circle: seat 2 Circle presses: 1
- Ready seat 3 with own Circle: seat 3 Circle presses: 1
- New room with reduced motion and leader skip at step two: newRoom load event ms (bound 15000): 189.70724999997765 — retried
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
