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

So far: native nodes, knobs, sliders, jacks with normals, and one cable per input
jack. Switches, buttons, LEDs and scopes are refused.
