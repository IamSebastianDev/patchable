import { html, mounted } from '@grainular/nord';
import { grundtonClock, grundtonOut, grundtonPower, grundtonSampler } from '@patchable/modules';
import {
  createRack,
  createSampleStore,
  openLiveAudio,
  type RackPatch,
  readSound,
} from '@patchable/rack';
import { RackCase } from '@patchable/ui';

/**
 * A robot saying “four oh four”, made locally with macOS speech synthesis:
 * say -v Zarvox -r 135 -o four-oh-four.aiff 'four oh four'
 * afconvert -f WAVE -d LEI16 four-oh-four.aiff four-oh-four.wav
 */
const fourOhFourSample = {
  id: 'four-oh-four',
  name: 'Four oh four',
  load: async () => {
    const response = await fetch(new URL('./four-oh-four.wav', import.meta.url));
    if (!response.ok) throw new Error('Could not load the four-oh-four sample.');

    return readSound(new File([await response.blob()], 'Four oh four.wav'));
  },
};

const patch: RackPatch = {
  caseStyle: 'minimal',
  size: { hp: 30, rows: 1 },
  modules: [
    { id: 'power', spec: grundtonPower, at: { x: 0, row: 0 } },
    { id: 'clock', spec: grundtonClock, at: { x: 6, row: 0 }, values: { tempo: 80 } },
    {
      id: 'sampler',
      spec: grundtonSampler,
      at: { x: 10, row: 0 },
      choices: { 'screen.sample': fourOhFourSample.id },
    },
    { id: 'output', spec: grundtonOut, at: { x: 24, row: 0 } },
  ],
  cables: [
    {
      from: { module: 'clock', jack: 'eighth' },
      to: { module: 'sampler', jack: 'trig' },
      color: 'mustard',
    },
    {
      from: { module: 'sampler', jack: 'out' },
      to: { module: 'output', jack: 'in_l' },
      color: 'teal',
    },
  ],
};

export default () => {
  const samples = createSampleStore({ builtIn: [fourOhFourSample] });
  const rack = createRack({ patch, samples, openAudio: openLiveAudio });
  rack.setVolume(0.35);

  return html`
    <div
      class="not-found-rack"
      ${mounted(() => () => {
        if (rack.powered()) rack.toggleAll();
      })}
    >
      ${RackCase({ rack })}
      <p>Flip Power to hear “four oh four”. Turn Tune, try reverse, or repatch.</p>
    </div>
  `;
};
