import { html } from '@grainular/nord';
import { createModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { Patching } from '../cable/create-patching.js';
import { controlView } from '../control/control-view.js';
import { rackHost } from '../control/rack-host.js';
import { layoutModel } from '../layout/layout-model.js';
import { stencilsOf } from '../stencil/stencils-of.js';
import { ModulePanel } from './module-panel.component.js';
import type { RackModule } from './rack-module.js';
import type { PowerState } from '../rack/power-state.js';
import type { ProbeShown } from '../probe/probe-shown.js';

type PanelProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  readonly power: PowerState;
  readonly probe?: ProbeShown | undefined;
};

/**
 * The front of a module in a rack. It is drawn from the same model the workshop
 * edits, which in a rack simply never changes.
 */
export const Panel = ({ module, patching, power, probe }: PanelProps) => {
  const model = createModel({ spec: module.spec, manifests });
  const layout = layoutModel(model);
  const played = rackHost({ module, patching, power, probe });
  const host = { ...played, ...stencilsOf({ model, layout, glow: played.glow }) };

  return ModulePanel({
    module: module.id,
    model,
    layout,
    children: html`${model
      .controls()
      .map((control) =>
        controlView(control.kind, { control, at: layout.controlAt(control), host }),
      )}`,
  });
};
