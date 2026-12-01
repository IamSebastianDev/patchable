import { basslinePatch } from './bassline.patch';
import { gardenPatch } from './garden.patch';
import { makingSoundPatch } from './making-sound.patch';
import { shapingSoundPatch } from './shaping-sound.patch';
import { utilitiesPatch } from './utilities.patch';
import { sequencingPatch } from './sequencing.patch';
import { clocksPatch } from './clocks.patch';
import { quantizingPatch } from './quantizing.patch';

/** The chapters share a utility module, while each patch adds a musical possibility. */
export const firstPatchExamples = {
  utilities: utilitiesPatch,
  'making-sound': makingSoundPatch,
  'shaping-sound': shapingSoundPatch,
  sequencing: sequencingPatch,
  clocks: clocksPatch,
  quantizing: quantizingPatch,
  bassline: basslinePatch,
  garden: gardenPatch,
};
