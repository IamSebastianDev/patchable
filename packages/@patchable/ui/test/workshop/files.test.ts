import { afterEach, expect, test, vi } from 'vitest';
import { mountWorkshop } from '../fixtures/mount-workshop.js';

afterEach(() => {
  vi.restoreAllMocks();
});

/** Chooses a file in the import field, as the file dialogue would. */
const choose = (input: Element, text: string) => {
  if (!(input instanceof HTMLInputElement)) throw new Error('Not a file input');

  const transfer = new DataTransfer();
  transfer.items.add(new File([text], 'module.json', { type: 'application/json' }));
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
};

/** Catches what would have been saved, so that nothing is. */
const catchDownloads = () => {
  const saved: { name: string; blob: Blob }[] = [];
  let blob: Blob | undefined;
  vi.spyOn(URL, 'createObjectURL').mockImplementation((found) => {
    if (found instanceof Blob) blob = found;
    return 'blob:caught';
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function save(
    this: HTMLAnchorElement,
  ) {
    saved.push({ name: this.download, blob: blob! });
  });

  return saved;
};

test('exports the module as a file named after it', async () => {
  const saved = catchDownloads();
  const { part, editor } = mountWorkshop();

  part('export').click();

  expect(saved.map(({ name }) => name)).toEqual(['test-oscillator.json']);
  expect(JSON.parse(await saved[0]!.blob.text())).toEqual(editor.spec());
});

test('imports a module file and draws it', async () => {
  const { part, editor, all } = mountWorkshop();
  const imported = { ...editor.spec(), name: 'Imported', label: 'IN' };

  choose(part('import'), JSON.stringify(imported));

  await expect.poll(() => editor.spec().name).toBe('Imported');
  expect(all('[data-part="panel-title"]')[0]?.textContent?.trim()).toBe('IN');
});

test('takes in nothing that is not allowed, and keeps what is open', async () => {
  const asked: string[] = [];
  const mayImport = async (text: string) => {
    asked.push(text);
    return false;
  };
  const { part, editor } = mountWorkshop(undefined, { mayImport });
  const before = editor.model();

  choose(part('import'), JSON.stringify({ ...editor.spec(), name: 'Stranger' }));

  await expect.poll(() => asked).toHaveLength(1);
  expect(editor.model()).toBe(before);
});

test('says why a file was refused, and keeps what is open', async () => {
  const { part, editor, all } = mountWorkshop();
  const before = editor.model();

  choose(part('import'), 'nonsense');

  await expect.poll(() => all('[data-part="refused"] li')).toHaveLength(1);
  expect(editor.model()).toBe(before);
});

test('does not offer to export a module that could not be read back', () => {
  const { part, editor } = mountWorkshop();
  const button = () => part('export').hasAttribute('disabled');
  expect(button()).toBe(false);

  editor.model().name.set('');

  expect(button()).toBe(true);
  expect(part('no-export').hidden).toBe(false);
});
