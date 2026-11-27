import type { ModuleSpec } from '../module/module-schema.js';
import type { ManifestRegistry } from '../node/node-manifest.js';
import { getOwn } from '../shared/get-own.js';
import type { Wire } from './wire-schema.js';

type Context = {
  readonly spec: ModuleSpec;
  readonly manifests: ManifestRegistry;
};

/** Switch options that the enum input it drives would not understand. */
export const missingOptions =
  ({ spec, manifests }: Context) =>
  ([from, to]: Wire) => {
    const [nodeId, name = ''] = to.split('.', 2);

    const control = spec.controls.find(({ id }) => id === from);
    const node = spec.nodes.find(({ id }) => id === nodeId);
    const port = node && getOwn(manifests, node.type)?.inputs[name];

    if (control?.kind !== 'switch' || port?.type !== 'enum') return [];

    return control.options.filter((option) => !port.options.includes(option));
  };
