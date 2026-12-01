import { derived } from '@grainular/grains';
import { html, mounted, on } from '@grainular/nord';
import { createRack, openLiveAudio } from '@patchable/rack';
import { download, Icon, RackCase } from '@patchable/ui';
import { Download, Play, RotateCcw, Square } from 'lucide';
import * as v from 'valibot';
import { firstPatchExamples } from './first-patch-examples';
import { lessonPatchFile } from './lesson-patch-file';
import { FirstPatchLessonSchema } from './first-patch-lesson-schema';
import './first-patch-rack.css';

/** A page can contain several experiments, with only one heard at a time. */
let stopActive: (() => void) | undefined;

/** A real rack with one lesson's starting state and a bounded audio lifetime. */
export default ({ lesson }: { readonly lesson: string }) => {
  const selected = v.parse(FirstPatchLessonSchema, lesson);
  const patch = firstPatchExamples[selected];
  const rack = createRack({ patch, openAudio: openLiveAudio });
  rack.setVolume(0.4);

  const stop = () => {
    if (rack.powered()) rack.toggleAll();
  };
  const reset = () => {
    stop();
    rack.replace(patch);
  };
  // A lesson can leave through Aurora navigation, a full page load, or a hidden tab.
  // All three release its audio; coming back always needs another explicit start.
  const lifetime = mounted(() => {
    const follow = rack.powered.subscribe((powered) => {
      if (!powered) return;
      if (stopActive !== stop) stopActive?.();
      stopActive = stop;
    });
    const hide = () => {
      if (document.hidden) stop();
    };
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', hide);
    return () => {
      follow();
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', hide);
      stop();
      if (stopActive === stop) stopActive = undefined;
    };
  });

  return html`
    <section class="first-patch-rack" data-lesson="${selected}" ${lifetime}>
      <div class="first-patch-actions">
        <button
          type="button"
          class="first-patch-button"
          data-part="power"
          data-tone="primary"
          ${on('click', rack.toggleAll)}
        >
          <span data-show="${derived(rack.powered, (powered) => !powered)}"
            >${Icon({ src: Play, size: 16 })} Start audio</span
          >
          <span data-show="${rack.powered}">${Icon({ src: Square, size: 16 })} Stop audio</span>
        </button>
        <button
          type="button"
          class="first-patch-button"
          data-shape="icon"
          data-part="reset-lesson"
          title="Reset example"
          ${on('click', reset)}
        >
          ${Icon({ src: RotateCcw, size: 16 })}
        </button>
        <button
          type="button"
          class="first-patch-button"
          data-shape="icon"
          title="Export patch"
          ${on('click', () => download(lessonPatchFile({ name: `First patch ${selected}`, patch: rack.patch() })))}
        >
          ${Icon({ src: Download, size: 16 })}
        </button>
      </div>
      ${RackCase({ rack })}
      <noscript
        >Enable JavaScript to play this example. The lesson text describes what to listen
        for.</noscript
      >
    </section>
  `;
};
