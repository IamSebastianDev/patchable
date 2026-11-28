import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { readImage } from '../decal/read-image.js';
import '../workshop/workshop.component.css';

/** Picks a picture to print on the panel; one can be dropped on it too. */
export const ImageButton = ({ editor: { illustrate } }: { readonly editor: Editor }) => {
  const pick = async ({ currentTarget }: Event) => {
    if (!(currentTarget instanceof HTMLInputElement)) return;
    const [file] = currentTarget.files ?? [];
    // Emptied, so that the same file can be picked again.
    currentTarget.value = '';

    const source = file && (await readImage(file));
    if (source) illustrate(source);
  };

  return html`
    <label
      class="tool relative flex items-center justify-center"
      title="A picture printed on the panel; one can be dropped on it too"
    >
      Image
      <input
        class="sr-only"
        type="file"
        accept="image/*"
        data-part="add-image"
        ${on('change', (event) => void pick(event))}
      />
    </label>
  `;
};
