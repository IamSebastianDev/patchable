import type { Grain } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { Color, Finish } from '@patchable/spec';

type PanelFrameProps = {
  readonly module: string;
  readonly title: string | Grain<string>;
  readonly color: Color | Grain<Color>;
  readonly finish: Finish | Grain<Finish>;
  readonly style: string | Grain<string>;
  readonly children: ComponentFragment;
};

/** A mounting hole in each corner. What goes in them is up to the rack. */
const corners = ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'];

/**
 * The faceplate itself, shared by the rack and the workshop. Nothing is printed
 * past its edges.
 */
export const PanelFrame = ({
  module,
  title,
  color,
  finish,
  style,
  children,
}: PanelFrameProps) => html`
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
