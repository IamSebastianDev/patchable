import { pitchShift } from './pitch-shift/pitch-shift.manifest.js';
import { diffuseReverb } from './diffuse-reverb/diffuse-reverb.manifest.js';
import type { ManifestRegistry } from '@patchable/spec';
import { biquadFilter } from './biquad-filter/biquad-filter.manifest.js';
import { channelMerger } from './channel-merger/channel-merger.manifest.js';
import { constantSource } from './constant-source/constant-source.manifest.js';
import { delay } from './delay/delay.manifest.js';
import { destination } from './destination/destination.manifest.js';
import { drum } from './drum/drum.manifest.js';
import { envelope } from './envelope/envelope.manifest.js';
import { gain } from './gain/gain.manifest.js';
import { limiter } from './limiter/limiter.manifest.js';
import { logic } from './logic/logic.manifest.js';
import { macro } from './macro/macro.manifest.js';
import { firmware } from './firmware/firmware.manifest.js';
import { keys } from './keys/keys.manifest.js';
import { gamepad } from './gamepad/gamepad.manifest.js';
import { midi } from './midi/midi.manifest.js';
import { buffer } from './buffer/buffer.manifest.js';
import { player } from './player/player.manifest.js';
import { grains } from './grains/grains.manifest.js';
import { scatter } from './scatter/scatter.manifest.js';
import { waveform } from './waveform/waveform.manifest.js';
import { crossfade } from './crossfade/crossfade.manifest.js';
import { chooser } from './chooser/chooser.manifest.js';
import { resonator } from './resonator/resonator.manifest.js';
import { chance } from './chance/chance.manifest.js';
import { rhythm } from './rhythm/rhythm.manifest.js';
import { distribution } from './distribution/distribution.manifest.js';
import { terrace } from './terrace/terrace.manifest.js';
import { contour } from './contour/contour.manifest.js';
import { noise } from './noise/noise.manifest.js';
import { oscillator } from './oscillator/oscillator.manifest.js';
import { scope } from './scope/scope.manifest.js';
import { sequencer } from './sequencer/sequencer.manifest.js';
import { supply } from './supply/supply.manifest.js';

import { shaper } from './shaper/shaper.manifest.js';

import { sampleHold } from './sample-hold/sample-hold.manifest.js';

import { lfo } from './lfo/lfo.manifest.js';
import { slew } from './slew/slew.manifest.js';

import { clockDivider } from './clock-divider/clock-divider.manifest.js';

import { quantiser } from './quantiser/quantiser.manifest.js';

import { selector } from './selector/selector.manifest.js';

import { pan } from './pan/pan.manifest.js';

import { reverb } from './reverb/reverb.manifest.js';

import { steps } from './steps/steps.manifest.js';

import { random } from './random/random.manifest.js';

/** Every node type this package implements, keyed by type. */
export const manifests = {
  pitchShift,
  diffuseReverb,
  oscillator,
  noise,
  limiter,
  biquadFilter,
  gain,
  envelope,
  sequencer,
  constantSource,
  delay,
  channelMerger,
  destination,
  supply,
  shaper,
  sampleHold,
  lfo,
  slew,
  clockDivider,
  quantiser,
  selector,
  pan,
  reverb,
  steps,
  random,
  scope,
  drum,
  macro,
  firmware,
  midi,
  gamepad,
  keys,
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
  logic,
} as const satisfies ManifestRegistry;

export type NodeType = keyof typeof manifests;
