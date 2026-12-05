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
