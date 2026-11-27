import { controlEndpoint, type Endpoint } from '@patchable/spec';
import type { EndModel } from '../model/module-model.js';

/** Whether wires start or end here, and what they carry. */
export const endRole = (end: EndModel): Endpoint => {
  if ('node' in end) return end;

  return controlEndpoint({ kind: end.kind, dir: end.kind === 'jack' ? end.dir() : undefined });
};
