import type { ModuleSpec } from '@patchable/spec';
import { grundtonAmp } from './grundton/amp/grundton-amp.js';
import { grundtonAttenuverter } from './grundton/attenuverter/grundton-attenuverter.js';
import { grundtonBlanks } from './grundton/blanks/grundton-blanks.js';
import { grundtonBurst } from './grundton/burst/grundton-burst.js';
import { grundtonClock } from './grundton/clock/grundton-clock.js';
import { grundtonComparator } from './grundton/comparator/grundton-comparator.js';
import { grundtonDelay } from './grundton/delay/grundton-delay.js';
import { grundtonDrum } from './grundton/drum/grundton-drum.js';
import { grundtonEnvelope } from './grundton/envelope/grundton-envelope.js';
import { grundtonFilter } from './grundton/filter/grundton-filter.js';
import { grundtonLfo } from './grundton/lfo/grundton-lfo.js';
import { grundtonLogic } from './grundton/logic/grundton-logic.js';
import { grundtonMixer } from './grundton/mixer/grundton-mixer.js';
import { grundtonNoise } from './grundton/noise/grundton-noise.js';
import { grundtonOscillator } from './grundton/oscillator/grundton-oscillator.js';
import { grundtonOut } from './grundton/out/grundton-out.js';
import { grundtonPower } from './grundton/power/grundton-power.js';
import { grundtonReverb } from './grundton/reverb/grundton-reverb.js';
import { grundtonSampler } from './grundton/sampler/grundton-sampler.js';
import { grundtonScope } from './grundton/scope/grundton-scope.js';
import { grundtonSequencer } from './grundton/sequencer/grundton-sequencer.js';
import { ioCode } from './io-systems/code/io-code.js';
import { ioMidi } from './io-systems/midi/io-midi.js';
import { enso } from './kirie/enso/enso.js';
import { kodama } from './kirie/kodama/kodama.js';
import { matsu } from './kirie/matsu/matsu.js';
import { nami } from './kirie/nami/nami.js';
import { take } from './kirie/take/take.js';
import { tsuki } from './kirie/tsuki/tsuki.js';
import { tsuru } from './kirie/tsuru/tsuru.js';
import { chimes } from './nada-instruments/chimes/chimes.js';
import { dewdrops } from './nada-instruments/dewdrops/dewdrops.js';
import { drizzle } from './nada-instruments/drizzle/drizzle.js';
import { knots } from './nada-instruments/knots/knots.js';
import { mists } from './nada-instruments/mists/mists.js';
import { pebbles } from './nada-instruments/pebbles/pebbles.js';
import { sliph } from './nada-instruments/sliph/sliph.js';
import { wakes } from './nada-instruments/wakes/wakes.js';
import { weaves } from './nada-instruments/weaves/weaves.js';
import { oneUAtt } from './one-u/att/one-u-att.js';
import { oneUMult } from './one-u/mult/one-u-mult.js';
import { oneUOut } from './one-u/out/one-u-out.js';
import { oneURnd } from './one-u/rnd/one-u-rnd.js';
import { sequencer8x } from './one-u/sequencer-8x/sequencer-8x.js';
import { oneUSlew } from './one-u/slew/one-u-slew.js';
import { cinisAcris } from './opus-machima/cinis-acris/cinis-acris.js';
import { iterRetis } from './opus-machima/iter-retis/iter-retis.js';
import { blank2Hp } from './organic-ambiance/blank-2hp/blank-2hp.js';
import { halos } from './organic-ambiance/halos/halos.js';
import { march } from './organic-ambiance/march/march.js';
import { split } from './organic-ambiance/split/split.js';
import { sway } from './organic-ambiance/sway/sway.js';
import { swell } from './organic-ambiance/swell/swell.js';
import { mixrX2 } from './rocket-to-the-moon/mixr-x-2/mixr-x-2.js';
import { wednesdayRedux } from './rocket-to-the-moon/wednesday-redux/wednesday-redux.js';
import { baaah } from './sheepy-tunes/baaah/baaah.js';
import { baaath } from './sheepy-tunes/baaath/baaath.js';
import { baaamSnr } from './sheepy-tunes/baaam-snr/baaam-snr.js';
import { baaamTss } from './sheepy-tunes/baaam-tss/baaam-tss.js';
import { baaam } from './sheepy-tunes/baaam/baaam.js';
import { solAndNox } from './solstice/sol-and-nox/sol-and-nox.js';
import { tnyAtt } from './tny/att/tny-att.js';
import { tnyFdr } from './tny/fdr/tny-fdr.js';
import { tnyHold } from './tny/hold/tny-hold.js';
import { tnyMult } from './tny/mult/tny-mult.js';
import { tnyQnt } from './tny/qnt/tny-qnt.js';
import { tnyRnd } from './tny/rnd/tny-rnd.js';
import { tnySlew } from './tny/slew/tny-slew.js';
import { tnySum } from './tny/sum/tny-sum.js';
import { tnySwitch } from './tny/switch/tny-switch.js';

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
  matsu,
  grundtonBurst,
  grundtonLfo,
  swell,
  sway,
  nami,
  take,
  tsuki,
  tsuru,
  grundtonNoise,
  grundtonSampler,
  grundtonDrum,
  baaam,
  baaamSnr,
  baaamTss,
  grundtonFilter,
  wakes,
  sliph,
  enso,
  kodama,
  grundtonEnvelope,
  baaath,
  grundtonAmp,
  grundtonMixer,
  mixrX2,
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
  dewdrops,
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
  blank2Hp,
  ...grundtonBlanks,
];
