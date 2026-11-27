import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import '../workshop/workshop.component.css';

const sides = [
  ['front', 'Front'],
  ['back', 'Back'],
] as const;

type ActionsProps = {
  readonly editor: Editor;
};

/** What is always at hand: which side is shown, testing, and deleting. */
export const Actions = ({ editor: { bench, side, show, removeSelected } }: ActionsProps) => html`
  <div class="border-line grid grid-cols-2 gap-2 border-b p-3">
    ${sides.map(
      ([name, text]) => html`
        <button
          type="button"
          class="tool"
          data-part="side-${name}"
          data-powered="${derived(side, (current) => current === name)}"
          ${on('click', () => show(name))}
        >
          ${text}
        </button>
      `,
    )}
    <button
      type="button"
      class="tool"
      data-part="test"
      data-powered="${bench.powered}"
      ${on('click', bench.togglePower)}
    >
      Test sound
    </button>
    <button type="button" class="tool" data-part="remove" ${on('click', removeSelected)}>
      Delete
    </button>
  </div>
`;
