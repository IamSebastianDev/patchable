import { derived, type Grain } from '@grainular/grains';
import {
  isSamePlug,
  type CaseSize,
  needsPower,
  supplyIn,
  type Cable,
  type Color,
  type Place,
  type Plug,
  type SupplyPower,
  type Wiring,
} from '@patchable/spec';
import type { RackModule } from '../../panel/rack-module.js';
import type { History } from '../../sidebar/history-buttons.component.js';
import type { RackMenu } from './rack-menu.js';

type Rack = {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly Cable[]>;
  readonly wired: Grain<Wiring>;
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  readonly cableColor: Grain<Color>;
  readonly size: Grain<CaseSize>;
  readonly onRowKind: (row: number, utility: boolean) => void;
  readonly history: History;
  /** Whether the back of the case is looked at. */
  readonly behind: () => boolean;
  readonly addModule: (at?: Place) => void;
  readonly onDuplicate: (id: string) => void;
  readonly onEdit: (id: string) => void;
  readonly onReset: (id?: string) => void;
  readonly onRemove: (id: string) => void;
  readonly onUnplug: (input: Plug) => void;
  readonly onUnpatch: () => void;
  readonly onRecolor: (cable: Cable, color: Color) => void;
  readonly onPower: (supply: string) => void;
  readonly onDisconnectPower: (module: string) => void;
  readonly onShow: (id: string) => void;
  readonly turnOver: () => void;
  readonly fitView: () => void;
  readonly resetView: () => void;
};

/** What was right-clicked, as far as it can be told. */
export type MenuTarget = {
  readonly x: number;
  readonly y: number;
  readonly module?: string | undefined;
  readonly jack?: string | undefined;
  /** The input of the cable under the pointer. */
  readonly cable?: string | undefined;
  readonly place?: Place | undefined;
};

/** Binds the rack once, and answers each right click with the menu for it. */
export const menuFor = (rack: Rack) => {
  const cableMenu = (cable: Cable, { x, y }: MenuTarget): RackMenu => ({
    x,
    y,
    title: 'Cable',
    swatches: {
      value: derived(rack.cableColor, (usual) => cable.color ?? usual),
      onPick: (color) => rack.onRecolor(cable, color),
    },
    groups: [[{ label: 'Remove cable', danger: true, run: () => rack.onUnplug(cable.to) }]],
  });

  const moduleMenu = ({ id, spec }: RackModule, { x, y }: MenuTarget): RackMenu => {
    const own = rack.cables().filter(({ from, to }) => from.module === id || to.module === id);
    const supply = supplyIn(spec);
    const plugged = Object.values(rack.wired()).some((headers) => headers.includes(id));
    const on = rack.power()[id]?.powered;

    return {
      x,
      y,
      title: spec.name,
      groups: [
        [
          { label: 'Duplicate', run: () => rack.onDuplicate(id) },
          { label: 'Reset knobs', run: () => rack.onReset(id) },
          { label: 'Show in list', run: () => rack.onShow(id) },
          { label: 'Open in workshop', run: () => rack.onEdit(id) },
        ],
        [
          ...(supply
            ? [{ label: on ? 'Switch off' : 'Switch on', run: () => rack.onPower(id) }]
            : []),
          ...(!supply && needsPower(spec) && plugged
            ? [{ label: 'Unplug power', run: () => rack.onDisconnectPower(id) }]
            : []),
          {
            label: 'Pull its cables',
            disabled: own.length === 0,
            run: () => own.forEach(({ to }) => rack.onUnplug(to)),
          },
        ],
        [{ label: 'Remove', keys: 'Del', danger: true, run: () => rack.onRemove(id) }],
      ],
    };
  };

  /** Offered for a row under the pointer, which only an empty one can take up. */
  const rowItems = (row: number) => {
    const utility = Boolean(rack.size().utility?.includes(row));

    return [
      {
        label: utility ? 'Make this a full row' : 'Make this a 1U row',
        disabled: rack.modules().some(({ at }) => at().row === row),
        run: () => rack.onRowKind(row, !utility),
      },
    ];
  };

  const caseMenu = ({ x, y, place }: MenuTarget): RackMenu => ({
    x,
    y,
    title: 'Rack',
    groups: [
      [{ label: place ? 'Add module here…' : 'Add module…', run: () => rack.addModule(place) }],
      place ? rowItems(place.row) : [],
      [
        { label: 'Undo', keys: '⌘Z', disabled: !rack.history.canUndo(), run: rack.history.undo },
        { label: 'Redo', keys: '⇧⌘Z', disabled: !rack.history.canRedo(), run: rack.history.redo },
      ],
      [
        { label: 'Reset all knobs', run: () => rack.onReset() },
        { label: 'Pull all cables', disabled: rack.cables().length === 0, run: rack.onUnpatch },
      ],
      [
        { label: rack.behind() ? 'Look at front' : 'Look behind', run: rack.turnOver },
        { label: 'Fit to view', keys: 'F', run: rack.fitView },
        { label: 'Actual size', run: rack.resetView },
      ],
    ],
  });

  return (target: MenuTarget): RackMenu => {
    const { module, jack, cable } = target;
    const found = rack.modules().find(({ id }) => id === module);
    // A jack stands for what is plugged into it.
    const plugged = jack
      ? rack
          .cables()
          .filter(({ from, to }) =>
            [from, to].some((plug) => isSamePlug(plug, { module: module!, jack })),
          )
      : rack.cables().filter(({ to }) => `${to.module}.${to.jack}` === cable);

    if (plugged.length === 1) return cableMenu(plugged[0]!, target);
    if (plugged.length > 1) {
      const { x, y } = target;
      const run = () => plugged.forEach(({ to }) => rack.onUnplug(to));

      return {
        x,
        y,
        title: 'Jack',
        groups: [[{ label: `Pull ${plugged.length} cables`, danger: true, run }]],
      };
    }

    return found ? moduleMenu(found, target) : caseMenu(target);
  };
};
