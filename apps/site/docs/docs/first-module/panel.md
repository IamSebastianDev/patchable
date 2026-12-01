---
title: Put the parts on the panel
description: Add the knobs, jacks and labels, and set their ranges.
layout: docs
---

# Put the parts on the panel

Arrange the parts as they sit here:

:::FirstFilter
:::

Open **Design** on the rail. Press a part's name to add it, drag it into place,
then open **Properties** to set it up. The places needn't be exact.

Add three knobs from **Controls**, top to bottom:

| Property | Cutoff   | Resonance | CV amount |
| -------- | -------- | --------- | --------- |
| id       | `cutoff` | `res`     | `amount`  |
| size     | 48       | 30        | 30        |
| min      | 80       | 0         | 0         |
| max      | 8000     | 18        | 4800      |
| default  | 800      | 4         | 2400      |
| curve    | `exp`    |           |           |
| format   | `hz`     |           |           |

An `exp` curve gives the low frequencies as much of the knob's turn as the high
ones, which is how we hear them.

From **Jacks**, add two **Input** jacks, with the ids `cv` and `in`, and one
**Output** with the id `out`.

Parts don't print their own names, so add six **Label** parts from **Printing**,
set the **text** of each, and put it under what it names.

**Next:** [Add the circuit](/docs/first-module/circuit)
