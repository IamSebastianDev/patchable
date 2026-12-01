import { combined, derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import { controlView } from '../../control/control-view.js';
import type { ControlHost } from '../../control/control-host.js';
import { designHost } from '../../control/design-host.js';
import { sampleView } from '../../display/sample-view.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { ModulePanel } from '../../panel/module-panel.component.js';
import { Guides } from '../../snap/guides.component.js';
import type { Guides as Lines } from '../../snap/snap.js';
import { PanelGrid } from '../grid/panel-grid.component.js';
import { Handle } from './handle.component.js';
import { isResizable } from './is-resizable.js';
import { stencilsOf } from '../../stencil/stencils-of.js';
import { lampsOf } from '../../control/lamp-of.js';
import { toSpec } from '@patchable/editor';
import { ResizeGrip } from './resize-grip.component.js';
import { marquee } from './marquee.directive.js';
import { Marquee, type Box } from './marquee.component.js';

type FrontProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

/** The panel being designed, with a handle over each of its controls. */
export const Front = ({ editor, model, layout }: FrontProps) => {
  const guides = grain<Lines>({});
  /** The rectangle being drawn to choose with, while one is. */
  const drawn = grain<Box | undefined>(undefined);

  // What is wired to a display says what it will show.
  const host: ControlHost = {
    ...designHost,
    // As the module is when the panel is drawn: lit, so that its colour is seen.
    ...lampsOf(toSpec(model), () => grain(1)),
    ...stencilsOf({ model, layout, glow: designHost.glow }),
    view: (display) =>
      derived(combined([model.wires]), ([wires]) => {
        const from = wires.find(({ to }) => to === display)?.from;

        if (from && 'node' in from) return sampleView('node', from.node.type);

        return sampleView(from && 'switch');
      }),
  };

  const control = (item: ControlModel) => html`
    ${controlView(item.kind, { control: item, at: layout.controlAt(item), host })}
    ${Handle({ editor, model, layout, control: item, guides })}
    ${isResizable(item) ? ResizeGrip({ editor, layout, control: item }) : ''}
  `;

  const panel = ModulePanel({
    module: 'draft',
    model,
    layout,
    children: html`${$each(model.controls).$as(control)} ${PanelGrid(editor)} ${Guides({ guides })}`,
  });

  return html`
    <div class="relative w-max" data-marquee ${marquee({ editor, model, drawn })}>
      ${panel} ${Marquee({ drawn })}
    </div>
  `;
};
