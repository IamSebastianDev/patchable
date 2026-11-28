import type { ProbeReading } from '@patchable/spec';

const hertzText = (hertz: number) =>
  hertz < 1000 ? `${Math.round(hertz)} Hz` : `${(hertz / 1000).toFixed(2)} kHz`;

/** A number to go with the trace, and how tall the screen is when that is not 1. */
export const probeText = (reading: ProbeReading) => {
  const said =
    reading.kind === 'level'
      ? [reading.value.toFixed(2)]
      : [reading.hertz && hertzText(reading.hertz), `±${reading.peak.toFixed(2)}`];
  const scale = reading.reach > 1 && `screen ±${reading.reach}`;

  return [...said, scale].filter(Boolean).join(' · ');
};
