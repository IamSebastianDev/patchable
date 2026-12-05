import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, $if, createDirective, html, on } from '@grainular/nord';
import type { Place } from '@patchable/spec';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { scaleOf } from '../shared/scale-of.js';
import { hoverHints } from '../shared/hover-hints.js';
import { RowButtons } from './row-buttons.component.js';
import { cableAt } from '../cable/cable-at.js';
import { CaseFrame } from './case-frame.component.js';
import { cableName, createCaseFront } from './create-case-front.js';
import { $contextMenu } from '../menu/context-menu.struct.js';
import { menuFor } from './menu/menu-for.js';
import type { Menu } from '../menu/menu.js';
import { placeAtPoint } from './place-at-point.js';
import { ShortcutLegend } from '../shared/shortcut-legend.component.js';
import { FlipButton } from '../shared/flip-button.component.js';
import { rackShortcutList } from './rack-shortcut-list.js';
import { BackView } from '../back/back-view.component.js';
import { openDialog } from '../dialog/open-dialog.js';
import { CableProbe } from '../probe/cable-probe.component.js';
import { picksCables } from '../cable/picks-cables.directive.js';
import { createCamera } from '../canvas/create-camera.js';
import { pannable } from '../canvas/pannable.directive.js';
import { redrawsAfterZoom } from '../canvas/redraws-after-zoom.directive.js';
import { addModuleDialog } from './add-module.dialog.js';
import { patchActions } from './patch-actions.js';
import { takesIncoming } from './takes-incoming.directive.js';
import { sectionPicking } from '../sidebar/section-picking.js';
import { rackShortcuts } from './rack-shortcuts.directive.js';
import { caseGeometry } from './case-geometry.js';
import { QuickReference } from './quick-reference.component.js';
import { RackSidebar, type SidebarSection } from './rack-sidebar.component.js';
import type { EditedRack } from './edited-rack.js';
import type { ModuleChoice } from './module-choice.js';
import type { PatchFiles } from './patch-files.js';
import type { ModulePresets } from './presets/module-presets.js';
import { presetOpener } from './presets/preset-opener.js';
import '../workshop/workshop.component.css';
import './night.css';

type RackProps = {
  readonly rack: EditedRack;
  /** What can be added to it. */
  readonly choices: Grain<readonly ModuleChoice[]>;
  readonly files: PatchFiles;
  readonly presets?: ModulePresets;
  /** Takes a module to the workshop. */
  readonly onEdit: (module: string) => void;
};

/**
 * The rack: the case on a canvas, and what is set up about it beside it. It only
 * shows state and reports what the user does; it knows nothing about audio.
 */
