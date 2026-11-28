import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor, Part } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import '../workshop/workshop.component.css';
import { DecalPalette } from './decal-palette.component.js';
import { ImageButton } from './image-button.component.js';

const parts: readonly (readonly [Part, string])[] = [
  ['knob', '+ Knob'],
  ['slider', '+ Slider'],
  ['led', '+ LED'],
  ['switch', '+ Switch'],
  ['button', '+ Button'],
  ['meter', '+ Meter'],
  ['display', '+ Display'],
  ['screen', '+ Screen'],
  ['label', '+ Label'],
  ['input', '+ Input'],
  ['output', '+ Output'],
];

type ToolProps = {
  readonly part: string;
  readonly text: string;
  readonly onClick: () => void;
};

const tool = ({ part, text, onClick }: ToolProps) => html`
  <button type="button" class="tool" data-part="${part}" ${on('click', onClick)}>${text}</button>
`;

/** What can be added: the front takes panel parts, the back takes nodes. */
export const Palette = ({ editor }: { readonly editor: Editor }) => {
  const { side, add, insert } = editor;

  // Both are there, and the side that shows says which is seen.
  const facing = (face: 'front' | 'back') => derived(side, (current) => current !== face);

  return html`
    <div data-part="palette">
      <div class="grid grid-cols-2 gap-2" hidden="${facing('front')}">
        ${parts.map(([part, text]) =>
          tool({ part: `add-${part}`, text, onClick: () => add(part) }),
        )}
        ${DecalPalette({ editor })} ${ImageButton({ editor })}
      </div>
      <div class="grid grid-cols-2 gap-2" hidden="${facing('back')}">
        ${Object.keys(manifests).map((type) =>
          tool({ part: `insert-${type}`, text: `+ ${type}`, onClick: () => insert(type) }),
        )}
      </div>
    </div>
  `;
};
