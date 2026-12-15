/** Play / pause / stop actions and the transport button states. */
import { $ } from '../utils/dom.js';
import { audioCtx, resetSessionBus } from '../audio/context.js';
import { TRACKS } from '../state/tracks.js';
import { ui, transport } from '../state/store.js';
import { runSchedulerTick } from './scheduler.js';
import { SCHEDULER_INTERVAL_MS } from '../config.js';

/** Sync the Play / Pause / Stop buttons with the transport state. */
export function updateTransportUI() {
  const btnPlay = $('#btn-play');
  const btnPause = $('#btn-pause');
  const btnStop = $('#btn-stop');

  btnPlay.classList.toggle('active', transport.isPlaying && !transport.isPaused);
  btnPlay.disabled = transport.isPlaying;

  btnPause.disabled = !transport.isPlaying;
  btnPause.classList.toggle('active', transport.isPaused);
  btnPause.textContent = transport.isPaused ? '▶ Resume' : '❚❚ Pause';

  btnStop.disabled = !transport.isPlaying;
}

export function startPlayback() {
  if (transport.isPlaying) return;
  audioCtx.resume();

  transport.isPlaying = true;
  transport.isPaused = false;
  transport.isEnding = false;
  transport.currentScheduleStep = 0;
  transport.displayStep = 0;
  transport.visualStepQueue = [];
  transport.nextNoteTime = audioCtx.currentTime + 0.08;

  runSchedulerTick();
  transport.schedulerTimer = setInterval(runSchedulerTick, SCHEDULER_INTERVAL_MS);
  updateTransportUI();
}

/** Pausing suspends the whole audio clock, so scheduled notes freeze in place. */
export function togglePause() {
  if (!transport.isPlaying) return;

  if (transport.isPaused) {
    transport.isPaused = false;
    audioCtx.resume();
  } else {
    transport.isPaused = true;
    audioCtx.suspend();
  }
  updateTransportUI();
}

export function stopPlayback() {
  if (!transport.isPlaying) return;
  clearInterval(transport.schedulerTimer);

  transport.isPlaying = false;
  transport.isPaused = false;
  transport.isEnding = false;
  transport.visualStepQueue = [];
  transport.currentScheduleStep = 0;
  transport.displayStep = 0;

  // Fade out sounding voices and swap in a fresh session bus.
  audioCtx.resume();
  resetSessionBus(TRACKS.map((track) => track.bus));

  if (ui.playheadEl) ui.playheadEl.style.display = 'none';
  $('#lcd-display').textContent = '1 . 1 . 1';
  updateTransportUI();
}
