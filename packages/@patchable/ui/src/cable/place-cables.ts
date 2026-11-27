import { layoutControls } from '../layout/layout-controls.js';
import { panelWidth } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';

type Plug = {
  readonly module: string;
  readonly jack: string;
};

type Options = {
  readonly modules: readonly RackModule[];
  readonly cables: readonly { readonly from: Plug; readonly to: Plug }[];
};

/**
 * The shape of every cable, in rack coordinates. Positions come from the same
 * layout the panels use, so nothing has to be measured in the DOM. Modules sit
 * side by side, which makes a module's left edge the sum of the widths before it.
 */
export const placeCables = ({ modules, cables }: Options) => {
  const placed = new Map(
    modules.map(({ id, spec }, index) => {
      const left = modules
        .slice(0, index)
        .reduce((sum, module) => sum + panelWidth(module.spec.hp), 0);

      return [id, { left, positions: layoutControls(spec) }];
    }),
  );

  const point = ({ module, jack }: Plug) => {
    const { left, positions } = placed.get(module)!;
    const { x, y } = positions.get(jack)!;

    return { x: left + x, y };
  };

  return cables.map(({ from, to }) => {
    const a = point(from);
    const b = point(to);

    // Both ends hang down, further the longer the cable is.
    const sag = 30 + Math.abs(b.x - a.x) * 0.3;

    return `M ${a.x} ${a.y} C ${a.x} ${a.y + sag}, ${b.x} ${b.y + sag}, ${b.x} ${b.y}`;
  });
};
