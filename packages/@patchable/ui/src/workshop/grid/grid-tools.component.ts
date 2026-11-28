import { bind } from '@grainular/forms';
import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { Grid3x3 } from 'lucide';
import { Icon } from '../../shared/icon.component.js';

/**
 * Shows and hides the grid, under the flip button, and while it shows, how far
 * apart its horizontal lines are. The back has no grid.
 */
export const GridTools = ({ side, grid: { shown, step } }: Editor) => html`
  <div
    class="absolute top-11 right-full mr-3 grid w-9 justify-items-center gap-2"
    hidden="${derived(side, (facing) => facing !== 'front')}"
  >
    <button
      type="button"
      class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent data-[on=true]:border-accent data-[on=true]:text-accent grid size-9 cursor-pointer place-items-center rounded-full border p-0"
      title="Show a grid to align and snap to"
      data-part="grid-toggle"
      data-on="${shown}"
      ${on('click', () => shown.update((current) => !current))}
    >
      ${Icon({ src: Grid3x3 })}
    </button>
    <!-- Wider than the buttons, to have room for the number and its arrows. -->
    <div class="w-14" hidden="${derived(shown, (current) => !current)}">
      <input
        class="input text-center"
        type="number"
        min="5"
        title="Space between the horizontal lines"
        data-part="grid-step"
        ${bind(step, 'change')}
      />
    </div>
  </div>
`;
