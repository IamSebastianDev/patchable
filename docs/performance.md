# Performance

What a rack has to manage, so that a change can be tested against it.

| Modules in the rack | Audio                        | Frame rate    |
| ------------------- | ---------------------------- | ------------- |
| Up to 50            | clean                        | 60 fps        |
| Up to 100           | clean                        | 30 fps        |
| Above 100           | not guaranteed               | not guaranteed |

## How it is judged

- Every module counts, supplies included, and all of them are powered.
- Clean audio: the audio clock keeps real time with no underruns. A block of 128
  samples allows 2.67 ms of work at 48 kHz.
- Frame rate: with the whole rack in view, both still and panning.
- The test patches are a heavy mix: many modules run firmware, and every voice
  ends at the output.
- Measured in Chrome on an Apple M3 Pro, 1512 × 860 at double pixel density.
  Muting the tab changes nothing; running on battery may.

The test patches have exactly 50 and 100 modules. They are `perf-050` and
`perf-100`, kept in `patchable-extras/patches` for now, and load with **Import…**
in the Patch panel.

## Where it stands

2026-11-30, commit `66e0377`, Chrome 158, on mains power, two runs.

| Patch | Performance mode | Audio work per block | Audio | In view     | At 100%     |
| ----- | ---------------- | -------------------- | ----- | ----------- | ----------- |
| 50    | off              | 1.24 ms              | clean | 79–83 fps   | 101–119 fps |
| 50    | on               | 0.86 ms              | clean | 110–120 fps | 117–120 fps |
| 100   | off              | 2.43 ms              | clean | 30–31 fps   | 45–53 fps   |
| 100   | on               | 2.15 ms              | clean | 73–107 fps  | 81–101 fps  |

Both rules are met. Without performance mode 100 modules have little to spare:
0.24 ms of audio, and no frame rate at all.

Performance mode saves about 0.3 ms of audio work on the 100 module patch, and
most of its gain is in frame rate. Known costs, for whoever takes this up: when
powered, the page spends most of its time on the layers the lamps have (profiled
on an 81 module patch, before there was a performance mode).

Reading `sampleRate` from the audio thread's global scope is slow, so the shared
processor wrapper reads it once for all. A processor that registers itself must
not read it sample by sample.
