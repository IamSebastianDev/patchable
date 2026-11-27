import type { Plug } from '../cable/cable.js';
import type { RackModule } from '../panel/rack-module.js';
import { layoutControls } from './layout-controls.js';
import { panelWidth } from './panel-size.js';

/**
 * Binds the modules, and answers where a jack is in rack coordinates. Positions
 * come from the same layout the panels use, so nothing is measured in the DOM.
 * Modules sit side by side, which makes a left edge the sum of widths before it.
 */
export const jackPoints = (modules: readonly RackModule[]) => {
  const placed = new Map(
    modules.map(({ id, spec }, index) => {
      const left = modules
        .slice(0, index)
        .reduce((sum, module) => sum + panelWidth(module.spec.hp), 0);

      return [id, { left, positions: layoutControls(spec) }];
    }),
  );

  return ({ module, jack }: Plug) => {
    const { left, positions } = placed.get(module)!;
    const { x, y } = positions.get(jack)!;

    return { x: left + x, y };
  };
};
