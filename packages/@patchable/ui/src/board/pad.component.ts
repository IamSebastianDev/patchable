import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import type { Control } from '@patchable/spec';
import type { Point } from '../layout/point.js';

type PadProps = {
  readonly editor: Editor;
  readonly control: Control;
  readonly at: Point;
};

/** A control seen from behind: its name, which selects it. */
export const Pad = ({ editor: { selection, select }, control: { id }, at }: PadProps) => {
  const selected = derived(
    selection,
    (current) => current?.part === 'control' && current.id === id,
  );

  return html`
    <button
      type="button"
      class="border-muted text-panel-ink data-[selected=true]:border-accent absolute -translate-x-1/2 cursor-pointer rounded-sm border border-dashed bg-transparent px-1 text-label uppercase"
      data-pad="${id}"
      data-selected="${selected}"
      style="left: ${at.x}px; top: ${at.y + 12}px"
      ${on('click', () => select({ part: 'control', id }))}
    >
      ${id}
    </button>
  `;
};
