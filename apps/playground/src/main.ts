import { createTransport } from './page/create-transport.js';
import { getElement } from './page/get-element.js';
import { createPlayer } from './player/create-player.js';
import { tone } from './tone/tone.js';

// A bare oscillator is full scale, so the page turns it down.
const play = createPlayer({ spec: tone, volume: 0.1 });

getElement('spec', HTMLPreElement).textContent = JSON.stringify(tone, null, 2);
createTransport(play);
