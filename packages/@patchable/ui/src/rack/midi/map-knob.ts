import { openDialog } from '../../dialog/open-dialog.js';
import type { KnobMappings } from './knob-mappings.js';
import { learnCcDialog } from './learn-cc.dialog.js';

type Options = {
  readonly midi: KnobMappings;
  readonly module: string;
  readonly control: string;
};

/** Learns a control for a knob, for as long as the dialog asking for it is open. */
export const mapKnob = async ({ midi, module, control }: Options) => {
  const { learned, refused, cancel } = midi.learn(module, control);
  const asked = openDialog(learnCcDialog, { caption: 'Map to CC', props: { refused } });
  void learned.then(() => asked.close(null));

  await asked;
  cancel();
};
