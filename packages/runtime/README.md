# @patchable/runtime

Turns a module spec into running Web Audio.

```ts
const tone = instantiate(spec, context); // throws a `SpecError` with `issues`
tone.connect('out', context.destination);
tone.dispose();
```

So far: native nodes, output jacks, and wires from node outputs into signal
inputs, params and jacks. Anything else throws.
