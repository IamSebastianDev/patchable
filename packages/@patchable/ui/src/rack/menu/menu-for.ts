import { derived } from '@grainular/grains';
import {
  isSamePlug,
  needsPower,
  presetControls,
  supplyIn,
  type Cable,
  type Place,
} from '@patchable/spec';
import type { RackModule } from '../../panel/rack-module.js';
import type { EditedRack } from '../edited-rack.js';
import type { Menu } from '../../menu/menu.js';
import { mapKnob } from '../midi/map-knob.js';

/** The rack, and what only the view of it can do. */
type Options = {
  readonly rack: EditedRack;
  /** Turns a row into the other kind, which may ask first. */
  readonly onRowKind: (row: number) => void;
  /** Whether the back of the case is looked at. */
  readonly behind: () => boolean;
  readonly addModule: (at?: Place) => void;
  readonly onEdit: (id: string) => void;
  readonly onShow: (id: string) => void;
  readonly onReference: (id: string) => void;
  readonly onPresets?: ((id: string) => void) | undefined;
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
  readonly knob?: string | undefined;
  /** The input of the cable under the pointer. */
  readonly cable?: string | undefined;
  readonly place?: Place | undefined;
};

/** Binds the rack once, and answers each right click with the menu for it. */
export const menuFor = (options: Options) => {
  const { rack, onPresets } = options;

  const cableMenu = (cable: Cable, { x, y }: MenuTarget): Menu => ({
    x,
    y,
    title: 'Cable',
    swatches: {
      value: derived(rack.cableColor, (usual) => cable.color ?? usual),
      onPick: (color) => rack.recolor(cable, color),
    },
    groups: [[{ label: 'Remove cable', danger: true, run: () => rack.unplug(cable.to) }]],
  });

  /** What a knob under the pointer can follow. */
  const knobItems = ({ id, mappings }: RackModule, knob: string | undefined) => {
    const { midi } = rack;
    if (!midi || !knob) return [];

    const learn = () => void mapKnob({ midi, module: id, control: knob });
    const mapping = mappings?.()[knob];
    if (!mapping) return [{ label: 'Map to CC…', run: learn }];

    const { cc, channel, device } = mapping;
    const away = midi.connected(device) ? '' : ' (not connected)';

    return [
      // Only to be read.
      { label: `CC ${cc} · ch ${channel} · ${device}${away}`, disabled: true, run: () => {} },
      { label: 'Remap…', run: learn },
      { label: 'Remove mapping', run: () => midi.forget(id, knob) },
    ];
  };

  const moduleMenu = (module: RackModule, { x, y, knob }: MenuTarget): Menu => {
    const { id, spec } = module;
    const own = rack.cables().filter(({ from, to }) => from.module === id || to.module === id);
    const supply = supplyIn(spec);
    const plugged = Object.values(rack.wired()).some((headers) => headers.includes(id));
    const on = rack.power()[id]?.powered;

    return {
      x,
      y,
      title: spec.name,
      groups: [
        knobItems(module, knob),
        [
          { label: 'Duplicate', run: () => rack.duplicate(id) },
          { label: 'Reset knobs', run: () => rack.reset(id) },
          ...(onPresets && presetControls(spec).length > 0
            ? [{ label: 'Presets…', run: () => onPresets(id) }]
            : []),
          { label: 'Quick Reference', run: () => options.onReference(id) },
          { label: 'Show in list', run: () => options.onShow(id) },
          { label: 'Open in workshop', run: () => options.onEdit(id) },
        ],
        [
          ...(supply
            ? [{ label: on ? 'Switch off' : 'Switch on', run: () => rack.togglePower(id) }]
            : []),
          ...(!supply && needsPower(spec) && plugged
            ? [{ label: 'Unplug power', run: () => rack.disconnectPower(id) }]
            : []),
          {
            label: 'Pull its cables',
            disabled: own.length === 0,
            run: () => own.forEach(({ to }) => rack.unplug(to)),
          },
        ],
        [{ label: 'Remove', keys: 'Del', danger: true, run: () => rack.remove(id) }],
      ],
    };
  };

  /** Offered for a row under the pointer, which only an empty one can take up. */
  const rowItems = (row: number) => {
    const utility = Boolean(rack.size().utility?.includes(row));

    return [
      {
        label: utility ? 'Make this a full row' : 'Make this a 1U row',
        run: () => options.onRowKind(row),
      },
    ];
  };

  const caseMenu = ({ x, y, place }: MenuTarget): Menu => ({
    x,
    y,
    title: 'Rack',
    groups: [
      [{ label: place ? 'Add module here…' : 'Add module…', run: () => options.addModule(place) }],
      place ? rowItems(place.row) : [],
      [
        { label: 'Undo', keys: '⌘Z', disabled: !rack.canUndo(), run: rack.undo },
        { label: 'Redo', keys: '⇧⌘Z', disabled: !rack.canRedo(), run: rack.redo },
      ],
      [
        { label: 'Reset all knobs', run: () => rack.reset() },
        { label: 'Pull all cables', disabled: rack.cables().length === 0, run: rack.unpatch },
      ],
      [
        { label: options.behind() ? 'Look at front' : 'Look behind', run: options.turnOver },
        { label: 'Fit to view', keys: 'F', run: options.fitView },
        { label: 'Actual size', run: options.resetView },
      ],
    ],
  });

  return (target: MenuTarget): Menu => {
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
      const run = () => plugged.forEach(({ to }) => rack.unplug(to));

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
