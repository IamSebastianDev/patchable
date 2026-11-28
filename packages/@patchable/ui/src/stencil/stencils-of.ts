import { combined, derived, flattened } from '@grainular/grains';
import type { ModuleModel } from '@patchable/editor';
import type { ControlHost } from '../control/control-host.js';
import type { ModelLayout } from '../layout/layout-model.js';
import { stencilShape } from './stencil-shape.js';

type Options = {
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  /** How lit an LED is, wherever the panel is. */
  readonly glow: ControlHost['glow'];
};

/**
 * Binds a panel, and answers for its stencils: which LEDs are behind a piece of
 * printing, and the shape their light is cut to. It follows the model, so that a
 * panel being designed does too.
 */
export const stencilsOf = ({
  model,
  layout,
  glow,
}: Options): Required<Pick<ControlHost, 'stencil'>> => ({
  stencil: (printed) => {
    const behind = flattened(
      derived(model.controls, (all) => {
        const leds = all.filter((control) => control.kind === 'led');

        return derived(combined(leds.map((led) => led.behind)), (shapes) =>
          leds.filter((_, index) => shapes[index] === printed),
        );
      }),
    );

    const lights = derived(behind, (leds) =>
      leds.map((led) => ({
        at: layout.controlAt(led),
        size: led.size,
        color: led.color,
        negative: led.negative,
        glow: glow(led),
      })),
    );

    const mask = derived(
      combined([layout.width, layout.height, stencilShape(printed, layout.controlAt(printed))]),
      ([width, height, shape]) => {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${shape}</svg>`;

        return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      },
    );

    return { mask, lights };
  },
});
