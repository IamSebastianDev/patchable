import type { WritableGrain } from '@grainular/grains';
import type { Control, PrintedKind } from '@patchable/spec';

type Kind = Control['kind'];
type SpecOf = { [K in Kind]: Extract<Control, { kind: K }> };

/**
 * A grain for every field of a spec, including the optional ones it leaves out.
 * `kind` stays a plain value: an object never changes what it is.
 */
type ModelOf<S> = { readonly kind: S extends { kind: infer K } ? K : never } & {
  readonly [
    K in Exclude<keyof Required<S>, 'kind' | 'normal' | 'behind' | 'readout'>
  ]: WritableGrain<S[K & keyof S]>;
};

/** A jack is normalled to another jack itself, not to that jack's id. */
type Normalled = { readonly normal: WritableGrain<ControlModel | undefined> };

export type JackModel = ModelOf<SpecOf['jack']> & Normalled;

/** An LED is behind printing itself, in the same way. */
type Backing = { readonly behind: WritableGrain<ControlModel | undefined> };

type LedModel = ModelOf<SpecOf['led']> & Backing;

/** A control wires can end on, which what is only printed is not. */
export type WiredModel = Exclude<ControlModel, { readonly kind: PrintedKind }>;

export type ControlModel =
  | { [K in Exclude<Kind, 'jack' | 'led'>]: ModelOf<SpecOf[K]> }[Exclude<Kind, 'jack' | 'led'>]
  | JackModel
  | LedModel;
