# A-12 round 1 — Original music composer and style samples

Goal: provide three reproducible original style loops for Randy's D-300 choice.
Requirements: PP-034, RZ-035 and TR-063, partially covered by composition tooling
and samples; playback and the full per-game/per-venue set remain future work.
PERF-023 governs eventual round loading and the combined 8,000,000-byte asset budget.

## Delivered files

- `tools/music/compose.py`: dependency-free Python 3 synthesis, validation, WAV
  writing, system ffmpeg encoding and byte/duration reporting.
- `tools/music/test_compose.py`: unittest signal, WAV determinism and validation checks.
- `assets/src/music/sample-a-kopitiam.json`: warm FM keys, walking bass, brushed
  noise and a sparse metallic answer; 84 BPM, 12 bars, C major / A minor.
- `assets/src/music/sample-b-arcade.json`: light odd-harmonic chip lead, clean
  bass, claps and kick; 120 BPM, 16 bars, C major.
- `assets/src/music/sample-c-gamelan.json`: inharmonic metallophone ostinato and
  answering pentatonic hook, bass and light percussion; 100 BPM, 16 bars,
  D major pentatonic. This uses a synthetic timbre, not a sampled traditional ensemble.

All notes, arrangements and synthesis are newly authored for this brief, with no
quoted melody, existing game reference, sample library or downloaded audio.
The JSON scores and renderer are the reproducible sources; `assets/dist/music/`
is generated and intentionally left available for the integrator.

## Score format (version 1)

Each JSON object declares `version`, `title`, `tempo` (quarter notes/minute),
`key` (descriptive metadata), `bars` (4/4), integer `seed`, and `instruments`.
Each instrument declares `voice`, `gain` (0..1), `pan` (-1 left to +1 right),
`patterns` (named lists of events) and `arrangement` (one pattern name per bar).
An event is `[beat, MIDI_note, duration_in_beats, velocity]`. Beat zero starts
the bar; fractional beats are allowed. Notes may release beyond the bar.
Drum voices ignore MIDI pitch. The key field documents the composition; it does
not transpose notes or constrain them automatically.

Voices: `keys` (decaying electric-piano FM), `bass` (plucked sine/harmonic),
`chip` (band-limited odd harmonics), `metal` (decaying inharmonic partials),
`brush` (low-pass seeded noise), `clap` (high-pass seeded noise bursts), and
`kick` (decaying swept sine). Smooth attacks and releases suppress note clicks.
A fixed local random seed and stable event traversal make the PCM deterministic;
noise hits are cached along with tonal voices. Cross-machine Python/libm versions
can change floating-point rounding; byte identity is tested within one environment.
Compressed-container byte identity is not promised across ffmpeg versions.

The renderer circularly adds release tails back into the beginning, preserving the
full bar length. It removes DC, softly saturates the mix, and scales towards
-16 dBFS stereo RMS (an approximation, not measured integrated LUFS), constrained
by a -1.1 dBFS sample peak ceiling. It emits 48 kHz stereo 16-bit PCM WAV into a
system temporary directory, then removes the WAV when encoding finishes.
System ffmpeg encodes libopus/WebM and AAC/M4A, both requested at 96 kbit/s;
variable bitrate and container overhead make actual sizes differ.

## Commands and measured outputs

From the repository root:

```sh
python3 -m unittest discover tools/music
python3 tools/music/compose.py assets/src/music/sample-a-kopitiam.json
python3 tools/music/compose.py --all
```

The two requested checks ran sequentially, each with an outer 600-second timeout;
neither timed out. Unittest: **3 tests passed**, 26.858 s test time, 27.12 s wall
time. Full render: **passed**, 20.81 s composer time, **20.93 s wall time** including
all six encodes on this machine. No install, commit or `pnpm verify` was run,
as explicitly requested for this round.

| Sample | Duration (PCM loop) | Generated path | Bytes |
|---|---:|---|---:|
| A — Kopitiam lo-fi | 34.285708 s | `assets/dist/music/sample-a-kopitiam.webm` | 486,679 |
| A — Kopitiam lo-fi | 34.285708 s | `assets/dist/music/sample-a-kopitiam.m4a` | 433,458 |
| B — Arcade bright | 32.000000 s | `assets/dist/music/sample-b-arcade.webm` | 488,510 |
| B — Arcade bright | 32.000000 s | `assets/dist/music/sample-b-arcade.m4a` | 427,955 |
| C — Gamelan pop | 38.400000 s | `assets/dist/music/sample-c-gamelan.webm` | 629,723 |
| C — Gamelan pop | 38.400000 s | `assets/dist/music/sample-c-gamelan.m4a` | 494,803 |

Duration above is the intended loop frame count, rather than container padding.
Tests render all three complete scores and require 32..48 seconds, RMS between
-18 and -15.5 dBFS, peaks below -1 dBFS, and a first-to-last sample jump below
0.01 full scale on both channels (-40 dBFS). A shorter polyphonic/noisy score
is rendered repeatedly, including WAV headers, for byte identity. Invalid
schema, tempo, events, arrangement, gain, pan and voice cases are rejected.

## Later wiring plan — no wiring implemented

After Randy chooses a style, compose the final Peek Poker and Rabakz loops and
one loop per Tabao Rush venue. Select one supported encoding per track, load and
decode it before round readiness, then create an AudioBufferSource with `loop = true`.
Schedule and connect it via `Sound.play(cue, 'music')` using the cue's supplied time
and output, so the existing saved Music level controls it. The current structural
`SoundContext` has no buffer-source/decode ports: the later integration must add
the required browser adapter/port support, rather than bypass the music bus.
Retain source handles for pause/resume offset, round transitions and teardown;
stop and disconnect on round exit. No fetching or decoding during play.

Include the selected codec's bytes alongside every other round asset in the
PERF-023 accounting, not both alternatives or all three audition samples. The
largest current encoding is 629,723 bytes; this is not proof that an entire round
fits. Check the final round total against 8,000,000 bytes before shipping.
Verify decoded Opus and Safari AAC loop duration/codec priming on target browsers;
the automated seam gate here covers the source PCM, not browser codec trimming.

## Close-out

PP-034, RZ-035, TR-063 (D-300 sample stage): renderer, score sources and tests
above are delivered. Both requested checks passed; generated audition files
remain in `assets/dist/music/`. No game or platform files, shared trackers,
lockfile or dependencies were changed. Automated results establish signal
properties, not musical approval; listening and Randy's choice remain pending.

Listening UAT for the integrator: audition each complete sample, repeat at least
three times across its boundary, compare on TV speakers at a consistent Music
level, and ask Randy which style suits each game before producing the full set.

## Requests

Randy's style choice and listening review; subsequent per-game/per-venue composition
and wiring slice, including browser decode/loop checks and complete round budgets.
No changes outside this round's lane are requested for the composer itself.
