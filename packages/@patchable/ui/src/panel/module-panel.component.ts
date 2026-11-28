import { combined, derived } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { HP } from '../layout/panel-size.js';
import './module-panel.css';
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
/** A panel of 4 HP or less has room for one above and one below. */
const middles = ['top-1 left-1/2 -translate-x-1/2', 'bottom-1 left-1/2 -translate-x-1/2'];
const NARROW = 4 * HP;

/**
 * The faceplate of a module, shared by the rack and the workshop. Nothing is
 * printed past its edges.
 */
export const ModulePanel = ({ module, model, layout, children }: ModulePanelProps) => {
  const title = derived(model.label, (text) => text ?? '');
  const color = derived(model.color, (chosen) => chosen ?? DEFAULT_COLOR);
  const finish = derived(model.finish, (chosen) => chosen ?? DEFAULT_FINISH);
  const style = derived(
    combined([layout.width, layout.height]),
    ([width, height]) => `width: ${width}px; height: ${height}px`,
  );

  return html`
    <section
      class="bg-panel text-panel-ink ring-panel-edge relative isolate flex-none overflow-clip ring-1 ring-inset"
      data-module="${module}"
      data-color="${color}"
      data-finish="${finish}"
      data-height="${derived(model.height, (height) => height || '3u')}"
      style="${style}"
    >
      <h2
        class="pointer-events-none pt-3.5 text-center text-title font-bold tracking-widest"
        data-part="panel-title"
      >
        ${title}
      </h2>
      ${$each(derived(layout.width, (width) => [...(width > NARROW ? corners : middles)])).$as(
        (place) =>
          html`<span class="absolute h-2 w-3 rounded-full ${place}" data-part="hole"></span>`,
      )}
      ${children}
    </section>
  `;
};
