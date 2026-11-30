import { oscillator } from '@repository/fixtures';
import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { createEditor } from '@patchable/editor';
import '../../src/theme/theme.css';
import type { Bench } from '../../src/workshop/bench/bench.js';
import type { SavedModule } from '../../src/workshop/saved-module.js';
import { Workshop } from '../../src/workshop/workshop.component.js';
import type { WorkshopProps } from '../../src/workshop/workshop-props.js';

/** A press and release in one place. */
const press = (element: Element) => {
  const at = { clientX: 100, clientY: 100, bubbles: true };
  element.dispatchEvent(new PointerEvent('pointerdown', at));
  window.dispatchEvent(new PointerEvent('pointerup', at));
};

/** Fills in a form control and leaves it, as far as the page can tell. */
const change = (element: HTMLInputElement | HTMLSelectElement, value: string) => {
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
};

/** As if one saved patch used every module. */
const usedBy = () => ['“Drone”'];

/** Mounts a workshop into the page. */
export const mountWorkshop = (bench?: Bench, also: Partial<WorkshopProps> = {}) => {
  const editor = createEditor(oscillator);
  // A library kept in memory, saving as an app would.
  const library = grain<readonly SavedModule[]>([]);
  const save = async () => {
    const { saved, spec, markSaved } = editor;
    const id = saved().id ?? `saved${library().length + 1}`;
    library.update((all) => [...all.filter((other) => other.id !== id), { id, spec: spec() }]);
    markSaved({ id, text: JSON.stringify(spec()) });
  };

  const deleted: string[] = [];
  const onDeleteModule = async (id: string) => {
    deleted.push(id);
    library.update((all) => all.filter((module) => module.id !== id));
  };

  const host = document.createElement('div');
  // The app gives it the window; on its own it would have no height to fill.
  host.style.height = '100vh';
  document.body.replaceChildren(host);
  const props = { editor, library, onSave: save, onDeleteModule, usedBy, bench, ...also };
  mount(() => Workshop(props), { to: host });

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];

  const part = (name: string) => find(`[data-part="${name}"]`);
  const handle = (id: string) => find(`[data-handle="${id}"]`);
  const pin = (name: string) => find(`[data-pin="${name}"]`);
  const chip = (id: string) => find(`[data-chip="${id}"]`);
  const input = (name: string) => host.querySelector<HTMLInputElement>(`[data-field="${name}"]`)!;

  // What the module is now, as plain data.
  const control = (id: string) => editor.spec().controls.find((found) => found.id === id);
  const node = (id: string) => editor.spec().nodes.find((found) => found.id === id);
  const wires = () => editor.spec().wires;

  return {
    editor,
    library,
    deleted,
    find,
    all,
    part,
    handle,
    pin,
    chip,
    input,
    press,
    change,
    control,
    node,
    wires,
  };
};
