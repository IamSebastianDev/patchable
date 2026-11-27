import { mount } from '@grainular/nord';
import '@patchable/ui/theme.css';
import { App } from './app.component.js';

mount(App, { to: document.querySelector('#app') });
