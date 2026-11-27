import { biquadFilter, MAX_DELAY_SECONDS, oscillator } from '../manifests/index.js';
import { enumeration, type NodeFactory, param, sig, wrap } from './instance.js';

export const createOscillator: NodeFactory = (context, params) => {
  const node = context.createOscillator();
  return wrap(
    node,
    {
      frequency: param(node.frequency),
      detune: param(node.detune),
      type: enumeration(oscillator.inputs.type.options, (value) => {
        node.type = value;
      }),
    },
    params,
  );
};

export const createBiquadFilter: NodeFactory = (context, params) => {
  const node = context.createBiquadFilter();
  return wrap(
    node,
    {
      in: sig(node),
      frequency: param(node.frequency),
      detune: param(node.detune),
      Q: param(node.Q),
      gain: param(node.gain),
      type: enumeration(biquadFilter.inputs.type.options, (value) => {
        node.type = value;
      }),
    },
    params,
  );
};

export const createGain: NodeFactory = (context, params) => {
  const node = context.createGain();
  return wrap(node, { in: sig(node), gain: param(node.gain) }, params);
};

export const createConstantSource: NodeFactory = (context, params) => {
  const node = context.createConstantSource();
  return wrap(node, { offset: param(node.offset) }, params);
};

export const createDelay: NodeFactory = (context, params) => {
  const node = context.createDelay(MAX_DELAY_SECONDS);
  return wrap(node, { in: sig(node), delayTime: param(node.delayTime) }, params);
};
