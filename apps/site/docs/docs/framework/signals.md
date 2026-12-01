---
title: Nodes and signals
description: The processing nodes inside a module, their ports, and custom firmware.
layout: docs
---

# Nodes and signals

Nodes do a module's work: oscillators, filters, envelopes, sequencers,
quantizers, effects and more. The Workshop's node list says what each one does
and takes.

## Ports

Each port has a type, which decides what may be wired to it:

| Type    | Carries                                                       |
| ------- | ------------------------------------------------------------- |
| `sig`   | A signal at audio rate: audio, CV or a gate                   |
| `param` | A number that a control or a signal can move smoothly         |
| `value` | A plain number; some also add a signal to it                  |
| `enum`  | One of a fixed set of choices                                 |
| `view`  | Something a display shows                                     |
| `sound` | A stretch of recorded audio                                   |

Audio swings between -1 and 1. Pitch CV counts 1 per octave. A gate is on above
0.5. Wires that arrive at the same input are added, so a mixer or multiple can
be wires alone. A circuit cannot feed back into itself without a delay.

## Firmware

When no node does what a module wants, a `firmware` node runs code of its own. It
has eight signal inputs, eight values and four outputs, and can draw on a display.
The code runs on the audio thread, where it cannot reach the page. The Workshop
shows the source, and asks before running code from a module you import.

## Power

A module's draw follows from what is inside it: a base amount, its hungriest
node, a little for each further node, and 1 mA per lamp. A supply node is what
makes a module a power module.

## Adding a node

A node is platform work rather than a module contribution. It earns its place
when it does one job that another module would want too.
[Open an issue](https://github.com/IamSebastianDev/patchable/issues) first.
