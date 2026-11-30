import { combined, type Grain } from '@grainular/grains';
import type { Preferences } from '../storage/preferences-schema.js';

type Liked = {
  readonly theme: Grain<Preferences['theme']>;
  readonly night: Grain<boolean>;
};

const lightSystem = window.matchMedia('(prefers-color-scheme: light)');

/**
 * Keeps the theme on the page as it is liked, and follows the system while that
 * is what is liked. At night the room is dark, whatever the theme.
 */
export const showTheme = ({ theme, night }: Liked) => {
  const show = () => {
    const system = lightSystem.matches ? 'light' : 'dark';
    const picked = theme() === 'system' ? system : theme();
    document.documentElement.dataset['theme'] = night() ? 'dark' : picked;
  };

  show();
  const unsubscribe = combined([theme, night]).subscribe(show);
  lightSystem.addEventListener('change', show);

  return () => {
    unsubscribe();
    lightSystem.removeEventListener('change', show);
  };
};
