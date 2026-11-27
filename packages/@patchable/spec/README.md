# @patchable/spec

The module format: Valibot schemas, port types, wiring rules and the validator.
Also the `Plug` and `Cable` types for patching modules together.
Plain data only; this package has no browser types.

```ts
import { createValidator } from '@patchable/spec';

const validate = createValidator(manifests); // `manifests` describes each node type
const result = validate(input);
if (result.ok) result.spec; // typed ModuleSpec
result.issues; // errors and warnings, each with a code and a path
```

`moduleSpecJsonSchema()` describes the shape only. Unique ids, wire endpoints and
port types are checked by the validator.
