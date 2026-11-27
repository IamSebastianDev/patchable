import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { createPatching } from '../cable/create-patching.js';
import { locateJacks } from '../jack/locate-jacks.js';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { Panel } from '../panel/panel.component.js';
import { createCarrying } from '../shared/create-carrying.js';
import { Guides } from '../snap/guides.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { Handle } from './handle.component.js';

type DesignProps = {
  readonly editor: Editor;
  readonly module: RackModule;
};

/** The panel being designed, with a handle over each of its controls. */
export const Design = ({ editor, module }: DesignProps) => {
  const { spec } = module;
  const positions = layoutControls(spec);
  const size = { width: panelWidth(spec.hp), height: PANEL_HEIGHT };

  // One module has nothing to be patched to, so its jacks lead nowhere.
  const patching = createPatching({
    cables: grain([]),
    locate: locateJacks([module]),
    onPlug: () => undefined,
    onUnplug: () => undefined,
  });

  // A control being dragged takes its drawing along with its handle.
  const carrying = createCarrying();
  const styleOf = (id: string) =>
    carrying.follow(() => {
      const { x, y } = carrying.shift(id, { x: 0, y: 0 });
      return `transform: translate(${x}px, ${y}px)`;
    });

  return html`
    <div class="relative" data-rail>
      ${Panel({ module, patching, styleOf })}
      ${spec.controls.map((control) =>
        Handle({ editor, control, positions, panel: size, carrying }),
      )}
      ${Guides({ carrying })}
    </div>
  `;
};
