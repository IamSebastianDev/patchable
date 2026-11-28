import type { ModuleSpec } from '../module/module-schema.js';
import { getOwn } from '../shared/get-own.js';
import { error } from '../validation/error.js';
import type { ManifestRegistry } from './node-manifest.js';
import { paramProblem } from './param-problem.js';

/** Every node needs a known type, and starting values that its inputs accept. */
export const checkNodes = (manifests: ManifestRegistry) => (spec: ModuleSpec) =>
  spec.nodes.flatMap(({ type, params = {}, code }, index) => {
    const path = `nodes.${index}`;
    const manifest = getOwn(manifests, type);

    // Without a manifest there is nothing to hold the params against.
    if (!manifest) {
      return [error('unknown-node-type', `${path}.type`, `Unknown node type "${type}".`)];
    }

    const unrun =
      code === undefined || manifest.code
        ? []
        : [error('invalid-param', `${path}.code`, `A ${type} node runs no code.`)];

    const misfits = Object.entries(params).flatMap(([name, value]) => {
      const problem = paramProblem({ port: getOwn(manifest.inputs, name), value });

      return problem
        ? [error('invalid-param', `${path}.params.${name}`, `${name}: ${problem}`)]
        : [];
    });

    return [...unrun, ...misfits];
  });
