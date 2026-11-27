# @patchable/spec

The module format: Valibot schemas, port types, wiring rules and the validator.
Plain data only; this package has no browser types.

```ts
import { validate } from '@patchable/spec';

const result = validate(input, manifests); // `manifests` describes each node type
if (result.ok) result.spec; // typed ModuleSpec
result.issues; // errors and warnings, each with a code and a path
```

`moduleSpecJsonSchema()` describes the shape only. Unique ids, wire endpoints and
port types are checked by `validate`.
