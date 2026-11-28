import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { CaseSize } from '@patchable/spec';
import type { RackModule } from '../panel/rack-module.js';
import { checkedWhen } from '../shared/checked-when.directive.js';

type RowKindsProps = {
  readonly size: Grain<CaseSize>;
  readonly modules: Grain<readonly RackModule[]>;
  readonly onRowKind: (row: number, utility: boolean) => void;
};

/** Which rows are utility rows. A row with modules in it stays as it is. */
export const RowKinds = ({ size, modules, onRowKind }: RowKindsProps) => {
  const placed = flattened(
    derived(modules, (all) => combined([modules, ...all.map(({ at }) => at)])),
  );
  const indices = derived(size, ({ rows }) => Array.from({ length: rows }, (_, row) => row));

  const kind = (row: number) => {
    const occupied = derived(combined([placed]), () =>
      modules().some(({ at }) => at().row === row),
    );
    const change = ({ target }: Event) => {
      if (target instanceof HTMLInputElement) onRowKind(row, target.checked);
    };

    return html`
      <label
        class="text-panel-ink flex cursor-pointer items-center gap-1.5 text-xs has-disabled:cursor-default has-disabled:opacity-40"
        title="${derived(occupied, (full) => (full ? 'Empty the row to change it' : ''))}"
      >
        <input
          class="accent-accent size-4"
          type="checkbox"
          data-row-utility="${row}"
          disabled="${occupied}"
          ${checkedWhen(derived(size, ({ utility }) => Boolean(utility?.includes(row))))}
          ${on('change', change)}
        />
        ${row + 1}
      </label>
    `;
  };

  return html`
    <div class="grid grid-fields items-start gap-2">
      <span class="text-muted text-xs">1U rows</span>
      <div class="flex flex-wrap gap-3" data-part="row-kinds">${$each(indices).$as(kind)}</div>
    </div>
  `;
};
