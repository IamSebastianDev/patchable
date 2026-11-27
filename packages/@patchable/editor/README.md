# @patchable/editor

The state behind the module workshop. No DOM.

- **Model:** `createModel({ spec, manifests })` turns a valid spec into stable
  objects, one per control, node, port and wire, changed through grains. Wires and
  normals hold references, so renaming is a single `set`.
- **Actions:** adding, removing and wiring, which change the model in place.
- **Views:** `toSpec(model)` reads the model back as plain data, and
  `watchSpec(model)` keeps that current. They are read-only.
- **Bench:** a small rack around the module, for listening to it.
