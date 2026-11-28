import { createBench, moduleDraw, openLiveAudio } from '@patchable/rack';
import { midi } from './midi.js';
import { rack } from './rack.js';
import { samples } from './samples.js';

/** The workshop's test bench. While it runs, the rack keeps quiet so only it is heard. */
export const bench = {
  ...createBench({ openAudio: openLiveAudio, volume: rack.volume, midi, samples }),
  draw: moduleDraw,
};

bench.running.subscribe(rack.mute);
