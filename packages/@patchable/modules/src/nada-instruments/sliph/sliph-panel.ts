import type { ModuleSpec } from '@patchable/spec';

const label = (id: string, text: string, x: number, y: number, size = 8) =>
  ({ id, kind: 'label', text, x, y, size }) as const;

/** Two slipping ribbons give the paired filters their own Nada face. */
export const sliphPanel: ModuleSpec['controls'] = [
  { id: 'rule', kind: 'line', dotted: true, x: 1.5, y: 20, d: 'M 0 0 L 267 0', width: 1.4 },
  { id: 'mark', kind: 'decal', shape: 'paisley', x: 64, y: 10, size: 12, turn: -12 },
  { ...label('title', 'sliph', 99, 10, 15), style: 'deco' },
  { ...label('kind', 'dual morphing filter', 185, 12, 9), style: 'deco' },
  { ...label('maker', 'Nada Instruments', 135, 372, 9), style: 'deco' },
  {
    id: 'outputs',
    kind: 'decal',
    shape: 'square',
    x: 135,
    y: 329,
    size: 104,
    height: 55,
    rounding: 7,
    color: 'coal',
  },
  ...[1, 2].flatMap((side): ModuleSpec['controls'] => {
    const left = side === 1;
    const outer = left ? 28 : 242;
    const inner = left ? 99 : 171;
    const cv = left ? 64 : 206;
    const frequency = left ? 82 : 188;

    return [
      label(`drive_name${side}`, 'drive', outer, 91),
      label(`resonance_name${side}`, 'resonance', inner, 85),
      label(`character_soft${side}`, 'soft', outer - 14, 139, 7),
      label(`character_fold${side}`, 'fold', outer + 14, 139, 7),
      label(`frequency_name${side}`, 'frequency', frequency, 167),
      label(`mode_name${side}`, 'mode', outer, 207),
      label(`mode_low${side}`, 'lp', outer - 20, 158, 7),
      label(`mode_band${side}`, 'bp', outer, 149, 7),
      label(`mode_high${side}`, 'hp', outer + 20, 158, 7),
      label(`channel${side}`, String(side), cv, 94, 10),
      label(`frequency_amount_name${side}`, '−  |  +', cv, 222, 7),
      label(`resonance_amount_name${side}`, '−  |  +', inner, 222, 7),
      label(`drive_cv_name${side}`, 'drive', outer, 266),
      label(`frequency_cv_name${side}`, 'freq', cv, 266),
      label(`resonance_cv_name${side}`, 'res', inner, 266),
      label(`voct_name${side}`, 'v/oct', cv, 308),
      label(`in_name${side}`, 'in', outer, 308),
      { ...label(`out_name${side}`, String(side), inner, 309), color: 'chalk' },
      {
        id: `ribbon${side}`,
        kind: 'line',
        dotted: true,
        x: frequency,
        y: 190,
        width: 1,
        d: 'M -18 -8 C -9 -20 9 4 18 -8 M -18 4 C -9 -8 9 16 18 4',
      },
      {
        id: `mode_link${side}`,
        kind: 'line',
        dotted: true,
        x: outer,
        y: 215,
        d: 'M 0 0 L 0 15',
        width: 1,
      },
    ];
  }),
  label('shift_name', 'shift', 135, 122),
  label('routing_name', 'routing', 135, 207),
  label('routing_single', '1', 108, 157, 7),
  label('routing_parallel', '1 + 2', 135, 149, 7),
  label('routing_series', '1 → 2', 164, 157, 7),
  label('routing_amount_name', '−  |  +', 135, 222, 7),
  label('routing_cv_name', 'route', 135, 266),
  { ...label('main_name', 'main', 135, 309), color: 'chalk' },
];
