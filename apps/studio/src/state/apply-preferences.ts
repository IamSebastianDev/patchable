import { legendOpen, sidebarFolded } from '@patchable/ui';
import { prefer, preferences } from './preferences.js';
import { rack } from './rack.js';

/** At night the room is dark, whatever the theme. */
const showTheme = () => {
  const { night, theme = 'dark' } = preferences();
  document.documentElement.dataset['theme'] = night ? 'dark' : theme;
};

const showSpeed = () => {
  const spare = preferences().performanceMode ?? false;
  document.documentElement.dataset['performance'] = String(spare);
  rack.setPerformanceMode(spare);
};

/**
 * Puts what is liked to work: the theme on the page, the volume on the rack, the
 * legend and sidebars as they were left, and notes once that the rack has been switched on.
 */
export const applyPreferences = () => {
  showTheme();
  preferences.subscribe(showTheme);
  showSpeed();
  preferences.subscribe(showSpeed);

  // As it was left, and from then on as it is left again.
  legendOpen.set(preferences().legend ?? true);
  legendOpen.subscribe((legend) => prefer({ legend }));
  sidebarFolded.set(preferences().folded ?? false);
  sidebarFolded.subscribe((folded) => prefer({ folded }));

  rack.setVolume(preferences().volume ?? 1);
  rack.powered.subscribe((on) => {
    if (on && !preferences().heard) prefer({ heard: true });
  });
};
