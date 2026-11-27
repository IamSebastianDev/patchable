import { html } from '@grainular/nord';
import type { Grain } from '@grainular/grains';
import type { Patching } from '../cable/create-patching.js';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { Control } from './control.component.js';
import type { RackModule } from './rack-module.js';

type PanelProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  /** An extra style per control, for whoever needs to push controls about. */
  readonly styleOf?: (id: string) => Grain<string>;
};

/** The front of a module, drawn entirely from its spec. */
export const Panel = ({ module, patching, styleOf }: PanelProps) => {
  const { id, spec } = module;
  const { controls, name, title = name, hp } = spec;
  const positions = layoutControls(spec);

  return html`
    <section
      class="bg-panel text-panel-ink ring-panel-edge relative flex-none ring-1 ring-inset"
      data-module="${id}"
      style="width: ${panelWidth(hp)}px; height: ${PANEL_HEIGHT}px"
    >
      <h2 class="pt-3.5 text-center text-title font-bold tracking-widest" data-part="panel-title">
        ${title}
      </h2>
      ${controls.map((control) => {
        const drawn = Control(control.kind, {
          control,
          module,
          patching,
          ...positions.get(control.id)!,
        });
        if (!styleOf) return drawn;

        // A layer the size of the panel: moving it moves the control, whatever it is.
        return html`
          <div
            class="pointer-events-none absolute inset-0 *:pointer-events-auto"
            style="${styleOf(control.id)}"
          >
            ${drawn}
          </div>
        `;
      })}
    </section>
  `;
};
