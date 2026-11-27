import { html } from '@grainular/nord';
import type { Patching } from '../cable/create-patching.js';
import { layoutControls } from '../layout/layout-controls.js';
import { PANEL_HEIGHT, panelWidth } from '../layout/panel-size.js';
import { Control } from './control.component.js';
import { DEFAULT_COLOR } from './default-color.js';
import { DEFAULT_FINISH } from './default-finish.js';
import { PanelFrame } from './panel-frame.component.js';
import type { RackModule } from './rack-module.js';

type PanelProps = {
  readonly module: RackModule;
  readonly patching: Patching;
};

/** The front of a module in a rack, drawn entirely from its spec. */
export const Panel = ({ module, patching }: PanelProps) => {
  const { id, spec } = module;
  const { controls, name, title = name, hp } = spec;
  const { color = DEFAULT_COLOR, finish = DEFAULT_FINISH } = spec;
  const positions = layoutControls(spec);

  return PanelFrame({
    module: id,
    title,
    color,
    finish,
    style: `width: ${panelWidth(hp)}px; height: ${PANEL_HEIGHT}px`,
    children: html`${controls.map((control) =>
      Control(control.kind, { control, module, patching, ...positions.get(control.id)! }),
    )}`,
  });
};
