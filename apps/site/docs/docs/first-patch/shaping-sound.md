---
title: Shape it and make it move
description: Sculpt a saw wave with a filter, then let a slow wave animate its tone.
layout: first-patch
lesson: shaping-sound
---

:::LessonStep{title="Hear the voice through a filter"}
Choose **Start audio**. The ready audio path is **[Oscillator](/modules/grundton-oscillator) Saw → Filter In**, then **Filter Low → MICRO OUT**.

[Grundton Filter](/modules/grundton-filter) removes and emphasizes parts of the saw. The [LFO](/modules/grundton-lfo) is connected to its CV input, but the CV amount starts at zero.

**Listen for:** a steady, rounded buzz at one pitch.
:::

:::LessonStep{title="Sculpt the tone"}
Turn Filter **Cutoff** down and up slowly, leaving the oscillator's Freq alone.

**Listen for:** a dark, muffled bass opening into a bright buzz. The source pitch stays steady while the filter changes how much of its upper spectrum gets through.
:::

:::LessonStep{title="Give the sweep an edge"}
Raise **Res** a little, then sweep Cutoff again. Keep Res below its highest settings for now. Try a little **Drive** too.

**Listen for:** resonance adding a vocal emphasis around the cutoff, and Drive roughening the sound.
:::

:::LessonStep{title="Let CV turn the filter"}
Return Cutoff to around **600 Hz**. Slowly raise Filter's small **CV** amount knob to around **2400**.

The plum cable is **LFO x1 → Filter CV**. For a signal overview, see
[Signals in a patch](/docs/eurorack#signals-in-a-patch).

**Listen for:** the filter opening and closing without your hand on Cutoff. A control voltage, or CV, is changing its tone over time.
:::

:::LessonStep{title="Choose the pace of movement"}
Turn LFO **Rate** down for a slow breath, then up for a wobble. Reduce Filter CV if the sweep goes too far.

**Listen for:** the same sound moving at a different pace. The LFO is a control source here; it isn't connected directly to the speakers.
:::

:::LessonStep{title="Move the modulation cable"}
Pull the cable from Filter CV and reconnect **LFO x1.3 → Filter CV**.

**Listen for:** the sweep running 1.3 times as fast. Both LFO outputs exist at once, ready to control different destinations.

**Export patch** keeps your sweep.

If the patch goes silent, lower Res, raise Cutoff, or choose **Reset example**.

Next, turn this continuous voice into notes.
:::
