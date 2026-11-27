# @patchable/editor

The state behind the module workshop. No DOM.

- **Transforms:** every edit is a pure function from one spec to the next.
- **Draft:** keeps the typed JSON, the last spec with the right shape, and the
  last valid one, which is the one drawn and played.
- **Bench:** a small rack around the previewed module, for listening to it.

## The model

`createModel({ spec, manifests })` turns a valid spec into an editable model: one
stable object per control, node, port and wire, changed through grains. Wires and
normals hold references, so renaming is a single `set`. `toSpec(model)` reads it
back, and `watchSpec(model)` keeps a spec current. The workshop does not use the
model yet.
