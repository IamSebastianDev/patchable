import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { ControlModel, Editor } from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';

type PadProps = {
  readonly editor: Editor;
  readonly layout: ModelLayout;
  readonly control: ControlModel;
};

/** A control seen from behind: its name, which selects it. */
export const Pad = ({ editor: { selection, select }, layout, control }: PadProps) => html`
  <button
    type="button"
    class="border-muted text-panel-ink data-[selected=true]:border-accent absolute -translate-x-1/2 cursor-pointer rounded-sm border border-dashed bg-transparent px-1 text-label uppercase"
    data-pad="${control.id}"
    data-selected="${derived(selection, (current) => current === control)}"
    style="${derived(layout.controlAt(control), ({ x, y }) => `left: ${x}px; top: ${y + 12}px`)}"
    ${on('click', () => select(control))}
  >
    ${control.id}
  </button>
`;
