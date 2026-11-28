import * as v from 'valibot';
import { checkControls } from '../control/check-controls.js';
import { checkNormals } from '../control/check-normals.js';
import { checkLamps } from '../control/check-lamps.js';
import { checkStencils } from '../control/check-stencils.js';
import { ModuleSpecSchema } from '../module/module-schema.js';
import { checkNodes } from '../node/check-nodes.js';
import type { ManifestRegistry } from '../node/node-manifest.js';
import { checkWires } from '../wire/check-wires.js';
import { checkUniqueIds } from './check-unique-ids.js';
import { error } from './error.js';

/**
 * This is the boundary of the framework: whatever passes here is trusted
 * downstream. Binds the node manifests and returns the validator, which never
 * throws on bad input.
 */
export const createValidator = (manifests: ManifestRegistry) => {
  // Each check is independent, so one run reports everything it can find.
  const checks = [
    checkUniqueIds,
    checkControls,
    checkNormals,
    checkLamps,
    checkStencils,
    checkNodes(manifests),
    checkWires(manifests),
  ];

  return (input: unknown) => {
    // Shape first: the meaning checks rely on it.
    const parsed = v.safeParse(ModuleSpecSchema, input);

    if (!parsed.success) {
      const issues = parsed.issues.map((issue) =>
        error('shape', v.getDotPath(issue) ?? '', issue.message),
      );
      return { ok: false as const, issues };
    }

    const spec = parsed.output;
    const issues = checks.flatMap((check) => check(spec));
    const failed = issues.some(({ severity }) => severity === 'error');

    return failed ? { ok: false as const, issues } : { ok: true as const, spec, issues };
  };
};

export type ValidationResult = ReturnType<ReturnType<typeof createValidator>>;
