import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Repeat2 } from 'lucide';
import { Icon } from '../shared/icon.component.js';

/** Turns the module over. It sits beside the module, just outside its left edge. */
export const FlipButton = ({ editor: { flip } }: { readonly editor: Editor }) => html`
  <button
    type="button"
    class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent absolute top-0 right-full mr-3 grid size-9 cursor-pointer place-items-center rounded-full border p-0"
    title="Flip between front and back"
    data-part="flip"
    ${on('click', flip)}
  >
    ${Icon({ src: Repeat2 })}
  </button>
`;
