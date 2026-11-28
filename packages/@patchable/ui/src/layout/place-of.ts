import type { PlaceOf } from '@patchable/editor';
import type { ModelLayout } from './layout-model.js';

/** Where a control or node is as drawn, its own place or the automatic one. */
export const placeOf =
  ({ controlAt, nodeAt }: ModelLayout): PlaceOf =>
  (item) =>
    ('ports' in item ? nodeAt(item) : controlAt(item))();
