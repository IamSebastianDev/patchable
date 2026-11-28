import { afterEach, expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

// A catalog of previews takes a while to come and go on a busy machine.
const SLOW = { timeout: 5000 };

const dialog = () => document.querySelector('dialog');
const shelf = (name: string) => document.querySelector<HTMLElement>(`[data-shelf="${name}"]`)!;
const names = (name: string) =>
  [...shelf(name).querySelectorAll<HTMLElement>('[data-pick]')].map((card) => card.dataset['pick']);

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog(), SLOW);
});

const asked = async (workshop = mountWorkshop()) => {
  workshop.part('new').click();
  await vi.waitUntil(() => dialog()?.open, SLOW);

  return workshop;
};

test('shows each module as its panel looks, with nothing in it to use', async () => {
  await asked();

  const panels = [...shelf('builtin').querySelectorAll('section[data-module="preview"]')];
  expect(panels).toHaveLength(27);
  expect(panels[0]!.querySelector('[data-part="panel-title"]')?.textContent.trim()).toBe('MK SND');
  expect(panels[0]!.closest('[inert]')).not.toBeNull();
  expect(panels[0]!.getBoundingClientRect().height).toBe(190);
});

test('keeps your modules apart from the built in ones, behind a switch', async () => {
  const workshop = mountWorkshop();
  workshop.library.set([{ id: 'one', spec: { ...workshop.editor.spec(), name: 'Mine' } }]);

  await asked(workshop);

  expect([shelf('custom').hidden, shelf('builtin').hidden]).toEqual([false, true]);
  expect([names('custom'), names('builtin')]).toEqual([
    ['Mine'],
    [
      'MK SND',
      'MK SEQ',
      'Sequencer',
      'Wednesday',
      'MK CLK',
      'MK LFO',
      'MK RND',
      'MK NOISE',
      'MK FLTR',
      'Envelope',
      'MK VLT',
      'MK MIX',
      'MK ATT',
      'MK QNT',
      'MK SLEW',
      'MK SWITCH',
      'MK DELAY',
      'MK VERB',
      'Limiter',
      'MK LOUD',
      'MK MULT 1U',
      'MK ATT 1U',
      'MK RND 1U',
      'MK SLEW 1U',
      'MK OUT 1U',
      'MK PWR',
      '2Hp Blank',
    ],
  ]);
  document.querySelector<HTMLElement>('[data-switch="builtin"]')!.click();
  expect([shelf('custom').hidden, shelf('builtin').hidden]).toEqual([true, false]);
});

test('says how to fill an empty shelf', async () => {
  await asked();

  expect(shelf('custom').textContent).toContain('Nothing saved yet');
});
