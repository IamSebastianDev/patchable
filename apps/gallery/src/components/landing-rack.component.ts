import { html, mounted } from '@grainular/nord';
import { chimes, grundtonOut, grundtonPower, grundtonSequencer } from '@patchable/modules';
import { createRack, openLiveAudio, type RackPatch } from '@patchable/rack';
import { RackCase } from '@patchable/ui';

/** A phrase for the sequencer, in semitones, two of its eight steps left silent. */
const notes = [0, 7, 12, 3, 15, 10, 19, 7];
const phrase = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`step${index + 1}`, note],
    [`on${index + 1}`, index === 2 || index === 5 ? 0 : 1],
  ]),
);

const cable = (from: string, output: string, to: string, input: string) => ({
  from: { module: from, jack: output },
  to: { module: to, jack: input },
});

/** A patch that plays itself: a sequencer plucking a resonator, heard in stereo. */
const patch: RackPatch = {
  caseStyle: 'minimal',
  size: { hp: 38, rows: 1 },
  modules: [
    { id: 'power', spec: grundtonPower, at: { x: 0, row: 0 } },
    {
      id: 'melody',
      spec: grundtonSequencer,
      at: { x: 6, row: 0 },
      values: { ...phrase, tempo: 168 },
    },
    {
      id: 'chimes',
      spec: chimes,
      at: { x: 18, row: 0 },
      values: { structure: 0.3, brightness: 0.55, damping: 0.65 },
      // Four notes ring on at once.
      choices: { 'voices_pick.keep': JSON.stringify({ bank: 0, at: [2, 0] }) },
    },
    { id: 'output', spec: grundtonOut, at: { x: 32, row: 0 } },
  ],
  cables: [
    { ...cable('melody', 'cv', 'chimes', 'voct'), color: 'mustard' },
    { ...cable('melody', 'gate', 'chimes', 'strum'), color: 'plum' },
    { ...cable('chimes', 'odd', 'output', 'in_l'), color: 'teal' },
    { ...cable('chimes', 'even', 'output', 'in_r'), color: 'signal' },
  ],
};

export default () => {
  const rack = createRack({ patch, openAudio: openLiveAudio });
  rack.setVolume(0.4);

  return html`
    <div
      class="landing-rack"
      ${mounted(() => () => {
        if (rack.powered()) rack.toggleAll();
      })}
    >
      <div class="landing-rack-stage">
        ${RackCase({
          modules: rack.modules,
          cables: rack.cables,
          size: rack.size,
          screws: rack.screws,
          caseStyle: rack.caseStyle,
          cableColor: rack.cableColor,
          power: rack.power,
          wired: rack.wired,
          reading: rack.reading,
          onPlug: rack.plug,
          onUnplug: rack.unplug,
          onProbe: rack.probe,
          onPower: rack.togglePower,
        })}
      </div>
      <p>Flip Power to hear it play, then turn and repatch.</p>
    </div>
  `;
};
