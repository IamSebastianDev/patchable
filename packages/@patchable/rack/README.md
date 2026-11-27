# @patchable/rack

The state of a rack and the audio that follows it. No DOM.

```ts
const rack = createRack({ patch, openAudio: openLiveAudio });
rack.togglePower();
rack.modules[0].values.tune.set(220); // the audio follows the grain
```
