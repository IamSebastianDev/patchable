import type { ManifestRegistry, NodeManifest } from './manifest.js';
import type { PortType } from './ports.js';
import type { Control, ModuleSpec } from './schema.js';

export interface Endpoint {
  /** A source drives wires, a target receives them. */
  readonly role: 'source' | 'target';
  readonly type: PortType;
}

/** Looks up a node manifest, ignoring inherited object properties. */
export function getManifest(manifests: ManifestRegistry, type: string): NodeManifest | undefined {
  return Object.hasOwn(manifests, type) ? manifests[type] : undefined;
}

function controlEndpoint(control: Control): Endpoint {
  switch (control.kind) {
    case 'knob':
    case 'slider':
      return { role: 'source', type: 'value' };
    case 'switch':
      return { role: 'source', type: 'enum' };
    case 'button':
      return { role: 'source', type: 'sig' };
    case 'jack':
      // Seen from inside the module: an input jack is where a signal comes from.
      return { role: control.dir === 'in' ? 'source' : 'target', type: 'sig' };
    case 'led':
    case 'scope':
      return { role: 'target', type: 'sig' };
  }
}

/** Resolves `controlId` or `nodeId.portName` within a module. */
export function resolveEndpoint(
  spec: ModuleSpec,
  endpoint: string,
  manifests: ManifestRegistry,
): Endpoint | undefined {
  const [id, port] = endpoint.split('.', 2);
  if (port === undefined) {
    const control = spec.controls.find((c) => c.id === id);
    return control && controlEndpoint(control);
  }
  const node = spec.nodes.find((n) => n.id === id);
  const manifest = node && getManifest(manifests, node.type);
  if (!manifest) return undefined;
  const input = Object.hasOwn(manifest.inputs, port) ? manifest.inputs[port] : undefined;
  if (input) return { role: 'target', type: input.type };
  const output = Object.hasOwn(manifest.outputs, port) ? manifest.outputs[port] : undefined;
  return output && { role: 'source', type: output.type };
}
