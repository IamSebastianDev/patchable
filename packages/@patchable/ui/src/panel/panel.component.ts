import { html } from '@grainular/nord';
import type { Patching } from '../cable/create-patching.js';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { Control } from './control.component.js';
import type { RackModule } from './rack-module.js';

type PanelProps = {
  readonly module: RackModule;
  readonly patching: Patching;
};

/** The front of a module, drawn entirely from its spec. */
export const Panel = ({ module: { id, spec, values }, patching }: PanelProps) => {
  const { controls, name, title = name, hp } = spec;
  const positions = layoutControls(spec);

  return html`
    <section
      class="bg-panel text-panel-ink ring-panel-edge relative flex-none ring-1 ring-inset"
      data-module="${id}"
      aria-label="${name}"
      style="width: ${panelWidth(hp)}px; height: ${PANEL_HEIGHT}px"
    >
      <h2 class="pt-3.5 text-center text-[13px] font-bold tracking-widest" data-part="panel-title">
        ${title}
      </h2>
      ${controls.map((control) =>
        Control({
          module: id,
          patching,
          control,
          value: values[control.id],
          ...positions.get(control.id)!,
        }),
      )}
    </section>
  `;
};
