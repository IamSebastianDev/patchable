import { combined, derived, flattened, grain, type Grain } from '@grainular/grains';
import { $each, $if, createDirective, html, on } from '@grainular/nord';
import {
  type Cable as CablePatch,
  type Place,
  type Plug,
  type ProbeReading,
  type SupplyPower,
  type Wiring,
} from '@patchable/spec';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { scaleOf } from '../shared/scale-of.js';
import { RowButtons } from './row-buttons.component.js';
import { cableAt } from '../cable/cable-at.js';
import { ContextMenu } from '../menu/context-menu.component.js';
import { menuFor } from './menu/menu-for.js';
import type { Menu } from '../menu/menu.js';
import { placeAtPoint } from './place-at-point.js';
import { ShortcutLegend } from '../shared/shortcut-legend.component.js';
import { FlipButton } from '../shared/flip-button.component.js';
import { rackShortcutList } from './rack-shortcut-list.js';
import { isLit, type Spot } from './spotlight.js';
import { BackView } from '../back/back-view.component.js';
import { Cable } from '../cable/cable.component.js';
import { openDialog } from '../dialog/open-dialog.js';
import { createPatching } from '../cable/create-patching.js';
import { CableProbe } from '../probe/cable-probe.component.js';
import { createProbing } from '../probe/create-probing.js';
import { probedAt } from '../probe/probed-at.js';
import { picksCables } from '../cable/picks-cables.directive.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { locateJacks } from '../jack/locate-jacks.js';
import { HP } from '../layout/panel-size.js';
import type { RackModule } from '../panel/rack-module.js';
import { addModuleDialog } from './add-module.dialog.js';
import { patchActions } from './patch-actions.js';
import { rackShortcuts } from './rack-shortcuts.directive.js';
import { caseGeometry } from './case-geometry.js';
import {
  RackSidebar,
  type RackSidebarProps,
  type SidebarSection,
} from './rack-sidebar.component.js';
import { Slot } from './slot.component.js';
import '../workshop/workshop.component.css';
import './rack.component.css';
import './case-styles.css';
import './brownout.css';

type RackProps = RackSidebarProps & {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly CablePatch[]>;
  readonly onPlug: (cable: CablePatch) => void;
  /** Listens in on a jack, or on none. */
  readonly onProbe: (plug?: Plug) => void;
  /** What is heard there, while anything is. */
  readonly reading: Grain<ProbeReading | undefined>;
  readonly onMove: (id: string, place: Place) => void;
  readonly onRemove: (id: string) => void;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  /** What is in each header of each supply. */
  readonly wired: Grain<Wiring>;
  readonly onConnectPower: (module: string, supply: string, header: number) => void;
  readonly onDisconnectPower: (module: string) => void;
  readonly onPower: (supply: string) => void;
  /** One switch for every supply. */
  readonly onPowerAll: () => void;
  /** Makes a row one for 1U modules, or for full ones, taking out what is in it. */
  readonly onRowKind: (row: number, utility: boolean) => void;
  /** Takes a module to the workshop. */
  readonly onEdit: (module: string) => void;
};

/** What a cable is known by: its input, which takes only the one. */
const nameOf = ({ module, jack }: Plug) => `${module}.${jack}`;

/**
 * The rack: the case on a canvas, and what is set up about it beside it. It only
 * shows state and reports what the user does; it knows nothing about audio.
 */
