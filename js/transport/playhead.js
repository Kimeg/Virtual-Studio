/**
 * Visual playhead and LCD position readout.
 * Runs on requestAnimationFrame and follows the audio clock via the
 * scheduler's `visualStepQueue`, so visuals stay in sync with what you hear.
 */
import { $ } from '../utils/dom.js';
import { audioCtx } from '../audio/context.js';
import { ui, transport } from '../state/store.js';
import { stopPlayback } from './playback.js';
import { CELL_WIDTH, STEPS_PER_BAR, STEPS_PER_BEAT } from '../config.js';

/** Advance `displayStep` to the step whose scheduled time has been reached. */
function syncDisplayStep(now) {
  const queue = transport.visualStepQueue;
  while (queue.length > 1 && queue[1].time <= now) {
    queue.shift();
  }
  if (queue[0] && queue[0].time <= now) {
    transport.displayStep = queue[0].step;
  }
}

function drawPlayhead() {
  const step = transport.displayStep;

  if (ui.playheadEl) {
    ui.playheadEl.style.display = 'block';
    ui.playheadEl.style.transform = `translateX(${step * CELL_WIDTH}px)`;
  }

  const bar = Math.floor(step / STEPS_PER_BAR) + 1;
  const beat = Math.floor((step % STEPS_PER_BAR) / STEPS_PER_BEAT) + 1;
  const sixteenth = (step % STEPS_PER_BEAT) + 1;
  $('#lcd-display').textContent = `${bar} . ${beat} . ${sixteenth}`;
}

export function startPlayheadAnimationLoop() {
  function animate() {
    if (transport.isPlaying) {
      const now = audioCtx.currentTime;
      syncDisplayStep(now);

      if (transport.isEnding && now >= transport.endTime) {
        stopPlayback();
      } else {
        drawPlayhead();
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
