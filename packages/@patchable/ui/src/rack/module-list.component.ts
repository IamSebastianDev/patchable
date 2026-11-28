import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { needsPower, supplyIn, type Wiring } from '@patchable/spec';
import { Box, Cable, Copy, RotateCcw, X, Zap } from 'lucide';
import type { RackModule } from '../panel/rack-module.js';
import { Icon } from '../shared/icon.component.js';
import '../layers/layer-list.component.css';

export type ModuleListProps = {
  readonly modules: Grain<readonly RackModule[]>;
  /** What is in each header of each supply. */
  readonly wired: Grain<Wiring>;
  /** The module picked out in the list. */
  readonly focused: Grain<string | undefined>;
  readonly onFocus: (id: string, from: HTMLElement) => void;
  /** Which module's entry the pointer is on, or none. */
  readonly onHover: (id?: string) => void;
  readonly onRemove: (id: string) => void;
  readonly onDuplicate: (id: string) => void;
  /** Puts the knobs of a module, or of all, back to their defaults. */
  readonly onReset: (id?: string) => void;
  readonly onUnpatch: () => void;
};

/** A supply, something fed by one, or something that needs no feeding. */
const iconOf = ({ spec }: RackModule) => {
  if (supplyIn(spec)) return Zap;
  return needsPower(spec) ? Box : Cable;
};

const unfed = ({ id, spec }: RackModule, wired: Wiring) =>
  !supplyIn(spec) && needsPower(spec) && !Object.values(wired).some((all) => all.includes(id));

/** In the order they sit in the case, row by row from the left. */
const inPlace = (modules: readonly RackModule[]) =>
  modules.toSorted((a, b) => a.at().row - b.at().row || a.at().x - b.at().x);

/** Everything in the rack. A click picks a module out and brings it into view. */
export const ModuleList = (props: ModuleListProps) => {
  const { modules, wired, focused, onFocus, onHover, onRemove, onDuplicate, onReset, onUnpatch } =
    props;
  // Follows where they are, so the order stays that of the case.
  const placed = flattened(
    derived(modules, (all) => combined([modules, ...all.map(({ at }) => at)])),
  );
  const rows = derived(combined([placed]), () => inPlace(modules()));

  const row = (module: RackModule) => {
    const { id, spec } = module;

    return html`
      <div
        class="flex items-center gap-1"
        data-entry="${id}"
        ${on('pointerenter', () => onHover(id))}
        ${on('pointerleave', () => onHover())}
      >
        <button
          type="button"
          class="layer min-w-0 flex-1"
          data-module-row="${id}"
          data-selected="${derived(focused, (current) => current === id)}"
          ${on('click', ({ currentTarget }) => {
            if (currentTarget instanceof HTMLElement) onFocus(id, currentTarget);
          })}
        >
          ${Icon({ src: iconOf(module), size: 16 })}
          <span>${spec.name}</span>
          <span class="text-muted ml-auto text-label">
            ${derived(wired, (all) => (unfed(module, all) ? 'no power' : ''))}
          </span>
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Duplicate ${spec.name}"
          data-duplicate="${id}"
          ${on('click', () => onDuplicate(id))}
        >
          ${Icon({ src: Copy, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Reset the knobs of ${spec.name}"
          data-reset="${id}"
          ${on('click', () => onReset(id))}
        >
          ${Icon({ src: RotateCcw, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Take ${spec.name} out"
          data-remove="${id}"
          ${on('click', () => onRemove(id))}
        >
          ${Icon({ src: X, size: 16 })}
        </button>
      </div>
    `;
  };

  return html`
    <div class="grid gap-1" data-part="module-list">
      <div class="mb-2 grid grid-cols-2 gap-2">
        <button type="button" class="tool" data-part="reset-all" ${on('click', () => onReset())}>
          Reset knobs
        </button>
        <button type="button" class="tool" data-part="unpatch" ${on('click', onUnpatch)}>
          Pull cables
        </button>
      </div>
      ${$each(rows)
        .$as(row)
        .$empty(() => html`<span class="text-muted text-xs opacity-60">Nothing here.</span>`)}
    </div>
  `;
};
