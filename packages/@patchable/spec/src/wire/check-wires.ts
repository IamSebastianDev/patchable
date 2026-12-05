import type { ModuleSpec } from '../module/module-schema.js';
import type { ManifestRegistry } from '../node/node-manifest.js';
import { canConnect } from '../port/can-connect.js';
import { error } from '../validation/error.js';
import { warning } from '../validation/warning.js';
import { createEndpointResolver } from './create-endpoint-resolver.js';
import type { Endpoint } from './endpoint.js';
import { missingOptions } from './missing-options.js';
import type { Wire } from './wire-schema.js';

const describe = ([from, to]: Wire) => `${from} → ${to}`;

/** Signals sum when several arrive. Set values do not: the last write wins. */
const setsValue = (source: Endpoint | undefined) =>
  source?.type === 'value' || source?.type === 'enum';

export const checkWires = (manifests: ManifestRegistry) => (spec: ModuleSpec) => {
  const resolve = createEndpointResolver({ spec, manifests });
  const unknownOptions = missingOptions({ spec, manifests });
  const names = spec.wires.map(describe);

  // Reports only the first thing wrong with a connection, as later checks
  // assume the earlier ones passed.
  const connectionIssues = (wire: Wire, path: string) => {
    const [from, to] = wire;
    const name = describe(wire);
    const source = resolve(from);
    const target = resolve(to);
    // A lamp can monitor an output's final signal, including its normalled sum.
    const monitoring =
      spec.controls.some(
        (control) => control.id === from && control.kind === 'jack' && control.dir === 'out',
      ) &&
      spec.controls.some(
        (control) => control.id === to && (control.kind === 'led' || control.kind === 'meter'),
      );

    if (!source || !target) {
      return [
        { end: from, found: source },
        { end: to, found: target },
      ]
        .filter(({ found }) => !found)
        .map(({ end }) => error('unknown-endpoint', path, `${name}: "${end}" does not exist.`));
    }

    if ((source.role !== 'source' && !monitoring) || target.role !== 'target') {
      return [error('wrong-direction', path, `${name}: wires run from a source to a target.`)];
    }

    if (!canConnect(source.type, target.type, target.cv)) {
      const message = `${name}: ${source.type} cannot drive ${target.type}.`;
      return [error('incompatible-types', path, message)];
    }

    const missing = unknownOptions(wire);

    return missing.length
      ? [error('incompatible-options', path, `${name}: target lacks ${missing.join(', ')}.`)]
      : [];
  };

  // Legal, but probably not what the author meant, hence only a warning.
  const fanInIssues = (wire: Wire, index: number) => {
    const [from, to] = wire;
    const contested =
      setsValue(resolve(from)) &&
      spec.wires.slice(0, index).some(([other, end]) => end === to && setsValue(resolve(other)));

    return contested
      ? [
          warning(
            'ambiguous-fan-in',
            `wires.${index}`,
            `${to} is set by several controls; the last change wins.`,
          ),
        ]
      : [];
  };

  return spec.wires.flatMap((wire, index) => {
    const path = `wires.${index}`;

    // A repeated wire is reported once, without repeating its other problems.
    if (names.indexOf(describe(wire)) < index) {
      return [error('duplicate-wire', path, `${describe(wire)} appears twice.`)];
    }

    return [...connectionIssues(wire, path), ...fanInIssues(wire, index)];
  });
};
