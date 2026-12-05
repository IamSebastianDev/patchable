import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor, Selection } from '@patchable/editor';
import { Eye, EyeOff } from 'lucide';
import { Icon } from '../shared/icon.component.js';

type EyeButtonProps = {
  readonly editor: Editor;
  readonly items: Grain<readonly Selection[]>;
};

/** Puts what a layer stands for out of sight, and brings it back. */
export const EyeButton = ({ editor, items }: EyeButtonProps) => {
  const { hidden, hide, show } = editor;
  const off = derived(
    combined([items, hidden]),
    ([own, out]) => own.length > 0 && own.every((item) => out.has(item)),
  );
  const flip = () => (off() ? show : hide)(items());

  return html`
    <button
      type="button"
      class="layer layer-eye"
      title="Show or hide"
      data-off="${off}"
      ${on('click', flip)}
    >
      <span data-eye="on">${Icon({ src: Eye, size: 16 })}</span>
      <span data-eye="off">${Icon({ src: EyeOff, size: 16 })}</span>
    </button>
  `;
};
