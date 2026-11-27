import { combined, derived, grain, type Grain } from '@grainular/grains';
import type { MeterReading } from '../meter/meter-reading.js';
import type { PowerState } from '../rack/power-state.js';

/** A meter on a signal: just how strong that is. */
export const signalMeter = (level: Grain<number>): MeterReading => ({
  level,
  text: grain(''),
  state: grain('ok'),
});

type Load = Pick<PowerState, 'load' | 'tripped'> & { readonly capacity: number };

/** A meter on a supply's load: how much of its capacity is drawn. */
export const loadMeter = ({ load, tripped, capacity }: Load): MeterReading => ({
  level: derived(load, (drawn) => drawn / capacity),
  text: derived(combined([load, tripped]), ([drawn, cut]) =>
    cut ? 'tripped' : `${drawn}/${capacity}`,
  ),
  state: derived(combined([load, tripped]), ([drawn, cut]) => {
    if (cut) return 'tripped';
    return drawn > capacity ? 'over' : 'ok';
  }),
});
