# @patchable/ui

The rack drawn with Nørd. It renders panels from module specs, shows grains and
reports what the user does. No Web Audio.

```ts
mount(() => Rack({ modules, cables, powered, onPower }), { to });
```

`slider` controls are drawn as knobs; switches, buttons, LEDs and scopes are not
drawn yet.
