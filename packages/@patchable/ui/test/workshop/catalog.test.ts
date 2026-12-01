import { afterEach, expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

const SLOW = { timeout: 5000 };
const dialog = () => document.querySelector('dialog');
const results = () => dialog()!.querySelector('.catalog-results')!;
const names = (within = results()) =>
  [...within.querySelectorAll<HTMLElement>('[data-pick]')].map((card) => card.dataset['pick']);
const inCategory = (name: string) => {
  const section = results().querySelector(`[data-category="${name}"]`);
  return section ? names(section) : [];
};
const view = (name: string) =>
  document.querySelector<HTMLElement>(`[data-switch="${name}"]`)!.click();
const chip = (filter: 'category' | 'height', value: string) =>
  dialog()!.querySelector<HTMLInputElement>(
    `input[data-part="catalog-${filter}"][value="${value}"]`,
  )!;
const input = (part: string) =>
  document.querySelector<HTMLInputElement>(`[data-part="catalog-${part}"]`)!;
const search = (value: string) => {
  const field = input('search');
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
};

afterEach(async () => {
  dialog()?.close();
  await vi.waitUntil(() => !dialog(), SLOW);
});

const asked = async (workshop = mountWorkshop()) => {
  workshop.part('new').click();
  await vi.waitUntil(() => dialog()?.open, SLOW);
  return workshop;
};

test('shows the actual panels and useful descriptions', async () => {
  await asked();
  const panels = [...results().querySelectorAll('section[data-module="preview"]')];
  expect(panels).toHaveLength(55);
  const titled = panels.find((panel) =>
    panel.closest('.catalog-card')?.querySelector('[data-pick="IO Code"]'),
  )!;
  expect(titled.querySelector('[data-part="panel-title"]')?.textContent.trim()).toBe('IO CODE');
  expect(titled.closest('[inert]')).not.toBeNull();
  const wide = panels.find((panel) =>
    panel.closest('.catalog-card')?.querySelector('[data-pick="Drizzle"]'),
  )!;
  expect(wide.getBoundingClientRect().width).toBeLessThan(
    wide.closest('.catalog-panel')!.getBoundingClientRect().width,
  );
  expect(results().textContent).toContain('Oscillator with sine');
  expect(document.activeElement).toBe(input('search'));
});

test('browses alphabetically, by category, or among saved modules', async () => {
  const workshop = mountWorkshop();
  workshop.library.set([
    {
      id: 'one',
      spec: {
        ...workshop.editor.spec(),
        name: 'Mine',
        description: 'A special oscillator',
        category: 'Sources',
      },
    },
  ]);
  await asked(workshop);

  search('oscillator');
  await expect
    .poll(() => names())
    .toEqual(['BÄÄÄH', 'Grundton Oscillator', 'Mine', 'Sol and Nox', 'Weaves']);
  view('category');
  await expect
    .poll(() => inCategory('Sources'))
    .toEqual(['BÄÄÄH', 'Grundton Oscillator', 'Mine', 'Sol and Nox', 'Weaves']);
  expect(inCategory('Modulation')).toEqual([]);
  chip('category', 'Sources').click();
  await expect
    .poll(() => names())
    .toEqual(['BÄÄÄH', 'Grundton Oscillator', 'Mine', 'Sol and Nox', 'Weaves']);
  view('custom');
  await expect.poll(() => names()).toEqual(['Mine']);
  view('name');
  search('');
  chip('height', '1u').click();
  await expect.poll(() => names()).toEqual(['Sequencer 8x']);
  chip('category', 'Sources').click();
  await expect
    .poll(() => names())
    .toEqual(['1U ATT', '1U MULT', '1U OUT', '1U RND', '1U SLEW', 'Sequencer 8x']);
});

test('finds modules by their tags', async () => {
  await asked();

  search('vca');
  await expect.poll(() => names()).toEqual(['Grundton Amp', 'Mists']);
  search('vco');
  await expect
    .poll(() => names())
    .toEqual(['BÄÄÄH', 'Grundton Oscillator', 'Sol and Nox', 'Weaves']);
  search('xnor');
  await expect.poll(() => names()).toEqual(['Grundton Logic']);
  search('level detector');
  await expect.poll(() => names()).toEqual(['Grundton Comparator']);
  search('ratchet');
  await expect.poll(() => names()).toEqual(['Grundton Burst']);
});

test('opens Burst from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('pulse generator');
  await expect.poll(() => names()).toEqual(['Grundton Burst']);
  results().querySelector<HTMLButtonElement>('[data-pick="Grundton Burst"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Grundton Burst');
  expect(workshop.control('count')).toMatchObject({ min: 1, max: 16, default: 4, format: 'whole' });
  expect(workshop.editor.spec().hp).toBe(4);
});

test('opens Comparator from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('comparator');
  await expect.poll(() => names()).toEqual(['Grundton Comparator']);
  results().querySelector<HTMLButtonElement>('[data-pick="Grundton Comparator"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Grundton Comparator');
  expect(workshop.control('threshold')).toMatchObject({ min: -1, max: 1, default: 0 });
  expect(workshop.editor.spec().hp).toBe(4);
});

test('opens Logic from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('logic');
  await expect.poll(() => names()).toEqual(['Grundton Logic']);
  results().querySelector<HTMLButtonElement>('[data-pick="Grundton Logic"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Grundton Logic');
  expect(workshop.editor.spec().hp).toBe(4);
  expect(workshop.editor.spec().controls.filter(({ kind }) => kind === 'switch')).toEqual([]);
  expect(
    workshop.editor
      .spec()
      .controls.filter(({ kind }) => kind === 'jack')
      .map(({ id }) => id),
  ).toEqual(['a', 'b', 'and', 'nand', 'or', 'nor', 'xor', 'xnor']);
});

test('finds a whole line by its creator', async () => {
  await asked();

  search('nada');
  await expect
    .poll(() => names())
    .toEqual(['Chimes', 'Drizzle', 'Knots', 'Mists', 'Pebbles', 'Wakes', 'Weaves']);
  search('tny');
  await expect
    .poll(() => names())
    .toEqual([
      'TNY ATT',
      'TNY HOLD',
      'TNY MULT',
      'TNY QNT',
      'TNY RND',
      'TNY SLEW',
      'TNY SUM',
      'TNY SWITCH',
    ]);
});

test('distinguishes an empty collection from no matching results', async () => {
  await asked();
  view('custom');
  await expect
    .poll(() => document.querySelector('[role="status"]')?.textContent)
    .toContain('Nothing saved yet');
  search('missing');
  await expect
    .poll(() => document.querySelector('[role="status"]')?.textContent)
    .toContain('No modules match');

  dialog()!.querySelector<HTMLButtonElement>('.catalog-clear')!.click();
  await expect
    .poll(() => document.querySelector('[role="status"]')?.textContent)
    .toContain('Nothing saved yet');
  expect(input('search').value).toBe('');
});
