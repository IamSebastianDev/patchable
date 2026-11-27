import { html, on } from '@grainular/nord';
import { X } from 'lucide';
import type { Patching } from '../cable/create-patching.js';
import { Panel } from '../panel/panel.component.js';
import type { RackModule } from '../panel/rack-module.js';
import { Icon } from '../shared/icon.component.js';

type SlotProps = {
  readonly module: RackModule;
  readonly patching: Patching;
  readonly onRemove: (id: string) => void;
};

/** A module in its place on the rail, with the way to take it out above it. */
export const Slot = ({ module, patching, onRemove }: SlotProps) => html`
  <div class="group relative flex-none" data-slot="${module.id}">
    ${Panel({ module, patching })}
    <button
      type="button"
      class="border-button-edge bg-button text-muted hover:text-danger focus-visible:outline-accent absolute -top-7 left-1/2 grid size-6 -translate-x-1/2 cursor-pointer place-items-center rounded-full border p-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 hover:opacity-100"
      title="Take ${module.spec.name} out"
      data-part="take-out"
      ${on('click', () => onRemove(module.id))}
    >
      ${Icon({ src: X, size: 16 })}
    </button>
  </div>
`;
