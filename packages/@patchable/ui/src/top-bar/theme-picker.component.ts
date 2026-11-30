import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { Monitor, Moon, MoonStar, Sun } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import '../sidebar/sidebar.component.css';
import './top-bar.css';

/** How the room around the rack looks: as the system says, or one picked here. */
export type Theme = 'system' | 'light' | 'dark' | 'night';

type ThemePickerProps = {
  readonly theme: Grain<Theme>;
  readonly onTheme: (theme: Theme) => void;
};

const choices = [
  ['system', 'System', Monitor],
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
  ['night', 'Night', MoonStar],
] as const;

/**
 * A button that shows the theme in use by its icon, and a popover to pick one
 * in. Opening, closing and light dismissal are the browser's own.
 */
export const ThemePicker = ({ theme, onTheme }: ThemePickerProps) => html`
  <button
    type="button"
    class="rail-button theme-button"
    title="Theme (N for night)"
    data-part="theme-open"
    popovertarget="theme"
  >
    ${choices.map(
      ([value, , icon]) => html`
        <span
          class="grid"
          data-theme-icon="${value}"
          hidden="${derived(theme, (current) => current !== value)}"
          >${Icon({ src: icon })}</span
        >
      `,
    )}
  </button>
  <div id="theme" class="theme-popover" popover>
    ${choices.map(
      ([value, name, icon]) => html`
        <button
          type="button"
          class="theme-choice"
          data-theme-choice="${value}"
          data-chosen="${derived(theme, (current) => current === value)}"
          popovertarget="theme"
          popovertargetaction="hide"
          ${on('click', () => onTheme(value))}
        >
          ${Icon({ src: icon, size: 16 })} ${name}
        </button>
      `,
    )}
  </div>
`;
