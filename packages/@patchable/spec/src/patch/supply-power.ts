/** How one supply stands. */
export type SupplyPower = {
  readonly powered: boolean;
  readonly tripped: boolean;
  /** What it and the modules it feeds draw, in mA. */
  readonly load: number;
  /** How badly it browns out, from 0 to 1. */
  readonly brownout: number;
};
