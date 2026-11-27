import { derived } from '@grainular/grains';
import { $if, html, on } from '@grainular/nord';
import type { Editor, Part } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import './workshop.component.css';

const parts: readonly (readonly [Part, string])[] = [
  ['knob', '+ Knob'],
  ['input', '+ Input'],
  ['output', '+ Output'],
];

const sides = [
  ['front', 'Front'],
  ['back', 'Back'],
] as const;

type ToolProps = {
  readonly part: string;
  readonly text: string;
  readonly onClick: () => void;
};

const tool = ({ part, text, onClick }: ToolProps) => html`
  <button type="button" class="tool" data-part="${part}" ${on('click', onClick)}>${text}</button>
`;

export const Toolbar = ({ editor }: { readonly editor: Editor }) => {
  const { bench, side, library, open, show, add, insert, removeSelected } = editor;

  const pick = ({ target }: Event) => {
    if (!(target instanceof HTMLSelectElement)) return;

    open(target.value);
    // Back to the prompt, so that the same module can be opened again.
    target.value = '';
  };

  // Two rows whichever side is shown, so that nothing below moves on a switch.
  return html`
    <div class="grid gap-2">
      <div class="flex flex-wrap items-center gap-2">
        <select class="tool" data-part="open" ${on('change', pick)}>
          <option value="">Open a copy of…</option>
          ${library.map((name) => html`<option value="${name}">${name}</option>`)}
        </select>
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
        ${tool({ part: 'remove', text: 'Delete', onClick: removeSelected })}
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
      <!-- The front takes panel parts, the back takes nodes. -->
      <div class="flex flex-wrap items-center gap-2" data-part="palette">
        ${$if(derived(side, (current) => current === 'front'))
          .$then(
            () =>
              html`${parts.map(([part, text]) =>
                tool({ part: `add-${part}`, text, onClick: () => add(part) }),
              )}`,
          )
          .$else(
            () =>
              html`${Object.keys(manifests).map((type) =>
                tool({ part: `insert-${type}`, text: `+ ${type}`, onClick: () => insert(type) }),
              )}`,
          )}
      </div>
    </div>
  `;
};
