import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable, CableLook, Plug } from '@patchable/spec';
import { lookOf } from '../cable/look-of.js';
import { LookPicker } from '../cable/look-picker.component.js';
import '../workshop/workshop.component.css';

type CableSettingsProps = {
  /** The usual cable of the rack. */
  readonly look: Grain<CableLook>;
  /** The cable that was clicked, if one is. */
  readonly picked: Grain<Cable | undefined>;
  readonly onLook: (changes: Partial<CableLook>) => void;
  readonly onRestyle: (cable: Cable, changes: Partial<CableLook>) => void;
  readonly onUnplug: (input: Plug) => void;
};

/** The usual cable, and below it whichever one is picked. */
export const CableSettings = (props: CableSettingsProps) => {
  const { look, picked, onLook, onRestyle, onUnplug } = props;
  const own = derived(combined([picked, look]), ([cable, usual]) =>
    cable ? lookOf(cable, usual) : usual,
  );
  const withPicked = (act: (cable: Cable) => void) => () => {
    const cable = picked();
    if (cable) act(cable);
  };

  return html`
    <div class="grid gap-3">
      <div class="grid gap-2" data-part="usual-cable">
        <span class="text-muted text-xs">Every cable, unless it says otherwise</span>
        ${LookPicker({ value: look, onPick: onLook })}
      </div>
      <div
        class="border-line grid gap-2 border-t pt-3"
        data-part="picked-cable"
        hidden="${derived(picked, (cable) => !cable)}"
      >
        <span class="text-muted text-xs">The cable you picked</span>
        ${LookPicker({
          value: own,
          onPick: (changes) => withPicked((cable) => onRestyle(cable, changes))(),
        })}
        <button
          type="button"
          class="tool"
          data-part="unplug"
          ${on(
            'click',
            withPicked(({ to }) => onUnplug(to)),
          )}
        >
          Unplug
        </button>
      </div>
    </div>
  `;
};
