import { manifests } from '@patchable/nodes';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';

const registry: ManifestRegistry = manifests;

/** An LED is the one thing on a panel that costs power. */
const LED_DRAW = 5;

/** How many mA a module draws: its nodes and its LEDs. */
export const moduleDraw = ({ nodes, controls }: ModuleSpec) =>
  nodes.reduce((sum, { type }) => sum + (registry[type]?.draw ?? 0), 0) +
  controls.filter(({ kind }) => kind === 'led').length * LED_DRAW;
