import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { decalShapes } from '@patchable/spec';
import { decalPaths } from '../decal/decal-paths.js';

/** A button per shape, which puts one on the panel. */
export const DecalPalette = ({ editor: { decorate } }: { readonly editor: Editor }) => html`
  <span class="text-muted col-span-2 mt-2 text-xs">Decals</span>
  <div class="col-span-2 grid grid-cols-10 gap-1">
    ${decalShapes.map(
      (shape) => html`
        <button
          type="button"
          class="border-button-edge bg-button text-muted hover:text-panel-ink aspect-square cursor-pointer rounded-sm border p-1"
          title="Add a ${shape} decal"
          data-part="add-decal-${shape}"
          ${on('click', () => decorate(shape))}
        >
          <svg class="size-full fill-current" viewBox="-50 -50 100 100">
            <path fill-rule="evenodd" d="${decalPaths[shape]}"></path>
          </svg>
        </button>
      `,
    )}
  </div>
`;
