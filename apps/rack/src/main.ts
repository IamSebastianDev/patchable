import { mount } from '@grainular/nord';
import '@patchable/ui/theme.css';
import { App } from './app.component.js';
import { warnBeforeUnload } from './guard/warn-before-unload.js';

mount(App, { to: document.querySelector('#app') });
warnBeforeUnload();
