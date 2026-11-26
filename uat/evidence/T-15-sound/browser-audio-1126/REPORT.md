# Wok Kaki browser audio evidence

On 26 November 2026, Chromium 156.0.8078.4 rendered the production kitchen schedulers, Effects bus, limiter and master output in a native OfflineAudioContext. The source revision was `581b45bf246e4726a447597eb4f27b33daf57cb2`. At Effects 70, all 28 cues produced finite samples. Their peaks ranged from 0.0437 to 0.1251 of digital full scale. Their last samples above 0.0001 fell between 0.145 and 0.946 seconds after the beginning of each clip.

[Kitchen cue reel](kitchen-cues.wav) contains 28 consecutive 1.2-second clips at 48 kHz, mono, 16-bit PCM. [Measurements](measurements.json) gives the cue name, start time, peak, RMS, last sample time above threshold and PCM digest. There were 25 distinct waveforms. Catch and fire-out matched, as did wrong and burnt, and rush and start. All three pairs are declared in the production recipe table.

Eight simultaneous pickups supplied to the production state-transition detector generated the same samples as one pickup. With a saved Effects level of zero, the same transition produced all-zero samples.

[Music B/C/B](music-b-c-b.wav) contains the first two seconds of each selection. Starting with empty room rotation state, the production Wok metadata and rotation selected B, C, B. The browser decoded the manifest-selected WebM files and rendered them through the production music player, with Music at 55 and Effects at zero. B repeated sample for sample, and C had a different waveform. The [existing A-12 live session](../../A-12-music/batch3-1124/music-tracks.json) records Wok Kaki's first round selecting B after unlock. The B-to-C replay in that session belongs to Ali Bomb.

The browser renders establish digital signal output from production code. The detector input for the pickup burst was constructed. This check did not exercise the TV screen, controller actions, the mixer controls or speaker hardware. The remaining listening checks cover gameplay event timing and distinguishability in a busy round, independent volume changes during play, the Wok replay sequence in the shell, loop seams, and TV speaker output. Hardware performance remains separately assessed.

From the repository root, the capture can be reproduced with `node uat/evidence/T-15-sound/browser-audio-1126/render.cjs /private/tmp/wok-audio-replay` using installed project dependencies, packed assets and Playwright Chromium. The output directory must be new.
