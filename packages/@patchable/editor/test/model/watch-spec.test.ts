import type { ModuleSpec } from '@patchable/spec';
import { expect, test } from 'vitest';
import { watchSpec } from '../../src/model/watch-spec.js';
import { everything } from '../fixtures/everything.js';
import { modelOf } from '../fixtures/model-of.js';

/** A model, and every spec its live spec has reported. */
const watched = () => {
  const found = modelOf(everything);
  const seen: ModuleSpec[] = [];
  const stop = watchSpec(found.model).subscribe((spec) => seen.push(spec));

  return { ...found, seen, stop };
};

test('reports a change of any field', () => {
  const { model, knob, node, seen } = watched();

  model.name.set('Renamed');
  knob('tune').max.set(900);
  node('osc').params['detune']!.set(7);

  expect(seen).toHaveLength(3);
  expect(seen.at(-1)).toMatchObject({ name: 'Renamed' });
  expect(seen.at(-1)?.controls[0]).toMatchObject({ max: 900 });
  expect(seen.at(-1)?.nodes[0]?.params).toMatchObject({ detune: 7 });
});

test('stays quiet when a field is set to what it holds', () => {
  const { knob, seen } = watched();

  knob('tune').max.set(200);

  expect(seen).toEqual([]);
});

test('follows what is added, and lets go of what is removed', () => {
  const { model, control, seen } = watched();
  const lamp = control('lamp');
  const view = control('says');

  model.controls.update((all) => all.filter((item) => item !== view));
  seen.length = 0;
  view.id.set('gone');
  expect(seen).toEqual([]);

  model.controls.update((all) => [...all, view]);
  seen.length = 0;
  view.id.set('back');
  lamp.x.set(14);
  expect(seen).toHaveLength(2);
});

test('says nothing more once let go', () => {
  const { model, seen, stop } = watched();

  stop();
  model.name.set('Renamed');

  expect(seen).toEqual([]);
});

test('reports changes to the quick reference', () => {
  const { model, seen } = watched();
  model.manual.set('# Patch ideas');
  expect(seen.at(-1)?.manual).toBe('# Patch ideas');
});
