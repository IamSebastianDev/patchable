import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/** A picture's data would bury everything else, so only its start is shown. */
const brief = (_: string, value: unknown) =>
  typeof value === 'string' && value.startsWith('data:') ? `${value.slice(0, 32)}…` : value;

/** The module as JSON, to look at. It is changed on the panel and the board. */
export const Source = ({ editor: { spec } }: { readonly editor: Editor }) => html`
  <pre class="input overflow-auto py-2 whitespace-pre select-text" data-part="source">
${derived(spec, (current) => JSON.stringify(current, brief, 2))}</pre>
`;
