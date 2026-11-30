import { legendOpen } from '@patchable/ui';
import { prefer, preferences } from './preferences.js';
import { rack } from './rack.js';

/** At night the room is dark, whatever the theme. */
const showTheme = () => {
  const { night, theme = 'dark' } = preferences();
  document.documentElement.dataset['theme'] = night ? 'dark' : theme;
};

/**
 * Puts what is liked to work: the theme on the page, the volume on the rack, the
 * legend as it was left, and notes once that the rack has been switched on.
 */
export const applyPreferences = () => {
  showTheme();
  preferences.subscribe(showTheme);

  // As it was left, and from then on as it is left again.
  legendOpen.set(preferences().legend ?? true);
  legendOpen.subscribe((legend) => prefer({ legend }));

  rack.setVolume(preferences().volume ?? 1);
  rack.powered.subscribe((on) => {
    if (on && !preferences().heard) prefer({ heard: true });
  });
};
