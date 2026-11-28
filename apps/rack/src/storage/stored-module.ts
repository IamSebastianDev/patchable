import { manifests } from '@patchable/nodes';
import { createValidator, type ModuleSpec, upgradeSpec } from '@patchable/spec';

/** A module as the library keeps it. */
export type StoredModule = {
  readonly id: string;
  /** The shape of this record, for when it has to change. */
  readonly version: 1;
  readonly updatedAt: number;
  readonly spec: ModuleSpec;
};

const validate = createValidator(manifests);

/**
 * The boundary for what comes out of the database. A record that no longer fits
 * is left where it is, and not offered.
 */
export const readStored = (record: unknown): StoredModule[] => {
  if (typeof record !== 'object' || !record || !('id' in record) || !('spec' in record)) return [];

  const { id, spec } = record;
  const result = validate(upgradeSpec(spec));
  if (typeof id !== 'string' || !result.ok) return [];

  const updatedAt = 'updatedAt' in record ? Number(record.updatedAt) : 0;

  return [{ id, version: 1, updatedAt, spec: result.spec }];
};
