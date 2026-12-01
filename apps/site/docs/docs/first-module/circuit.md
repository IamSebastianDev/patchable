---
title: Add the circuit
description: Flip the module over, add two nodes and wire them.
layout: first-module
lesson: circuit
---

:::LessonStep{title="Flip it over" shows="back"}
Press **Flip between front and back**, beside the panel. The back is where the
module's behaviour is wired. Every knob and jack is there by its id, with a pin
to wire from or to.
:::

:::LessonStep{title="Add two nodes" shows="nodes"}
On the back, **Design** offers nodes. Add these, and set the **id** of each in
**Properties**:

- **Filter**, as `filter`. It does the filtering.
- **Gain**, as `depth`. It sets how much of the CV gets through.
:::

:::LessonStep{title="Wire the sound" shows="sound"}
Drag from one pin to another:

- `in` to `filter` **in**
- `filter` **out** to `out`

Sound now goes in, through the filter, and out again.
:::

:::LessonStep{title="Wire the knobs" shows="controls"}

- `cutoff` to `filter` **frequency**, where the filter cuts
- `res` to `filter` **Q**, the emphasis around that point
:::

:::LessonStep{title="Wire the CV" shows="wired"}

- `cv` to `depth` **in**
- `amount` to `depth` **gain**
- `depth` **out** to `filter` **detune**

A knob sets a value, and a wire into a node adds to it. `detune` moves the cutoff
in cents, 1200 to an octave. A control voltage only swings about 1 either way, so
`depth` multiplies it by what **Amount** says. At 2400, an LFO sweeps two octaves
above and below where **Cutoff** stands.
:::
