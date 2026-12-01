# @patchable/ui

The rack drawn with Nørd. It renders panels from module specs, shows grains and
reports what the user does. No Web Audio.

```ts
mount(() => Rack({ modules, cables, powered, screws, onPower, onPlug, onUnplug, onScrews }), {
  to,
});
```

Knobs, sliders, switches, buttons, meters, displays, jacks, LEDs, decals and pictures are
drawn. Only scopes are not yet.

Switches can be drawn as a toggle or a rotary selector. In the workshop, enter
their options and optional labels as comma-separated lists; the default is one of
the option values. A rotary switch snaps to each option as it is turned. The option it
stands on floats by it, where another can be picked. Wired to a number, such as
a `firmware` node's `p1`, a switch gives the position it stands on, from 0.

Rack and workshop draw every control with the same views, from the same model. A
`ControlHost` supplies what differs: in a rack, knobs turn the rack's values and
jacks take cables; while designing, nothing is connected.

The rack is a case on a canvas that pans and zooms. Modules are carried by their
panel to any free place; power and adding are on the rail beside it, with the
patch, the case size and the screws. Cables are plain lines in any of the sixteen
colours: the rack has a usual one, and a clicked cable can be given its own.

Two clicks on bare case, or beside it, ask for another module, which goes where the
clicks were if there is room. A right click offers what can be done with the module,
cable or jack there, or with the rack as a whole.

A display shows what is wired to it: the option a switch stands on, or what a node
has to show, such as a `scope` node's two traces or the text, lines or bars
of a `firmware` node. Its `style` is lit `glass`, an
`lcd` panel, or 14-`segment` letters (text only; traces stay on glass). It is an outlet for views, each
a kind with a drawing of its own (`display/view-drawings.ts`).

A node can offer a menu to a display, which draws it as native lists. What is
picked goes back to the node and is kept with the patch, not the module. A
`midi` node's menu picks the device and channel it hears; "Computer keys" is one
of the devices (`A W S E D …` from middle C, `Z` and `X` for octaves). Without
power the screen is blank and nothing can be picked. A `keys` node turns thirteen
buttons into pitch, gate and trigger.

Sampling is wired from parts. A `buffer` node holds a sound, either the last
eight seconds of its inputs ("Live input", held still by `freeze`) or one from a
library the app keeps in the browser, which starts with the app's built-in ones
(`apps/studio/src/sounds`, credited there). Its menu picks one, a file can be loaded
there or dropped on it, and "Edit" opens the library, where a sound can be renamed
or deleted (the app answers that with `manageSounds`). While `record` is up it
records a "Take". An exported patch carries the sounds picked in it.

A buffer's `sound` output is a wire of its own kind, read by a `player`, `grains`
or a `waveform`, which draws it with a mark wherever it is being read. `scatter`
makes the triggers a cloud of grains wants, and `crossfade` blends two signals.

A `line` is printed from an SVG path, so rings, frames and curves are all it. A
button or slider with a `lamp` naming an LED shows that LED's light inside
itself, a button with a clear cap. A `bipolar` LED takes a second colour below
zero. The `gilt` finish is a black panel printed in gold, and `porcelain` a white
one with dark plates, fluted black knobs and charcoal linework. Neither takes the
module's colour. `moulded` does: a flat painted panel with moulded plastic knobs
and plated jack nuts.

An LED may sit `behind` a decal, image or line, which then is thin pale material
in that shape: the LED is a soft pool of light seen only through it, and several
blend. An image lets light through where it is not transparent.

A knob, slider, switch, button or jack can have a `name` and a `description`, both
optional. Without a name it goes by its id.

`ModuleExplorer` is a page to look through every module at length: the catalog with
larger panels, and beside it the inputs, outputs, controls and power of one, which
can be added to the rack, opened in the workshop, exported or, if yours, deleted.

Space switches the whole rack on or off, wherever the focus is short of a field or
menu.

A rack can hold several supplies, each with its own switch, headers and load.
A power supply is a module like any other: a switch and a meter wired to a
`supply` node. Three are built in and you can design your own. A module
without a header, or in a rack without a supply, shows that it has no power. A
supply that is over its capacity browns out: the rack's LEDs dim and flicker.

The case can be turned over: behind each panel is its board, and a ribbon cable
runs from each module to a header of the supply. Drag them about by hand; whether
the rack also plugs modules in by itself is set beside it.

Everything in the rack is also listed beside it, where a click brings a module
into view. A patch can be exported to a file, which carries its modules, and
imported again.

Saved patches can be renamed and deleted where they are opened, and your modules
deleted from the workshop's list, which first says what uses them.

## Patching

Drag from jack to jack, either way round. Grab a patched input to move its cable,
or drop it on nothing to unplug; Delete unplugs a focused input.

## Workshop

`Workshop({ editor })` arranges a module's panel on the front and wires its nodes
on the back, with an inspector, the file actions and the spec as JSON beside it.

A click on bare canvas or panel, or Escape, deselects. Space held and dragged moves
the canvas, as scrolling does.

Shift, Cmd or Ctrl with a click chooses several, which move, delete and take a
colour or size together. Dragging from bare canvas or panel draws a rectangle that
chooses what it touches, controls on the front and nodes on the back, added to
what is chosen with Shift, Cmd or Ctrl. Dragging snaps controls and nodes into line, with guides; hold Alt to place
freely.

