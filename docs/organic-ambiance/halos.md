# Halos stereo reverb specification

Halos is an 18 HP stereo algorithmic reverb for Organic Ambiance. It moves from
small rooms to long, luminous spaces, with filtered shimmer and jacks for making
its modulation and regeneration patches by hand.

A source and a stereo output are enough to hear it. Every additional self-patch
is an actual cable: Drift and Envelope have no internal CV destinations, and
Send does not feed Return until patched. The ordinary reverberation and Shimmer
are the module's fixed audio processing, independent of those extra connections.

## Sound and modes

The default is a soft, spacious Hall with an eight-second decay, a little shimmer
and clear separation between the original sound and its tail. Sparse plucks
should leave room for the next note; drones should become broad and enveloping.
It also needs to work as a short, ordinary reverb.

| Mode | Character | What changes |
| --- | --- | --- |
| Room | Close, lively reflections | Distinct early reflections and a compact tail |
| Plate | Immediate, bright density | Fast build-up and a smooth, even tail |
| Hall | Spacious and deep | Separated early reflections followed by a dense late tail |
| Cloud | Slow, diffuse bloom | Suppressed early reflections and a gradual build-up of the late tail |

All four modes have the same controls, stereo processing and shimmer. Mode
changes preserve circulating sound and transition over 250 ms. They do not
clear the tail. The modes must differ in reflection pattern and build-up, beyond
merely choosing different default decay times.

Size changes the spacing of reflections and the scale of the space. Decay
changes how long sound remains there. Changing Size recalculates the feedback
loss so that the nominal Decay stays the same. The largest room can have a short
decay; a small room can ring for a long time.

## Controls

These are the implemented ranges and defaults. Listening may still lead to
refinements of the taper and end points.

| Control | Range | Default | Behaviour |
| --- | --- | --- | --- |
| Mode | Room, Plate, Hall, Cloud | Hall | Selects the reflection and diffusion profile |
| Size | 0.25–4 times the reference space | 1 | Scales reflection spacing, independently of nominal Decay |
| Decay | 0.3–60 s | 8 s | Nominal mid-band time to fall by 60 dB, with Shimmer and Regen at zero |
| Pre-delay | 0–250 ms | 24 ms | Delays the first wet sound; leaves the dry sound immediate |
| Diffusion | 0–1 | 0.8 | Moves from individually audible reflections towards a dense tail |
| Tone | 500 Hz–18 kHz | 6.5 kHz | Sets the high-frequency damping corner; lower values darken the circulating tail |
| Shimmer | 0–1 | 0.12 | Blends pitched sound into the reverb's feedback, from absent to prominent |
| Interval | −12, +7, +12, +19 semitones | +12 | Selects the pitch shift for each passage through the shimmer branch |
| Shade | 500 Hz–12 kHz | 4 kHz | Low-pass filter for the shimmer branch, separate from Tone |
| Regen | 0–1 | 0.25 | Level of the explicit Return path; has no effect with both Return jacks unpatched |
| Mix | 0–1 | 0.35 | Linear dry/wet blend: entirely dry at zero, entirely wet at one |
| Width | 0–1 | 1 | Mono wet sound at zero, the full stereo field at one; leaves dry stereo unchanged |
| Rate | 0.003–2 Hz | 0.025 Hz | Nominal speed of Drift, from several minutes to quick movement |
| Freeze | Lit square toggle | Off | Holds the current late reverberation while it or Freeze Gate is on |
| Clear | Momentary square pad | Released | Clears the wet memory and stops its input while held |

Frequency limits also respect the sample rate. Time and frequency knobs use
exponential travel; Mix, Width and Diffusion use linear travel. Shimmer and
Regen give extra travel to small amounts. Each setting has its own control;
there are no alternate knob functions or hidden pages.

With Shimmer or an external regeneration patch active, Decay remains the base
reverb setting. The combined sound can sustain longer, and Decay is no longer
a measurement of the complete patch.

## Jacks and CV

| Jack | Direction | Behaviour |
| --- | --- | --- |
| In L, In R | Audio in | True stereo input; In R hears In L while unpatched |
| Out L, Out R | Audio out | The final stereo mix |
| Send L, Send R | Audio out | Wet tail, before Mix and Width; available regardless of their settings |
| Return L, Return R | Audio in | Independent inputs to the extra regeneration path; each hears zero while unpatched |
| Size, Decay, Tone | CV in | One signal unit doubles the knob's value; −1 halves it |
| Shimmer, Regen, Mix | CV in | One signal unit adds 0.25 to the knob's value |
| Freeze Gate | Gate in | Holds Freeze while strictly above 0.5 |
| Clear Gate | Gate in | Clears and holds the wet memory empty while strictly above 0.5 |
| Drift | CV out | Continuous, smooth, irregular movement between −1 and +1, at Rate |
| Envelope | CV out | Follows the input level, from 0 to 1 |

