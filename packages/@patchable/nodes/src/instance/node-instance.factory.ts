import type { Fault } from '@patchable/spec';
import type { InputBinding } from './input-binding.factory.js';

/** A created node, addressed by the port names of its manifest. */
export type NodeInstance = {
  readonly inputs: Readonly<Record<string, InputBinding>>;
  readonly outputs: Readonly<Record<string, AudioNode>>;
  /** For a node with something to show: the latest it has, if anything yet. */
  readonly view?: (port?: string) => unknown;
  /** For a node that offers a menu: takes what was picked on it. */
  readonly choose?: (item: string, value: string) => void;
  /** What it has picked for itself since last asked, if anything. */
  readonly chosen?: () => { readonly item: string; readonly value: string } | undefined;
  /** For a node that runs code: gives it other code, or its own again. */
  readonly rewrite?: (code: string | undefined) => void;
  /** For a node that wants to know: which of its inputs something is patched to. */
  readonly tellPatched?: (patched: Readonly<Record<string, boolean>>) => void;
  /** What is wrong with that code, if anything. */
  readonly fault?: () => Fault | undefined;
  /** For a node that is not at once complete: settles when it is. */
  readonly ready?: Promise<void>;
  /** Pitch in cents, for what has one: a failing supply pulls it out of tune. */
  readonly drift?: AudioParam;
  /** Stops and disconnects the node. Safe to call twice. */
  readonly dispose: () => void;
};

/** Starting values for `param`, `value` and `enum` inputs. */
export type Params = Readonly<Record<string, number | string>>;

/**
 * Params are expected to have passed the spec validator, which is the boundary;
 * factories do not check them a second time.
 */
export type NodeFactory = (
  context: BaseAudioContext,
  params?: Params,
  code?: string,
) => NodeInstance;
