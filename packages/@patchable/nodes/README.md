# @patchable/nodes

The node types, in two entry points:

- `@patchable/nodes`: manifests (ports, types, defaults). Plain data, no browser types.
- `@patchable/nodes/factories`: creates the Web Audio node behind each manifest.

Nodes: `oscillator`, `noise`, `limiter`, `biquadFilter`, `gain`, `constantSource`, `delay`,
`channelMerger`, `destination`, `envelope`, `sequencer`, `steps`, `random`, `shaper`, `sampleHold`, `slew`, `clockDivider`,
`quantiser`, `selector`, `logic`, `pan`, `reverb`, `supply`. Port names and enum values are Web
Audio's own. `delayTime` is limited to 2 seconds.

`envelope` and `sequencer` run as AudioWorklet processors, loaded from a blob the
first time.

`sequencer` counts, at its own tempo until a clock is patched in, and each
`steps` holds four of the sequence; `quantiser` snaps them to a scale. Pitch CV is 1 per octave: `sequencer.cv` into a `gain` of 1200, wired to a
`detune`, tunes an oscillator to it.

`supply` makes no sound: its `capacity` and `headers` say what a module can power,
`on` takes an off/on switch and `load` feeds a meter. A rack reads those wires;
`load` is silent in audio.

Factories expect params that already passed the spec validator.

Factory tests run headless in the installed Google Chrome.
