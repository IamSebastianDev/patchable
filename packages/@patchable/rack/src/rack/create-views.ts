import { grain } from '@grainular/grains';
import type { ModuleSpec, View } from '@patchable/spec';

/** A grain per display: what a node last gave it to show. Nothing until there is audio. */
export const createViews = ({ controls }: ModuleSpec) =>
  Object.fromEntries(
    controls.flatMap((control) =>
      control.kind === 'display' ? [[control.id, grain<View | undefined>(undefined)] as const] : [],
    ),
  );
