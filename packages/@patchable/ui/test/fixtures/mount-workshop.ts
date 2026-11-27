import { mount } from '@grainular/nord';
import { createEditor } from '@patchable/editor';
import '../../src/theme/theme.css';
import { Workshop } from '../../src/workshop/workshop.component.js';

const openAudio = () => ({
  context: new OfflineAudioContext(2, 4800, 48_000),
  close: () => undefined,
});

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

/** Mounts a workshop whose test sound goes nowhere audible. */
export const mountWorkshop = () => {
  const editor = createEditor({ openAudio });

  const host = document.createElement('div');
  document.body.replaceChildren(host);
  mount(() => Workshop({ editor }), { to: host });

  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const all = (selector: string) => [...host.querySelectorAll<HTMLElement>(selector)];

  const part = (name: string) => find(`[data-part="${name}"]`);
  const handle = (id: string) => find(`[data-handle="${id}"]`);
  const input = (name: string) => host.querySelector<HTMLInputElement>(`[data-field="${name}"]`)!;
  const picker = () => host.querySelector<HTMLSelectElement>('[data-part="open"]')!;
  const area = () => host.querySelector<HTMLTextAreaElement>('[data-part="source"]')!;

  const write = (source: string) => {
    area().value = source;
    area().dispatchEvent(new Event('input', { bubbles: true }));
  };

  const pin = (name: string) => find(`[data-pin="${name}"]`);
  const chip = (id: string) => find(`[data-chip="${id}"]`);
  const wires = () => editor.draft.spec().wires;

  const control = (id: string) => editor.draft.spec().controls.find((found) => found.id === id);

  return {
    editor,
    pin,
    chip,
    wires,
    all,
    part,
    handle,
    input,
    picker,
    area,
    press,
    change,
    write,
    control,
  };
};
