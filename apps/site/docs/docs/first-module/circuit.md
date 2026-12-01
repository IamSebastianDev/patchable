---
title: Add the circuit
description: Flip the module over, add two nodes and wire them.
layout: docs
---

# Add the circuit

Press **Flip between front and back**, beside the panel. The back is where the
module's behaviour is wired. Every part of the panel is there by its id, with a
pin to wire from or to.

On the back, **Design** offers nodes. Add these two, and set the **id** of each
in **Properties**:

- **Filter**, as `filter`. It does the filtering.
- **Gain**, as `depth`. It sets how much of the CV gets through.

Drag from one pin to another to wire them:

| From         | To                 | What it does                     |
| ------------ | ------------------ | -------------------------------- |
| `in`         | `filter` in        | The sound to filter              |
| `filter` out | `out`              | The filtered sound               |
| `cutoff`     | `filter` frequency | Where the filter cuts            |
| `res`        | `filter` Q         | The emphasis around that point   |
| `cv`         | `depth` in         | The control voltage              |
| `amount`     | `depth` gain       | How much of it to let through    |
| `depth` out  | `filter` detune    | Moves the cutoff up and down     |

The last three are worth a pause. A knob sets a value, and a wire into a node
adds to it. `detune` moves the filter's frequency in cents, 1200 to an octave. A
control voltage swings only about 1 either way, which would be inaudible, so the
`depth` gain multiplies it by what **Amount** says. At 2400, an LFO sweeps the
cutoff two octaves above and below where the knob stands.

When you are done, the back looks like this:

:::FirstFilterBoard
:::

**Next:** [Try it](/docs/first-module/try-it)
