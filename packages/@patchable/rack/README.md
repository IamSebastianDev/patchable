# @patchable/rack

The state of a rack and the audio that follows it. No DOM.

```ts
const rack = createRack({ patch, openAudio: openLiveAudio });
rack.togglePower();
rack.modules[0].values.tune.set(220); // the audio follows the grain
rack.setScrews('phillips');
```

While powered, each module's `levels` hold how lit its LEDs are, read once per
screen frame. `repeat` can be passed to drive that from something else.
