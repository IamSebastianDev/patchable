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

2026-11-30, commit `c9df399`, Chrome 158, on mains power, two runs.

| Patch | Audio work per block | Audio               | In view   | At 100%     |
| ----- | -------------------- | ------------------- | --------- | ----------- |
| 50    | 1.25 ms              | clean               | 77–84 fps | 100–119 fps |
| 100   | 2.5 ms               | occasional dropouts | 30–31 fps | 43–50 fps   |

50 modules pass. 100 modules keep real time but are not quite clean, with little
to spare, and only just make their frame rate.

Known costs, for whoever takes this up: lamp signals are about 1 ms of audio work
on an 81 module patch, and when powered the page spends most of its time on the
layers the lamps have.

Reading `sampleRate` from the audio thread's global scope is slow, so the shared
processor wrapper reads it once for all. A processor that registers itself must
not read it sample by sample.
