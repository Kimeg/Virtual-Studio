/**
 * Lookahead scheduler.
 *
 * A timer fires every few milliseconds and queues any notes that fall within
 * the next fraction of a second on the Web Audio clock. This keeps timing
 * sample-accurate even when the main thread is busy.
 */
import { $ } from '../utils/dom.js';
import { audioCtx } from '../audio/context.js';
import { playInstrument } from '../audio/instruments.js';
import { TRACKS } from '../state/tracks.js';
import { ui, transport } from '../state/store.js';
import { FALLBACK_BPM, SCHEDULE_AHEAD_SECONDS } from '../config.js';

/** Seconds per sixteenth-note step at the current tempo. */
export const getStepDuration = () => 60 / (Number($('#bpm-input').value) || FALLBACK_BPM) / 4;

/** Queue every note that starts on `stepIndex` at `time`. */
function scheduleStep(stepIndex, time) {
  TRACKS.forEach((track) => {
    if (track.mute) return;

    for (const row of track.rows) {
      const span = track.pattern[`${row.id}|${stepIndex}`];
      if (!span) continue;

      const duration = Math.max(0.05, span * getStepDuration() * 0.95);
      playInstrument(track, track.bus, row.id, time, duration);
    }
  });
}

/** One scheduler pass: queue all steps due within the lookahead window. */
export function runSchedulerTick() {
  if (transport.isEnding) return;

  while (transport.nextNoteTime < audioCtx.currentTime + SCHEDULE_AHEAD_SECONDS) {
    scheduleStep(transport.currentScheduleStep, transport.nextNoteTime);
    transport.visualStepQueue.push({
      step: transport.currentScheduleStep,
      time: transport.nextNoteTime,
    });
    transport.nextNoteTime += getStepDuration();
    transport.currentScheduleStep++;

    if (transport.currentScheduleStep >= ui.totalSteps) {
      if (transport.isLooping) {
        transport.currentScheduleStep = 0;
      } else {
        transport.isEnding = true;
        transport.endTime = transport.nextNoteTime;
        break;
      }
    }
  }
}
