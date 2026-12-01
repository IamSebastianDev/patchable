---
title: Framework
description: How Patchable is put together, from a module file to the sound in your browser.
layout: docs
---

# Framework

Patchable is a Eurorack-inspired Web Audio framework, and the Studio is one app
built with it. This site is another: the racks in the lessons are the same ones
the Studio runs.

## A module is data

A module is a description, not a program: what is on its panel, which processing
nodes it has, and how the two are wired. The Workshop edits that description, and
the rack plays it. This is why a module can travel as a single JSON file, and why
anyone can open one to see how it works.

- [Module files](/docs/framework/modules) describes the format.
- [Nodes and signals](/docs/framework/signals) describes what happens inside.
- [Patches and storage](/docs/framework/patches) describes how racks are saved
  and shared.

## Packages

The code lives in `packages/@patchable`:

| Package   | Job                                                         |
| --------- | ----------------------------------------------------------- |
| `spec`    | The module and patch formats, and their validation          |
| `nodes`   | The audio nodes a module is built from, on Web Audio        |
| `runtime` | Turns a module description into a running module            |
| `rack`    | Racks, cables, power, MIDI, recording and sounds            |
| `modules` | The built-in modules                                        |
| `editor`  | The editing model behind the Workshop                       |
| `ui`      | Panels, controls, the rack and the Workshop, with the theme |

The apps are in `apps/studio` and `apps/site`. The interface is written with
[Nørd](https://docs.nordjs.dev).

## No server

The Studio runs entirely in your browser and keeps your work there. It is built
for Google Chrome.
