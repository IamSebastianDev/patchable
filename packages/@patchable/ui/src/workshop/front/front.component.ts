import { combined, derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import type { ModelLayout } from '../../layout/layout-model.js';
import { PANEL_HEIGHT } from '../../layout/panel-size.js';
import { DEFAULT_COLOR } from '../../panel/default-color.js';
import { DEFAULT_FINISH } from '../../panel/default-finish.js';
import { PanelFrame } from '../../panel/panel-frame.component.js';
import { Guides } from '../../snap/guides.component.js';
import type { Guides as Lines } from '../../snap/snap.js';
import { controlViews, type ViewProps } from './control-views.js';
import { Handle } from './handle.component.js';
import { ResizeGrip } from './resize-grip.component.js';

type FrontProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

const view = <K extends ControlModel['kind']>(kind: K, props: ViewProps<K>) =>
  controlViews[kind](props);

/** The panel being designed, with a handle over each of its controls. */
export const Front = ({ editor, model, layout }: FrontProps) => {
  const guides = grain<Lines>({});

  const title = derived(combined([model.title, model.name]), ([text, name]) => text || name);
  const color = derived(model.color, (chosen) => chosen ?? DEFAULT_COLOR);
  const finish = derived(model.finish, (chosen) => chosen ?? DEFAULT_FINISH);
  const style = derived(layout.width, (width) => `width: ${width}px; height: ${PANEL_HEIGHT}px`);

  const control = (item: ControlModel) => html`
    ${view(item.kind, { layout, control: item })}
    ${Handle({ editor, model, layout, control: item, guides })}
    ${
      item.kind === 'decal' || item.kind === 'image'
        ? ResizeGrip({ editor, layout, control: item })
        : ''
    }
  `;

  return PanelFrame({
    module: 'draft',
    title,
    color,
    finish,
    style,
    children: html`${$each(model.controls).$as(control)} ${Guides({ guides })}`,
  });
};
