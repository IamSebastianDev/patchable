---
title: Using the Studio
description: Build a rack of your own, patch it, power it, and save or record what it plays.
layout: docs
---

# Using the Studio

The [Studio](https://rack.patchable.cv) is where you build racks of your own. It
opens with a patch called INTRO. Switch it on with the power button in the top
bar, or press **Space**, to hear it.

The case sits in the middle. The bar on the right holds the patch actions, undo
and redo, and three sections: **Setup**, **Modules** and **Patch**.

## Move around

Drag empty space or scroll to move the view. Hold ⌘ (or Ctrl) while scrolling to
zoom. **F** fits the case into view, and the percentage in the corner resets it.

## Add and arrange modules

Double-click an empty spot in the case, or right-click it and choose **Add module
here…**. Search by name, browse by category, or look under **Yours** for modules
in your library.

Drag a module by any part of its panel that isn't a control. Right-click it to
duplicate it, reset its knobs, pull its cables, open it in the Workshop, or
remove it. The **Modules** section lists everything in the rack and brings the
one you click into view.

Under **Setup**, **Case** sets the width in HP, the number of rows, the case
style and the screws. The case won't shrink below what is in it. The button
beside a row turns it into a 1U row and back, and asks first if that would remove
modules.

## Patch and listen

Drag from one jack to another to run a cable. To remove it, drag its plug into
empty space, or right-click the jack or cable. Click a cable to pick it: **Setup**
then offers its color and opacity, and **Delete** unplugs it. The same section
sets the look of every other cable.

Turn knobs by dragging up or down, with Shift for finer steps. Double-click a
knob to put it back.

Rest the pointer on a jack or cable to probe it: a small live trace of the signal
there, with its pitch or level. Volume and mute are in the top bar.

## Power

A new rack comes with a power module, and new modules are plugged into it for
you. A module marked **no power** has no cable to a supply. Flip the rack with the
button at its top left to look behind the case and move power cables by hand.
Turn off **Auto-wire new modules** under **Setup** if you'd rather plug in
everything yourself.

[How Eurorack works](/docs/eurorack#power) explains why a supply can run out.

## Save and share

**Save patch** keeps the rack under a name, and **Open a patch** brings it back.
The list also holds the built-in patches; saving one of those makes your own
copy. The rack you're working on survives a reload even before you save it.

The **Patch** section has **Export** and **Import…** for patch files, and **Copy
link** to send someone the patch. A file carries your own sounds and a link does
not. See [Share a patch](/docs/share-a-patch).

Everything stays in this browser. Export what you want to keep elsewhere.

## Record

While the rack is on, the record button in the top bar takes down what it plays.
Press it again, or switch the rack off, to download a WAV file.

## Play it with keys or MIDI

Add **IO Systems MIDI** and choose a device on its screen. The browser asks
permission to use MIDI devices. Patch **PTCH** to an oscillator's **V/Oct** and
**GT** to an envelope's **Gate**.

Without a device, your computer keys work as one: the row starting at **A** plays
upwards from middle C, with sharps on the row above, and **Z** and **X** shift
down and up an octave.

## Turn knobs from a MIDI controller

Right-click a knob, choose **Map to CC…** and move a knob or fader on your
device. The knob on screen follows it from then on, at once, over its whole
range; no MIDI module is needed. The same menu offers **Remap…** and **Remove
mapping**. One control may turn several knobs.

Mappings are saved with the patch, in files and links too, and know a device by
its name: two identical controllers count as one. A copy of a module starts
without mappings. If you refused the browser MIDI access, allow it in the site
settings and map again.

## Shortcuts

| Key or gesture         | Does                                   |
| ---------------------- | -------------------------------------- |
| Space                  | Switch the rack on or off              |
| M                      | Mute                                   |
| N                      | Night mode                             |
| F                      | Fit the case into view                 |
| Delete                 | Remove the picked module or cable      |
| ⌘Z, ⇧⌘Z                | Undo, redo                             |
| ⌘S                     | Save the patch                         |
| ?                      | Show or hide the shortcuts in the rack |
| Double-click           | Add a module, or reset a knob          |
| Right-click            | Open a menu                            |

Outside macOS, use Ctrl for ⌘.

## If something is wrong

- **No sound:** check that the rack is switched on, the volume is up, and a cable
  reaches an output module.
- **One module is silent:** look for **no power** on it, then follow its cables
  from the source to the output, probing as you go.
- **The rack browns out:** the supply is overloaded. Remove modules or add another
  supply.
- **A large rack stutters:** turn on **Performance mode** in Settings. Lights that
  only follow a signal stay dark and animations stop; the sound stays the same.
- **Something looks or behaves oddly:** use Google Chrome.
