import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { supplyIn } from '@patchable/spec';
import { HP, panelWidth } from '../layout/panel-size.js';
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
  /** What is in each header of the supply, a module's id or `''`. */
  readonly wired: Grain<readonly string[]>;
  readonly onConnect: (module: string, header: number) => void;
  readonly onDisconnect: (module: string) => void;
};

/** A place on the back of a module, as a place in the case. */
const inCase = ({ at }: RackModule, { x, y }: Point) => {
  const { row, x: along } = at();

  return { x: along * HP + x, y: caseGeometry.top(row) + y };
};

/**
 * The case from behind: every module's board where its panel is, and the ribbon
 * cables from the supply to what it feeds. Modules are not mirrored, so each stays
 * where it is known to be.
 */
export const BackView = ({ modules, wired, onConnect, onDisconnect }: BackViewProps) => {
  const powering = createPowering({ wired, onConnect, onDisconnect });
  const supply = () => modules().find(({ spec }) => supplyIn(spec));

  /** Where an end of a cable is, unless there is no longer such a thing. */
  const locate = (end: PowerEnd) => {
    if ('module' in end) {
      const module = modules().find(({ id }) => id === end.module);
      return module && inCase(module, inletPlace(panelWidth(module.spec.hp)));
    }

    const unit = supply();
    if (!unit) return undefined;

    const width = panelWidth(unit.spec.hp);
    const place = headerPlaces({ width, headers: supplyIn(unit.spec)!.headers })[end.header];

    return place && inCase(unit, place);
  };

  const moved = flattened(
    derived(modules, (all) => combined([modules, ...all.map(({ at }) => at)])),
  );
  const changed = combined([moved, wired, powering.drag]);

  // The cable in a module's header, unless it is the one in the hand.
  const ribbon = (module: string) =>
    Ribbon({
      ends: derived(changed, () => {
        const from = powering.drag()?.from;
        if (from && 'module' in from && from.module === module) return undefined;

        const header = wired().indexOf(module);
        const a = header < 0 ? undefined : locate({ header });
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
      ? SupplyBoard({ module, powering, wired })
      : ModuleBoard({
          module,
          powering,
          plugged: derived(wired, (all) => all.includes(module.id)),
        });

  return html`
    ${$each(derived(modules, (all) => [...all])).$as(board)}
    ${$each(derived(wired, (all) => all.filter(Boolean))).$as(ribbon)} ${Ribbon({ ends: held })}
  `;
};
