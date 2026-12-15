/** Wires up transport buttons, loop toggle, sheet length, and the Space shortcut. */
import { $ } from '../utils/dom.js';
import { ui, transport } from '../state/store.js';
import { renderRoll } from '../ui/pianoRoll.js';
import { startPlayback, togglePause, stopPlayback } from './playback.js';
import { STEPS_PER_BAR } from '../config.js';

export function initTransport() {
  $('#bars-select').addEventListener('change', (e) => {
    ui.totalSteps = Number(e.target.value) * STEPS_PER_BAR;
    renderRoll();
  });

  $('#btn-play').addEventListener('click', startPlayback);
  $('#btn-pause').addEventListener('click', togglePause);
  $('#btn-stop').addEventListener('click', stopPlayback);

  $('#btn-loop').addEventListener('click', (e) => {
    transport.isLooping = !transport.isLooping;
    e.currentTarget.setAttribute('aria-pressed', String(transport.isLooping));
  });

  // Space toggles play/pause unless the user is typing in or focused on a control.
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.target.closest('input, select, button, textarea')) return;
    e.preventDefault();
    if (transport.isPlaying) togglePause();
    else startPlayback();
  });
}
