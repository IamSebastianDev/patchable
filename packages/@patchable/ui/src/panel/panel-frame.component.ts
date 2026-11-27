import type { Grain } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { Color } from '@patchable/spec';

type PanelFrameProps = {
  readonly module: string;
  readonly title: string | Grain<string>;
  readonly color: Color | Grain<Color>;
  readonly style: string | Grain<string>;
  readonly children: ComponentFragment;
};

/** The faceplate itself, shared by the rack and the workshop. */
export const PanelFrame = ({ module, title, color, style, children }: PanelFrameProps) => html`
  <section
    class="bg-panel text-panel-ink ring-panel-edge relative flex-none ring-1 ring-inset"
    data-module="${module}"
    data-color="${color}"
    style="${style}"
  >
    <h2 class="pt-3.5 text-center text-title font-bold tracking-widest" data-part="panel-title">
      ${title}
    </h2>
    ${children}
  </section>
`;
