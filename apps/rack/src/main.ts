import { mount } from '@grainular/nord';
import { manageSounds } from '@patchable/ui';
import '@patchable/ui/theme.css';
import { App } from './app.component.js';
import { warnBeforeUnload } from './guard/warn-before-unload.js';
import { warnOtherBrowser } from './guard/warn-other-browser.js';
import { autosave } from './state/autosave.js';
import { applyPreferences } from './state/apply-preferences.js';
import { rememberEditing } from './state/remember-editing.js';
import { soundFiles } from './state/sound-files.js';

applyPreferences();
mount(App, { to: document.querySelector('#app') });
warnBeforeUnload();
autosave();
rememberEditing();
void warnOtherBrowser();
manageSounds(soundFiles);
