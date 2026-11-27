# @patchable/nodes

The node types, in two entry points:

- `@patchable/nodes`: manifests (ports, types, defaults). Plain data, no browser types.
- `@patchable/nodes/factories`: creates the Web Audio node behind each manifest.

Nodes: `oscillator`, `biquadFilter`, `gain`, `constantSource`, `delay`,
`channelMerger`, `destination`. Port names
and enum values are Web Audio's own. `delayTime` is limited to 2 seconds.

Factories expect params that already passed the spec validator.

Factory tests run headless in the installed Google Chrome.
