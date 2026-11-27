import { mount } from '@grainular/nord';
import { createRack, openLiveAudio } from '@patchable/rack';
import { Rack } from '@patchable/ui';
import { starter } from './patch/starter.js';
import '@patchable/ui/theme.css';

// The one place where state and view meet.
const rack = createRack({ patch: starter, openAudio: openLiveAudio });
const { modules, cables, powered, togglePower: onPower, plug: onPlug, unplug: onUnplug } = rack;

mount(() => Rack({ modules, cables, powered, onPower, onPlug, onUnplug }), {
  to: document.querySelector('#app'),
});
