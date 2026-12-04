import * as v from 'valibot';
import { PatchFileSchema } from './patch-file-schema.js';

const filename = v.pipe(v.string(), v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.patch)?\.json$/));

/** A published index carries layouts and dependencies, but no sounds or module code. */
export const PatchCatalogSchema = v.object({
  patches: v.array(
    v.object({
      ...v.omit(PatchFileSchema, ['patchable', 'version', 'sounds']).entries,
      file: filename,
    }),
  ),
  modules: v.array(v.object({ id: v.string(), name: v.string(), file: filename })),
});
