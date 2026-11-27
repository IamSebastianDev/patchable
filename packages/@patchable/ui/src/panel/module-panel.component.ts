import { combined, derived } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { PANEL_HEIGHT } from '../layout/panel-size.js';
import { DEFAULT_COLOR } from './default-color.js';
import { DEFAULT_FINISH } from './default-finish.js';

type ModulePanelProps = {
  /** Which module this is, in a rack or in the workshop. */
  readonly module: string;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly children: ComponentFragment;
};

/** A mounting hole in each corner. What goes in them is up to the rack. */
const corners = ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'];

/**
 * The faceplate of a module, shared by the rack and the workshop. Nothing is
 * printed past its edges.
 */
export const ModulePanel = ({ module, model, layout, children }: ModulePanelProps) => {
  const title = derived(combined([model.title, model.name]), ([text, name]) => text || name);
  const color = derived(model.color, (chosen) => chosen ?? DEFAULT_COLOR);
  const finish = derived(model.finish, (chosen) => chosen ?? DEFAULT_FINISH);
  const style = derived(layout.width, (width) => `width: ${width}px; height: ${PANEL_HEIGHT}px`);

  return html`
    <section
      class="bg-panel text-panel-ink ring-panel-edge relative isolate flex-none overflow-clip ring-1 ring-inset"
      data-module="${module}"
      data-color="${color}"
      data-finish="${finish}"
      style="${style}"
    >
      <h2
        class="pointer-events-none pt-3.5 text-center text-title font-bold tracking-widest"
        data-part="panel-title"
      >
        ${title}
      </h2>
      ${corners.map(
        (corner) =>
          html`<span class="absolute h-2 w-3 rounded-full ${corner}" data-part="hole"></span>`,
      )}
      ${children}
    </section>
  `;
};
