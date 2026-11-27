# @patchable/ui

The rack drawn with Nørd. It renders panels from module specs, shows grains and
reports what the user does. No Web Audio.

```ts
mount(() => Rack({ modules, cables, powered, onPower }), { to });
```

`slider` controls are drawn as knobs; switches, buttons, LEDs and scopes are not
drawn yet.

## Patching

Drag from jack to jack, either way round. Grab a patched input to move its cable,
or drop it on nothing to unplug; Delete unplugs a focused input.

## Styling

Tailwind utilities inline; a CSS file with `@apply` beside a component where that
gets unreadable. An app runs Tailwind and imports `@patchable/ui/theme.css`, which
holds the theme tokens.
