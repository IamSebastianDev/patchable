import { grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import { controlView } from '../../control/control-view.js';
import { designHost } from '../../control/design-host.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { ModulePanel } from '../../panel/module-panel.component.js';
import { Guides } from '../../snap/guides.component.js';
import type { Guides as Lines } from '../../snap/snap.js';
import { PanelGrid } from '../grid/panel-grid.component.js';
import { Handle } from './handle.component.js';
import { isResizable } from './is-resizable.js';
import { ResizeGrip } from './resize-grip.component.js';

type FrontProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

/** The panel being designed, with a handle over each of its controls. */
export const Front = ({ editor, model, layout }: FrontProps) => {
  const guides = grain<Lines>({});

  const control = (item: ControlModel) => html`
    ${controlView(item.kind, { control: item, at: layout.controlAt(item), host: designHost })}
    ${Handle({ editor, model, layout, control: item, guides })}
    ${isResizable(item) ? ResizeGrip({ editor, layout, control: item }) : ''}
  `;

  return ModulePanel({
    module: 'draft',
    model,
    layout,
    children: html`${$each(model.controls).$as(control)} ${PanelGrid(editor)} ${Guides({ guides })}`,
  });
};
