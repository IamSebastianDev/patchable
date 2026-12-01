---
title: How Eurorack works
description: Cases, power, panels, and signals, and how Patchable follows them.
layout: docs
---

# How Eurorack works

Eurorack is a format for modular synthesizers. Instead of one instrument with a
fixed signal path, you choose small modules, mount them side by side, and decide
with cables how they work together. Patchable follows the format's ideas closely
enough that what you learn here carries over to hardware, and simplifies where a
browser lets it.

## Cases and panels

Modules are screwed into the rails of a case. A full-height row is called **3U**.
Width is counted in **HP**, horizontal pitch: a narrow utility might be 2 HP, a
large voice 20 or more. Some cases add a short **1U** row for utilities.

In the Studio you choose how many rows your case has and how wide they are, and
place modules wherever they fit.

## Power

Modules don't run by themselves. A power supply sits in the case and feeds each
module through a ribbon cable behind the panels. Every module draws some current,
measured in **mA**, and a supply can only give so much.

Patchable models this. A power module has a limited capacity and number of
headers. Load it past its capacity and the rack browns out; load it far enough
past and the supply trips. Flip the rack to look behind the case and move power
cables by hand.

## Jacks and cables

The sockets on a panel are **jacks**. An output sends a signal; an input receives
it. A cable runs from an output to an input.

One output can feed several inputs. An input takes one cable. Some inputs are
**normalled**: while nothing is patched into them, they take the signal of
another jack, and plugging in replaces it.

Nothing is heard until a signal reaches an output module. A module that makes
sound is not connected to your speakers just by being in the case.

## Signals in a patch

Every cable carries the same kind of thing, a voltage that changes over time.
What differs is the job it does, and that tells you what to connect and what you
should expect to happen.

### Audio carries sound

Audio is the sound you hear. An oscillator makes it, sound modules such as
filters change it, and an output sends it to your speakers. A basic voice is
**oscillator → filter → output**. Try it in
[Make a sound](/docs/first-patch/making-sound).

### CV changes a value

Control voltage (CV) carries a value for a module to use. It can set pitch or
change a control such as filter cutoff. A sequencer sends stepped pitch CV to an
oscillator's **V/Oct** input; an LFO sends a smoothly changing CV to a filter's
**CV** input. The destination jack determines how that value is interpreted.
CV changes a sound, but it does not carry the sound you hear. Try these
connections in [Shape it and make it move](/docs/first-patch/shaping-sound) and
[Patch a sequence](/docs/first-patch/sequencing).

Pitch follows **one volt per octave**: raise the voltage by one and the note
rises by an octave.

### Gates trigger or hold an event

A gate changes between inactive and active. A sequencer can hold its Gate output
active for the length of a note, opening an envelope; a short gate, often called
a trigger, can strike a drum. This is control information, not audio.

### Clocks keep time

A clock sends regular pulses so modules can act together. Each pulse can advance
a sequencer or trigger a drum. Divided clock outputs send fewer pulses, creating
slower rhythms. A gate can stay active while a note is held; a clock marks
repeating points in time. See [Clock a rhythm](/docs/first-patch/clocks) to send
one clock to both a melody and a drum.

## Where Patchable differs from hardware

- Voltages are numbers. Audio swings between -1 and 1 rather than several volts,
  a gate is 0 or 1, and pitch still counts 1 per octave.
- A CV input usually works in the units of the knob it moves, so an amount
  control may read in hertz or seconds.
- Nothing can be damaged. Any output can be patched into any input.

Colored cables are a habit, not a rule. Read the jack labels to confirm what each
connection does.

Next, learn your way around in [Using the Studio](/docs/studio), or go straight
to [Patching your first rack](/docs/first-patch).
