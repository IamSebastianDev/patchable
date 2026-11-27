import { html } from '@grainular/nord';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { Control } from './control.component.js';
import type { RackModule } from './rack-module.js';
import './panel.component.css';

/** The front of a module, drawn entirely from its spec. */
export const Panel = ({ id, spec, values }: RackModule) => {
  const { controls, name, title = name, hp } = spec;
  const positions = layoutControls(spec);

  return html`
    <section
      class="panel"
      data-module="${id}"
      aria-label="${name}"
      style="width: ${panelWidth(hp)}px; height: ${PANEL_HEIGHT}px"
    >
      <h2 class="panel-title">${title}</h2>
      ${controls.map((control) =>
        Control({ control, value: values[control.id], ...positions.get(control.id)! }),
      )}
    </section>
  `;
};
