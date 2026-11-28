import { createBench, moduleDraw, openLiveAudio } from '@patchable/rack';
import { rack } from './rack.js';

/** The workshop's test bench. While it runs, the rack keeps quiet so only it is heard. */
export const bench = {
  ...createBench({ openAudio: openLiveAudio, volume: rack.volume }),
  draw: moduleDraw,
};

bench.running.subscribe(rack.mute);
