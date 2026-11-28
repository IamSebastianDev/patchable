import type { Control, ModuleSpec } from '@patchable/spec';
import { jackTitle } from './jack-title.js';

type Jack = Extract<Control, { kind: 'jack' }>;

/**
 * What pointing at a jack says: its name, where it has one, and what it carries,
 * with what its maker says of it below.
 */
export const jackTooltip = (spec: ModuleSpec, { id, dir, name, description }: Jack) => {
  const heading = [name, jackTitle(spec, id, dir)].filter(Boolean).join(' · ');

  return [heading, description].filter(Boolean).join('\n');
};
