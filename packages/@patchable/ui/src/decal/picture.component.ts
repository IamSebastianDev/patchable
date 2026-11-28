import { derived, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';

type PictureProps = {
  readonly source: string | Grain<string>;
  /** Where it sits, how big and how far turned. */
  readonly style: string | Grain<string>;
  /** Stuck on, with a white border around the picture. */
  readonly sticker: Grain<boolean | undefined>;
};

/** A picture printed on the panel, fitted whole into its square. */
export const Picture = ({ source, style, sticker }: PictureProps) => html`
  <img
    class="pointer-events-none absolute -z-10 max-w-none -translate-x-1/2 -translate-y-1/2 object-contain data-[sticker=true]:h-auto! data-[sticker=true]:rounded-sm data-[sticker=true]:border-3 data-[sticker=true]:border-sticker data-[sticker=true]:shadow-md"
    src="${source}"
    alt=""
    style="${style}"
    data-sticker="${derived(sticker, Boolean)}"
    data-part="picture"
  />
`;
