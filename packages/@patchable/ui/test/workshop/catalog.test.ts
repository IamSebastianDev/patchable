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
  const titled = panels.find((panel) =>
    panel.closest('.catalog-card')?.querySelector('[data-pick="Code"]'),
  )!;
  expect(titled.querySelector('[data-part="panel-title"]')?.textContent.trim()).toBe('IO CODE');
  expect(titled.closest('[inert]')).not.toBeNull();
  expect(titled.closest('.catalog-card')?.textContent).toContain('IO Systems');
  const wide = panels.find((panel) =>
    panel.closest('.catalog-card')?.querySelector('[data-pick="Drizzle"]'),
  )!;
  expect(wide.getBoundingClientRect().width).toBeLessThan(
    wide.closest('.catalog-panel')!.getBoundingClientRect().width,
  );
  expect(results().textContent).toContain('Oscillator with sine');
  expect(document.activeElement).toBe(input('search'));
});

test('switches between the current tiles and larger panels without resetting filters', async () => {
  await asked();
  const tile = results().querySelector('[data-pick="Oscillator"]')!.closest('.catalog-card')!;
  const size = (value: string) =>
    dialog()!.querySelector<HTMLInputElement>(`[data-tile-size="${value}"]`)!;
  const panel = tile.querySelector<HTMLElement>('.catalog-preview')!;
  const before = panel.getBoundingClientRect().height;
  expect(size('small').checked).toBe(true);

  size('large').click();
  expect(size('large').checked).toBe(true);
  expect(panel.getBoundingClientRect().height).toBeGreaterThan(before);
  expect(tile.querySelector('.catalog-preview')).toBe(panel);
  search('oscillator');
  await expect.poll(() => names()).toContain('Oscillator');
  expect(size('large').checked).toBe(true);
  dialog()!.querySelector<HTMLButtonElement>('.catalog-clear')!.click();
  expect(size('large').checked).toBe(true);

  size('small').click();
  expect(panel.getBoundingClientRect().height).toBeCloseTo(before);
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
    .toEqual(['BÄÄÄH', 'Mine', 'Oscillator', 'Sol and Nox', 'Weaves']);
  view('category');
  await expect
    .poll(() => inCategory('Sources'))
    .toEqual(['BÄÄÄH', 'Mine', 'Oscillator', 'Sol and Nox', 'Weaves']);
  expect(inCategory('Modulation')).toEqual([]);
  chip('category', 'Sources').click();
  await expect
    .poll(() => names())
    .toEqual(['BÄÄÄH', 'Mine', 'Oscillator', 'Sol and Nox', 'Weaves']);
  view('custom');
  await expect.poll(() => names()).toEqual(['Mine']);
  view('name');
  search('');
  chip('height', '1u').click();
  await expect.poll(() => names()).toEqual(['Sequencer 8x']);
  chip('category', 'Sources').click();
  await expect.poll(() => names()).toEqual(['ATT', 'MULT', 'OUT', 'RND', 'Sequencer 8x', 'SLEW']);
});

test('finds modules by their tags', async () => {
  await asked();

  search('vca');
  await expect.poll(() => names()).toEqual(['Amp', 'Mists']);
  search('vco');
  await expect.poll(() => names()).toEqual(['BÄÄÄH', 'Oscillator', 'Sol and Nox', 'Weaves']);
  search('xnor');
  await expect.poll(() => names()).toEqual(['Logic']);
  search('level detector');
  await expect.poll(() => names()).toEqual(['Comparator']);
  search('ratchet');
  await expect.poll(() => names()).toEqual(['Burst']);
});

test('opens Burst from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('pulse generator');
  await expect.poll(() => names()).toEqual(['Burst']);
  results().querySelector<HTMLButtonElement>('[data-pick="Burst"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Burst');
  expect(workshop.control('count')).toMatchObject({ min: 1, max: 16, default: 4, format: 'whole' });
  expect(workshop.editor.spec().hp).toBe(4);
});

test('opens Comparator from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('comparator');
  await expect.poll(() => names()).toEqual(['Comparator']);
  results().querySelector<HTMLButtonElement>('[data-pick="Comparator"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Comparator');
  expect(workshop.control('threshold')).toMatchObject({ min: -1, max: 1, default: 0 });
  expect(workshop.editor.spec().hp).toBe(4);
});

test('opens Logic from the catalog in the Workshop', async () => {
  const workshop = await asked();
  search('logic');
  await expect.poll(() => names()).toEqual(['Logic']);
  results().querySelector<HTMLButtonElement>('[data-pick="Logic"]')!.click();
  await expect.poll(() => workshop.editor.spec().name).toBe('Logic');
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
    .toEqual(['Chimes', 'Dewdrops', 'Drizzle', 'Knots', 'Mists', 'Pebbles', 'Wakes', 'Weaves']);
  search('tny');
  await expect
    .poll(() => names())
    .toEqual(['ATT', 'FDR', 'HOLD', 'MULT', 'QNT', 'RND', 'SLEW', 'SUM', 'SWITCH']);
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
