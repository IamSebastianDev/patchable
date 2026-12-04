import { html } from '@grainular/nord';
import { Grid2X2, Grid3X3 } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import './tile-size-picker.css';

/** Native radios hold the view choice; the surrounding shelf responds through CSS. */
export const TileSizePicker = () => {
  const group = crypto.randomUUID();
  const sizes = [
    { size: 'small', title: 'Small tiles', icon: Grid3X3 },
    { size: 'large', title: 'Large tiles', icon: Grid2X2 },
  ] as const;

  return html`
    <fieldset class="catalog-tile-size" data-part="catalog-tile-size">
      <legend class="sr-only">Tile size</legend>
      ${sizes.map(
        ({ size, title, icon }) => html`
          <label title="${title}">
            <input
              class="sr-only"
              type="radio"
              name="${group}"
              value="${size}"
              data-tile-size="${size}"
              checked="${size === 'small'}"
            />
            ${Icon({ src: icon, size: 16 })}<span class="sr-only">${title}</span>
          </label>
        `,
      )}
    </fieldset>
  `;
};
