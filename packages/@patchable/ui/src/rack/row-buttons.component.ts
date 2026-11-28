import { combined, derived, type Grain } from '@grainular/grains';
import { html, on, type ComponentFragment } from '@grainular/nord';
import type { CaseSize } from '@patchable/spec';
import { FoldVertical, UnfoldVertical } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { caseGeometry } from './case-geometry.js';

type RowButtonsProps = {
  readonly row: number;
  readonly size: Grain<CaseSize>;
  /** The row the pointer is level with, if any. */
  readonly pointed: Grain<number | undefined>;
  /** Whether the back of the case is looked at, which has nothing to do to rows. */
  readonly behind: Grain<boolean>;
  readonly onConvert: (row: number) => void;
  /** What stands above the row's own buttons, always in sight. */
  readonly above?: ComponentFragment | undefined;
};

/**
 * The buttons of one row, stacked from its top in a cell as high as the row. Those
 * about the row are seen while it, or its cell, is pointed at.
 */
export const RowButtons = (props: RowButtonsProps) => {
  const { row, size, pointed, behind, onConvert, above } = props;
  const utility = derived(size, (current) => Boolean(current.utility?.includes(row)));
  const height = derived(size, (current) => `height: ${caseGeometry(current).rowHeight(row)}px`);

  return html`
    <div class="group flex flex-col items-center gap-2" style="${height}">
      ${above ?? ''}
      <button
        type="button"
        class="border-button-edge bg-button text-panel-ink hover:border-accent hover:text-accent grid size-9 cursor-pointer place-items-center rounded-full border p-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[shown=true]:opacity-100"
        title="${derived(utility, (short) => (short ? 'Make this a full row' : 'Make this a 1U row'))}"
        data-row-button="${row}"
        data-shown="${derived(combined([pointed]), ([at]) => at === row)}"
        hidden="${behind}"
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
