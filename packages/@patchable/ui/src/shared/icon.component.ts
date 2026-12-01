import { $unsafeHtml, html } from '@grainular/nord';
import type { IconNode } from 'lucide';

type IconProps = {
  readonly src: IconNode;
  readonly size?: 16 | 20 | 24;
};

/** Lucide's trusted path data, rendered without a DOM so icons also work in static pages. */
export const Icon = ({ src, size = 20 }: IconProps) =>
  html`${$unsafeHtml(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${src
      .map(
        ([tag, attributes]) =>
          `<${tag} ${Object.entries(attributes)
            .map(([name, value]) => `${name}="${value}"`)
            .join(' ')}></${tag}>`,
      )
      .join('')}</svg>`,
  )}`;
