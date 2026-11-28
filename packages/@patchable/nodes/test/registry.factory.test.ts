import type { NodeManifest } from '@patchable/spec';
import { describe, expect, test } from 'vitest';
import { factories } from '../src/registry.factory.js';
import { manifests } from '../src/registry.manifest.js';
import { offline } from './fixtures/offline.js';

// Manifests are written by hand, so these hold them against the real browser.
const types = Object.values(manifests).map(({ type }) => type);

describe.each(types)('%s', (type) => {
  const { inputs: ports, outputs }: NodeManifest = manifests[type];

  // A signal and a recording are only ever wired.
  const settable = Object.entries(ports).filter(
    ([, port]) => port.type !== 'sig' && port.type !== 'sound',
  );
  const connectable = Object.entries(ports).filter(([, port]) => port.type !== 'enum');

  test('exposes exactly the ports of its manifest', () => {
    const instance = factories[type](offline());

    expect(Object.keys(instance.inputs)).toEqual(Object.keys(ports));
    expect(Object.keys(instance.outputs)).toEqual(Object.keys(outputs));
  });

  test('binds each input according to its port type', () => {
    const { inputs } = factories[type](offline());
    const names = (member: 'set' | 'connect') =>
      Object.keys(inputs).filter((name) => inputs[name]?.[member]);

    expect(names('set')).toEqual(settable.map(([name]) => name));
    expect(names('connect')).toEqual(connectable.map(([name]) => name));
  });

  test('accepts every default and enum option of its manifest', () => {
    const { inputs } = factories[type](offline());
    const values = settable.flatMap<{ name: string; value: number | string }>(([name, port]) => {
      if (port.type === 'enum') return port.options.map((option) => ({ name, value: option }));

      return port.type === 'sig' || port.type === 'sound'
        ? []
        : [{ name, value: port.default ?? 0 }];
    });

    expect(() => values.forEach(({ name, value }) => inputs[name]?.set?.(value))).not.toThrow();
  });

  test('can be disposed twice', () => {
    const { dispose } = factories[type](offline());
    dispose();

    expect(dispose).not.toThrow();
  });
});
