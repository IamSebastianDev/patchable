---
title: Module files
description: The parts of a module description, and how they are connected.
layout: docs
---

# Module files

A module is a JSON file. The Workshop writes it for you, so you don't need to
edit one by hand, but it is readable and checked strictly: a misspelled field is
an error rather than silently ignored.

## What it says about itself

`id`, `name` and `creator` are required. Modules have a stable `id` such as
`Grundton:Oscillator`, which saved racks and patches use to identify them.
`creator`, `category`, `tags` and `description` are how a module is found.
`category` is one of Sources, Drums, Sequencers, Clocks, Controllers, Modulation,
Filters, Amplifiers, Mixers, Effects or Utilities. `hp` is its width and
`height` is `3u` or `1u`. `color` and `finish` set its looks.

## Three lists

| List       | Holds                                                    |
| ---------- | -------------------------------------------------------- |
| `controls` | The panel: knobs, jacks, buttons, lamps, labels, artwork |
| `nodes`    | The circuit: processing nodes and their starting values  |
| `wires`    | The connections between controls and nodes               |

Every control and node has an `id`. A wire is a pair, from a source to a target.
Either end names a control, or a node and one of its ports:

```json
{
  "id": "A maker:Quiet",
  "name": "Quiet",
  "creator": "A maker",
  "hp": 4,
  "controls": [
    { "kind": "jack", "id": "in", "dir": "in", "x": 30, "y": 280 },
    { "kind": "knob", "id": "level", "min": 0, "max": 1, "default": 0.5, "x": 30, "y": 120 },
    { "kind": "jack", "id": "out", "dir": "out", "x": 30, "y": 340 }
  ],
  "nodes": [{ "id": "amp", "type": "gain" }],
  "wires": [
    ["in", "amp.in"],
    ["level", "amp.gain"],
    ["amp.out", "out"]
  ]
}
```

Positions are in panel pixels, at 15 per HP and 380 tall, and mark the center of
a part. A module with only jacks needs no nodes: wiring one input to several
outputs makes a passive multiple.

## Artwork and sharing

Labels, lines and decals are controls too. Images are carried inside the file, so
opening someone's module asks nothing of any server.

[Build your first module](/docs/first-module) walks through making one.
