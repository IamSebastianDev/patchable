import type { CaseSize, Plug } from '@patchable/spec';
import { layoutControls } from '../layout/layout-controls.js';
import { HP } from '../layout/panel-size.js';
import { caseGeometry } from '../rack/case-geometry.js';
import type { RackModule } from '../panel/rack-module.js';

/**
 * Binds the modules, and answers what there is to know about a jack: which way
 * it points, and where it is. Positions come from the same layout the panels
 * use, so nothing is measured in the DOM.
 */
export const locateJacks = (modules: readonly RackModule[], size: CaseSize) => {
  const geometry = caseGeometry(size);
  const jacks = new Map(
    modules.flatMap(({ id, spec, at }) => {
      const { row, x: along } = at();
      const left = along * HP;
      const top = geometry.top(row);
      const positions = layoutControls(spec);

      return spec.controls.flatMap((control) => {
        if (control.kind !== 'jack') return [];

        const { x, y } = positions.get(control.id)!;
        return [[`${id}.${control.id}`, { dir: control.dir, x: left + x, y: top + y }] as const];
      });
    }),
  );

  // Plugs only ever name jacks that are drawn, so there is always an answer.
  return ({ module, jack }: Plug) => jacks.get(`${module}.${jack}`)!;
};

export type LocateJack = ReturnType<typeof locateJacks>;
