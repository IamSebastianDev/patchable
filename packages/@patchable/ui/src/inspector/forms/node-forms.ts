import { html, type ComponentFragment } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import {
  diffuseReverb,
  pitchShift,
  clockDivider,
  drum,
  firmware,
  buffer,
  player,
  grains,
  scatter,
  waveform,
  crossfade,
  chooser,
  resonator,
  chance,
  rhythm,
  distribution,
  terrace,
  contour,
  keys,
  logic,
  macro,
  midi,
  gamepad,
  type NodeType,
  pan,
  quantiser,
  random,
  reverb,
  sampleHold,
  scope,
  selector,
  sequencer,
  steps,
  shaper,
  slew,
} from '@patchable/nodes';
import { BiquadFilterForm } from './biquad-filter-form.component.js';
import { ConstantSourceForm } from './constant-source-form.component.js';
import { DelayForm } from './delay-form.component.js';
import { EnvelopeForm } from './envelope-form.component.js';
import { GainForm } from './gain-form.component.js';
import { LimiterForm } from './limiter-form.component.js';
import { OscillatorForm } from './oscillator-form.component.js';
import { settingsForm } from './settings-form.component.js';
import { SupplyForm } from './supply-form.component.js';

const nothingMore = () => html``;

/** The values each node type has. A new type needs a form here, as the type asks. */
export const nodeForms: Readonly<Record<NodeType, (node: NodeModel) => ComponentFragment>> = {
  oscillator: OscillatorForm,
  noise: nothingMore,
  limiter: LimiterForm,
  biquadFilter: BiquadFilterForm,
  gain: GainForm,
  envelope: EnvelopeForm,
  sequencer: settingsForm(sequencer),
  constantSource: ConstantSourceForm,
  delay: DelayForm,
  channelMerger: nothingMore,
  destination: nothingMore,
  supply: SupplyForm,
  shaper: settingsForm(shaper),
  sampleHold: settingsForm(sampleHold),
  slew: settingsForm(slew),
  clockDivider: settingsForm(clockDivider),
  quantiser: settingsForm(quantiser),
  selector: settingsForm(selector),
  pan: settingsForm(pan),
  reverb: settingsForm(reverb),
  diffuseReverb: settingsForm(diffuseReverb),
  pitchShift: settingsForm(pitchShift),
  steps: settingsForm(steps),
  random: settingsForm(random),
  scope: settingsForm(scope),
  drum: settingsForm(drum),
  macro: settingsForm(macro),
  firmware: settingsForm(firmware),
  midi: settingsForm(midi),
  gamepad: settingsForm(gamepad),
  buffer: settingsForm(buffer),
  player: settingsForm(player),
  grains: settingsForm(grains),
  scatter: settingsForm(scatter),
  waveform: settingsForm(waveform),
  crossfade: settingsForm(crossfade),
  chooser: settingsForm(chooser),
  resonator: settingsForm(resonator),
  chance: settingsForm(chance),
  rhythm: settingsForm(rhythm),
  distribution: settingsForm(distribution),
  terrace: settingsForm(terrace),
  contour: settingsForm(contour),
  keys: settingsForm(keys),
  logic: settingsForm(logic),
};
