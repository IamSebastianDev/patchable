import { combined, derived } from '@grainular/grains';
import { html, mounted } from '@grainular/nord';
import { $outlet, active } from '@grainular/router';
import { TopBar } from '@patchable/ui';
import { version } from '../package.json';
import { router } from './router.js';
import { editor } from './state/editor.js';
import { patchFiles } from './state/patch-files.js';
import { preferences } from './state/preferences.js';
import { rack } from './state/rack.js';
import { resetData } from './state/reset-data.js';

/** Where the site is published, as its wrangler.toml routes it. */
const siteUrl = 'https://patchable.cv';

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
const tabTitle = derived(combined([router.state, patchFiles.title]), ([{ path }, patch]) =>
  path === '/' ? `Patchable | ${patch}` : 'Patchable',
);
const showTabTitle = (name: string) => {
  document.title = name;
};
const nameTab = mounted(() => {
  showTabTitle(tabTitle());
  return tabTitle.subscribe(showTabTitle);
});
// Only the rack goes dark: the workshop is for seeing what is drawn.
const darkened = derived(
  combined([preferences.night, router.state]),
  ([dark, { path }]) => dark && path === '/',
);
const unsaved = derived(
  combined([inWorkshop, patchFiles.unsaved, editor.unsaved]),
  ([workshop, patch, module]) => (workshop ? module : patch),
);

/** The frame around every view: a way to switch between them, and what holds in each. */
export const App = () => html`
  <div class="flex h-dvh flex-col" data-night="${darkened}" ${nameTab}>
    <nav
      data-chrome
      class="font-rack text-panel-ink border-line flex items-center gap-4 border-b py-1.5 pr-1.5 pl-6 text-xs tracking-widest uppercase"
    >
      <a class="shrink-0" href="${siteUrl}">
        <img src="/favicon.png" alt="Patchable home" width="20" height="20" />
      </a>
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
          preferences.volume.set(volume);
        },
        recording: rack.recording,
        onRecord: rack.toggleRecording,
        // Switching on is what makes it heard, so that says it all.
        hint: derived(preferences.heard, (heard) => !heard),
        // One choice of four, kept as two: night lies over the theme, so that
        // taking it off again brings back what was there.
        theme: derived(combined([preferences.night, preferences.theme]), ([night, theme]) =>
          night ? 'night' : theme,
        ),
        onTheme: (picked) => {
          if (picked === 'night') return preferences.night.set(true);

          preferences.theme.set(picked);
          preferences.night.set(false);
        },
        onNight: () => preferences.night.update((night) => !night),
        performanceMode: preferences.performanceMode,
        onPerformanceMode: preferences.performanceMode.set,
        onReset: () => void resetData(),
        version: `${version} · ${BUILD_COMMIT}`,
        docsUrl: `${siteUrl}/docs`,
        moduleGuideUrl: `${siteUrl}/docs/create-a-module`,
        legalUrl: `${siteUrl}/legal`,
        privacyUrl: `${siteUrl}/privacy`,
      })}
    </nav>
    <div class="min-h-0 flex-1">${$outlet({ for: router })}</div>
  </div>
`;
