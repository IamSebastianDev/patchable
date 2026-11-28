# @patchable/rack

The state of a rack and the audio that follows it. No DOM.

```ts
const rack = createRack({ patch, openAudio: openLiveAudio });
rack.togglePower();
rack.modules()[0].values.tune.set(220); // the audio follows the grain
rack.setScrews('phillips');

const id = rack.add({ spec, source }); // also while powered
rack.remove(id); // its cables go with it
rack.patch(); // all of it as plain data, kept current
rack.replace(otherPatch);
```

Modules sit anywhere in a case of `size.rows` rows, each `size.hp` wide. `move`
refuses a place without room, `resize` never shrinks below what is in the case,
and `add` takes the first free place, adding a row to a full case.

A supply is a module with a `supply` node; there may be several, each switched,
loaded and tripped for itself (`power`, by id). a rack has one, and adding another
replaces it. Only it and the modules plugged into it are built. `load` is what they
draw, from their nodes and LEDs; past `TRIP_AT` times the capacity it trips, and
the next switch on resets it.

`wired` says what is in each header. A rack wires itself unless `setAutowire(false)`:
what comes in, or is left waiting, is given a free header. `connectPower` and
`disconnectPower` move a module's cable by hand.

Between the capacity and the trip it browns out: `brownout` goes from 0 to 1, and
every oscillator sags flat and wobbles on top of its tuning, knobs untouched.

`undo` and `redo` go back and forth between the states the rack has been still in;
modules that stay keep sounding, and `replace` starts afresh. `duplicate`,
`reset` and `unpatch` copy a module, restore defaults and pull every cable.

`revise({ source, spec })` gives the modules from one source a new spec, keeping
knob positions and the cables that still have their jacks.

While powered, each module's `levels` hold how lit its LEDs are, read once per
screen frame. `repeat` can be passed to drive that from something else.
