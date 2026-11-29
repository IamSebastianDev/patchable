import { manifests } from '@patchable/nodes';
import type { ManifestRegistry, ModuleSpec } from '@patchable/spec';

const registry: ManifestRegistry = manifests;

/** What a module draws for being on at all, and the most its hungriest part adds. */
const ON = 5;
const MOST = 40;
/** What each further part, and each LED, adds. */
const FURTHER = 1;
const LED_DRAW = 1;

/**
 * How many mA a module draws. It is as though it had one chip to do its work: the
 * hungriest of its nodes is paid for once, and each other one only a little, so
 * that a module wired from many parts is not paid for many times over. A supply
 * feeds the rest and draws nothing for being one.
 */
export const moduleDraw = ({ nodes, controls }: ModuleSpec) => {
  const parts = nodes
    .filter(({ type }) => type !== 'supply')
    .map(({ type }) => Math.min(MOST, registry[type]?.draw ?? 0));
  const lamps = controls.filter(({ kind }) => kind === 'led').length * LED_DRAW;
  if (parts.length === 0) return lamps;

  return ON + Math.max(...parts) + (parts.length - 1) * FURTHER + lamps;
};
