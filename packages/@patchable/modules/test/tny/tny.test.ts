import { isUtility } from '@patchable/spec';
import { expect, test } from 'vitest';
import { tnyAtt } from '../../src/tny/att/tny-att.js';
import { tnyHold } from '../../src/tny/hold/tny-hold.js';
import { tnyMult } from '../../src/tny/mult/tny-mult.js';
import { tnyQnt } from '../../src/tny/qnt/tny-qnt.js';
import { tnyRnd } from '../../src/tny/rnd/tny-rnd.js';
import { tnySlew } from '../../src/tny/slew/tny-slew.js';
import { tnySwitch } from '../../src/tny/switch/tny-switch.js';
import { tnySum } from '../../src/tny/sum/tny-sum.js';

test.each([tnyMult, tnySum, tnyAtt, tnyHold, tnyQnt, tnySlew, tnySwitch, tnyRnd])(
  '$name is a 2 HP machined panel',
  (spec) => {
    expect(spec).toMatchObject({ hp: 2, creator: 'TNY', color: 'aluminium', finish: 'machined' });
    expect(isUtility(spec)).toBe(false);
  },
);
