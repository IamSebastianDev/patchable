import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { supplyIn, type CaseSize, type Wiring } from '@patchable/spec';
import { HP, panelHeight, panelWidth } from '../layout/panel-size.js';
import type { Point } from '../layout/point.js';
import type { RackModule } from '../panel/rack-module.js';
import { caseGeometry } from '../rack/case-geometry.js';
import { createPowering } from './create-powering.js';
import { headerPlaces, inletPlace } from './header-places.js';
import { ModuleBoard } from './module-board.component.js';
import type { PowerEnd } from './power-end.js';
import { Ribbon } from './ribbon.component.js';
import { SupplyBoard } from './supply-board.component.js';

type BackViewProps = {
  readonly modules: Grain<readonly RackModule[]>;
  /** What is in each header of each supply. */
  readonly wired: Grain<Wiring>;
  readonly size: Grain<CaseSize>;
  readonly onConnect: (module: string, supply: string, header: number) => void;
  readonly onDisconnect: (module: string) => void;
};

/** A place on the back of a module, as a place in the case. */
const inCase = ({ at }: RackModule, { x, y }: Point, size: CaseSize) => {
  const { row, x: along } = at();

  return { x: along * HP + x, y: caseGeometry(size).top(row) + y };
};

/**
 * The case from behind: every module's board where its panel is, and the ribbon
 * cables from the supplies to what they feed. Modules are not mirrored, so each stays
 * where it is known to be.
 */
export const BackView = ({ modules, wired, size, onConnect, onDisconnect }: BackViewProps) => {
  const powering = createPowering({ wired, onConnect, onDisconnect });
  /** The header a module's cable is in, if it is in one. */
  const headerOf = (module: string) =>
    Object.entries(wired()).flatMap(([supply, headers]) => {
      const header = headers.indexOf(module);
      return header < 0 ? [] : [{ supply, header }];
    })[0];

  /** Where an end of a cable is, unless there is no longer such a thing. */
  const locate = (end: PowerEnd) => {
    if ('module' in end) {
      const module = modules().find(({ id }) => id === end.module);
      if (!module) return undefined;

      const inlet = inletPlace(panelWidth(module.spec.hp), panelHeight(module.spec.height));
      return inCase(module, inlet, size());
    }

    const unit = modules().find(({ id }) => id === end.supply);
    if (!unit) return undefined;

    const width = panelWidth(unit.spec.hp);
    const { headers } = supplyIn(unit.spec)!;
    const height = panelHeight(unit.spec.height);
    const place = headerPlaces({ width, height, headers })[end.header];

    return place && inCase(unit, place, size());
  };

  const moved = flattened(
    derived(modules, (all) => combined([modules, size, ...all.map(({ at }) => at)])),
  );
  const changed = combined([moved, wired, powering.drag]);

  // The cable in a module's header, unless it is the one in the hand.
  const ribbon = (module: string) =>
    Ribbon({
      ends: derived(changed, () => {
        const from = powering.drag()?.from;
        if (from && 'module' in from && from.module === module) return undefined;

        const header = headerOf(module);
        const a = header && locate(header);
        const b = locate({ module });

        return a && b ? { a, b } : undefined;
      }),
    });

  const held = derived(powering.drag, (drag) => {
    const a = drag && locate(drag.from);

    return a ? { a, b: drag.pointer } : undefined;
  });

  const board = (module: RackModule) =>
    supplyIn(module.spec)
      ? SupplyBoard({ module, powering, wired, size })
      : ModuleBoard({
          module,
          size,
          powering,
          plugged: derived(wired, () => headerOf(module.id) !== undefined),
        });

  return html`
    ${$each(derived(modules, (all) => [...all])).$as(board)}
    ${$each(derived(wired, (all) => Object.values(all).flat().filter(Boolean))).$as(ribbon)}
    ${Ribbon({ ends: held })}
  `;
};
