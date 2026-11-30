import { combined, derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { $outlet, active } from '@grainular/router';
import { TopBar } from '@patchable/ui';
import { router } from './router.js';
import { editor } from './state/editor.js';
import { patchFiles } from './state/patch-files.js';
import { prefer, preferences } from './state/preferences.js';
import { rack } from './state/rack.js';
import { resetData } from './state/reset-data.js';

const views = [
  ['/', 'Rack'],
  ['/workshop', 'Workshop'],
  ['/modules', 'Modules'],
] as const;

/** Whether the workshop is what is looked at. */
const inWorkshop = derived(router.state, ({ path }) => path === '/workshop');

// What the bar names is what is being worked on: the module in the workshop,
// and everywhere else the patch in the rack.
const title = derived(
  combined([inWorkshop, patchFiles.title, editor.spec]),
  ([workshop, patch, { name }]) => (workshop ? name : patch),
);
const night = derived(preferences, (liked) => liked.night ?? false);
// Only the rack goes dark: the workshop is for seeing what is drawn.
const darkened = derived(
  combined([night, router.state]),
  ([dark, { path }]) => dark && path === '/',
);
const unsaved = derived(
  combined([inWorkshop, patchFiles.unsaved, editor.unsaved]),
  ([workshop, patch, module]) => (workshop ? module : patch),
);

/** The frame around every view: a way to switch between them, and what holds in each. */
export const App = () => html`
  <div class="flex h-dvh flex-col" data-night="${darkened}">
    <nav
      data-chrome
      class="font-rack text-panel-ink border-line flex items-center gap-4 border-b py-1.5 pr-1.5 pl-6 text-xs tracking-widest uppercase"
    >
      ${views.map(([href, name]) => html`<a href="${href}" ${active('text-accent')}>${name}</a>`)}
      ${TopBar({
        title,
        unsaved,
        powered: rack.powered,
        hasSupply: rack.hasSupply,
        onPower: rack.toggleAll,
        volume: rack.volume,
        onVolume: (volume) => {
          rack.setVolume(volume);
          prefer({ volume });
        },
        recording: rack.recording,
        onRecord: rack.toggleRecording,
        hint: derived(
          combined([preferences, rack.powered]),
          ([{ heard }, powered]) => !heard && !powered,
        ),
        // One choice of four, kept as two: night lies over the theme, so that
        // taking it off again brings back what was there.
        theme: derived(preferences, ({ night: late, theme = 'dark' }) => (late ? 'night' : theme)),
        onTheme: (picked) =>
          prefer(picked === 'night' ? { night: true } : { theme: picked, night: false }),
        onNight: () => prefer({ night: !night() }),
        performanceMode: derived(preferences, (liked) => liked.performanceMode ?? false),
        onPerformanceMode: (performanceMode) => prefer({ performanceMode }),
        onReset: () => void resetData(),
      })}
    </nav>
    <div class="min-h-0 flex-1">${$outlet({ for: router })}</div>
  </div>
`;
