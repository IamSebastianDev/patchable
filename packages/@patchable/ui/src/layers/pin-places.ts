import type { ModuleModel } from '@patchable/editor';
import { isWired } from '@patchable/editor';
import { layoutModel } from '../layout/layout-model.js';
import { moveTo } from '../workshop/move-to.js';

type Placed = {
  readonly x: () => number | undefined;
  readonly y: () => number | undefined;
};

const unplaced = ({ x, y }: Placed) => x() === undefined || y() === undefined;

/**
 * Gives everything that is placed automatically the place it has now. Automatic
 * places go by the order of the list, so without this, restacking would move
 * things about.
 */
export const pinPlaces = (model: ModuleModel) => {
  const { controlAt, nodeAt } = layoutModel(model);
  // Read every place first: pinning one would shift the rest.
  const controls = model
    .controls()
    .filter(isWired)
    .filter(unplaced)
    .map((control) => [control, controlAt(control)()] as const);
  const nodes = model
    .nodes()
    .filter(unplaced)
    .map((node) => [node, nodeAt(node)()] as const);

  [...controls, ...nodes].forEach(([item, at]) => moveTo(item, at));
};
