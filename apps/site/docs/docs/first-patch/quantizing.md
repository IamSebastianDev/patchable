---
title: Quantize a melody
description: Patch random voltages through a quantizer to choose notes from a musical scale.
layout: first-patch
lesson: quantizing
---

:::LessonStep{title="Hear unquantized pitch"}
Choose **Start audio**. **[TNY RND](/modules/tny-rnd) Step → Oscillator V/Oct** and **[Oscillator](/modules/grundton-oscillator) Tri → MICRO OUT** are ready. [TNY QNT](/modules/tny-qnt) isn't in the pitch path yet.

**Listen for:** random pitch jumps that don't necessarily land on familiar notes. RND chooses voltages without knowing musical scales.
:::

:::LessonStep{title="Move the pitch cable"}
Drag from the oscillator's patched **V/Oct** input to **QNT IN**.

This moves the existing cable's end, giving you **RND Step → QNT IN**.

**Listen for:** the oscillator temporarily returning to its base pitch. QNT receives the random voltage, but its output isn't connected yet.
:::

:::LessonStep{title="Complete the quantized path"}
Patch **QNT OUT → Oscillator V/Oct**.

**Listen for:** random pitches constrained to the starting minor pentatonic scale. QNT chooses a nearby permitted note for each incoming voltage.

The rhythm still comes from RND; a quantizer changes pitch choices, not timing.
:::

:::LessonStep{title="Choose rules for chance"}
Change QNT **Scale**. Try major, minor, whole tone, and chromatic. Chromatic allows every semitone; pentatonic allows fewer notes.

**Listen for:** the changing musical character while the random source keeps choosing new voltages.
:::

:::LessonStep{title="Separate pitch from pace"}
Turn QNT **Bias** to move the result along the scale. Then change RND **BPM**.

**Listen for:** two independent changes: which notes are possible, and how quickly new ones are chosen. Oscillator Freq still sets the base register.
:::

:::LessonStep{title="Quantize a glide"}
Replace QNT IN's cable with **RND Soft → QNT IN** and raise RND **Lag**.

**Listen for:** steps between allowed notes as a gliding voltage crosses their boundaries. Compare **RND Soft → Oscillator V/Oct** directly for unquantized slides, then restore QNT's path.

**Export patch** keeps your melody.

If pitch stops changing, check QNT IN and OUT. **Reset example** restores the original direct Step connection.

Next, let those notes strike a resonator and ring through reverb.
:::
