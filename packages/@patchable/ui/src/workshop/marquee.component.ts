import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';

/** A rectangle on the canvas, in screen pixels from its top left corner. */
export type Box = {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};

/** The rectangle being drawn to choose with. */
export const Marquee = ({ drawn }: { readonly drawn: Grain<Box | undefined> }) => {
  const style = derived(drawn, (box) =>
    box
      ? `left: ${box.left}px; top: ${box.top}px; width: ${box.width}px; height: ${box.height}px`
      : 'display: none',
  );

  return html`
    <div
      class="border-accent bg-accent/10 pointer-events-none absolute z-20 border"
      style="${style}"
      data-part="marquee"
    ></div>
  `;
};
