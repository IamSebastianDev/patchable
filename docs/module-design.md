# Designing a module

Community modules are contributed as JSON in `community/modules`. Use the
existing UI; if it needs extending, open an issue first and agree on the platform
work before implementing it. See [Share your module](../apps/site/docs/docs/first-module/share.md).

Creators can add a quick reference in the Workshop as Markdown. It travels with the
module; right-click the module in the rack and choose Quick Reference to read it
alongside its inputs, outputs and controls. The module page on the site shows it too.

A quick guide. For how a line of modules gets its look, see
[Giving a creator an identity](creator-identity.md).

## Start with behaviour

- Say in one sentence what the module is for.
- List what goes in, what comes out, and what is turned or pressed by hand.
- Where it follows real hardware, **read the maker's manual first**. Memory is not
  enough: a first Pebbles built from it missed most of how Marbles works. Note what
  you leave out.

## Build it from parts

Reach for these in order.

1. **Wires alone.** What arrives at an input together is added, so mults and
   mixers need no nodes (Knots).
2. **Existing nodes.** The workshop lists each with what it does.
3. **A `firmware` node**, for logic that only this module wants: per sample, eight
   signal inputs, eight values, four outputs.
4. **A new node**, when it does one job another module would want too. Not as small
   as a counter, not as large as a whole module.

Useful pieces:

- **CV:** wire a signal to a knob's input and the two add up. The total is held to
  the knob's range, except on firmware `p` inputs, which have none. Signals are in
  the knob's own units, so put a `gain` between for an amount knob.
- **Buttons that step through choices:** a `chooser` node gives the number picked
  and a lamp per choice, for one list or two.
- **Memory:** `keep` in firmware is saved with the rack; `state` is not.
- **Loops:** an audio graph cannot loop back on itself without a delay. A node that
  needs its own output keeps that inside.

## Lay out the panel

- 15 pixels per HP, 380 tall. Leave the rows of the mounting holes for the header
  and footer.
- Put what is played most where it is largest. Group each CV jack with its knob, or
  keep jacks in rows with outputs set apart.
- No control draws its own name: add labels, and check that no line or decal runs
  through them.
- Light what has a state. A toggle without a lamp needs to be a square pad, which
  stays lit while on.
- A switch can use `appearance: 'slide'` for a miniature vertical slide selector.
- Input normals can chain: each input hears the preceding input until a cable
  replaces that connection. Use this for multiple groups that split when patched.
- An output jack's `normal` names the output it feeds while unused. Patching the
  source output breaks that feed; removing its last cable restores it. A wire
  from an output jack to an LED or meter monitors its final mixed signal.
- Prefer a part's own option (`size`, `dotted`, `cap`) over a rule in a finish.

## Finish it

- `creator`, `category`, `description`, and a name and description for every part
  (`withParts`).
- Defaults that make sound, or do something visible, as soon as it is patched.
- Nothing that is not a number may come out, including before the first trigger:
  one bad sample silences everything mixed with it.
- Power is 5 mA, plus the hungriest node once (at most 40), 1 for each further node
  and 1 per LED. A new node's `draw` should say how hard it works.

## Check it

1. A test of what it does, rendered offline, in `modules/test/`. For a new
   node, also in `nodes/test/`.
2. `npm run check`.
3. Look at it on the Modules page, beside its siblings, and powered in a rack.
4. Make a small demo patch and **listen**. A test that finds signal does not tell
   you it sounds right.

Adding a built-in is listed step by step under
[Putting a module into the app](creator-identity.md#putting-a-module-into-the-app).
