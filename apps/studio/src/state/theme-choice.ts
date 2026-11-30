import { combined, derived } from '@grainular/grains';
import type { Preferences } from '../storage/preferences-schema.js';
import { preferences } from './preferences.js';

/** How the room around the rack looks: as the system says, or one picked here. */
export type Theme = Preferences['theme'] | 'night';

/**
 * One choice of four, kept as two: night lies over the theme, so that taking it
 * off again brings back what was there.
 */
export const themeChoice = {
  theme: derived(combined([preferences.night, preferences.theme]), ([night, theme]): Theme =>
    night ? 'night' : theme,
  ),
  pick: (picked: Theme) => {
    if (picked === 'night') return preferences.night.set(true);

    preferences.theme.set(picked);
    preferences.night.set(false);
  },
  /** Into the night, and out of it again. */
  toggleNight: () => preferences.night.update((night) => !night),
};
