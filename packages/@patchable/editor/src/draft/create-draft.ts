import { grain, readonly } from '@grainular/grains';
import { manifests } from '@patchable/nodes';
import { createValidator, type Issue, type ModuleSpec } from '@patchable/spec';
import type { Transform } from '../transform/transform.js';
import { printSpec } from './print-spec.js';
import { readSource } from './read-source.js';

const validate = createValidator(manifests);

/**
 * The module being worked on, which is often wrong while work is in progress.
 * It is therefore held three ways:
 *
 * - `source`: the JSON as typed, which may not even parse. Bind it to a text
 *   field: setting it is how the draft changes.
 * - `spec`: the last one that had the right shape. Edits apply to this one.
 * - `preview`: the last one that was valid. Only this one is drawn and played.
 */
export const createDraft = (initial: ModuleSpec) => {
  const source = grain(printSpec(initial));
  const spec = grain(initial);
  const preview = grain(initial);
  const issues = grain<readonly Issue[]>([]);
  /** Set while the source cannot be read as a module at all. */
  const broken = grain(false);

  const accept = (next: ModuleSpec) => {
    const result = validate(next);

    broken.set(false);
    spec.set(next);
    issues.set(result.issues);
    if (result.ok) preview.set(result.spec);
  };

  // Every preview has been through the validator, which also puts its fields in
  // one order, so that two of them can be compared as text.
  accept(initial);

  /** Whatever lands in the source, typed or written by an edit, ends up here. */
  const read = (text: string) => {
    const result = readSource(text);
    if (result.spec) return accept(result.spec);

    broken.set(true);
    issues.set(result.issues);
  };
  // Lasts as long as the draft does: both are dropped together.
  source.subscribe(read);

  /** Starts over with another module. */
  const load = (next: ModuleSpec) => source.set(printSpec(next));

  /** An edit made on the panel or in the inspector. */
  const edit = (transform: Transform) => {
    // Editing the old spec would throw away what is being typed.
    if (broken()) return;

    load(transform(spec()));
  };

  return {
    source,
    spec: readonly(spec),
    preview: readonly(preview),
    issues: readonly(issues),
    broken: readonly(broken),
    load,
    edit,
  };
};

export type Draft = ReturnType<typeof createDraft>;