export const Rack = (props: RackProps) => {
  const { modules, cables, size, screws, cableColor, onPlug, onUnplug, onMove, onRemove } = props;
  const camera = createCamera();
  // What the sidebar shows.
  const shown = grain<SidebarSection>('setup');
  // The module picked out in the list.
  const focused = grain<string | undefined>(undefined);

  /** Picks a module out and brings the middle of it to the middle of the stage. */
  const onFocus = (id: string, from: HTMLElement) => {
    focused.set(id);
    const view = from.closest('main')!;
    const stage = view.querySelector('[data-part="stage"]')!.getBoundingClientRect();
    const found = view.querySelector(`[data-slot="${id}"], [data-board="${id}"]`);
    if (!found) return;

    const { left, top, width, height } = found.getBoundingClientRect();
    camera.pan({
      x: stage.left + stage.width / 2 - (left + width / 2),
      y: stage.top + stage.height / 2 - (top + height / 2),
    });
  };
  const { onConnectPower, onDisconnectPower } = props;
  // Which side of the case is looked at, which is nothing to keep. Neither until
  // it is first turned, so that it does not come on screen turning.
  const side = grain<'front' | 'back' | ''>('');
  const probing = createProbing(props.onProbe);
  const probe = { jack: probing.jack, reading: props.reading };
  const turnOver = () => {
    // The jacks and cables go out of sight, and what was heard on them.
    probing.probe();
    side.update((current) => (current === 'back' ? 'front' : 'back'));
  };
  const { power, wired, onPower } = props;

  // Where the jacks are, in whichever modules the rack holds, wherever they sit.
  const jacks = derived(combined([modules, size]), ([all, current]) => locateJacks(all, current));
  const locate = (plug: Plug) => jacks()(plug);
  const moved = flattened(
    derived(modules, (all) => combined([modules, size, ...all.map(({ at }) => at)])),
  );
  const patching = createPatching({ cables, locate, onPlug, onUnplug });

  // The cable clicked on.
  const clicked = grain<string | undefined>(undefined);
  const picked = derived(combined([cables, clicked]), ([all, input]) =>
    all.find(({ to }) => nameOf(to) === input),
  );

  // What the pointer is on, in the list or the case, which the rest gives way to.
  const spot = grain<Spot>('');
  const onHover = (id?: string) => spot.set(id ? `module:${id}` : '');
  const isPatched = (found: Spot) => cables().some((cable) => isLit(found, cable));

  /** Notes the jack or cable under the pointer, if there is a cable to show. */
  const point = (event: PointerEvent) => {
    const { currentTarget, target } = event;
    if (!(currentTarget instanceof Element && target instanceof Element)) return;

    const jack = target.closest<HTMLElement>('[data-jack]');
    // A cable in the hand has the jacks to show, and a control is itself.
    const busy = patching.drag() || (!jack && target.closest('button, label, select'));
    const input = busy || jack ? undefined : cableAt(currentTarget, event);
    const found: Spot = jack
      ? `jack:${jack.dataset['module']}.${jack.dataset['jack']}`
      : input
        ? `cable:${input}`
        : '';

    spot.set(!busy && found && isPatched(found) ? found : '');
    // Any jack can be probed, patched or not, but not while something is dragged.
    const dragging = busy || event.buttons > 0;
    probing.probe(dragging ? undefined : probedAt({ jack, input, cables: cables(), event }));
  };

  // A module's cables are let go before it, but their drawing is torn down a
  // moment later, and may be asked for once more with an end already gone. In
  // another patch the same id may be a module without that jack.
  const there = ({ module, jack }: Plug) =>
    modules().some(
      ({ id, spec }) => id === module && spec.controls.some((control) => control.id === jack),
    );

  const drawn = (cable: CablePatch) => {
    const { from, to } = cable;

    return Cable({
      ends: derived(combined([moved]), () =>
        there(from) && there(to) ? { a: locate(from), b: locate(to) } : undefined,
      ),
      color: derived(cableColor, (usual) => cable.color ?? usual),
      selected: derived(picked, (current) => current === cable),
      faded: derived(spot, (current) => !isLit(current, cable)),
      input: nameOf(to),
    });
  };

  // The cable in the hand is one more, which is nowhere while there is none.
  const held = derived(patching.drag, (drag) => {
    if (!drag) return undefined;

    // Over a fitting jack the loose end snaps to it.
    const { anchor, over, pointer } = drag;
    return { a: locate(anchor), b: over ? locate(over) : pointer };
  });

  const world = derived(
    camera.view,
    ({ x, y, zoom }) => `transform: translate(${x}px, ${y}px) scale(${zoom})`,
  );
  const dimensions = derived(
    size,
    (current) => `width: ${current.hp * HP}px; height: ${caseGeometry(current).height}px`,
  );
  // Two rails to a row, which the panels are screwed onto.
  const strips = derived(size, (current) =>
    Array.from({ length: current.rows }, (_, row) => caseGeometry(current).rails(row)).flat(),
  );
  const percent = derived(camera.view, ({ zoom }) => `${Math.round(zoom * 100)}%`);

  const { history, files, onUnplug: pull } = props;

  const fitView = (most?: number) => {
    const stage = document.querySelector('[data-part="stage"]');
    const frame = stage?.querySelector<HTMLElement>('[data-rail]');
    if (!stage || !frame) return;

    // The case is anchored a little in from the corner, further from the left for
    // the flip button, and wants a little room beyond.
    // The case is anchored in from the corner, further from the left for the
    // buttons beside it, and wants a little room beyond.
    const margin = { across: 88, down: 48 };
    const { width, height } = stage.getBoundingClientRect();
    camera.fit({
      content: { width: frame.offsetWidth, height: frame.offsetHeight },
      room: { width: width - margin.across, height: height - margin.down },
      ...(most !== undefined && { most }),
    });
  };

  /** Takes out the module picked in the list, or else pulls the cable picked. */
  const discard = () => {
    const module = focused();
    if (module) {
      focused.set(undefined);
      onRemove(module);
      return;
    }

    const cable = picked();
    if (!cable) return;

    clicked.set(undefined);
    pull(cable.to);
  };

  // A patch that is loaded is shown whole, though never larger than it is.
  const fitSoon = () => requestAnimationFrame(() => fitView(1));
  const loading = {
    ...files,
    onOpen: (id: string | undefined) => {
      files.onOpen(id);
      fitSoon();
    },
    onImport: async (text: string) => {
      const refused = await files.onImport(text);
      fitSoon();
      return refused;
    },
  };
  const fitsAtFirst = createDirective(() => {
    const frame = fitSoon();
    return () => cancelAnimationFrame(frame);
  });

  const keys = rackShortcuts({
    onPlay: props.onPowerAll,
    onUndo: history.undo,
    onRedo: history.redo,
    onSave: () => void patchActions(files).save(),
    onDelete: discard,
    onFit: () => fitView(),
  });

  const addModule = async (at?: Place) => {
    const chosen = await openDialog(addModuleDialog, {
      caption: 'Add a module',
      props: {
        choices: props.choices,
        initialHeight: at ? (size().utility?.includes(at.row) ? '1u' : '3u') : undefined,
      },
    });
    if (chosen) props.onAdd(at ? { ...chosen, at } : chosen);
  };

  /** Turns a row into the other kind, asking first if that takes modules out. */
  const convertRow = async (row: number) => {
    const utility = !size().utility?.includes(row);
    const lost = modules().filter(({ at }) => at().row === row).length;
    const sure =
      lost === 0 ||
      (await openDialog(confirmDialog, {
        caption: utility ? 'Make this a 1U row' : 'Make this a full row',
        props: {
          message: `The ${lost === 1 ? 'module' : `${lost} modules`} in row ${row + 1} will be removed, with their cables.`,
          action: 'Remove and convert',
        },
      }));
    if (sure) props.onRowKind(row, utility);
  };

  // Which row the pointer is level with, over the case or just left of it.
  const pointed = grain<number | undefined>(undefined);
  /** As far beside the case as its row buttons stand. */
  const BESIDE = 70;
  const level = ({ currentTarget, clientX, clientY }: PointerEvent) => {
    if (!(currentTarget instanceof Element)) return;

    const frame = currentTarget.querySelector<HTMLElement>('[data-rail]')!;
    const { left, right, top, bottom } = frame.getBoundingClientRect();
    const near =
      clientX >= left - BESIDE && clientX <= right && clientY >= top && clientY <= bottom;
    const down = (clientY - top) / scaleOf(frame) - frame.clientTop;
    const row = caseGeometry(size()).rowAt(down);

    pointed.set(near && row >= 0 && row < size().rows ? row : undefined);
  };

  const menu = grain<Menu | undefined>(undefined);
  const openFor = menuFor({
    ...props,
    onRowKind: (row) => void convertRow(row),
    behind: () => side() === 'back',
    addModule: (at) => void addModule(at),
    onShow: (id) => {
      shown.set('modules');
      focused.set(id);
    },
    turnOver,
    fitView: () => fitView(),
    resetView: camera.reset,
  });

  /** A right click asks what can be done with what is there. */
  const askMenu = (event: MouseEvent) => {
    const { currentTarget, target, clientX, clientY } = event;
    if (!(currentTarget instanceof Element && target instanceof Element)) return;
    event.preventDefault();
    probing.probe();

    const jack = target.closest<HTMLElement>('[data-jack]');
    const slot = target.closest<HTMLElement>('[data-slot], [data-board]');
    menu.set({
      ...openFor({
        x: clientX,
        y: clientY,
        module: jack?.dataset['module'] ?? slot?.dataset['slot'] ?? slot?.dataset['board'],
        jack: jack?.dataset['jack'],
        cable: jack ? undefined : cableAt(currentTarget, event),
        place: placeAtPoint({ stage: currentTarget, event, size: size() }),
      }),
      pointerId: event instanceof PointerEvent && event.buttons ? event.pointerId : undefined,
    });
  };

  // Two clicks on bare case, or beside it, are a wish for another module there.
  const addWhere = (event: MouseEvent) => {
    const { currentTarget, target } = event;
    if (!(currentTarget instanceof Element && target instanceof Element)) return;
    if (
      target.closest('[data-slot], [data-board], button, select') ||
      cableAt(currentTarget, event)
    )
      return;

    void addModule(placeAtPoint({ stage: currentTarget, event, size: size() }));
  };

  const front = () => html`
    ${$each(derived(modules, (all) => [...all])).$as((module) =>
      Slot({
        module,
        patching,
        probe,
        power,
        wired,
        size,
        onPower,
        focused: derived(focused, (current) => current === module.id),
        onMove,
        dimmed: derived(
          spot,
          (current) => current.startsWith('module:') && current !== `module:${module.id}`,
        ),
      }),
    )}
    ${$each(derived(cables, (all) => [...all])).$as(drawn)}
    ${Cable({ ends: held, color: cableColor })}
  `;

  return html`
    <main class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row" ${keys}>
      <div class="relative min-h-0 min-w-0 flex-1">
        <div
          class="bg-textured absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
          data-part="stage"
          ${fitsAtFirst}
          ${on('pointermove', point)}
          ${on('pointermove', level)}
          ${on('pointerleave', () => spot.set(''))}
          ${on('pointerleave', () => probing.probe())}
          ${on('pointerdown', () => probing.probe())}
          ${on('pointerleave', () => pointed.set(undefined))}
          ${on('contextmenu', askMenu)}
          ${on('dblclick', addWhere)}
          ${pannable(camera)}
          ${picksCables((input) => {
            clicked.set(input);
            // One thing is picked out at a time.
            focused.set(undefined);
            // A cable is given its colour among the settings, so those come up.
            if (input) shown.set('setup');
          })}
        >
          <div
            class="rack absolute top-6 left-4 flex origin-top-left items-start gap-3"
            style="${world}"
            data-case="${props.caseStyle}"
            data-world
          >
            <div class="case-side">
              ${$each(
                derived(size, ({ rows }) => Array.from({ length: rows }, (_, row) => row)),
              ).$as((row) =>
                RowButtons({
                  row,
                  size,
                  pointed,
                  behind: derived(side, (current) => current === 'back'),
                  onConvert: (at) => void convertRow(at),
                  // The first row's stack happens to start with turning the case over.
                  above: row === 0 ? FlipButton({ onFlip: turnOver }) : undefined,
                }),
              )}
            </div>
            <div
              class="case"
              style="${dimensions}"
              data-rail
              data-side="${side}"
              data-screws="${screws}"
              data-case="${props.caseStyle}"
            >
              ${$each(strips).$as(
                (top) =>
                  html`<div class="case-rail h-3" style="top: ${top}px" data-part="strip"></div>`,
              )}
              ${$if(derived(side, (current) => current !== 'back'))
                .$then(front)
                .$else(() =>
                  BackView({
                    modules,
                    wired,
                    size,
                    onConnect: onConnectPower,
                    onDisconnect: onDisconnectPower,
                  }),
                )}
            </div>
          </div>
        </div>
        ${ShortcutLegend({ shortcuts: rackShortcutList })}
        <div class="absolute right-3 bottom-3 flex gap-2">
          <button
            type="button"
            class="tool"
            title="Reset the view"
            data-part="reset-view"
            ${on('click', camera.reset)}
          >
            ${percent}
          </button>
        </div>
      </div>
      ${CableProbe({ at: probing.cable, reading: props.reading })}
      ${RackSidebar({ ...props, files: loading, picked, focused, onFocus, onHover, shown })}
      ${$each(derived(menu, (open) => (open ? [open] : []))).$as((open) =>
        // Only its own closing counts: another may have been asked for meanwhile.
        ContextMenu({
          ...open,
          close: () => {
            if (menu() === open) menu.set(undefined);
          },
        }),
      )}
    </main>
  `;
};