Every CV input is empty by default. Signals modify the corresponding knob and
the result stays within its range. Exponential CV is applied before clamping.
For example, Decay at 8 s with a CV of +1 gives 16 s; Shimmer at 0.12 with a CV
of +1 gives 0.37. External attenuverters set finer amounts or invert a response.

Drift runs independently of the audio. It wanders smoothly, with no stepped
random jumps and no promise of clock sync. Envelope uses the greater absolute
level of the two input channels before Pre-delay, with attack and release time
constants of 20 ms and 1.5 s. It is capped at 1 and returns to zero after silence. Neither
output modulates a setting until connected to a CV input.

Continuous controls are smoothed in the audio path. An Interval change
crossfades pitch-shifter read heads over 50 ms. A running crossfade finishes
before taking the latest requested interval. Size and Pre-delay changes
transition over 100 ms; changes of Size may audibly bend the tail's pitch. This
is a musical consequence of moving the delay lengths, rather than a click or a
reset. Mode changes use the longer transition above.

## Shimmer

Shimmer takes sound already in the tail, shifts its pitch, filters it with Shade
and returns it into the reverb. Repeated passages build a harmonic halo. The
dry signal is never transposed. Upward intervals become progressively lighter;
the octave below adds depth. Shimmer works with every mode and does not require
an external Send/Return patch.

At zero, the pitch branch contributes nothing. Small amounts should add a halo
behind a recognisable original note. At high amounts, the pitched tail becomes
a substantial voice. The branch includes low-frequency cleanup and filtering
appropriate to the transposition so that repeated pitch shifts do not accumulate
rumble or harsh aliases. Shade controls its audible high cut; it does not turn
off the filtering required by the pitch shifter.

Shimmer changes the distribution of feedback rather than simply adding an
unrestricted copy on top of it. Its nominal range must be usable without an
external limiter. Exact feedback weights and pitch windows are listening
decisions for the prototype.

## Explicit self-patching

The basic signal flow is:

```text
In L/R ─────────────────────────────────────────────── dry ──┐
   │                                                        │
   └─ Pre-delay → diffusion → stereo reverb → Width ── wet ──┴─ Mix → Out L/R
                                  │    ↑
                                  │    └─ filtered pitch shift ← Shimmer tap
                                  │
                                  └─ Send L/R

Return L/R → loop delay → filtering and level control → Regen → reverb input

Input level → Envelope out           Rate → Drift out
```

Send and Return are separate points, with no normal between them. The inherent
feedback that makes the reverb ring stays inside the reverb; the extra circuit
is completed only by a cable. Each Return is independent, so patching the left
side does not silently connect the right.

| Patch | Result |
| --- | --- |
| Drift → Tone CV | Slowly changing brightness, one octave either way |
| Drift → Shimmer CV | Shimmer comes forward and recedes; its lower range can reach zero |
| Drift → Size CV through an attenuator at 0.05 | A small breathing change of space |
| Envelope → Decay CV | Louder arrivals leave longer tails |
| Envelope → Shimmer CV through an attenuverter at −0.5 | Pitched sound recedes during an arrival and returns as the input falls away |
| Send L → Return L, Send R → Return R | Extra recirculation; turn Regen up from zero |
| Send L → Return R, Send R → Return L | Crossed recirculation through the stereo field |
| Send → external filter or VCA → Return | Shape what comes back with another module |

Changing Mix or Width never changes loop gain. Regen at zero closes the Return
path even when patched; pulling its cables restores ordinary reverberation.
The return path enters after Pre-delay and is included in subsequent reverb
and shimmer processing.

