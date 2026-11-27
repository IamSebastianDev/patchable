import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';

const tone: ModuleSpec = {
  name: 'Tone',
  controls: [{ id: 'out', kind: 'jack', dir: 'out' }],
  nodes: [{ id: 'osc', type: 'oscillator', params: { frequency: 440 } }],
  wires: [['osc.out', 'out']],
};

/** A bare oscillator is full scale, so the page turns it down. */
const VOLUME = 0.1;

function element<T extends Element>(id: string, type: new () => T): T {
  const found = document.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing element #${id}`);
  return found;
}

const start = element('start', HTMLButtonElement);
const stop = element('stop', HTMLButtonElement);
const status = element('status', HTMLParagraphElement);
element('spec', HTMLPreElement).textContent = JSON.stringify(tone, null, 2);

let context: AudioContext | undefined;

function show(playing: boolean): void {
  start.disabled = playing;
  stop.disabled = !playing;
  status.textContent = playing ? 'Playing' : 'Stopped';
}

start.addEventListener('click', () => {
  context = new AudioContext();
  const volume = new GainNode(context, { gain: VOLUME });
  volume.connect(context.destination);
  instantiate(tone, context).connect('out', volume);
  show(true);
});

// Closing the context releases the module and everything else in it.
stop.addEventListener('click', () => {
  void context?.close();
  context = undefined;
  show(false);
});
