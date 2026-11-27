import { oscillator, output } from '@patchable/modules';
import { createTransport } from './page/create-transport.js';
import { getElement } from './page/get-element.js';
import { createPlayer } from './player/create-player.js';

const play = createPlayer({ source: oscillator, output });

getElement('spec', HTMLPreElement).textContent = JSON.stringify({ oscillator, output }, null, 2);
createTransport(play);
