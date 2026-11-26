# Wok Kaki packed music loop boundaries

The two Wok Kaki tracks were decoded from the main build’s manifest on 27 November. Each file’s SHA-256 matched the manifest. FFmpeg decoded both stereo channels at the native 48 kHz. Track B produced exactly 1,536,000 frames (32 seconds) in both WebM and M4A. Track C produced exactly 1,843,200 frames (38.4 seconds) in both formats.

The largest absolute change from the final sample to the first was 0.01027 of digital full scale, on the right channel of track C in M4A. In all eight channel comparisons the change at the wrap was smaller than the largest change between neighbouring samples in the 20 milliseconds on either side. The media contain enough samples for the loop endpoints used by the game.

The measurements cover the encoded media. Physical TV listening, busy-round clarity and live replay through the mixer remain open. [Per-channel measurements](measurements.json)
