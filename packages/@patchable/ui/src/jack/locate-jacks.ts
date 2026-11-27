import type { Plug } from '@patchable/spec';
import { layoutControls } from '../layout/layout-controls.js';
import { panelWidth } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';

/**
 * Binds the modules, and answers what there is to know about a jack: which way
 * it points, and where it is. Positions come from the same layout the panels
 * use, so nothing is measured in the DOM.
 */
export const locateJacks = (modules: readonly RackModule[]) => {
  const jacks = new Map(
    modules.flatMap(({ id, spec }, index) => {
      // Modules sit side by side: a left edge is the sum of the widths before it.
      const left = modules
        .slice(0, index)
        .reduce((sum, module) => sum + panelWidth(module.spec.hp), 0);
      const positions = layoutControls(spec);

      return spec.controls.flatMap((control) => {
        if (control.kind !== 'jack') return [];

        const { x, y } = positions.get(control.id)!;
        return [[`${id}.${control.id}`, { dir: control.dir, x: left + x, y }] as const];
      });
    }),
  );

  // Plugs only ever name jacks that are drawn, so there is always an answer.
  return ({ module, jack }: Plug) => jacks.get(`${module}.${jack}`)!;
};

export type LocateJack = ReturnType<typeof locateJacks>;
