---
title: Patch a sequence
description: Connect pitch, gates, and an envelope to turn a continuous sound into a bassline.
layout: first-patch
lesson: sequencing
---

:::LessonStep{title="Start with a drone"}
Choose **Start audio**. The [oscillator](/modules/grundton-oscillator), [filter](/modules/grundton-filter), and [Amp](/modules/grundton-amp) are connected to MICRO. The control cables are yours to patch.

**Listen for:** a quiet, continuous bass tone, even though the [Sequencer](/modules/grundton-sequencer) lights are moving. The [Envelope](/modules/grundton-envelope) isn't controlling it yet.
:::

:::LessonStep{title="Give the oscillator notes"}
Patch **Sequencer CV → Oscillator V/Oct**.

**Listen for:** the tone stepping through a repeating pitch pattern. Move a note fader and listen for that step on the next pass.

The sequencer sends pitch CV, not audio. Each volt raises the oscillator by an octave.
:::

:::LessonStep{title="Trigger the envelope"}
Patch **Sequencer Gate → Envelope Gate**.

Watch the envelope's lights start moving with the active steps. You still hear the continuous tone because the envelope hasn't reached the amplifier yet.

A gate says when a note is active; an envelope turns it into a changing shape.
For a signal overview, see [Signals in a patch](/docs/eurorack#signals-in-a-patch).
:::

:::LessonStep{title="Shape the loudness"}
Patch **Envelope Out → Amp CV 1**, the input jack beside the first channel's level knob.

Then turn the Amp's **Level 1** knob all the way down. This removes its constant level so the envelope alone opens the amplifier.

**Listen for:** separate plucks and rests instead of a continuous stepped tone.
:::

:::LessonStep{title="Change the articulation"}
Click a lit sequencer pad to make that step rest. Increase Envelope **D** (Decay) to lengthen a pluck. Raise **S** (Sustain) to keep more sound while a gate is high, or **A** (Attack) for a softer beginning.

**Listen for:** the same notes taking on a different rhythm and feel.
:::

:::LessonStep{title="Give one envelope two jobs"}
Keep the Amp cable and add **Envelope Out → Filter CV**. One output can feed several inputs.

Filter's CV amount is already above zero. Every note now opens the filter as well as the amplifier.

**Listen for:** a brighter attack. Sweep Cutoff and adjust CV amount while the loop plays.
:::

:::LessonStep{title="Keep your bassline"}
**Export patch** keeps your cables and settings.

If it's silent, check that some pads are on, Envelope Out reaches Amp CV 1, and VLM is above zero. Turning Level 1 up briefly should restore a drone. **Reset example** returns to the starting drone with only its audio cables.

Next, perform the finished bassline.
:::