export const Rack = ({ rack, choices, files, presets, onEdit }: RackProps) => {
  const { modules, cables, size, screws, caseStyle } = rack;
  const camera = createCamera();
  // What the sidebar shows.
  const shown = grain<SidebarSection>('setup');
  // The module picked out in the list.
  const focused = grain<string | undefined>(undefined);
  const reference = grain<string | undefined>(undefined);
  const referenced = derived(combined([modules, reference]), ([all, id]) =>
    all.filter((module) => module.id === id),
  );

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
  // Which side of the case is looked at, which is nothing to keep. Neither until
  // it is first turned, so that it does not come on screen turning.
  const side = grain<'front' | 'back' | ''>('');

  // The cable clicked on.
  const clicked = grain<string | undefined>(undefined);
  const picked = derived(combined([cables, clicked]), ([all, input]) =>
    all.find(({ to }) => cableName(to) === input),
  );

  const { front, follows, spot, probing } = createCaseFront({
    rack,
    focused,
    picked,
    onMove: rack.move,
  });
  const turnOver = () => {
    // The jacks and cables go out of sight, and what was heard on them.
    probing.probe();
    side.update((current) => (current === 'back' ? 'front' : 'back'));
  };
  const onHover = (id?: string) => spot.set(hoverHints.overlays() && id ? `module:${id}` : '');

  const world = derived(
    camera.view,
    ({ x, y, zoom }) => `transform: translate(${x}px, ${y}px) scale(${zoom})`,
  );
  const percent = derived(camera.view, ({ zoom }) => `${Math.round(zoom * 100)}%`);

  let stage: HTMLElement | undefined;

  const fitView = (most?: number) => {
    const frame = stage?.querySelector<HTMLElement>('[data-rail]');
    if (!stage || !frame) return;

    // Leave space for the row buttons and the room around the case.
    const margin = { across: 88, down: 48 };
    const { width, height } = stage.getBoundingClientRect();
    const content = { width: frame.offsetWidth, height: frame.offsetHeight };
    const room = { width: width - margin.across, height: height - margin.down };
    camera.fit({
      content,
      room,
      ...(most !== undefined && { most }),
    });
  };

  /** Takes out the module picked in the list, or else pulls the cable picked. */
  const discard = () => {
    const module = focused();
    if (module) {
      focused.set(undefined);
      rack.remove(module);
      return;
    }

    const cable = picked();
    if (!cable) return;

    clicked.set(undefined);
    rack.unplug(cable.to);
  };

  // A patch that is loaded is shown whole, though never larger than it is.
  const fitSoon = () => requestAnimationFrame(() => fitView(1));
  const loading = {
    ...files,
    onOpen: async (id: string | undefined) => {
      await files.onOpen(id);
      fitSoon();
    },
    onImport: async (text: string) => {
      const refused = await files.onImport(text);
      fitSoon();
      return refused;
    },
  };
  const takes = takesIncoming({ ...loading, mayReplace: patchActions(files).mayReplace });
  const fitsAtFirst = createDirective<HTMLElement>((element) => {
    stage = element;
    const frame = fitSoon();
    return () => {
      stage = undefined;
      cancelAnimationFrame(frame);
    };
  });

  const keys = rackShortcuts({
    onPlay: rack.toggleAll,
    onUndo: rack.undo,
    onRedo: rack.redo,
    onSave: () => void patchActions(files).save(),
    onDelete: discard,
    onFit: () => fitView(),
  });

  const addModule = async (at?: Place) => {
    const chosen = await openDialog(addModuleDialog, {
      caption: 'Add a module',
      props: {
        choices,
        initialHeight: at ? (size().utility?.includes(at.row) ? '1u' : '3u') : undefined,
      },
    });
    if (chosen) rack.add(at ? { ...chosen, at } : chosen);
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
    if (sure) rack.setRowUtility(row, utility);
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
  const onPresets = presetOpener({ rack, presets });
  const openFor = menuFor({
    rack,
    onEdit,
    onPresets,
    onReference: reference.set,
    onRowKind: (row) => void convertRow(row),
    behind: () => side() === 'back',
    addModule: (at) => void addModule(at),
    onShow: (id) => {
      sectionPicking(shown).show('modules');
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
    const knob = target.closest<HTMLElement>('[data-knob]')?.dataset['knob'];
    menu.set({
      ...openFor({
        x: clientX,
        y: clientY,
        module: jack?.dataset['module'] ?? slot?.dataset['slot'] ?? slot?.dataset['board'],
        jack: jack?.dataset['jack'],
        knob,
        // A cable hanging over a knob leaves the knob what was asked about.
        cable: jack || knob ? undefined : cableAt(currentTarget, event),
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

  /** The case's front, or its back with the power cables. */
  const inside = $if(derived(side, (current) => current !== 'back'))
    .$then(front)
    .$else(() => BackView({ rack }));

  return html`
    <main class="font-rack text-panel-ink flex h-full min-h-0 flex-col lg:flex-row" ${keys}>
      <div class="relative min-h-0 min-w-0 flex-1">
        <div
          class="bg-textured absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
          data-part="stage"
          ${fitsAtFirst}
          ${takes}
          ${follows}
          ${on('pointermove', level)}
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
            data-case="${caseStyle}"
            data-world
            ${redrawsAfterZoom(camera)}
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
            ${CaseFrame({ size, screws, caseStyle, side, children: html`${inside}` })}
          </div>
        </div>
        ${ShortcutLegend({ shortcuts: rackShortcutList })}
        <div class="absolute right-3 bottom-3 flex gap-2" data-chrome>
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
      ${CableProbe({ at: probing.cable, reading: rack.reading })}
      ${$each(referenced).$as(({ spec }) => QuickReference({ spec, onClose: () => reference.set(undefined) }))}
      ${RackSidebar({ rack, files: loading, picked, focused, onFocus, onHover, shown, onPresets })}
      ${$contextMenu(menu)}
    </main>
  `;
};
