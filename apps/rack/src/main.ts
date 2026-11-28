import { mount } from '@grainular/nord';
import '@patchable/ui/theme.css';
import { App } from './app.component.js';
import { warnBeforeUnload } from './guard/warn-before-unload.js';
import { warnOtherBrowser } from './guard/warn-other-browser.js';
import { autosave } from './state/autosave.js';
import { applyPreferences } from './state/apply-preferences.js';
import { rememberEditing } from './state/remember-editing.js';

applyPreferences();
mount(App, { to: document.querySelector('#app') });
warnBeforeUnload();
autosave();
rememberEditing();
void warnOtherBrowser();
