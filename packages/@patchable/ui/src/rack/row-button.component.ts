import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { CaseSize } from '@patchable/spec';
import { FoldVertical, UnfoldVertical } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { caseGeometry } from './case-geometry.js';
import './row-button.css';

/** Half of the button, which sits level with the middle of its row. */
const HALF = 18;

type RowButtonProps = {
  readonly row: number;
  readonly size: Grain<CaseSize>;
  /** The row the pointer is level with, if any. */
  readonly pointed: Grain<number | undefined>;
  readonly onConvert: (row: number) => void;
};

/** Beside the case: turns a row into a 1U row and back. Seen while its row is pointed at. */
export const RowButton = ({ row, size, pointed, onConvert }: RowButtonProps) => {
  const utility = derived(size, (current) => Boolean(current.utility?.includes(row)));
  const style = derived(size, (current) => {
    const { top, rowHeight } = caseGeometry(current);
    return `top: ${top(row) + rowHeight(row) / 2 - HALF}px`;
  });

  return html`
    <button
      type="button"
      class="row-button border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent absolute grid size-9 cursor-pointer place-items-center rounded-full border p-0"
      title="${derived(utility, (short) => (short ? 'Make this a full row' : 'Make this a 1U row'))}"
      data-row-button="${row}"
      data-shown="${derived(combined([pointed]), ([at]) => at === row)}"
      style="${style}"
      ${on('click', () => onConvert(row))}
    >
      <span class="grid" hidden="${utility}">${Icon({ src: FoldVertical, size: 16 })}</span>
      <span class="grid" hidden="${derived(utility, (short) => !short)}">
        ${Icon({ src: UnfoldVertical, size: 16 })}
      </span>
    </button>
  `;
};
