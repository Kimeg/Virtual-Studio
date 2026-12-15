/**
 * Left sidebar: one channel strip per track with color, mute, volume and
 * sound selection. Also wires up the master volume slider.
 */
import { $ } from '../utils/dom.js';
import { masterGain } from '../audio/context.js';
import { SOUND_PRESETS } from '../audio/patches.js';
import { TRACKS, applyTrackGain } from '../state/tracks.js';
import { ui } from '../state/store.js';
import { renderRoll } from './pianoRoll.js';

/** Make a track the one shown in the Track editor and highlight its strip. */
export function selectTrack(track) {
  ui.selectedTrack = track;
  TRACKS.forEach((t) => t.stripEl.classList.toggle('selected', t === track));
  renderRoll();
}

/** Build the DOM for a single strip and attach its event handlers. */
function createStrip(track) {
  const initialColor = getComputedStyle(document.documentElement)
    .getPropertyValue(`--c-${track.id}`)
    .trim();

  const strip = document.createElement('div');
  strip.className = 'strip';
  strip.style.setProperty('--tc', `var(--c-${track.id})`);
  strip.innerHTML = `
    <div class="strip-header">
      <b>${track.name}</b>
      <input class="color-picker" type="color" value="${initialColor}" aria-label="${track.name} color">
      <button class="mute-btn" type="button" aria-pressed="false" title="Mute">M</button>
    </div>
    <input type="range" min="0" max="100" value="${track.vol}" aria-label="${track.name} volume">
    <small>Volume <span>${track.vol}</span></small>
    <select class="sound-picker" aria-label="${track.name} sound"></select>
  `;

  // Clicking anywhere on the strip selects the track...
  strip.addEventListener('click', () => selectTrack(track));

  // ...except on its controls, which stop the click from bubbling up.
  const colorInput = strip.querySelector('.color-picker');
  colorInput.addEventListener('click', (e) => e.stopPropagation());
  colorInput.addEventListener('input', () => {
    document.documentElement.style.setProperty(`--c-${track.id}`, colorInput.value);
    renderRoll();
  });

  const muteBtn = strip.querySelector('.mute-btn');
  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    track.mute = !track.mute;
    muteBtn.setAttribute('aria-pressed', String(track.mute));
    applyTrackGain(track);
    renderRoll();
  });

  const volSlider = strip.querySelector('input[type="range"]');
  const volLabel = strip.querySelector('small span');
  volSlider.addEventListener('click', (e) => e.stopPropagation());
  volSlider.addEventListener('input', () => {
    track.vol = Number(volSlider.value);
    volLabel.textContent = volSlider.value;
    applyTrackGain(track);
  });

  const soundSelect = strip.querySelector('.sound-picker');
  soundSelect.addEventListener('click', (e) => e.stopPropagation());
  const soundNames = track.sounds || SOUND_PRESETS[track.id];
  soundNames.forEach((name, index) => {
    soundSelect.add(new Option(name, String(index)));
  });
  soundSelect.addEventListener('change', () => {
    track.sound = Number(soundSelect.value);
  });

  return strip;
}

export function initChannelStrips() {
  const sidebar = $('#track-strips');

  TRACKS.forEach((track) => {
    track.stripEl = createStrip(track);
    sidebar.appendChild(track.stripEl);
  });

  $('#master-volume').addEventListener('input', (e) => {
    masterGain.gain.value = Number(e.target.value) / 100;
  });
}
