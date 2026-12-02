---
title: Grow a melody
description: Grow an evolving melody from chance, scales, resonators, and reverb.
layout: first-patch
lesson: garden
---

:::LessonStep{title="Let the patch choose notes"}
Choose **Start audio**. [TNY RND](/modules/tny-rnd) sends pitch through [QNT](/modules/tny-qnt) to [Chimes](/modules/nada-instruments-chimes); its Gate strikes Chimes Strum. Chimes Odd reaches MICRO through [Reverb](/modules/grundton-reverb).

**Listen for:** a changing melody with overlapping bell-like notes. The beat is regular; the pitches are chosen as it plays.
:::

:::LessonStep{title="Choose a different world of notes"}
Change QNT **Scale**, then slow RND **BPM** for space between strikes or speed it up for overlapping notes.

**Listen for:** a different collection of notes and a different density. **Reset example** restores the starting settings, but won't repeat the same random melody.
:::

:::LessonStep{title="Change the material"}
Move Chimes **Structure** and **Position**.

**Listen for:** the bell's material and the place it seems to be struck changing. Raise **Damping** to let notes ring longer, then lower it to shorten them.
:::

:::LessonStep{title="Try another resonator"}
Click Chimes **Model** to try a chord or string instead of the bar model.

**Listen for:** the same pitch generator playing a different instrument. Chimes makes its own decaying sound, so this patch doesn't need a separate oscillator and envelope.
:::

:::LessonStep{title="Put it in a room"}
Increase Reverb **Size** and **Mix**, then lower Mix again.

**Listen for:** individual plucks blurring into a texture, then becoming clear again. MICRO takes one audio channel, so this patch uses Reverb L. A stereo output could use both sides.
:::

:::LessonStep{title="Take your version with you"}
**Export patch** keeps your current patch. Save [MICRO](/modules/micro) from its catalog page to your Studio library before opening it there.

Try another voice for the same pitch generator, or keep the resonator and give it a fixed sequence. The [module catalog](/modules) is there when you need another job done.

If it goes silent, choose **Reset example**, then **Start audio** again.
:::
