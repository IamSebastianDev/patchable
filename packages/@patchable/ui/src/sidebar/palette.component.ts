import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { NodePalette } from './node-palette.component.js';
import { PartPalette } from './part-palette.component.js';

/** What can be added: the front takes panel parts, the back takes nodes. */
export const Palette = ({ editor }: { readonly editor: Editor }) => {
  // Both are there, and the side that shows says which is seen.
  const facing = (face: 'front' | 'back') => derived(editor.side, (current) => current !== face);

  return html`
    <div data-part="palette">
      <div hidden="${facing('front')}">${PartPalette({ editor })}</div>
      <div hidden="${facing('back')}">${NodePalette({ editor })}</div>
    </div>
  `;
};
