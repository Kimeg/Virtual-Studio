/**
 * "Audio lab" bar: upload an MP3/WAV, create approximate stems, and
 * assign them to tracks as custom sounds.
 */
import { $ } from '../utils/dom.js';
import { audioCtx, masterGain } from '../audio/context.js';
import { playBuffer } from '../audio/synth.js';
import { extractStemBuffer } from '../audio/stemExtractor.js';
import { getTrackById } from '../state/tracks.js';
import { ui } from '../state/store.js';

const STEM_IDS = ['drums', 'piano', 'guitar'];

/** Build the little chip (preview / use / remove) shown for each stem. */
function createStemChip(track, stemBuffer) {
  const statusEl = $('#audio-status');

  const chip = document.createElement('span');
  chip.className = 'custom-sound';
  chip.style.setProperty('--tc', `var(--c-${track.id})`);

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.textContent = `▶ ${track.id} stem`;
  previewBtn.addEventListener('click', () => playBuffer(masterGain, stemBuffer));

  const assignBtn = document.createElement('button');
  assignBtn.type = 'button';
  assignBtn.textContent = `Use on ${track.name}`;
  assignBtn.addEventListener('click', () => {
    track.customBuffer = stemBuffer;
    statusEl.textContent = `${track.id} stem assigned to ${track.name}`;
  });

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.textContent = '×';
  removeBtn.title = 'Remove custom sound';
  removeBtn.addEventListener('click', () => {
    chip.remove();
    if (track.customBuffer === stemBuffer) track.customBuffer = null;
  });

  chip.append(previewBtn, assignBtn, removeBtn);
  return chip;
}

/** Extract a stem from the uploaded file and assign it to the matching track. */
function createStem(stemId) {
  const statusEl = $('#audio-status');
  if (!ui.uploadedAudioBuffer) {
    statusEl.textContent = 'Choose an MP3/WAV file first.';
    return;
  }

  const stemBuffer = extractStemBuffer(ui.uploadedAudioBuffer, stemId);
  const track = getTrackById(stemId);
  track.customBuffer = stemBuffer;

  $('#custom-sounds-list').appendChild(createStemChip(track, stemBuffer));
  statusEl.textContent = `Created approximate ${stemId} stem (${stemBuffer.duration.toFixed(1)}s). Not AI source separation.`;
}

export function initAudioLab() {
  const fileInput = $('#audio-file-input');
  const statusEl = $('#audio-status');

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      ui.uploadedAudioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
      statusEl.textContent = `Loaded ${file.name} · ${ui.uploadedAudioBuffer.duration.toFixed(1)}s`;
      STEM_IDS.forEach((id) => {
        $(`#btn-extract-${id}`).disabled = false;
      });
    } catch {
      statusEl.textContent = 'Could not decode file. Try a standard MP3 or WAV.';
    }
  });

  STEM_IDS.forEach((id) => {
    $(`#btn-extract-${id}`).addEventListener('click', () => createStem(id));
  });
}
