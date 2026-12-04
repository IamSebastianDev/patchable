import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { createModel } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import type { ModuleSpec } from '@patchable/spec';
import { controlView } from '../control/control-view.js';
import { Mark } from './mark.component.js';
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
  /** Whether each part that can be looked up carries a mark, for a page to show. */
  readonly marked?: boolean;
};

/** The front of a module, small, drawn as a rack would draw it. */
export const ModulePreview = (props: ModulePreviewProps) => {
  const { spec, most = 0.36, within = 106, marked = false } = props;
  const model = createModel({ spec, manifests });
  const layout = layoutModel(model);
  // Wide panels keep their proportions inside the preview well.
  const zoom = Math.min(most, within / layout.width());

  const marks = model
    .controls()
    .flatMap((control) => Mark({ control, at: layout.controlAt(control) }) ?? []);

  // What is wired to a display says what it shows: a node's end has a port in it.
  const host: ControlHost = {
    ...previewHost,
    ...lampsOf({ spec, glow: () => grain(0) }),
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
    <div
      class="catalog-preview"
      style="zoom: calc(${zoom} * var(--catalog-preview-scale, 1))"
      inert
    >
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
        )}
        ${marked ? marks : null}`,
      })}
    </div>
  `;
};
