import { combined, derived, flattened, grain, type Grain } from '@grainular/grains';
import { $each, createDirective, html } from '@grainular/nord';
import type {
  Cable as CablePatch,
  CaseSize,
  Color,
  Place,
  Plug,
  ProbeReading,
  SupplyPower,
  Wiring,
} from '@patchable/spec';
import { cableAt } from '../cable/cable-at.js';
import { Cable } from '../cable/cable.component.js';
import { createPatching } from '../cable/create-patching.js';
import { createSwing } from '../cable/create-swing.js';
import { locateJacks } from '../jack/locate-jacks.js';
import type { RackModule } from '../panel/rack-module.js';
import { createProbing } from '../probe/create-probing.js';
import { probedAt } from '../probe/probed-at.js';
import { Slot } from './slot.component.js';
import { isLit, type Spot } from './spotlight.js';

/** What it takes to show the front of a rack, and to play it. */
export type CaseFrontProps = {
  readonly modules: Grain<readonly RackModule[]>;
  readonly cables: Grain<readonly CablePatch[]>;
  readonly size: Grain<CaseSize>;
  readonly cableColor: Grain<Color>;
  /** How much is seen of a cable that does not say. */
  readonly cableOpacity: Grain<number>;
  readonly onPlug: (cable: CablePatch) => void;
  readonly onUnplug: (input: Plug) => void;
  /** Listens in on a jack, or on none. */
  readonly onProbe: (plug?: Plug) => void;
  /** What is heard there, while anything is. */
  readonly reading: Grain<ProbeReading | undefined>;
  /** How each supply stands, by its id. */
  readonly power: Grain<Readonly<Record<string, SupplyPower>>>;
  /** What is in each header of each supply. */
  readonly wired: Grain<Wiring>;
  readonly onPower: (supply: string) => void;
};

/** What something around the front may pick out or do, and nothing without it. */
type Around = {
  /** The module picked out. */
  readonly focused?: Grain<string | undefined>;
  /** The cable picked out. */
  readonly picked?: Grain<CablePatch | undefined>;
  /** Without it, modules stay where they are. */
  readonly onMove?: (id: string, place: Place) => void;
};

/** What a cable is known by: its input, which takes only the one. */
export const cableName = ({ module, jack }: Plug) => `${module}.${jack}`;

/**
 * The front of a rack: its modules and cables, which can be patched, powered and
 * listened in on. It is what a rack is, with nothing around it.
 */
export const createCaseFront = (props: CaseFrontProps & Around) => {
  const { modules, cables, size, cableColor, onPlug, onUnplug, power, wired, onPower } = props;
  const { cableOpacity } = props;
  const { focused = grain<string | undefined>(undefined), onMove } = props;
  const { picked = grain<CablePatch | undefined>(undefined) } = props;
  const probing = createProbing(props.onProbe);
  const probe = { jack: probing.jack, reading: props.reading };

  // Where the jacks are, in whichever modules the rack holds, wherever they sit.
  const jacks = derived(combined([modules, size]), ([all, current]) => locateJacks(all, current));
  const locate = (plug: Plug) => jacks()(plug);
  const moved = flattened(
    derived(modules, (all) => combined([modules, size, ...all.map(({ at }) => at)])),
  );
  const patching = createPatching({ cables, locate, onPlug, onUnplug });

  // What the pointer is on, here or beside, which the rest gives way to.
  const spot = grain<Spot>('');
  const isPatched = (found: Spot) => cables().some((cable) => isLit(found, cable));

  /** Notes the jack or cable under the pointer, if there is a cable to show. */
  const point = (event: PointerEvent) => {
    const { currentTarget, target } = event;
    if (!(currentTarget instanceof Element && target instanceof Element)) return;

    const jack = target.closest<HTMLElement>('[data-jack]');
    // A cable in the hand has the jacks to show, and a control is itself.
    const busy = patching.drag() || (!jack && target.closest('button, label, select'));
    const input = busy || jack ? undefined : cableAt(currentTarget, event);
    const found: Spot = jack
      ? `jack:${jack.dataset['module']}.${jack.dataset['jack']}`
      : input
        ? `cable:${input}`
        : '';

    spot.set(!busy && found && isPatched(found) ? found : '');
    // Any jack can be probed, patched or not, but not while something is dragged.
    const dragging = busy || event.buttons > 0;
    probing.probe(dragging ? undefined : probedAt({ jack, input, cables: cables(), event }));
  };

  const leave = () => {
    spot.set('');
    probing.probe();
  };

  /** Goes on what the front lies in, to follow the pointer over it. */
  const follows = createDirective<HTMLElement>((stage) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    stage.addEventListener('pointermove', point, { signal });
    stage.addEventListener('pointerleave', leave, { signal });
    stage.addEventListener('pointerdown', () => probing.probe(), { signal });

    return () => lifetime.abort();
  });

  // A module's cables are let go before it, but their drawing is torn down a
  // moment later, and may be asked for once more with an end already gone. In
  // another patch the same id may be a module without that jack.
  const there = ({ module, jack }: Plug) =>
    modules().some(
      ({ id, spec }) => id === module && spec.controls.some((control) => control.id === jack),
    );

  // The cable in the hand is one more, which is nowhere while there is none.
  const held = derived(patching.drag, (drag) => {
    if (!drag) return undefined;

    // Over a fitting jack the loose end snaps to it.
    const { anchor, over, pointer } = drag;
    return { a: locate(anchor), b: over ? locate(over) : pointer };
  });
  const loose = createSwing(held);

  const drawn = (cable: CablePatch) => {
    const { from, to } = cable;
    const ends = derived(combined([moved]), () =>
      there(from) && there(to) ? { a: locate(from), b: locate(to) } : undefined,
    );

    return Cable({
      ends,
      // One just let go of onto its jacks swings on from the hand.
      swing: createSwing(ends, loose.handOn(ends())),
      color: derived(cableColor, (usual) => cable.color ?? usual),
      opacity: derived(cableOpacity, (usual) => cable.opacity ?? usual),
      spotted: derived(spot, (current) => current !== '' && isLit(current, cable)),
      selected: derived(picked, (current) => current === cable),
      faded: derived(spot, (current) => !isLit(current, cable)),
      input: cableName(to),
    });
  };

  /** The modules and the cables, to lie in a case. */
  const front = () => html`
    ${$each(derived(modules, (all) => [...all])).$as((module) =>
      Slot({
        module,
        patching,
        probe,
        power,
        wired,
        size,
        onPower,
        focused: derived(focused, (current) => current === module.id),
        onMove,
        dimmed: derived(
          spot,
          (current) => current.startsWith('module:') && current !== `module:${module.id}`,
        ),
      }),
    )}
    ${$each(derived(cables, (all) => [...all])).$as(drawn)}
    ${Cable({ ends: held, color: cableColor, swing: loose })}
  `;

  return { front, follows, spot, probing };
};
