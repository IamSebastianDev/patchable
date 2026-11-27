import type { Editor, Part } from '@patchable/editor';
import { html, on } from '@grainular/nord';
import { isFormControl } from '../shared/is-form-control.js';
import './workshop.component.css';

const parts: readonly (readonly [Part, string])[] = [
  ['knob', '+ Knob'],
  ['input', '+ Input'],
  ['output', '+ Output'],
];

export const Toolbar = ({ editor }: { readonly editor: Editor }) => {
  const { bench, library, open, add, removeSelected } = editor;

  const pick = ({ target }: Event) => {
    if (!isFormControl(target)) return;

    open(target.value);
    // Back to the prompt, so that the same module can be opened again.
    target.value = '';
  };

  return html`
    <div class="flex flex-wrap items-center gap-2">
      <select class="tool" data-part="open" ${on('change', pick)}>
        <option value="">Open a copy of…</option>
        ${library.map((name) => html`<option value="${name}">${name}</option>`)}
      </select>
      ${parts.map(
        ([part, text]) => html`
          <button
            type="button"
            class="tool"
            data-part="add-${part}"
            ${on('click', () => add(part))}
          >
            ${text}
          </button>
        `,
      )}
      <button type="button" class="tool" data-part="remove" ${on('click', removeSelected)}>
        Delete
      </button>
      <button
        type="button"
        class="tool"
        data-part="test"
        data-powered="${bench.powered}"
        ${on('click', bench.togglePower)}
      >
        Test sound
      </button>
    </div>
  `;
};
