import { createRack } from '@patchable/rack';
import { PatchFileSchema } from '@patchable/spec';
import * as v from 'valibot';
import { expect, test } from 'vitest';
import { firstPatchExamples } from '../../src/first-patch/first-patch-examples';
import { lessonPatchFile } from '../../src/first-patch/lesson-patch-file';

test.each(Object.entries(firstPatchExamples))(
  '%s exports in the Studio patch format',
  (name, patch) => {
    const file = lessonPatchFile({ name, patch });
    const read = v.parse(PatchFileSchema, JSON.parse(file.text));

    expect(file.name).toBe(`${name}.patch.json`);
    expect(read.rack.modules.map(({ source }) => read.modules[source])).toEqual(
      patch.modules.map(({ spec }) => spec.id),
    );
    expect(read.rack.cables).toEqual(patch.cables);
    expect(read.rack.modules.every((module) => !('spec' in module))).toBe(true);
  },
);

test('exports the edited rack rather than the lesson starting state', () => {
  const rack = createRack({
    patch: firstPatchExamples['making-sound'],
    openAudio: () => {
      throw new Error('Exporting must not start audio.');
    },
  });
  rack
    .modules()
    .find(({ id }) => id === 'oscillator')!
    .values['freq']!.set(330);
  rack.plug({
    from: { module: 'noise', jack: 'pink' },
    to: { module: 'micro', jack: 'output' },
  });

  const file = lessonPatchFile({ name: 'My sound', patch: rack.patch() });
  const read = v.parse(PatchFileSchema, JSON.parse(file.text));

  expect(read.rack.modules.find(({ id }) => id === 'oscillator')?.values['freq']).toBe(330);
  expect(read.rack.cables[0]?.from).toEqual({ module: 'noise', jack: 'pink' });
  expect(read.modules['IO Systems:MICRO']).toBe('IO Systems:MICRO');
});
