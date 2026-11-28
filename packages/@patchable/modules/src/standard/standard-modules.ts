import type { ModuleSpec } from '@patchable/spec';
import { envelope } from '../envelope/envelope.js';
import { limiter } from '../limiter/limiter.js';
import { sequencer } from '../sequencer/sequencer.js';
import { wednesday } from '../wednesday/wednesday.js';
import { blank2hp } from './blank-2hp.js';
import { mkAtt } from './mk-att.js';
import { mkDelay } from './mk-delay.js';
import { mkFltr } from './mk-fltr.js';
import { mkLfo } from './mk-lfo.js';
import { mkLoud } from './mk-loud.js';
import { mkMix } from './mk-mix.js';
import { mkNoise } from './mk-noise.js';
import { mkPwr } from './mk-pwr.js';
import { mkRnd } from './mk-rnd.js';
import { mkSnd } from './mk-snd.js';
import { mkVerb } from './mk-verb.js';
import { mkVlt } from './mk-vlt.js';

/** The library there is to build a rack from, sources first and power last. */
export const standardModules: readonly ModuleSpec[] = [
  mkSnd,
  sequencer,
  wednesday,
  mkLfo,
  mkRnd,
  mkNoise,
  mkFltr,
  envelope,
  mkVlt,
  mkMix,
  mkAtt,
  mkDelay,
  mkVerb,
  limiter,
  mkLoud,
  mkPwr,
  blank2hp,
];
