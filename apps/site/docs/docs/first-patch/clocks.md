---
title: Clock a rhythm
description: Use one clock to drive a melody and a drum, then change their rhythmic relationship.
layout: first-patch
lesson: clocks
---

:::LessonStep{title="Hear the independent melody"}
Choose **Start audio**. [Sequencer](/modules/grundton-sequencer) already plays [Chimes](/modules/nada-instruments-chimes) with its internal timing.

[Drum](/modules/grundton-drum) reaches [Mixer](/modules/grundton-mixer) channel 2, but nothing strikes it yet. The [Clock](/modules/grundton-clock) isn't connected.

**Listen for:** a melody without a drum beat.
:::

:::LessonStep{title="Share a clock"}
Patch **Clock x1 → Sequencer Clock**. Turn Clock **Tempo**.

**Listen for:** the melody following the new tempo. The sequencer's own Tempo no longer controls it while Clock is patched.

Clock x1 sends four pulses per beat. Each pulse advances the sequence by one
step. For a signal overview, see [Signals in a patch](/docs/eurorack#signals-in-a-patch).
:::

:::LessonStep{title="Add a beat"}
Patch **Clock /4 → Drum Gate**. Use Mixer channel **2** to balance the drum against Chimes on channel **1**.

**Listen for:** one kick per beat while the melody takes four steps. Change Clock Tempo: both move together, keeping their rhythmic relationship.
:::

:::LessonStep{title="Change the relationship"}
Pull the cable from Drum Gate. Try **Clock /2 → Drum Gate** for two strikes per beat, then **Clock /8 → Drum Gate** for one every two beats.

Keep Sequencer on x1.

**Listen for:** the same melody against a different pulse. Try a hat or rim with Drum's Sound selector.
:::

:::LessonStep{title="Reset the phrase"}
Keep the other cables and patch **Clock /4 → Sequencer Reset**.

**Listen for:** a shorter fragment as the phrase returns to its first step each beat. Pull Reset's cable to hear the full sequence again.

A clock says when to advance; reset says where to begin again.
:::

:::LessonStep{title="Check the rhythm"}
If the drum is silent, check its Gate cable, Mixer channel 2, and Main level. Press Drum **Hit** to check its audio path.

**Export patch** keeps your version. **Reset example** removes your timing cables and restores the internally clocked melody.

Next, let chance choose pitches and a quantizer turn them into notes.
:::
