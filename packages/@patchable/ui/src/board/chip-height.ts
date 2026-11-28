import type { NodeModel } from '@patchable/editor';
import { chipPlaces } from './chip-places.js';

export const chipHeight = (node: NodeModel) => chipPlaces(node).height;
