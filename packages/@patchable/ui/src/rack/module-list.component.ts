import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { needsPower, presetControls, supplyIn, type Wiring } from '@patchable/spec';
import { Box, Cable, Copy, ListMusic, RotateCcw, X, Zap } from 'lucide';
import type { RackModule } from '../panel/rack-module.js';
import { Icon } from '../shared/icon.component.js';
import type { EditedRack } from './edited-rack.js';
import '../layers/layer-list.component.css';

export type ModuleListProps = {
  readonly rack: Pick<
    EditedRack,
    'modules' | 'wired' | 'remove' | 'duplicate' | 'reset' | 'unpatch'
  >;
  /** The module picked out in the list. */
  readonly focused: Grain<string | undefined>;
  readonly onFocus: (id: string, from: HTMLElement) => void;
  /** Which module's entry the pointer is on, or none. */
  readonly onHover: (id?: string) => void;
  readonly onPresets?: ((id: string) => void) | undefined;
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
export const ModuleList = ({ rack, focused, onFocus, onHover, onPresets }: ModuleListProps) => {
  const { modules, wired, remove, duplicate, reset, unpatch } = rack;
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
        ${
          onPresets && presetControls(spec).length > 0
            ? html`
                <button
                  type="button"
                  class="tool px-1!"
                  title="Presets for ${spec.name}"
                  data-presets="${id}"
                  ${on('click', () => onPresets(id))}
                >
                  ${Icon({ src: ListMusic, size: 16 })}
                </button>
              `
            : ''
        }
        <button
          type="button"
          class="tool px-1!"
          title="Duplicate ${spec.name}"
          data-duplicate="${id}"
          ${on('click', () => duplicate(id))}
        >
          ${Icon({ src: Copy, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Reset the knobs of ${spec.name}"
          data-reset="${id}"
          ${on('click', () => reset(id))}
        >
          ${Icon({ src: RotateCcw, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Take ${spec.name} out"
          data-remove="${id}"
          ${on('click', () => remove(id))}
        >
          ${Icon({ src: X, size: 16 })}
        </button>
      </div>
    `;
  };

  return html`
    <div class="grid gap-1" data-part="module-list">
      <div class="mb-2 grid grid-cols-2 gap-2">
        <button type="button" class="tool" data-part="reset-all" ${on('click', () => reset())}>
          Reset knobs
        </button>
        <button type="button" class="tool" data-part="unpatch" ${on('click', unpatch)}>
          Pull cables
        </button>
      </div>
      ${$each(rows)
        .$as(row)
        .$empty(() => html`<span class="text-muted text-xs opacity-60">Nothing here.</span>`)}
    </div>
  `;
};
