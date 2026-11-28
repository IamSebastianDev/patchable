import type { ModuleSpec } from '@patchable/spec';

/** The name and the description of each part, by its id. */
export type PartTexts = Readonly<Record<string, readonly [name: string, description: string]>>;

/**
 * Writes onto a module what its parts are called and what they do, which is kept
 * together rather than strewn among their places on the panel.
 */
export const withParts =
  (texts: PartTexts) =>
  (spec: ModuleSpec): ModuleSpec => ({
    ...spec,
    controls: spec.controls.map((control) => {
      const [name, description] = texts[control.id] ?? [];

      return name === undefined ? control : Object.assign({}, control, { name, description });
    }),
  });
