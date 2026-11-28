import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { createModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { ModuleSpec } from '@patchable/spec';
import { controlView } from '../control/control-view.js';
import { layoutModel } from '../layout/layout-model.js';
import { ModulePanel } from '../panel/module-panel.component.js';
import type { ControlHost } from '../control/control-host.js';
import { sampleView } from '../display/sample-view.js';
import { previewHost } from './preview-host.js';
import { stencilsOf } from '../stencil/stencils-of.js';
import { lampsOf } from '../control/lamp-of.js';

type ModulePreviewProps = {
  readonly spec: ModuleSpec;
  /** How large it may be, of its size in the rack. */
  readonly most?: number;
  /** How wide it may be, in pixels. */
  readonly within?: number;
};

/** The front of a module, small, drawn as a rack would draw it. */
export const ModulePreview = ({ spec, most = 0.36, within = 106 }: ModulePreviewProps) => {
  const model = createModel({ spec, manifests });
  const layout = layoutModel(model);
  // Wide panels keep their proportions inside the preview well.
  const zoom = Math.min(most, within / layout.width());

  // What is wired to a display says what it shows: a node's end has a port in it.
  const host: ControlHost = {
    ...previewHost,
    ...lampsOf(spec, () => grain(0)),
    ...stencilsOf({ model, layout, glow: previewHost.glow }),
    view: ({ id }) => {
      const [from] = spec.wires.find(([, to]) => to === id()) ?? [];
      const source = from?.includes('.') ? 'node' : 'switch';

      const node = spec.nodes.find(({ id: other }) => other === from?.split('.')[0]);

      return grain(sampleView(from === undefined ? undefined : source, node?.type));
    },
  };

  // `inert`: it holds knobs and jacks, none of which is there to be used.
  return html`
    <div class="catalog-preview" style="zoom: ${zoom}" inert>
      ${ModulePanel({
        module: 'preview',
        model,
        layout,
        children: html`${model.controls().map((control) =>
          controlView(control.kind, {
            control,
            at: layout.controlAt(control),
            host,
          }),
        )}`,
      })}
    </div>
  `;
};
