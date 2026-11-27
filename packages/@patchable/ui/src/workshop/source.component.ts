import { derived, grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import './workshop.component.css';

/** A picture's data would bury everything else, so only its start is shown. */
const brief = (_: string, value: unknown) =>
  typeof value === 'string' && value.startsWith('data:') ? `${value.slice(0, 32)}…` : value;

/** How long the button says that it did copy, in milliseconds. */
const SAID = 1500;

/** The module as JSON, to look at. It is changed on the panel and the board. */
export const Source = ({ editor: { spec } }: { readonly editor: Editor }) => {
  const copied = grain(false);

  // What is copied is whole, pictures and all, unlike what is shown.
  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(spec(), null, 2));
    copied.set(true);
    setTimeout(() => copied.set(false), SAID);
  };

  return html`
    <div class="grid gap-2">
      <button type="button" class="tool" data-part="copy" ${on('click', () => void copy())}>
        ${derived(copied, (did) => (did ? 'Copied' : 'Copy'))}
      </button>
      <pre class="input overflow-auto py-2 whitespace-pre select-text" data-part="source">
${derived(spec, (current) => JSON.stringify(current, brief, 2))}</pre>
    </div>
  `;
};
