import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import '../workshop/workshop.component.css';

/** Where a new draft starts from. */
export const Library = ({ editor: { library, open } }: { readonly editor: Editor }) => {
  const pick = ({ target }: Event) => {
    if (!(target instanceof HTMLSelectElement)) return;

    open(target.value);
    // Back to the prompt, so that the same module can be opened again.
    target.value = '';
  };

  return html`
    <select class="tool w-full" data-part="open" ${on('change', pick)}>
      <option value="">Open a copy of…</option>
      ${library.map((name) => html`<option value="${name}">${name}</option>`)}
    </select>
  `;
};
