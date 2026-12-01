---
title: Put the parts on the panel
description: Add the knobs, jacks and labels, and set their ranges.
layout: docs
---

# Put the parts on the panel

Open **Design** on the rail. Press a part's name to add it, then open
**Properties** to set it up. You can drag parts into place, or type the **x** and
**y** below.

Add three knobs from **Controls**:

| Property | First knob | Second knob | Third knob |
| -------- | ---------- | ----------- | ---------- |
| id       | `cutoff`   | `res`       | `amount`   |
| x        | 45         | 45          | 45         |
| y        | 90         | 164         | 224        |
| size     | 48         | 30          | 30         |
| min      | 80         | 0           | 0          |
| max      | 8000       | 18          | 4800       |
| default  | 800        | 4           | 2400       |
| curve    | `exp`      |             |            |
| format   | `hz`       |             |            |

An `exp` curve gives the low frequencies as much of the knob's turn as the high
ones, which is how we hear them.

Add two **Input** jacks and one **Output** from **Jacks**:

| Part   | id    | x   | y   |
| ------ | ----- | --- | --- |
| Input  | `cv`  | 45  | 280 |
| Input  | `in`  | 24  | 336 |
| Output | `out` | 66  | 336 |

Parts don't print their own names, so add six **Label** parts from **Printing**
and set the **text** of each:

| text   | x   | y   |
| ------ | --- | --- |
| Cutoff | 45  | 125 |
| Res    | 45  | 192 |
| Amount | 45  | 252 |
| CV     | 45  | 304 |
| In     | 24  | 360 |
| Out    | 66  | 360 |

**Next:** [Add the circuit](/docs/first-module/circuit)
