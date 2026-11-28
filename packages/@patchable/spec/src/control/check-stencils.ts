import type { ModuleSpec } from '../module/module-schema.js';
import { error } from '../validation/error.js';

/** What light can come through: printing with a shape of its own. */
const shapes = new Set(['decal', 'image', 'line']);

/** An LED behind something is behind printing of the same panel. */
export const checkStencils = ({ controls }: ModuleSpec) => {
  const stencils = new Set(controls.flatMap(({ id, kind }) => (shapes.has(kind) ? [id] : [])));

  return controls.flatMap((control, index) =>
    control.kind === 'led' && control.behind !== undefined && !stencils.has(control.behind)
      ? [
          error(
            'invalid-control',
            `controls.${index}`,
            `${control.id}: "${control.behind}" is not a decal, image or line to shine through.`,
          ),
        ]
      : [],
  );
};
