import * as v from 'valibot';
import { getManifest, resolveEndpoint } from './endpoint.js';
import type { InputPort, ManifestRegistry } from './manifest.js';
import { canConnect } from './ports.js';
import { type Control, type ModuleSpec, ModuleSpecSchema } from './schema.js';

export type IssueCode =
  | 'shape'
  | 'duplicate-id'
  | 'invalid-control'
  | 'unknown-node-type'
  | 'invalid-param'
  | 'unknown-endpoint'
  | 'wrong-direction'
  | 'incompatible-types'
  | 'incompatible-options'
  | 'duplicate-wire'
  | 'ambiguous-fan-in';

export interface Issue {
  readonly severity: 'error' | 'warning';
  readonly code: IssueCode;
  /** Dot path into the spec, e.g. `wires.3`. */
  readonly path: string;
  readonly message: string;
}

export type ValidationResult =
  | { readonly ok: true; readonly spec: ModuleSpec; readonly issues: readonly Issue[] }
  | { readonly ok: false; readonly issues: readonly Issue[] };

type Report = (code: IssueCode, path: string, message: string) => void;

/**
 * Checks the shape of a module spec, then its meaning against the given node
 * manifests. Never throws on bad input.
 */
export function validate(input: unknown, manifests: ManifestRegistry): ValidationResult {
  const parsed = v.safeParse(ModuleSpecSchema, input);
  if (!parsed.success) {
    return {
      ok: false,
      issues: parsed.issues.map((issue) => ({
        severity: 'error',
        code: 'shape',
        path: v.getDotPath(issue) ?? '',
        message: issue.message,
      })),
    };
  }

  const spec = parsed.output;
  const issues: Issue[] = [];
  const error: Report = (code, path, message) => {
    issues.push({ severity: 'error', code, path, message });
  };
  const warn: Report = (code, path, message) => {
    issues.push({ severity: 'warning', code, path, message });
  };

  checkUniqueIds(spec.controls, 'controls', error);
  checkUniqueIds(spec.nodes, 'nodes', error);
  spec.controls.forEach((control, i) => checkControl(control, `controls.${i}`, error));
  checkNodes(spec, manifests, error);
  checkWires(spec, manifests, error, warn);

  return issues.some((issue) => issue.severity === 'error')
    ? { ok: false, issues }
    : { ok: true, spec, issues };
}

function checkUniqueIds(items: readonly { id: string }[], list: string, error: Report): void {
  const seen = new Set<string>();
  items.forEach(({ id }, i) => {
    if (seen.has(id)) error('duplicate-id', `${list}.${i}.id`, `Id "${id}" is used twice.`);
    seen.add(id);
  });
}

function checkControl(control: Control, path: string, error: Report): void {
  const fail = (message: string) => error('invalid-control', path, `${control.id}: ${message}`);

  if (control.kind === 'knob' || control.kind === 'slider') {
    const { min, max, curve, default: initial } = control;
    if (min >= max) fail('min must be below max.');
    else if (initial < min || initial > max) fail('default must lie between min and max.');
    if (curve === 'exp' && min <= 0) fail('an exp curve needs min above zero.');
  } else if (control.kind === 'switch') {
    const { options, labels, default: initial } = control;
    if (new Set(options).size !== options.length) fail('options must be unique.');
    if (labels && labels.length !== options.length) fail('labels must match options one to one.');
    if (initial !== undefined && !options.includes(initial)) fail('default is not an option.');
  }
}

function checkNodes(spec: ModuleSpec, manifests: ManifestRegistry, error: Report): void {
  spec.nodes.forEach((node, i) => {
    const manifest = getManifest(manifests, node.type);
    if (!manifest) {
      error('unknown-node-type', `nodes.${i}.type`, `Unknown node type "${node.type}".`);
      return;
    }
    for (const [name, value] of Object.entries(node.params ?? {})) {
      const port = Object.hasOwn(manifest.inputs, name) ? manifest.inputs[name] : undefined;
      const problem = paramProblem(port, value);
      if (problem) error('invalid-param', `nodes.${i}.params.${name}`, `${name}: ${problem}`);
    }
  });
}

function paramProblem(port: InputPort | undefined, value: number | string): string | undefined {
  if (!port) return 'the node has no such input.';
  if (port.type === 'sig') return 'a signal input takes no starting value.';
  if (port.type === 'enum') {
    return typeof value === 'string' && port.options.includes(value)
      ? undefined
      : `expected one of ${port.options.join(', ')}.`;
  }
  if (typeof value !== 'number') return 'expected a number.';
  if (port.min !== undefined && value < port.min) return `below the minimum of ${port.min}.`;
  if (port.max !== undefined && value > port.max) return `above the maximum of ${port.max}.`;
  return undefined;
}

function checkWires(
  spec: ModuleSpec,
  manifests: ManifestRegistry,
  error: Report,
  warn: Report,
): void {
  const seen = new Set<string>();
  const driven = new Set<string>();

  spec.wires.forEach(([from, to], i) => {
    const path = `wires.${i}`;
    const name = `${from} → ${to}`;

    if (seen.has(name)) {
      error('duplicate-wire', path, `${name} appears twice.`);
      return;
    }
    seen.add(name);

    const source = resolveEndpoint(spec, from, manifests);
    const target = resolveEndpoint(spec, to, manifests);
    if (!source) error('unknown-endpoint', path, `${name}: "${from}" does not exist.`);
    if (!target) error('unknown-endpoint', path, `${name}: "${to}" does not exist.`);
    if (!source || !target) return;

    if (source.role !== 'source' || target.role !== 'target') {
      error('wrong-direction', path, `${name}: wires run from a source to a target.`);
    } else if (!canConnect(source.type, target.type)) {
      error('incompatible-types', path, `${name}: ${source.type} cannot drive ${target.type}.`);
    } else if (source.type === 'enum') {
      const missing = missingOptions(spec, from, to, manifests);
      if (missing.length > 0) {
        error('incompatible-options', path, `${name}: target lacks ${missing.join(', ')}.`);
      }
    }

    // Signals sum; set values do not, so the last write wins.
    if (source.type === 'value' || source.type === 'enum') {
      if (driven.has(to)) {
        warn('ambiguous-fan-in', path, `${to} is set by several controls; the last change wins.`);
      }
      driven.add(to);
    }
  });
}

/** Switch options that the enum input it drives would not understand. */
function missingOptions(
  spec: ModuleSpec,
  from: string,
  to: string,
  manifests: ManifestRegistry,
): string[] {
  const control = spec.controls.find((c) => c.id === from);
  const [nodeId, portName = ''] = to.split('.', 2);
  const node = spec.nodes.find((n) => n.id === nodeId);
  const port = node && getManifest(manifests, node.type)?.inputs[portName];
  if (control?.kind !== 'switch' || port?.type !== 'enum') return [];
  return control.options.filter((option) => !port.options.includes(option));
}
