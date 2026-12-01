---
title: Lay out the panel
description: Name a blank module, add its knobs, jacks and labels, and set their ranges.
layout: first-module
lesson: panel
---

:::LessonStep{title="Start an empty module" shows="blank"}
Open the [Workshop](https://rack.patchable.cv/workshop) in Google Chrome. On the
rail at the right edge, press **New module** (the plus), then **Blank module**.
:::

:::LessonStep{title="Name it" shows="named"}
Open **Properties** on the rail. With nothing selected it shows the module
itself. Set:

- **name** to `First Filter`. Racks and patches know the module by it.
- **label** to `FILTER`. It is what is printed on the panel.
- **category** to `Filters`, and **creator** to your own name.

Leave **hp**, the width, at 6. A field takes its value when you leave it or press
Enter.
:::

:::LessonStep{title="Add three knobs" shows="knobs"}
Open **Design** and press **Knob** under **Controls** three times. Drag them into
place, and set each in **Properties**.

Top, **id** `cutoff`:

- **size** 48, **min** 80, **max** 8000, **default** 800
- **curve** `exp`, **format** `hz`

Middle, **id** `res`:

- **size** 30, **min** 0, **max** 18, **default** 4

Bottom, **id** `amount`:

- **size** 30, **min** 0, **max** 4800, **default** 2400

An `exp` curve gives low frequencies as much of the turn as high ones, which is
how we hear them.
:::

:::LessonStep{title="Add the jacks" shows="jacks"}
From **Jacks**, add two **Input** jacks, with the ids `cv` and `in`, and one
**Output** with the id `out`. Drag them to where the picture has them. The places
needn't be exact.
:::

:::LessonStep{title="Print the labels" shows="panel"}
Parts don't print their own names. Add six **Label** parts from **Printing**, set
the **text** of each, and put it under what it names.

That is the whole front. Next, the circuit behind it.
:::
