import { html, type ComponentFragment } from '@grainular/nord';
import type { NodeType } from '@patchable/nodes';
import { BiquadFilterForm } from './biquad-filter-form.component.js';
import { ConstantSourceForm } from './constant-source-form.component.js';
import { DelayForm } from './delay-form.component.js';
import { GainForm } from './gain-form.component.js';
import type { NodeFormProps } from './node-form-props.js';
import { OscillatorForm } from './oscillator-form.component.js';

const nothingMore = () => html``;

/** The values each node type has. A new type needs a form here, as the type asks. */
export const nodeForms: Readonly<Record<NodeType, (props: NodeFormProps) => ComponentFragment>> = {
  oscillator: OscillatorForm,
  biquadFilter: BiquadFilterForm,
  gain: GainForm,
  constantSource: ConstantSourceForm,
  delay: DelayForm,
  channelMerger: nothingMore,
  destination: nothingMore,
};
