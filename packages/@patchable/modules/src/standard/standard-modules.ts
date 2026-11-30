import type { ModuleSpec } from '@patchable/spec';
import { grundtonEnvelope } from '../grundton/grundton-envelope.js';
import { limiter } from '../limiter/limiter.js';
import { sequencer } from '../sequencer/sequencer.js';
import { sequoiaMini } from '../sequencer/sequoia-mini.js';
import { wednesday } from '../wednesday/wednesday.js';
import { mult1u } from '../utility/mult-1u.js';
import { att1u } from '../utility/att-1u.js';
import { rnd1u } from '../utility/rnd-1u.js';
import { slew1u } from '../utility/slew-1u.js';
import { out1u } from '../utility/out-1u.js';
import { grundtonBlanks } from '../grundton/grundton-blanks.js';
import { grundtonAttenuverter } from '../grundton/grundton-attenuverter.js';
import { grundtonClock } from '../grundton/grundton-clock.js';
import { chimes } from './chimes.js';
import { pebbles } from './pebbles.js';
import { mists } from './mists.js';
import { knots } from './knots.js';
import { drizzle } from './drizzle.js';
import { mkCode } from './mk-code.js';
import { grundtonDelay } from '../grundton/grundton-delay.js';
import { mkDrum } from './mk-drum.js';
import { grundtonFilter } from '../grundton/grundton-filter.js';
import { mkKeys } from './mk-keys.js';
import { grundtonOut } from '../grundton/grundton-out.js';
import { mkMidi } from './mk-midi.js';
import { weaves } from './weaves.js';
import { grundtonMixer } from '../grundton/grundton-mixer.js';
import { grundtonLfo } from '../grundton/grundton-lfo.js';
import { grundtonNoise } from '../grundton/grundton-noise.js';
import { grundtonPower } from '../grundton/grundton-power.js';
import { wakes } from './wakes.js';
import { mkSample } from './mk-sample.js';
import { mkScope } from './mk-scope.js';
import { grundtonSequencer } from '../grundton/grundton-sequencer.js';
import { grundtonOscillator } from '../grundton/grundton-oscillator.js';
import { mkSwell } from './mk-swell.js';
import { mkTape } from './mk-tape.js';
import { grundtonReverb } from '../grundton/grundton-reverb.js';
import { grundtonAmp } from '../grundton/grundton-amp.js';
import { tnyMult } from '../tny/tny-mult.js';
import { tnySum } from '../tny/tny-sum.js';
import { tnyAtt } from '../tny/tny-att.js';
import { tnyHold } from '../tny/tny-hold.js';
import { tnyQnt } from '../tny/tny-qnt.js';
import { tnySlew } from '../tny/tny-slew.js';
import { tnySwitch } from '../tny/tny-switch.js';
import { tnyRnd } from '../tny/tny-rnd.js';

/** The library there is to build a rack from, sources first and power last. */
export const standardModules: readonly ModuleSpec[] = [
  mkMidi,
  mkKeys,
  grundtonOscillator,
  weaves,
  mkCode,
  grundtonSequencer,
  sequencer,
  sequoiaMini,
  wednesday,
  grundtonClock,
  grundtonLfo,
  mkSwell,
  grundtonNoise,
  mkSample,
  mkDrum,
  grundtonFilter,
  wakes,
  grundtonEnvelope,
  grundtonAmp,
  grundtonMixer,
  grundtonAttenuverter,
  grundtonDelay,
  mkTape,
  grundtonReverb,
  chimes,
  pebbles,
  mists,
  knots,
  drizzle,
  limiter,
  mkScope,
  grundtonOut,
  tnyMult,
  tnySum,
  tnyAtt,
  tnyHold,
  tnyQnt,
  tnySlew,
  tnySwitch,
  tnyRnd,
  mult1u,
  att1u,
  rnd1u,
  slew1u,
  out1u,
  grundtonPower,
  ...grundtonBlanks,
];
