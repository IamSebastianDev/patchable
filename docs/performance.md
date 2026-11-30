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

2026-11-30, commit `dd38064`, Chrome 158, on battery, two runs.

| Patch | Audio work per block | Audio     | In view   | At 100%     |
| ----- | -------------------- | --------- | --------- | ----------- |
| 50    | 1.4 ms               | clean     | 75–84 fps | 101–118 fps |
| 100   | 2.75 ms              | drops out | 30 fps    | 45–54 fps   |

50 modules pass. 100 modules still fail on audio, by a little, and only just make
their frame rate.

Known costs, for whoever takes this up: lamp signals are about 1 ms of audio work
on an 81 module patch, and when powered the page spends most of its time on the
layers the lamps have.

Reading `sampleRate` is slow inside an audio processor, so a processor reads it
once a block, not once a sample.
