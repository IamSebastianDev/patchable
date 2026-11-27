import { expect, test } from 'vitest';
import { createDraft } from '../../src/draft/create-draft.js';
import { removeControl } from '../../src/transform/remove-control.js';
import { spec } from '../fixtures/spec.js';

const typed = (change: object) => JSON.stringify({ ...spec, ...change });

test('keeps showing the last valid module while the source is wrong', () => {
  const draft = createDraft(spec);

  draft.source.set(typed({ wires: [['nope', 'amp.in']] }));

  expect(draft.broken()).toBe(false);
  expect(draft.issues()).toMatchObject([{ code: 'unknown-endpoint' }]);
  expect(draft.preview()).toEqual(spec);
  expect(draft.spec().wires).toEqual([['nope', 'amp.in']]);
});

test.each(['{ "name": ', '{"name": "x"}'])('is broken while the source is %s', (source) => {
  const draft = createDraft(spec);

  draft.source.set(source);
  draft.edit(removeControl('amount'));

  expect(draft.broken()).toBe(true);
  expect(draft.issues()[0]).toMatchObject({ code: 'shape' });
  // The half typed text is not thrown away by an edit elsewhere.
  expect(draft.source()).toBe(source);
});

test('keeps the typed text as it was, and updates the preview', () => {
  const draft = createDraft(spec);
  const source = typed({ name: 'renamed' });

  draft.source.set(source);

  expect(draft.source()).toBe(source);
  expect(draft.preview().name).toBe('renamed');
});

test('rewrites the source after an edit', () => {
  const draft = createDraft(spec);

  draft.edit(removeControl('amount'));

  expect(JSON.parse(draft.source())).toEqual(draft.preview());
  expect(draft.preview().controls).toHaveLength(3);
});
