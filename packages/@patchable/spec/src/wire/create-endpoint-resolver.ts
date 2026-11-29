import { controlEndpoint } from '../control/control-endpoint.js';
import { isPrinted } from '../control/is-printed.js';
import type { ModuleSpec } from '../module/module-schema.js';
import type { ManifestRegistry } from '../node/node-manifest.js';
import { getOwn } from '../shared/get-own.js';
import type { Endpoint } from './endpoint.js';

type Context = {
  readonly spec: ModuleSpec;
  readonly manifests: ManifestRegistry;
};

/**
 * Binds a module once and returns a lookup for its endpoint names: `controlId`
 * for a control, `nodeId.portName` for a node port.
 */
export const createEndpointResolver = ({ spec, manifests }: Context) => {
  const control = (id: string) => {
    const found = spec.controls.find((candidate) => candidate.id === id);

    // What is only printed has no such end to wire to.
    if (!found || isPrinted(found)) return undefined;

    return controlEndpoint(found);
  };

  // An input is where wires arrive, so it is a target; an output is a source.
  const port = (nodeId: string, name: string) => {
    const node = spec.nodes.find((candidate) => candidate.id === nodeId);
    const manifest = node && getOwn(manifests, node.type);
    if (!manifest) return undefined;

    const input = getOwn(manifest.inputs, name);
    if (input) {
      const cv = 'cv' in input ? input.cv : undefined;

      return { role: 'target', type: input.type, cv } satisfies Endpoint;
    }

    const output = getOwn(manifest.outputs, name);
    return output && ({ role: 'source', type: output.type } satisfies Endpoint);
  };

  return (endpoint: string): Endpoint | undefined => {
    const [id = '', name] = endpoint.split('.', 2);

    return name === undefined ? control(id) : port(id, name);
  };
};
