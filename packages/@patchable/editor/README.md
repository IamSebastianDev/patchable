# @patchable/editor

The state behind the module workshop. No DOM.

- **Transforms:** every edit is a pure function from one spec to the next.
- **Draft:** keeps the typed JSON, the last spec with the right shape, and the
  last valid one, which is the one drawn and played.
- **Bench:** a small rack around the previewed module, for listening to it.
- **Fields:** the inspector described as data.
