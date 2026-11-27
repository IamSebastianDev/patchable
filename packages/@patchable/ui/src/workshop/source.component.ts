import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/** The module as JSON, to look at. It is changed on the panel and the board. */
export const Source = ({ editor: { spec } }: { readonly editor: Editor }) => html`
  <pre class="input overflow-auto py-2 whitespace-pre select-text" data-part="source">
${derived(spec, (current) => JSON.stringify(current, null, 2))}</pre>
`;
