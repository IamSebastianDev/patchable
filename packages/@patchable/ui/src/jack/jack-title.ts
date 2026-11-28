import { manifests } from '@patchable/nodes';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';

const registry: ManifestRegistry = manifests;

/**
 * What goes in or comes out of a jack, as far as the parts it is wired to tell:
 * a gate, a voltage that turns something, or any signal.
 */
export const jackTitle = ({ nodes, wires }: ModuleSpec, jack: string, dir: 'in' | 'out') => {
  const ends = wires.flatMap(([from, to]) => {
    const other = dir === 'in' ? from === jack && to : to === jack && from;
    return other ? [other.split('.')] : [];
  });
  const ports = ends.flatMap(([node, port = '']) => {
    const manifest = registry[nodes.find(({ id }) => id === node)?.type ?? ''];
    const found = dir === 'in' ? manifest?.inputs[port] : manifest?.outputs[port];
    return found ? [found] : [];
  });
  const way = dir === 'in' ? 'in' : 'out';

  if (ports.some((port) => 'gate' in port && port.gate)) return `Gate ${way}`;
  if (dir === 'in' && ports.some(({ type }) => type !== 'sig')) return `CV ${way}`;

  return `Signal ${way}`;
};
