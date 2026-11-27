# @patchable/nodes

The node types, in two entry points:

- `@patchable/nodes`: manifests (ports, types, defaults). Plain data, no browser types.
- `@patchable/nodes/factories`: creates the Web Audio node behind each manifest.

Nodes: `oscillator`, `noise`, `limiter`, `biquadFilter`, `gain`, `constantSource`, `delay`,
`channelMerger`, `destination`, `envelope`, `supply`. Port names and enum values are Web
Audio's own. `delayTime` is limited to 2 seconds.

`envelope` runs as an AudioWorklet processor, loaded from a blob the first time.

`supply` makes no sound: its `capacity` and `headers` say what a module can power,
`on` takes an off/on switch and `load` feeds a meter. A rack reads those wires;
`load` is silent in audio.

Factories expect params that already passed the spec validator.

Factory tests run headless in the installed Google Chrome.
