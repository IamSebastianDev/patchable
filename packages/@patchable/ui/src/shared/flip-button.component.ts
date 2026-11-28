import { html, on } from '@grainular/nord';
import { Repeat2 } from 'lucide';
import { Icon } from './icon.component.js';

/** Turns the module, or the case, over. It belongs just outside the left edge of it. */
export const FlipButton = ({ onFlip }: { readonly onFlip: () => void }) => html`
  <button
    type="button"
    class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent grid size-9 cursor-pointer place-items-center rounded-full border p-0"
    title="Flip between front and back"
    data-part="flip"
    ${on('click', onFlip)}
  >
    ${Icon({ src: Repeat2 })}
  </button>
`;
