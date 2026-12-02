import { grain } from '@grainular/grains';
import { mount } from '@grainular/nord';
import { oscillator, output } from '@repository/fixtures';
import { expect, test, vi } from 'vitest';
import type { ModuleSpec } from '@patchable/spec';
import '../../src/theme/theme.css';
import { describeModule } from '../../src/explorer/describe-module.js';
import { ModuleExplorer } from '../../src/explorer/module-explorer.component.js';
import type { ModuleChoice } from '../../src/rack/module-choice.js';

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;

const explorer = () => {
  const choices = grain<readonly ModuleChoice[]>([
    { source: 'builtin:Oscillator', spec: oscillator, custom: false },
    { source: 'mine', spec: { ...output, name: 'Mine' }, custom: true },
  ]);
  const racked = grain<readonly { source: string }[]>([]);
  const asked: string[] = [];
  const noted = (what: string) => (choice: ModuleChoice) =>
    void asked.push(`${what} ${choice.source}`);

  const host = document.createElement('div');
  host.style.height = '100vh';
  document.body.replaceChildren(host);
  mount(
    () =>
      ModuleExplorer({
        choices,
        racked,
        draw: () => 30,
        usedBy: () => ['the rack'],
        onAdd: ({ source }) => racked.update((all) => [...all, { source }]),
        onOpen: noted('open'),
        onExport: noted('export'),
        onDelete: noted('delete'),
      }),
    { to: host },
  );

  return { asked };
};

test('shows the first module by name up close, with its parts and its draw', async () => {
  explorer();
  // `Mine` comes before `Oscillator`.
  await vi.waitUntil(() => find('[data-details="Mine"]'));
  find('[data-pick="Oscillator"]').click();
  await vi.waitUntil(() => find('[data-details="Oscillator"]'));
  const details = find('[data-part="details"]').textContent;

  expect(details).toContain('Draws 30 mA');
  expect(find('[data-parts="Controls"]').textContent).toContain('20 to 2000, starts at 440');
  expect(find('[data-parts="Outputs"]').textContent).toContain('Signal');
  expect(find('[data-parts="Inputs"]').hidden).toBe(true);
});

test('adds to the rack, and says how many are in it', async () => {
  explorer();
  await vi.waitUntil(() => find('[data-pick="Oscillator"]'));
  find('[data-pick="Oscillator"]').click();
  await vi.waitUntil(() => find('[data-details="Oscillator"]'));
  // What is built in cannot be deleted.
  expect(find('[data-action="delete"]').hidden).toBe(true);

  find('[data-action="add"]').click();

  await expect.poll(() => find('[data-part="racked"]').textContent.trim()).toBe('1 in the rack');
});

test('picks another from the shelf, and deletes it only once confirmed', async () => {
  const { asked } = explorer();
  await vi.waitUntil(() => find('[data-pick="Mine"]'));

  find('[data-pick="Mine"]').click();
  await vi.waitUntil(() => find('[data-details="Mine"]'));
  find('[data-action="delete"]').click();
  await vi.waitUntil(() => find('[data-answer="confirm"]'));
  expect([asked, document.querySelector('dialog')?.textContent]).toEqual([
    [],
    expect.stringContaining('used by the rack'),
  ]);
  find('[data-answer="confirm"]').click();

  await expect.poll(() => asked).toEqual(['delete mine']);
});

test("goes by a part's name and description where it has them", () => {
  const spec: ModuleSpec = {
    creator: 'Test',
    id: 'Test:Named',
    name: 'Named',
    controls: [
      {
        id: 'tune',
        kind: 'knob',
        name: 'Pitch',
        description: 'How high it sounds.',
        min: 0,
        max: 1,
        default: 0,
      },
    ],
    nodes: [],
    wires: [],
  };

  expect(describeModule(spec).controls[0]).toMatchObject({
    name: 'Pitch',
    description: 'How high it sounds.',
  });
});

test('a module from a folder is only ever copied, and unlinking asks first', async () => {
  const asked: string[] = [];
  const host = document.createElement('div');
  document.body.replaceChildren(host);
  mount(
    () =>
      ModuleExplorer({
        choices: grain([{ source: 'folder:a.json', spec: output, custom: true, linked: true }]),
        racked: grain([]),
        draw: () => 30,
        usedBy: () => [],
        folder: {
          name: grain<string | undefined>('private'),
          note: grain(''),
          usedBy: () => ['the rack'],
          onLink: () => void asked.push('link'),
          onRefresh: () => void asked.push('refresh'),
          onUnlink: () => void asked.push('unlink'),
        },
        onAdd: () => {},
        onOpen: () => {},
        onExport: () => {},
        onDelete: () => {},
      }),
    { to: host },
  );
  await vi.waitUntil(() => find('[data-action="open"]'));

  expect(find('[data-part="details"]').textContent).toContain('from your folder');
  expect(find('[data-action="delete"]').hidden).toBe(true);
  expect(find('[data-action="open"]').textContent.trim()).toBe('Open a copy in workshop');
  expect(find('[data-folder="link"]').hidden).toBe(true);

  find('[data-folder="refresh"]').click();
  find('[data-folder="unlink"]').click();
  await vi.waitUntil(() => find('[data-answer="confirm"]'));
  expect(document.querySelector('dialog')?.textContent).toContain('used by the rack');
  expect(asked).toEqual(['refresh']);
  find('[data-answer="confirm"]').click();

  await expect.poll(() => asked).toEqual(['refresh', 'unlink']);
});

test('opens the selected module’s quick reference and returns to its details', async () => {
  explorer();
  await vi.waitUntil(() => find('[data-details="Mine"]'));
  find('[data-action="reference"]').click();
  await expect
    .poll(() => document.querySelector('[data-part="quick-reference"] h2')?.textContent)
    .toBe('Mine');
  expect(find('[data-part="details"]').hidden).toBe(true);

  find('[data-pick="Oscillator"]').click();
  await expect
    .poll(() => document.querySelector('[data-part="quick-reference"] h2')?.textContent)
    .toBe('Oscillator');
  find('[data-part="close-reference"]').click();
  await expect.poll(() => document.querySelector('[data-part="quick-reference"]')).toBeNull();
  expect(find('[data-part="details"]').hidden).toBe(false);
  expect(find('[data-details="Oscillator"]')).toBeTruthy();
});
