import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import '../workshop/workshop.component.css';

/** A picture's data would bury everything else, so only its start is shown. */
const brief = (text: string) => text.replaceAll(/(data:[^"]{27})[^"]+/g, '$1…');

/** How long the button says that it did copy, in milliseconds. */
const SAID = 1500;

/** JSON to look at, and to copy whole, pictures and all. */
export const JsonView = ({ text }: { readonly text: Grain<string> }) => {
  const copied = grain(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text());
    copied.set(true);
    setTimeout(() => copied.set(false), SAID);
  };

  return html`
    <div class="grid min-w-0 gap-2">
      <button type="button" class="tool" data-part="copy" ${on('click', () => void copy())}>
        ${derived(copied, (did) => (did ? 'Copied' : 'Copy'))}
      </button>
      <pre class="input overflow-auto py-2 whitespace-pre select-text" data-part="source">
${derived(text, brief)}</pre>
    </div>
  `;
};
