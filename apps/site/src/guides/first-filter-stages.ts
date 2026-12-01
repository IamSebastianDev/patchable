import { readModule } from '@patchable/editor';
import type { ModuleSpec } from '@patchable/spec';
import { guideModules } from './guide-modules';

const finished = readModule(guideModules[0]!.text).spec!;

const only = (...kinds: readonly string[]) =>
  finished.controls.filter(({ kind }) => kinds.includes(kind));

const front = (changes: Partial<ModuleSpec>) => ({
  side: 'front' as const,
  spec: { ...finished, nodes: [], wires: [], ...changes },
});

const back = (changes: Partial<ModuleSpec>) => ({
  side: 'back' as const,
  spec: { ...finished, ...changes },
});

/**
 * The filter as it stands after each step of the guide, each taken from the
 * finished file. The wires come in the order the guide has them drawn.
 */
export const firstFilterStages = {
  blank: front({ label: 'NEW', controls: [] }),
  named: front({ controls: [] }),
  knobs: front({ controls: only('knob') }),
  jacks: front({ controls: only('knob', 'jack') }),
  panel: front({}),
  back: back({ nodes: [], wires: [] }),
  nodes: back({ wires: [] }),
  sound: back({ wires: finished.wires.slice(0, 2) }),
  controls: back({ wires: finished.wires.slice(0, 4) }),
  wired: back({}),
};

export type Stage = keyof typeof firstFilterStages;
