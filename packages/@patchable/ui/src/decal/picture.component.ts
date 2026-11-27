import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';

type PictureProps = {
  readonly source: string | Grain<string>;
  /** Where it sits, how big and how far turned. */
  readonly style: string | Grain<string>;
};

/** A picture printed on the panel, fitted whole into its square. */
export const Picture = ({ source, style }: PictureProps) => html`
  <img
    class="pointer-events-none absolute -z-10 max-w-none -translate-x-1/2 -translate-y-1/2 object-contain"
    src="${source}"
    alt=""
    style="${style}"
    data-part="picture"
  />
`;
