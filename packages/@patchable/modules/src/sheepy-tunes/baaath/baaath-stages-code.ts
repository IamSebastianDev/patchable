/** A second firmware part gives the envelope its four independent stage gates. */
export const baaathStagesCode = `// @in1 Stage
// @out1 Attack
// @out2 Decay
// @out3 Sustain
// @out4 Release

out[0] = inputs[0] === 1 ? 1 : 0;
out[1] = inputs[0] === 2 ? 1 : 0;
out[2] = inputs[0] === 3 ? 1 : 0;
out[3] = inputs[0] === 4 ? 1 : 0;
`;
