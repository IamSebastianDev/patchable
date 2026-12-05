import { createPitchShift } from './pitch-shift/pitch-shift.factory.js';
import { createDiffuseReverb } from './diffuse-reverb/diffuse-reverb.factory.js';
import { createBiquadFilter } from './biquad-filter/biquad-filter.factory.js';
import { createChannelMerger } from './channel-merger/channel-merger.factory.js';
import { createConstantSource } from './constant-source/constant-source.factory.js';
import { createDelay } from './delay/delay.factory.js';
import { createDestination } from './destination/destination.factory.js';
import { createDrum } from './drum/drum.factory.js';
import { createEnvelope } from './envelope/envelope.factory.js';
import { createFirmware } from './firmware/firmware.factory.js';
import { createGain } from './gain/gain.factory.js';
import type { NodeFactory } from './instance/node-instance.factory.js';
import { createBuffer } from './buffer/buffer.factory.js';
import { createPlayer } from './player/player.factory.js';
import { createGrains } from './grains/grains.factory.js';
import { createScatter } from './scatter/scatter.factory.js';
import { createWaveform } from './waveform/waveform.factory.js';
import { createChooser } from './chooser/chooser.factory.js';
import { createResonator } from './resonator/resonator.factory.js';
import { createChance } from './chance/chance.factory.js';
import { createRhythm } from './rhythm/rhythm.factory.js';
import { createDistribution } from './distribution/distribution.factory.js';
import { createTerrace } from './terrace/terrace.factory.js';
import { createContour } from './contour/contour.factory.js';
import { createCrossfade } from './crossfade/crossfade.factory.js';
import { createKeys } from './keys/keys.factory.js';
import { createLimiter } from './limiter/limiter.factory.js';
import { createLogic } from './logic/logic.factory.js';
import { createMacro } from './macro/macro.factory.js';
import { createGamepad } from './gamepad/gamepad.factory.js';
import { createMidi } from './midi/midi.factory.js';
import { createNoise } from './noise/noise.factory.js';
import { createOscillator } from './oscillator/oscillator.factory.js';
import { createShaper } from './shaper/shaper.factory.js';
import { createSampleHold } from './sample-hold/sample-hold.factory.js';
import { createLfo } from './lfo/lfo.factory.js';
import { createSlew } from './slew/slew.factory.js';
import { createClockDivider } from './clock-divider/clock-divider.factory.js';
import { createQuantiser } from './quantiser/quantiser.factory.js';
import { createSelector } from './selector/selector.factory.js';
import { createPan } from './pan/pan.factory.js';
import { createReverb } from './reverb/reverb.factory.js';
import { createSteps } from './steps/steps.factory.js';
import { createRandom } from './random/random.factory.js';
import type { NodeType } from './registry.manifest.js';
import { createScope } from './scope/scope.factory.js';
import { createSequencer } from './sequencer/sequencer.factory.js';
import { createSupply } from './supply/supply.factory.js';

/** One factory per manifest. The type makes a missing one a compile error. */
export const factories: Readonly<Record<NodeType, NodeFactory>> = {
  pitchShift: createPitchShift,
  diffuseReverb: createDiffuseReverb,
  oscillator: createOscillator,
  noise: createNoise,
  limiter: createLimiter,
  biquadFilter: createBiquadFilter,
  gain: createGain,
  envelope: createEnvelope,
  sequencer: createSequencer,
  constantSource: createConstantSource,
  delay: createDelay,
  channelMerger: createChannelMerger,
  destination: createDestination,
  supply: createSupply,
  shaper: createShaper,
  sampleHold: createSampleHold,
  lfo: createLfo,
  slew: createSlew,
  clockDivider: createClockDivider,
  quantiser: createQuantiser,
  selector: createSelector,
  pan: createPan,
  reverb: createReverb,
  steps: createSteps,
  random: createRandom,
  scope: createScope,
  drum: createDrum,
  macro: createMacro,
  firmware: createFirmware,
  midi: createMidi,
  gamepad: createGamepad,
  keys: createKeys,
  buffer: createBuffer,
  player: createPlayer,
  grains: createGrains,
  scatter: createScatter,
  waveform: createWaveform,
  crossfade: createCrossfade,
  chooser: createChooser,
  resonator: createResonator,
  chance: createChance,
  rhythm: createRhythm,
  distribution: createDistribution,
  terrace: createTerrace,
  contour: createContour,
  logic: createLogic,
};
