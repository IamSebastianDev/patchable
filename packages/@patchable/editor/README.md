# @patchable/editor

The state behind the module workshop. No DOM.

- **Model:** `createModel({ spec, manifests })` turns a valid spec into stable
  objects, one per control, node, port and wire, changed through grains. Wires and
  normals hold references, so renaming is a single `set`.
- **Actions:** adding, removing and wiring, which change the model in place.
- **Views:** `toSpec(model)` reads the model back as plain data, and
  `watchSpec(model)` keeps that current. They are read-only.
- **Editor:** `createEditor()` holds the model being worked on, the selection and
  the side shown, and reads and writes module files. `unsaved` tells whether the
  module differs from what was last saved or opened.
- **History:** undo and redo by reverse actions. The editor makes the model's
  grains, so every write records itself; what happens in one tick is one step.
