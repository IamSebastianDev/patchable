import { html, on } from '@grainular/nord';
import type { Editor, Part } from '@patchable/editor';
import '../workshop/workshop.component.css';
import { DecalPalette } from './decal-palette.component.js';
import { ImageButton } from './image-button.component.js';
import { PartCard } from './part-card.component.js';
import { partGroups, partGuide } from './part-guide.js';

// The keys of the guide are the parts there are.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const parts = Object.keys(partGuide) as Part[];

/** The parts of a panel, by group, each with a card about it. */
export const PartPalette = ({ editor }: { readonly editor: Editor }) => {
  const { add } = editor;

  // The card is beside the button, not in it: what it shows has buttons of its own.
  const entry = (part: Part) => html`
    <span class="grid">
      <button type="button" class="tool" data-part="add-${part}" ${on('click', () => add(part))}>
        ${partGuide[part].title}
      </button>
      ${PartCard({ editor, part })}
    </span>
  `;

  const group = (name: (typeof partGroups)[number]) => html`
    <details data-part-group="${name}" open>
      <summary class="text-muted hover:text-panel-ink cursor-pointer py-1 text-xs select-none">
        ${name}
      </summary>
      <div class="grid grid-cols-2 gap-2 pt-1">
        ${parts.filter((part) => partGuide[part].group === name).map(entry)}
        ${name === 'Printing' ? html`${ImageButton({ editor })} ${DecalPalette({ editor })}` : ''}
      </div>
    </details>
  `;

  return html`<div class="grid gap-2">${partGroups.map(group)}</div>`;
};
