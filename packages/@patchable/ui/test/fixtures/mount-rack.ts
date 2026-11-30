import { combined, derived, grain } from '@grainular/grains';
import { oscillator } from '@repository/fixtures';
import { mount } from '@grainular/nord';
import type { Cable, Color, ScrewHead, CaseStyle, CaseSize, ProbeReading } from '@patchable/spec';
import '../../src/theme/theme.css';
import type { PatchFiles } from '../../src/rack/patch-files.js';
import type { RackModule } from '../../src/panel/rack-module.js';
import { Rack } from '../../src/rack/rack.component.js';
import { createModules } from './modules.js';
import { memoryPatches } from './patch-files.js';

/** Mounts a rack into the page and gives tests handles on what they look at. */
export const mountRack = (also: Partial<PatchFiles> = {}) => {
  const built = createModules();
  const modules = grain<readonly RackModule[]>(built);
  const choices = grain([{ source: 'spare', spec: oscillator, custom: false }]);
  const powered = grain(false);
  const tripped = grain(false);
  const load = grain(60);
  const brownout = grain(0);
  const autowire = grain(true);
  /** What was asked of the power cables, in order. */
  const rewired: (readonly [string, number?])[] = [];
  // The one supply there is, as the rack tells it.
  const power = derived(combined([powered, tripped, load, brownout]), ([on, cut, mA, sag]) => ({
    psu: { powered: on, tripped: cut, load: mA, brownout: sag },
  }));
  /** What else was asked of the rack, in order. */
  const asked: string[] = [];
  const history = {
    canUndo: grain(true),
    canRedo: grain(false),
    undo: () => void asked.push('undo'),
    redo: () => void asked.push('redo'),
  };
  const wired = grain<readonly string[]>(['vco', 'out']);
  const screws = grain<ScrewHead>('slit');
  const caseStyle = grain<CaseStyle>('wood');
  const size = grain<CaseSize>({ hp: 30, rows: 2 });
  const cableColor = grain<Color>('rust');
  const cableOpacity = grain(1);
  const cables = grain<readonly Cable[]>([
    { from: { module: 'vco', jack: 'out' }, to: { module: 'out', jack: 'l' } },
  ]);
  const presses: true[] = [];
  /** Which jacks were listened in on, in order. */
  const probes: (string | undefined)[] = [];
  const reading = grain<ProbeReading | undefined>(undefined);
  const memory = memoryPatches();

  const host = document.createElement('div');
  // The app gives it the window; on its own it would have no height to fill.
  host.style.height = '100vh';
  document.body.replaceChildren(host);

  mount(
    () =>
      Rack({
        modules,
        choices,
        files: { ...memory.files, ...also },
        onAdd: ({ spec }) =>
          modules.update((all) => [
            ...all,
            {
              id: `added${all.length}`,
              spec,
              at: grain({ row: 1, x: 0 }),
              values: { tune: grain(440) },
              levels: {},
            },
          ]),
        onRemove: (id) => {
          cables.update((all) =>
            all.filter(({ from, to }) => from.module !== id && to.module !== id),
          );
          modules.update((all) => all.filter((module) => module.id !== id));
        },
        cables,
        power,
        onProbe: (plug) => void probes.push(plug && `${plug.module}.${plug.jack}`),
        reading,
        wired: derived(wired, (ids) => ({ psu: ids })),
        screws,
        caseStyle,
        onCaseStyle: (style) => caseStyle.set(style),
        size,
        cableColor,
        cableOpacity,
        onCableOpacity: (opacity) => cableOpacity.set(opacity),
        onDim: (cable, opacity) =>
          cables.update((all) =>
            all.map((other) => {
              if (other !== cable) return other;

              const { opacity: _, ...plain } = other;
              return opacity === undefined ? plain : { ...plain, opacity };
            }),
          ),
        onCableColor: (color) => cableColor.set(color),
        onRecolor: (cable, color) =>
          cables.update((all) =>
            all.map((other) => (other === cable ? { ...cable, color } : other)),
          ),
        onResize: (next) => size.set(next),
        onRowKind: (row, utility) =>
          size.update((current) => ({ ...current, utility: utility ? [row] : [] })),
        onMove: (id, place) => built.find((module) => module.id === id)?.at.set(place),
        onScrews: (head) => screws.set(head),
        onPower: () => void presses.push(true),
        onPowerAll: () => void asked.push('power all'),
        history,
        onDuplicate: (id) => void asked.push(`duplicate ${id}`),
        onEdit: (id) => void asked.push(`edit ${id}`),
        onReset: (id) => void asked.push(`reset ${id ?? 'all'}`),
        onUnpatch: () => void asked.push('unpatch'),
        autowire,
        onAutowire: (on) => autowire.set(on),
        onConnectPower: (module, _supply, header) => void rewired.push([module, header]),
        onDisconnectPower: (module) => void rewired.push([module]),
        onPlug: (cable) =>
          cables.update((current) => [
            ...current.filter(({ to }) => to.jack !== cable.to.jack),
            cable,
          ]),
        onUnplug: (input) =>
          cables.update((current) => current.filter(({ to }) => to.jack !== input.jack)),
      }),
    { to: host },
  );

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...host.querySelectorAll(selector)];

  return {
    find,
    all,
    powered,
    screws,
    size,
    presses,
    probes,
    reading,
    tripped,
    load,
    brownout,
    autowire,
    rewired,
    asked,
    wired,
    cableColor,
    cableOpacity,
    memory,
    cables,
    tune: built[0]!.values.tune!,
    modules,
    dial: () => find('[data-module="vco"] [data-part="knob-dial"]'),
    jack: (module: string, jack: string) => find(`[data-module="${module}"][data-jack="${jack}"]`),
  };
};
