---
title: Make a sound
description: Choose raw material for a patch, from pure tones to buzzing waves and rushing noise.
layout: first-patch
lesson: making-sound
---

:::LessonStep{title="Hear the raw material"}
Choose **Start audio**. [Grundton Oscillator](/modules/grundton-oscillator) starts with **Sine** patched into MICRO **OUT**.

**Listen for:** a smooth tone at about 262 Hz, middle C.
:::

:::LessonStep{title="Compare waveforms"}
Drag **Oscillator Tri → MICRO OUT**, then try **Saw**, **Sqr** (square), and **Sine** again. Leave Freq alone for now.

An input takes one cable, so each new one replaces the last.

**Listen for:** soft, bright, hollow, and smooth sounds at the same pitch. Each waveform has a different pattern of overtones. Keep VLM low as their loudness can differ.
:::

:::LessonStep{title="Choose a register"}
Patch **Oscillator Saw → MICRO OUT**, then drag **Freq** down toward a bass register and up toward a whistle. Try **Tune** for finer changes.

**Listen for:** pitch moving while the bright character of the wave remains. A low saw could become a bass; a higher one could become a lead.
:::

:::LessonStep{title="Try an unpitched source"}
Patch **Noise White → MICRO OUT** from [Grundton Noise](/modules/grundton-noise), then **Noise Pink → MICRO OUT**.

**Listen for:** bright hiss versus a darker rush. Moving the oscillator's Freq now has no effect: you're hearing a different module. Noise could become wind, percussion, or a texture.
:::

:::LessonStep{title="Blend the noise"}
Patch **Noise Mix → MICRO OUT** and turn the Noise module's **Mix** knob from one end to the other.

**Listen for:** all white at the left, all pink at the right, and every shade of hiss between them.
:::

:::LessonStep{title="Find your starting sound"}
Patch the source you like best into MICRO **OUT**. **Export patch** keeps it.

If it's silent, check Power, VLM, and the cable into MICRO. **Reset example** restores the Sine connection and starting pitch, with audio off.

Next, you'll shape a saw with a filter and let another signal keep it moving.
:::