Modules are imported and exported as JSON files, under Source. A file that is not
a valid module is refused with the reasons, and what is open stays.

On the front, the parts are grouped too, and pointing at one floats a card with
what it is for and the part itself, drawn in the module's colour and finish.

On the back, the parts are listed by group and can be searched by name or by
what they do. Pointing at one floats a card beside the list, saying what it is
for and showing its ports; a click adds it. A new node type needs an entry in
`nodes/src/node-guide.ts`, as its type asks.

The plus on the rail starts a new module, blank or from an existing one. Dialogs
are native `<dialog>` elements enhanced by a directive: `createDialog(content)`,
then `openDialog(dialog, { caption, props })`, which resolves with the answer.

Undo and redo sit on the rail, and on Cmd or Ctrl with Z (and Shift). The editor
makes the model's grains, and each write to one records its reverse. What happens
in one tick is one step. Whatever moves continuously, as a drag does, writes
through `editor.quietly` until it is let go. A new model field must be made with
that `create`, not `grain`, or it will not undo.

Panels have mounting holes. The rack picks the screws that fill them, `slit`,
`phillips` or `knurled`, so a module on its own in the workshop shows bare holes.

Knobs, sliders and LEDs have a size too, a dial's or lamp's width or a track's
length, resized the same way; jacks are all one size.

An LED shows the signal wired into it while the rack is powered: as bright as it
is strong (`level`), or on past a threshold (`gate`). It rises at once and fades,
so short pulses are seen. Its `rounding` goes from square (0) to round (100).

The value of a knob or slider floats by it while it is pointed at or in use, and
can be typed over there. Its `format` says how it reads: a plain number, a note,
a `whole` number (which it also turns in), `percent`, `hz` or `time`.

No control draws a name. A label is a placeable thing of its own: text, size,
turn, colour, and a plate behind it, which is how the built-in modules mark
outputs. Its style can instead be torn tape (`marker`, `biro`), a label maker's
strip (`emboss`), fine print (`deco`), or written straight on the panel with a
felt tip (`felt`) or by hand (`hand`).

The workshop does not decide where modules are kept. It is given the saved ones
and an `onSave`; it shows what is unsaved, saves from the rail or with Cmd or Ctrl
and S, and asks before replacing unsaved changes. `mayLeave` asks the same for an
app that is about to switch away.

Both plus dialogs show modules as small panels, yours and the built-in ones on
two shelves behind a switch.

Wherever modules are searched, the words are looked for in their names,
descriptions, creators, categories and tags. Tags are typed into the properties,
with commas between them.

Layers, on the rail, lists what the module is made of: the panel's parts and what
is printed behind them, or the nodes on the back. A click selects; dragging a row
restacks. The properties of the selection follow, as they do under Design.

A click chooses and leaves the rail where it is; a double click on a part or node
also turns it to Properties.

## Styling

Tailwind utilities inline; a CSS file with `@apply` beside a component where that
gets unreadable. An app runs Tailwind and imports `@patchable/ui/theme.css`, which
holds the theme tokens.

A module names one of sixteen colours, picked in its properties. `theme/colors.css`
sets the panel tokens for each on `[data-color]`.

A finish says how a panel and its hardware are drawn: a style sheet in
`theme/finishes`, scoped to `[data-finish]`, which changes no layout and takes its
colours from the tokens. There are `machined`, the default, `gilt`, `porcelain` and
`moulded`.

On the board, pointing at a wire, or at a pin with wires, fades all the others.

A part or node can be locked from its right click menu. It can still be chosen and
its properties edited, but not dragged, nudged, resized, cut or deleted. The layer
list marks it with a padlock, which unlocks it. The lock is saved with the module,
and a copy starts without it.

Decals are geometric shapes placed on a panel like any control, in the colour's
second ink, or in a colour of their own. A picture can be placed the same way,
picked from the parts or dropped on the panel: it is redrawn no larger than 768
pixels and carried in the module as a data URL. Both lie behind everything else,
take no part in wiring and work in every finish. A selected one has a grip at its
corner to resize it (with Shift, keeping its shape), and either can blend with the
panel under it. The
rectangles (square, frame and bar) take a `rounding` too, from sharp (0) to as
round as their shorter side allows (100).

A node that runs code, `firmware`, has it under the stage, in a drawer that
stays while the module runs. The code is coloured, its lines are numbered and a
line that is wrong is marked. Apply, Cmd or Ctrl with Enter, or leaving the field
takes it. `patched[0]` and so on say whether a cable, or another node, is patched
to an input. Code ending in `return () => { ... }` runs what is above once and the
returned function per sample. A running module gets it without stopping, and what is wrong with it is
said underneath. A comment such as
`// @in1 Strike` names that port on the board. The code is saved with the module. It runs once per sample on
the audio thread, with no page to reach. Its loops share a million rounds for
each block of 128 samples, past which it stops with an error. What takes long
without a loop, such as deep recursion, can still freeze the tab.

Given a `bench`, the workshop shows its rail of sources and listeners down the left, with what
the module would draw, and a run button: running, the module is played and patched to the rail by hand; any change
to it stops the run.
