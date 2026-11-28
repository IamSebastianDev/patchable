import type { ModuleSpec } from '@patchable/spec';
import { envelope } from '../envelope/envelope.js';
import { limiter } from '../limiter/limiter.js';
import { supplies } from '../supply/supplies.js';
import { vca } from '../vca/vca.js';
import { blank2hp } from './blank-2hp.js';
import { mkFltr } from './mk-fltr.js';
import { mkLoud } from './mk-loud.js';
import { mkNoise } from './mk-noise.js';
import { mkPwr } from './mk-pwr.js';
import { mkSnd } from './mk-snd.js';
import { mkVlt } from './mk-vlt.js';

const [, medium, large] = supplies;

/** The library there is to build a rack from, sources first and power last. */
export const standardModules: readonly ModuleSpec[] = [
  mkSnd,
  mkNoise,
  mkFltr,
  envelope,
  mkVlt,
  vca,
  limiter,
  mkLoud,
  mkPwr,
  medium,
  large,
  blank2hp,
];
