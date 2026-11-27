import { bind } from '@grainular/forms';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/** The module as JSON: whatever the panel cannot do yet can be done here. */
export const Source = ({ editor: { draft } }: { readonly editor: Editor }) => html`
  <textarea
    class="input h-96 resize-y py-2"
    data-part="source"
    spellcheck="false"
    ${bind(draft.source)}
  ></textarea>
`;
