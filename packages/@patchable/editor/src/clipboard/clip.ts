import type { Control, ModuleNode, Wire } from '@patchable/spec';
import type { Point } from './place.js';

type Placed<T> = T & Point;

/**
 * What was copied, as plain data, so that it outlives what it was copied from.
 * Controls belong on the front and nodes on the board behind it.
 */
export type Clip =
  | { readonly side: 'front'; readonly controls: readonly Placed<Control>[] }
  | {
      readonly side: 'back';
      readonly nodes: readonly Placed<ModuleNode>[];
      /** Only those from one copied node to another. */
      readonly wires: readonly Wire[];
    };
