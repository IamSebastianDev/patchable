# Grundton Burst

One rising trigger makes a single pulse or a finite train of pulses. The manual
Hit pad does the same thing. Pulse is printed **Out**, and Active is printed
**Run**. Both outputs are gates of 0 or 1. Their states can be inspected with the
usual jack and cable probe; the plain panel has no separate lamps.

## Settings

| Control | Range | Default | CV |
| --- | --- | --- | --- |
| Count | 1–16 pulses, including the first | 4 | Adds pulses; round to the nearest integer, then clamp to 1–16 |
| Rate | 1–100 Hz | 10 Hz | Adds Hz, then clamp to 1–100 Hz |
| Width | 1–100 ms high duration | 10 ms | None |

Count, Rate and Width, including Count/Rate CV, are sampled at each trigger.
Changes during a burst apply at the next trigger. Unpatched inputs contribute
zero. Count rounds halves upward: 4 + 0.5 gives 5, and 4 - 0.5 gives 4.

The interval is the sample rate divided by Rate, rounded to the nearest sample.
The requested high duration is also rounded to the nearest sample and limited
to one sample less than the interval. Pulses therefore always have a low sample
between them, even with Width above the interval. For example, 100 Hz at 48 kHz
has a 480-sample interval and a maximum high duration of 479 samples.

## Triggers and reset

- The first pulse starts on the trigger sample, with no delay. An input is high
  only strictly above 0.5. Holding Trigger or Hit starts one burst, not a loop.
- A new rising edge restarts from pulse one and samples the settings again.
  Trigger and Hit are independent: holding one does not prevent the other from
  starting a burst. Simultaneous edges start one burst.
- Retriggering while Pulse is already high restarts its duration immediately.
  It does not insert an artificial low sample, so that first restarted pulse
  continues the current high gate. Retriggering during a gap begins a new high.
- Reset above 0.5 immediately forces both outputs low and discards all pending
  pulses. While held, it blocks triggers, including simultaneous Trigger/Hit
  edges. Those edges are consumed; releasing Reset does not fire a held input.
  Let Trigger/Hit go low and raise it again to start.
- Active stays high across the gaps and falls on the first sample after the
  last pulse finishes. Pulse also stays low after completion, until triggered.

Timing runs per sample in module firmware, with counters kept between processing
blocks. There are no UI timers. The first high value at a newly powered input is
treated as a rising edge, as it is for the other gate-driven modules.

## Saving and powering on

Knob settings and patch cables are saved. The Hit pad is momentary and comes back
released. Pending pulses, elapsed time and the Active state are not saved: a new
audio instance starts idle and responds to the current inputs again. Powering on
with an unpatched Trigger does not resume a partly played burst.

External clock sync, multiplication, swing, probability, looping and other
retrigger modes are deferred.

## A four-hit fill

With Grundton Clock, Burst, Drum, Out and a power supply, patch Clock **/4 →
Burst Trigger**, Burst **Out → Drum Gate**, and Drum **Out → Out L**. At the
default 120 BPM clock and Burst's Count 4, Rate 10 Hz and Width 10 ms, each beat
starts four hits. Increase the clock division for less frequent fills, vary the
burst rate, or use Count 1 for a single pulse. Reset cancels a fill immediately.
