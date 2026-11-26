# Rabakz sound effects

Chromium 156.0.8078.4 rendered the production cue scheduler through the platform effects bus on 26 November 2026. The [11-second recording](rabakz-cues.wav) gives one second to each cue, in order: unlock, answers from seats 1 through 8, correct, and wrong.

At effects level 70 the eleven cues produced distinct waveforms. Their sample peaks ranged from 0.1522 to 0.3230. Every sample was zero with effects muted. The [measurements](measurements.json) include peak, RMS and PCM digest for both levels. The physical-TV listening check remains open.

From the project root, reproduce with `node uat/evidence/R-07-sound/browser-audio-1126/render.cjs <new-output-directory>`.
