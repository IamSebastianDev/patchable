import { grain } from '@grainular/grains';
import type { ModulePreset } from '@patchable/spec';
import { afterEach, expect, test, vi } from 'vitest';
import { openDialog } from '../../../src/dialog/open-dialog.js';
import { presetsDialog } from '../../../src/rack/presets/presets.dialog.js';
import type { ModulePresets } from '../../../src/rack/presets/module-presets.js';
import { createModules } from '../../fixtures/modules.js';
import { mountRack } from '../../fixtures/mount-rack.js';
import '../../../src/theme/theme.css';

const library = () => {
  const presets = grain<readonly ModulePreset[]>([]);
  return {
    presets,
    save: vi.fn<ModulePresets['save']>(async (preset) => {
      presets.update((all) => [...all, { ...preset, id: `preset-${all.length}` }]);
    }),
    rename: vi.fn<ModulePresets['rename']>(async (id, name) => {
      presets.update((all) =>
        all.map((preset) => (preset.id === id ? { ...preset, name } : preset)),
      );
    }),
    remove: vi.fn<ModulePresets['remove']>(async (id) => {
      presets.update((all) => all.filter((preset) => preset.id !== id));
    }),
  };
};

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;
const nameField = () => document.querySelector<HTMLInputElement>('[data-part="preset-name"]')!;

afterEach(async () => {
  document
    .querySelectorAll<HTMLElement>('[data-part="dialog-close"]')
    .forEach((button) => button.click());
  await vi.waitUntil(() => !document.querySelector('dialog'));
});

test('offers presets automatically from the sidebar and context menu, excluding power-only modules', async () => {
  const files = library();
  const { asked } = mountRack({}, files);
  expect(find('[data-presets="vco"]')).toBeTruthy();
  expect(find('[data-presets="out"]')).toBeTruthy();
  expect(find('[data-presets="psu"]')).toBeNull();

  find('[data-module="vco"] [data-part="panel-title"]').dispatchEvent(
    new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
  );
  await expect.poll(() => find('[data-menu-item="Presets…"]')).toBeTruthy();
  find('[data-menu-item="Presets…"]').click();
  await expect.poll(nameField).toBeTruthy();
  nameField().value = 'Bass';
  find('[data-part="save-preset"]').click();
  await expect.poll(() => files.presets().length).toBe(1);
  find('[data-recall="preset-0"]').click();
  expect(asked).toEqual(['recall vco']);
  find('[data-part="dialog-close"]').click();
  await expect.poll(() => document.querySelector('dialog')).toBeNull();
  find('[data-presets="vco"]').click();
  await expect.poll(() => find('[data-recall="preset-0"]')).toBeTruthy();
});

test('captures persistent controls, filters by module and supports recall, rename and delete', async () => {
  const base = createModules()[0]!;
  const module = {
    ...base,
    spec: {
      ...base.spec,
      controls: [
        ...base.spec.controls,
        { id: 'held', kind: 'button' as const, mode: 'toggle' as const },
        { id: 'hit', kind: 'button' as const },
      ],
    },
    values: { ...base.values, held: grain(1), hit: grain(1) },
  };
  const files = library();
  files.presets.set([{ id: 'other', moduleId: 'other-module', name: 'Other', values: {} }]);
  const onRecall = vi.fn<(values: Readonly<Record<string, number>>) => void>();
  void openDialog(presetsDialog, {
    caption: 'Presets',
    props: { module, library: files, onRecall },
  });
  await expect.poll(nameField).toBeTruthy();
  expect(find('[data-recall="other"]')).toBeNull();
  module.values.tune!.set(110);
  nameField().value = 'Low';
  find('[data-part="save-preset"]').click();
  await expect.poll(() => find('[data-recall="preset-1"]')).toBeTruthy();
  expect(files.save).toHaveBeenCalledWith({
    moduleId: module.spec.id,
    name: 'Low',
    values: { tune: 110, held: 1 },
  });
  module.values.tune!.set(880);
  find('[data-recall="preset-1"]').click();
  expect(onRecall).toHaveBeenCalledWith({ tune: 110, held: 1 });

  find('[data-rename="preset-1"]').click();
  await expect.poll(() => find('[data-part="patch-name"]')).toBeTruthy();
  document.querySelector<HTMLInputElement>('[data-part="patch-name"]')!.value = 'Bass';
  find('[data-answer="save"]').click();
  await expect.poll(() => find('[data-recall="preset-1"]')?.textContent.trim()).toBe('Bass');
  find('[data-delete="preset-1"]').click();
  await expect.poll(() => find('[data-answer="confirm"]')).toBeTruthy();
  find('[data-answer="confirm"]').click();
  await expect.poll(() => find('[data-recall="preset-1"]')).toBeNull();
  expect(files.presets().map(({ id }) => id)).toEqual(['other']);
});

test('keeps entered settings and reports a storage failure', async () => {
  const files = library();
  files.save.mockRejectedValue(new Error('Storage full'));
  void openDialog(presetsDialog, {
    caption: 'Presets',
    props: { module: createModules()[0]!, library: files, onRecall: vi.fn<() => void>() },
  });
  await expect.poll(nameField).toBeTruthy();
  nameField().value = 'Bass';
  find('[data-part="save-preset"]').click();
  await expect.poll(() => find('[data-part="preset-error"]').textContent).toContain('try again');
  expect(nameField().value).toBe('Bass');
  expect(document.querySelector<HTMLButtonElement>('[data-part="save-preset"]')!.disabled).toBe(
    false,
  );
});
