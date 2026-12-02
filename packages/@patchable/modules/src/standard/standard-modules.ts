import { halos } from '../organic-ambiance/halos.js';
import type { ModuleSpec } from '@patchable/spec';
import { grundtonEnvelope } from '../grundton/grundton-envelope.js';
import { sequencer8x } from '../one-u/sequencer-8x.js';
import { iterRetis } from '../opus-machima/iter-retis.js';
import { cinisAcris } from '../opus-machima/cinis-acris.js';
import { wednesdayRedux } from '../wednesday-redux/wednesday-redux.js';
import { oneUMult } from '../one-u/one-u-mult.js';
import { oneUAtt } from '../one-u/one-u-att.js';
import { oneURnd } from '../one-u/one-u-rnd.js';
import { oneUSlew } from '../one-u/one-u-slew.js';
import { oneUOut } from '../one-u/one-u-out.js';
import { grundtonBlanks } from '../grundton/grundton-blanks.js';
import { grundtonAttenuverter } from '../grundton/grundton-attenuverter.js';
import { grundtonClock } from '../grundton/grundton-clock.js';
import { grundtonLogic } from '../grundton/grundton-logic.js';
import { grundtonComparator } from '../grundton/grundton-comparator.js';
import { grundtonBurst } from '../grundton/grundton-burst.js';
import { solAndNox } from '../sol-and-nox/sol-and-nox.js';
import { chimes } from './chimes.js';
import { pebbles } from './pebbles.js';
import { mists } from './mists.js';
import { knots } from './knots.js';
import { drizzle } from './drizzle.js';
import { ioCode } from '../io-systems/io-code.js';
import { ioMidi } from '../io-systems/io-midi.js';
import { grundtonDelay } from '../grundton/grundton-delay.js';
import { grundtonDrum } from '../grundton/grundton-drum.js';
import { grundtonFilter } from '../grundton/grundton-filter.js';
import { grundtonOut } from '../grundton/grundton-out.js';
import { weaves } from './weaves.js';
import { grundtonMixer } from '../grundton/grundton-mixer.js';
import { grundtonLfo } from '../grundton/grundton-lfo.js';
import { grundtonNoise } from '../grundton/grundton-noise.js';
import { grundtonPower } from '../grundton/grundton-power.js';
import { wakes } from './wakes.js';
import { grundtonSampler } from '../grundton/grundton-sampler.js';
import { grundtonScope } from '../grundton/grundton-scope.js';
import { grundtonSequencer } from '../grundton/grundton-sequencer.js';
import { grundtonOscillator } from '../grundton/grundton-oscillator.js';
import { swell } from '../organic-ambiance/swell.js';
import { split } from '../organic-ambiance/split.js';
import { march } from '../organic-ambiance/march.js';
import { grundtonReverb } from '../grundton/grundton-reverb.js';
import { grundtonAmp } from '../grundton/grundton-amp.js';
import { tnyMult } from '../tny/tny-mult.js';
import { tnySum } from '../tny/tny-sum.js';
import { tnyAtt } from '../tny/tny-att.js';
import { tnyFdr } from '../tny/tny-fdr.js';
import { tnyHold } from '../tny/tny-hold.js';
import { tnyQnt } from '../tny/tny-qnt.js';
import { tnySlew } from '../tny/tny-slew.js';
import { tnySwitch } from '../tny/tny-switch.js';
import { tnyRnd } from '../tny/tny-rnd.js';
import { baaah } from '../sheepy-tunes/baaah.js';
import { baaam } from '../sheepy-tunes/baaam.js';
import { baaamSnr } from '../sheepy-tunes/baaam-snr.js';
import { baaamTss } from '../sheepy-tunes/baaam-tss.js';

/** The library there is to build a rack from, sources first and power last. */
export const standardModules: readonly ModuleSpec[] = [
  ioMidi,
  grundtonOscillator,
  weaves,
  solAndNox,
  baaah,
  ioCode,
  grundtonSequencer,
  wednesdayRedux,
  sequencer8x,
  iterRetis,
  split,
  march,
  grundtonClock,
  grundtonBurst,
  grundtonLfo,
  swell,
  grundtonNoise,
  grundtonSampler,
  grundtonDrum,
  baaam,
  baaamSnr,
  baaamTss,
  grundtonFilter,
  wakes,
  grundtonEnvelope,
  grundtonAmp,
  grundtonMixer,
  grundtonAttenuverter,
  grundtonLogic,
  grundtonComparator,
  grundtonDelay,
  grundtonReverb,
  halos,
  cinisAcris,
  chimes,
  pebbles,
  mists,
  knots,
  drizzle,
  grundtonScope,
  grundtonOut,
  tnyMult,
  tnySum,
  tnyAtt,
  tnyFdr,
  tnyHold,
  tnyQnt,
  tnySlew,
  tnySwitch,
  tnyRnd,
  oneUMult,
  oneUAtt,
  oneURnd,
  oneUSlew,
  oneUOut,
  grundtonPower,
  ...grundtonBlanks,
];
