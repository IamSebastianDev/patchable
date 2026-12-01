---
title: Build your first module
description: Make a small low-pass filter in the Workshop, from an empty panel to a file you can share.
layout: docs
---

# Build your first module

You will make a small filter: sound goes in, the highs are cut away, and a
control voltage can move the point where the cut happens. It takes three knobs,
three jacks and two nodes, and no code.

Use Google Chrome and open the
[Workshop](https://rack.patchable.cv/workshop). Patching a module is easier to
follow if you have patched a few; if not, start with
[Patching your first rack](/docs/first-patch).

## 1. Start an empty module

1. On the rail at the right edge, press **New module** (the plus), then
   **Blank module**.
2. Open **Properties** on the rail. With nothing selected it shows the module
   itself.
3. Set **name** to `First Filter`, **label** to `FILTER`, **category** to
   `Filters`, and **creator** to your own name. Leave **hp**, the width, at 6.

The name is how racks and patches know a module. The label is what is printed on
its panel. A field takes its value when you leave it or press Enter.

## 2. Put the parts on the panel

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

## 3. Add the circuit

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

## 4. Try it

Flip back to the front and press **Run the module, or stop to edit it**. The rail
on the left feeds and listens to your module. Start with the volume low.

1. Drag from **Saw** on the rail to your **In**, and from your **Out** to
   **Out** on the rail. You should hear a buzzing tone.
2. Turn **Cutoff**. Down, the tone gets dull; up, it gets bright.
3. Raise **Res**, then turn **Cutoff** again. The sweep now whistles.
4. Drag from **LFO** to your **CV**. The filter opens and closes by itself.
   Change the LFO's rate on the rail, and **Amount** on your module.

Hearing nothing? Flip to the back and compare the wires with the table. Press the
run button again to stop and edit; changing the panel stops it too.

## 5. Describe it, save it, and check the file

Select each knob and jack and give it a **name** and a **description**. People
read these in the rack and on a module's page. Then select nothing and set the
module's **description**, for instance "A low-pass filter with a CV input."

Press **Save to your library** on the rail, or ⌘S (Ctrl+S). Your filter is now
in the Studio's module picker, ready to go into a rack.

To get it as a file, open **Source** on the rail. **Problems** should say
**None**. Press **Export** to download the module as JSON, and **Import…** to
open that file again. This file is all someone else needs.

[Open the finished filter in the Workshop](https://rack.patchable.cv/workshop?module=https%3A%2F%2Fpatchable.cv%2Fguides%2Ffirst-filter.json)
to compare it with yours.

## Where to go next

- Give it a look of its own with **color** and **finish** in the module's
  properties, and with lines and decals under **Printing**.
- Add an LED, or a second CV input for **Res**.
- [Share your module](/docs/first-module/share) through a pull request.
- [Module files](/docs/framework/modules) explains what is in the JSON.
