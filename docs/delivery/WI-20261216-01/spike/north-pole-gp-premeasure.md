# North Pole GP: pre-measurement, 2026-12-16

Measured by the orchestrator before Brief v2, so that the requirements carry real figures. T-FE-09 re-measures the file through the Web Audio API and stores the gain.

**File:** `public/music/north-pole-gp.mp3`, 3,073,329 bytes. Virgo copied it in on 2026-12-16.

**Method:**
1. `afinfo` on the file.
2. `afconvert -f WAVE -d LEI16@48000` to a scratch WAV.
3. A Python `wave` script over the WAV: peak over both channels; RMS of the mono sum; 400 ms windowed RMS; the first and last sample of the mono sum above −60 dBFS.

| Measure | Value |
|---|---|
| Format (afinfo) | MP3, 2 channels, 44,100 Hz, 192 kbit/s |
| Duration | 128.03 s (afinfo); 128.00 s, 6,144,000 frames at 48 kHz |
| Sample peak | −1.21 dBFS |
| RMS, mono sum | −13.00 dBFS |
| 400 ms RMS, minimum to maximum | −15.0 to −11.3 dBFS |
| First and last sample above −60 dBFS | 0.000 s and 128.000 s: no silent edge |
| Edge samples (mono sum) | first −0.0188, last −0.0284 |
| Gain to −21 dBFS RMS | −8.00 dB, which puts the peak at −9.21 dBFS |
| Decoded size at 48 kHz, 32-bit float stereo | 6,144,000 × 2 × 4 bytes = 49.2 MB |
