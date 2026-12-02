# Dewdrops

Nada Instruments’ texture synthesizer, inspired by
[Mutable Instruments Beads](https://pichenettes.github.io/mutable-instruments-documentation/modules/beads/)
and its [printed manual](https://pichenettes.github.io/mutable-instruments-documentation/modules/beads/downloads/beads_quickstart.pdf).
This is an original implementation of the documented behavior, with editable
Workshop firmware. It uses no Mutable Instruments firmware or waveform assets.

Patch an audio source into either input, turn Density away from noon, start audio,
and press Freeze once a phrase has played.
Time explores that recording; Pitch transposes the grains; Size goes from long
reversed grains through 30 ms near eleven o’clock to long forward grains.
Shape moves through rectangular, decaying, bell and swelling envelopes. All four
parameters are sampled when a grain starts. Up to 30 grains can overlap.

Seed starts latched. With Seed unpatched, Density left gives regular grains and right
gives random grains, reaching C3; noon stops them. Patch a clock into Seed and
the left half divides it by 1–16, while the right half gives a 0–100% chance of
playing each tick. A short Seed press selects gated bursts; hold it for four
seconds, or press Freeze while holding Seed, to latch again. With Density at noon, each
Seed press or incoming trigger starts just one grain. Density CV tracks one
octave per signal unit for the internal rate.

Each small Time, Size, Shape and Pitch knob is an attenurandomizer. Without a
cable, right spreads the parameter uniformly and left clusters it around the
center. With a cable, right scales its CV and left uses the CV to set the amount
of random spread. Pitch CV tracks one octave per unit with its amount fully
right. Random timing or randomized parameters also randomize grain panning.

Feedback, dry/wet and reverb have their own knobs. Feedback returns the grains
to the recording with one sample of delay. Reverb follows the dry/wet blend.
The small CV button above the leftmost CV jack assigns that input to feedback,
dry/wet, reverb, or all three. The lamps in the three coloured wells show the
destination; all three light for the combined setting. Symbols sit above their
lamps so that neither light nor lettering obscures the other.

Quality cycles these recording formats. A single indicator beside the button
changes colour; the four coloured strips are its printed legend. A single patched audio input is copied
to both channels and gets twice the recording time. Freeze holds the recording
and postpones changes to its format until released.

| Indicator colour | Recording | Stereo | Mono |
| --- | --- | --- | --- |
| White | 48 kHz, 16 bit | 4 s | 8 s |
| Teal | 32 kHz, 12 bit | 8 s | 16 s |
| Amber | 24 kHz, 12 bit, clean dry path | 10 s | 20 s |
| Pink | 24 kHz, 8 bit µ-law, wow and flutter | 16 s | 32 s |

The recording rate is capped at the browser audio context’s rate. Input gain
calibrates for five seconds after a cable change, up to +32 dB, with limiting.

Size fully right becomes a continuous delay. Density sets the base time; an
external Seed clock or two taps on Seed set its tempo. Hold Seed to latch again
and move Density to resume free timing. Time selects
multiples of that duration. Freeze loops a slice instead, and Time selects the
slice. Shape envelopes each repeat, and Pitch transposes it with rotating heads.
The right half of Density adds another tap in free-running delay mode. In this
mode internal random sources move slowly rather than jumping at grain starts.

After ten seconds without either audio input, an internal oscillator supplies
eight synthesized waveform banks, selected with Feedback. Dry/wet blends its
continuous and granular sound; Freeze holds grain envelopes and suspends new
grains. Pitch CV always tracks one octave per unit here, with the small Pitch
knob controlling random spread. This is a fallback sound source rather than a
reproduction of Plaits’ original wavetable banks.

## Differences from Beads

- The panel follows Beads’ 14 HP layout, with Nada’s porcelain finish, pale knob
  caps and typography. CV assignment has fixed full-depth destinations and an all-three choice;
  individual destination amounts can be edited in the Mixing firmware.
- Frozen audio is held only while the module runs. It is not saved with a rack
  or restored after a reload. The patch saves the controls and selector choices.
- Input calibration has no manual gain override or restart gesture. There is no
  input level lamp, pitch-knob virtual interval notches, right-output grain gate,
  or automatic summing of both outputs when only Out L is patched.
- The resampling, saturation, wow/flutter, envelope curves, delay interpolation
  and stereo reverb approximate the documented behavior; they are not the
  original algorithms. All qualities share the same reverb. The dry path keeps
  the browser’s sample rate. Random delay taps use a fixed unequal spacing.
- The fallback oscillator uses analytic waveforms recorded at a fixed root pitch,
  rather than Plaits’ original wavetable banks and scanning algorithm.

The design keeps all five Patchable principles: free to use, open implementation,
patchable in different workflows, editable without adding private DSP nodes,
and drawn in Nada’s existing porcelain finish and theme colors.
