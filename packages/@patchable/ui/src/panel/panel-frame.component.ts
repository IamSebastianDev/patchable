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

/** One screw in each corner, for the finishes that show them. */
const corners = ['top-1 left-1', 'top-1 right-1', 'bottom-1 left-1', 'bottom-1 right-1'];

/** The faceplate itself, shared by the rack and the workshop. */
export const PanelFrame = ({
  module,
  title,
  color,
  finish,
  style,
  children,
}: PanelFrameProps) => html`
  <section
    class="bg-panel text-panel-ink ring-panel-edge relative flex-none ring-1 ring-inset"
    data-module="${module}"
    data-color="${color}"
    data-finish="${finish}"
    style="${style}"
  >
    <h2 class="pt-3.5 text-center text-title font-bold tracking-widest" data-part="panel-title">
      ${title}
    </h2>
    ${corners.map(
      (corner) =>
        html`<span class="absolute hidden size-2 rounded-full ${corner}" data-part="screw"></span>`,
    )}
    ${children}
  </section>
`;
