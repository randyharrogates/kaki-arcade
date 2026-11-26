# Packed music loop boundaries

The three shipped tracks were decoded from both manifest-selected formats on local main at 8ead80862. Each packed file matched its recorded SHA-256. FFmpeg decoded stereo float PCM at 48 kHz. The boundary sample for each channel was taken at the authored frame count used by the production music player. All six decodes contained the complete loop. The Kopitiam AAC decode had 878 padding frames beyond the authored loop end.

At each wrap the change in sample amplitude was smaller than the largest ordinary adjacent-sample change within 20 milliseconds on either side, in both channels. The Wok B and C wrap steps ranged from 0.00054 to 0.01027 of full scale. These measurements describe the encoded signal. Speaker playback and the perceptual listening check remain open.

[Measurements and exact filenames](measurements.json) · [Stereo listening reel](wraps.wav)

The reel contains one second per example with a quarter-second gap. The loop occurs halfway through each example. Only the outermost 10 milliseconds of each excerpt are faded. Playback order is Kopitiam AAC, Kopitiam Opus, Arcade AAC, Arcade Opus, Gamelan AAC and Gamelan Opus.
