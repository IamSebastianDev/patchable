# @patchable/runtime

Turns a module spec into running Web Audio.

```ts
const oscillator = instantiate(oscillatorSpec, context); // throws a `SpecError` with `issues`
const output = instantiate(outputSpec, context);

const unpatch = patch({
  from: { module: oscillator, jack: 'out' },
  to: { module: output, jack: 'l' },
});

oscillator.set('tune', 220);
unpatch();
oscillator.dispose();
```

An LED only listens: `level('led')` is the peak of the signal into it right now.

So far: native nodes, knobs, sliders, switches, buttons, meters, LEDs, jacks with normals, and one cable per
input jack. Scopes are refused. An instance's `ready` settles once every node is complete,
which only an envelope makes you wait for. Decals and images are only
looks, and are ignored.
