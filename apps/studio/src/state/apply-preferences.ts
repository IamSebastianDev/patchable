import { hoverHints, legendOpen, sidebarFolded } from '@patchable/ui';
import { preferences } from './preferences.js';
import { rack } from './rack.js';
import { showTheme } from './show-theme.js';

const showSpeed = (spare: boolean) => {
  document.documentElement.dataset['performance'] = String(spare);
  rack.setPerformanceMode(spare);
};

/**
 * Puts what is liked to work: the theme on the page, the volume on the rack, the
 * legend and sidebars as they were left, and notes once that the rack has been switched on.
 */
export const applyPreferences = () => {
  showTheme(preferences);
  showSpeed(preferences.performanceMode());
  preferences.performanceMode.subscribe(showSpeed);

  hoverHints.tooltips.set(preferences.tooltips());
  preferences.tooltips.subscribe(hoverHints.tooltips.set);
  hoverHints.overlays.set(preferences.hoverOverlays());
  preferences.hoverOverlays.subscribe(hoverHints.overlays.set);

  // As it was left, and from then on as it is left again.
  legendOpen.set(preferences.legend());
  legendOpen.subscribe(preferences.legend.set);
  sidebarFolded.set(preferences.folded());
  sidebarFolded.subscribe(preferences.folded.set);

  rack.setVolume(preferences.volume());
  preferences.volume.subscribe(rack.setVolume);
  rack.powered.subscribe((on) => {
    if (on) preferences.heard.set(true);
  });
};
