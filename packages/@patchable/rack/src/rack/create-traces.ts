import { grain } from '@grainular/grains';
import type { ScopeFrame } from '@patchable/nodes';
import type { ModuleSpec } from '@patchable/spec';

/** A grain per screen: what it last had to draw. Nothing until there is audio. */
export const createTraces = ({ controls }: ModuleSpec) =>
  Object.fromEntries(
    controls.flatMap((control) =>
      control.kind === 'screen'
        ? [[control.id, grain<ScopeFrame | undefined>(undefined)] as const]
        : [],
    ),
  );