The Return path contains a native Web Audio DelayNode so a cable loop is a
valid audio graph. It provides at least one render quantum of delay: about
2.7 ms at 48 kHz with the default 128-sample quantum. Follow the context's
quantum size rather than assuming it is always 128. A delay hidden inside an
AudioWorklet does not replace this
[Web Audio graph requirement](https://www.w3.org/TR/webaudio/#rendering-loop).
The supported external feedback circuit uses the Return jacks.

Returns are filtered and level-controlled before reinjection. High Regen can
make the sound sustain and saturate; it must remain numerically bounded. Peak
conditioning belongs inside the loop, before excessive energy can circulate.
It must leave ordinary tails and quiet external processing alone.

## Freeze and Clear

Freeze is active when either the panel toggle is on or Freeze Gate is high.
Lowering the gate does not release a latched panel toggle. Its pad shows the
effective state, including activation by the gate.

Entering Freeze takes 20 ms. It closes the audio and Return excitation paths,
fades out pitch-shift feedback and moves the late reverb towards a lossless
circulation. The captured sound continues, with its existing stereo character.
Freeze does not create sound from silence and does not keep raising its pitch.
The dry path remains live according to Mix.

While frozen, Mix and Width remain playable. Changes to Mode, Size, Decay,
Diffusion, Tone, Shimmer, Interval and Shade are held as settings and apply
smoothly on release; they do not disturb the captured field. Drift and Envelope
continue running. Releasing Freeze restores input, Returns and the current
settings over 100 ms.

Clear wins over Freeze. Either Clear control being high fades the wet output
down over 10 ms, clears the reverb, pre-delay and pitch buffers, and holds wet
excitation closed. It leaves the dry path, settings and Drift phase alone.
Even a brief pulse completes the fade and clear cycle. A held control extends
the empty state. Once that cycle and the hold end, wet output returns over
20 ms. If Freeze is still active the memory remains empty until Freeze is
released. Clear also flushes the short loop delays before reopening them.

Knobs, switches, the panel Freeze toggle and cables are saved. Audio buffers,
Drift phase and envelope state are not. A saved patch with Freeze on therefore
opens with an empty held tail; release Freeze to feed it again. Clear always
opens released.

## Panel and identity

The [implemented panel](../../packages/@patchable/modules/src/organic-ambiance/halos/halos-panel.ts)
uses native controls and the existing theme. Its
[module graph](../../packages/@patchable/modules/src/organic-ambiance/halos/halos.ts)
connects those controls to the audio engine.

Use Organic Ambiance's dark gilt finish and existing theme tokens. Halos has an
asymmetric composition built around circular pairs of translucent light: warm
amber around Decay and cool blue around Shimmer. Each has a complete inner
ring and a finer concentric outer arc. The gaps in the outer arcs sit at
different angles. Their radii and band widths stay constant, and their light
follows the left and right wet tails. Light should linger with the sound.
Matte dark main dials let the halos dominate, with pale inserts reserved for
Size and Mix.

The panel is 18 HP, 270 by 380 panel pixels, reduced from the initial
24 HP. Jacks and lettering keep their native sizes. The main dials are 55 and
43 pixels across, with smaller shaping controls fitted around them. Varied knob
sizes and purposeful clusters keep the relationship between controls and inputs clear.
Each CV jack has a fine printed connection to its control, and each gate input
sits with its pad. Gold linework is limited to these associations and subtle
stereo grouping marks. The halo shapes provide the main visual identity; clear
text and room for cables take priority over decoration.

| Area | Contents |
| --- | --- |
| Header | Centred lowercase halos in the shared Organic Ambiance lettering, with four named mode lamps beneath |
| Space on the left | Largest Decay knob, medium Size, smaller Pre-delay, Tone, Diffusion and Mode; CV jacks beside their controls |
| Shimmer on the right | A smaller primary knob, offset below Decay, with Interval and Shade beneath and Shimmer CV alongside |
| Regeneration below the centre | Regen and its CV above adjacent stereo Send and Return pairs |
| Output on the right | Mix, its CV and Width leading down to the stereo output pair |
| Input and motion on the left | Drift Rate above the stereo input pair and the paired Drift and Envelope outputs |
| Freeze and Clear | Pads in the upper right, with each gate input directly connected by engraving below its pad |

Audio and CV outputs have distinct printed groups. Single, fine traces connect
related controls and inputs, with smaller shaping controls placed around the
main fields. These marks describe fixed control relationships; they do not
represent external patch cables. Send/Return
lettering makes the loop visible, without a line implying that it is already
connected. Stereo
partners stay adjacent and align within their pairs. The functional groups have
different centres, scales and heights; avoid distributing controls randomly or
aligning the whole panel to one grid. Use native controls, pads, lamps and line
art; the panel needs no screen or bespoke UI behaviour. The compact layout keeps the control and jack sizes used by the approved panel study.

## Construction

The existing reverb node makes mono convolution tails, with decay changed on
the main thread. Halos needs a stereo algorithmic core whose circulating state
survives modulation and mode changes. Keep the existing reverb and its users
unchanged.

Following [the module design guide](../module-design.md), compose the module from
ordinary routing, gains, filters and delays. Add reusable nodes for a stereo
diffuse reverb core and a pitch shifter. Keep the panel, mixing, extra Return
path and modulation sources outside those nodes. A local firmware flow can
produce Drift and Envelope. These are separate concerns, rather than a single
node containing the complete instrument.

The core exposes a stereo recirculation tap and a matching insert return, with
an insert blend and no pitch-specific controls. At zero blend its normal
feedback path is complete. The module supplies the pitch shifter and filters
for that insert, with a native DelayNode in this fixed cycle too. Freeze
bypasses the insert. This gives Shimmer access to circulating sound without
embedding a pitch effect in the reusable reverb node. The extra panel Return
path remains separate and rejoins the core's excitation input.

The core uses an eight-line feedback delay network, a normalised Householder
reflection, per-line damping and orthogonal stereo input/output projections. The
[Faust reverb library](https://faustlibraries.grame.fr/libs/reverbs/#fdnrev0)
documents a reusable FDN structure with per-band decay times. The shimmer branch uses a windowed
delay pitch shifter; the
[Faust pitch-shifter documentation](https://faustlibraries.grame.fr/libs/misceffects/#transpose_windowed)
describes overlapping read taps. These references explain techniques; any code
reuse requires its own attribution and licence review.

Allocate delay memory once per instance. Keep the audio thread free of growing
arrays, buffer reconstruction and UI timers. Scale timings with sample rate.
The wet engine and Send must stay finite and bounded under legal controls and
full-scale test input, including a direct or crossed Return patch. The dry path
at Mix zero must remain an unchanged copy of the input.

## Acceptance

The verification targets below guide the implementation. Automated checks render
the actual module offline at 44.1, 48 and 96 kHz. Listening and the longer live
performance run remain separate from those checks.

- An impulse on either input produces a distinct stereo tail; mono input uses
  the right normal, and two independent inputs remain independent on the dry path.
- Room, Plate, Hall and Cloud have measurably different reflection and build-up
  patterns, at matched Size and Decay.
- With Shimmer and Regen zero, measured mid-band decay follows the selected
  nominal time within 20 percent across representative sizes and modes.
- Mix zero passes dry audio unchanged; Mix one has no direct dry component.
  Width zero makes the wet outputs identical without changing the dry field.
- Every CV follows its documented units and limits. Unpatched CV contributes
  zero; Drift and Envelope affect nothing until patched.
- Shimmer zero removes the pitch branch. Isolated pitch-shifter tests confirm
  each interval on a steady tone; module tests confirm pitched energy in the tail.
- Send responds independently of Mix and Width. Unpatched Returns contribute
  zero. Direct and crossed cable loops render sound through the actual runtime.
- Freeze holds an excited tail within 1 dB of its initial RMS over 30 s, after
  the entry transition; silence stays silent. Clear empties it, including while
  Freeze is active, and reopening cannot restore stale pitched audio.
- Mode changes, live cable changes and parameter sweeps introduce no buffer
  reset, invalid samples or runaway output. Normal full-scale input keeps wet
  and Send peaks within ±2, including at the extremes of Shimmer and Regen.
- Save/import restores settings and cables, with the documented empty-tail
  behaviour. Power off releases processing and memory.

Then audition sparse plucks, sustained chords, noise bursts and an evolving
patch. Judge smoothness, low-level detail, stereo depth, mono compatibility,
shimmer harshness and sustained feedback by listening. Compare the four modes
at similar perceived loudness. A test that finds a tail is not a sound-quality
sign-off.

Record CPU and memory results with the machine, Chrome version and sample rate.
The initial live target is four instances at 48 kHz for ten minutes without
audio dropouts in the documented test environment, including mode transitions
and one instance with a self-patch. Revise algorithm cost before compromising
the audible quality or silently changing processing modes.

## Product principles

Halos ships free and open source with the same capabilities for everyone.
Every mode and route can be inspected and changed. Its ordinary reverb, shimmer,
control outputs and separate loop points make it useful across many patches.
Reusable audio nodes let other creators extend the work. Organic Ambiance's
existing visual language gives it a coherent, beautiful panel. Explicit cables
keep the evolving behaviour visible and playable, in line with Patchable's
flexible and extendible principles.

The first release includes all four modes, shimmer, Freeze, Clear, the explicit
loop and both CV outputs. Additional pitch voices, convolution files, tempo
sync, reverse and gated modes remain outside this spec.

## Current verification

Automated checks cover all four modes, each pitch interval,
nominal decay at two sizes, independent dry stereo, mono wet width, Mix CV,
explicit loops at maximum Shimmer/Regen, and a 30-second frozen tail within
1 dB.

The four-instance, ten-minute live performance target and subjective listening
review have not yet been signed off. This is the first playable implementation
for listening and refinement.
