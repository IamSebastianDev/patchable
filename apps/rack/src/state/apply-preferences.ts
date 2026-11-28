import { prefer, preferences } from './preferences.js';
import { rack } from './rack.js';

const showTheme = () => (document.documentElement.dataset['theme'] = preferences().theme ?? 'dark');

/**
 * Puts what is liked to work: the theme on the page, the volume on the rack, and
 * notes once that the rack has been switched on.
 */
export const applyPreferences = () => {
  showTheme();
  preferences.subscribe(showTheme);

  rack.setVolume(preferences().volume ?? 1);
  rack.powered.subscribe((on) => {
    if (on && !preferences().heard) prefer({ heard: true });
  });
};
