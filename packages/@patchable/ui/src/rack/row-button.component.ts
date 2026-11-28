import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { CaseSize } from '@patchable/spec';
import { FoldVertical, UnfoldVertical } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { caseGeometry } from './case-geometry.js';

type RowButtonProps = {
  readonly row: number;
  readonly size: Grain<CaseSize>;
  /** The row the pointer is level with, if any. */
  readonly pointed: Grain<number | undefined>;
  readonly onConvert: (row: number) => void;
};

/**
 * A cell as high as its row, holding the button that turns it into a 1U row and
 * back. The button is seen while the row, or the cell, is pointed at.
 */
export const RowButton = ({ row, size, pointed, onConvert }: RowButtonProps) => {
  const utility = derived(size, (current) => Boolean(current.utility?.includes(row)));
  const height = derived(size, (current) => `height: ${caseGeometry(current).rowHeight(row)}px`);

  return html`
    <div class="group grid place-items-center" style="${height}">
      <button
        type="button"
        class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent grid size-9 cursor-pointer place-items-center rounded-full border p-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[shown=true]:opacity-100"
        title="${derived(utility, (short) => (short ? 'Make this a full row' : 'Make this a 1U row'))}"
        data-row-button="${row}"
        data-shown="${derived(combined([pointed]), ([at]) => at === row)}"
        ${on('click', () => onConvert(row))}
      >
        <span class="grid" hidden="${utility}">${Icon({ src: FoldVertical, size: 16 })}</span>
        <span class="grid" hidden="${derived(utility, (short) => !short)}">
          ${Icon({ src: UnfoldVertical, size: 16 })}
        </span>
      </button>
    </div>
  `;
};
