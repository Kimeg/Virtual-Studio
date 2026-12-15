/**
 * Piano roll / step-sequencer editor: header controls, grid rendering,
 * and click-and-drag note drawing.
 *
 * The roll is rebuilt as an HTML string by `renderRoll()` whenever structure
 * changes (view, length, colors, clearing). Placing or removing a single note
 * only patches the one cell for speed.
 */
import { $ } from '../utils/dom.js';
import { audioCtx } from '../audio/context.js';
import { playInstrument } from '../audio/instruments.js';
import { TRACKS, getTrackById } from '../state/tracks.js';
import { ui, transport } from '../state/store.js';
import { STEPS_PER_BAR, STEPS_PER_BEAT } from '../config.js';

/* --------------------------------------------------------------------------
   Auditioning
   -------------------------------------------------------------------------- */

/** Play a short preview of a row (when placing a note or clicking a label). */
export function auditionNote(track, rowId) {
  if (transport.isPaused) return;
  audioCtx.resume();
  playInstrument(track, track.bus, rowId, audioCtx.currentTime + 0.01, 0.3);
}

/* --------------------------------------------------------------------------
   Rendering
   -------------------------------------------------------------------------- */

/** Rebuild the header (view tabs, note length, clear button) and wire it up. */
function renderHeader(visibleTracks, isSingleTrack) {
  const header = $('#editor-header');
  header.style.setProperty('--tc', `var(--c-${ui.selectedTrack.id})`);

  header.innerHTML = `
    <button class="tab" id="tab-single" type="button" aria-pressed="${isSingleTrack}">Track editor</button>
    <button class="tab" id="tab-all" type="button" aria-pressed="${!isSingleTrack}">All tracks</button>
    ${
      isSingleTrack
        ? `<span class="track-dot"></span><h2>${ui.selectedTrack.name}</h2>`
        : `<label class="control-label"><input type="checkbox" id="chk-hide-unused" ${ui.hideUnusedRows ? 'checked' : ''}> Hide empty rows</label>`
    }
    <label class="control-label">
      Note length
      <select id="note-length-select">
        <option value="1">1/16</option>
        <option value="2">1/8</option>
        <option value="4">1/4</option>
        <option value="8">1/2</option>
        <option value="16">1 bar</option>
        <option value="1.333333">1/8 triplet</option>
        <option value="2.666667">1/4 triplet</option>
        <option value="5.333333">1/2 triplet</option>
        <option value="10.666667">1 bar triplet</option>
      </select>
    </label>
    <button id="btn-clear-pattern" type="button">${isSingleTrack ? 'Clear track' : 'Clear all'}</button>
  `;

  $('#tab-single').addEventListener('click', () => {
    ui.editorView = 'single';
    renderRoll();
  });

  $('#tab-all').addEventListener('click', () => {
    ui.editorView = 'all';
    renderRoll();
  });

  if (!isSingleTrack) {
    $('#chk-hide-unused').addEventListener('change', (e) => {
      ui.hideUnusedRows = e.target.checked;
      renderRoll();
    });
  }

  const lengthSelect = $('#note-length-select');
  lengthSelect.value = String(ui.noteLength);
  lengthSelect.addEventListener('change', (e) => {
    ui.noteLength = Number(e.target.value);
  });

  $('#btn-clear-pattern').addEventListener('click', () => {
    visibleTracks.forEach((track) => {
      track.pattern = {};
    });
    renderRoll();
  });
}

/** HTML for the bar/beat ruler above the grid. */
function buildRulerHtml() {
  let html = '<div class="ruler"><div class="ruler-corner"></div>';

  for (let step = 0; step < ui.totalSteps; step++) {
    const isBarStart = step % STEPS_PER_BAR === 0;
    const isBeatStart = step % STEPS_PER_BEAT === 0;

    let label = '';
    if (isBarStart) {
      label = `${step / STEPS_PER_BAR + 1}`;
    } else if (isBeatStart) {
      const bar = Math.floor(step / STEPS_PER_BAR) + 1;
      const beat = (step % STEPS_PER_BAR) / STEPS_PER_BEAT + 1;
      label = `${bar}.${beat}`;
    }

    const classes = ['ruler-cell'];
    if (isBarStart) classes.push('bar-start');
    else if (!isBeatStart) classes.push('sub-beat');

    html += `<div class="${classes.join(' ')}">${label}</div>`;
  }

  return `${html}</div>`;
}

/** Rows to show for a track (optionally hiding rows with no notes). */
function getVisibleRows(track, isSingleTrack) {
  if (isSingleTrack || !ui.hideUnusedRows) return track.rows;
  return track.rows.filter((row) =>
    Object.keys(track.pattern).some((key) => key.startsWith(`${row.id}|`))
  );
}

/** Row height in px depends on the view mode and whether it's a drum track. */
function getCellHeight(track, isSingleTrack) {
  if (isSingleTrack) return track.isDrum ? 30 : 20;
  return track.isDrum ? 16 : 14;
}

/** HTML for one grid cell (and its note block, if a note starts there). */
function buildCellHtml(track, row, step) {
  const noteSpan = track.pattern[`${row.id}|${step}`];

  const classes = ['grid-cell'];
  if ((step >> 2) & 1) classes.push('alt-beat');
  if (step % STEPS_PER_BAR === 0) classes.push('bar-line');
  else if (step % STEPS_PER_BEAT === 0) classes.push('beat-line');

  const noteHtml = noteSpan ? `<i class="note-block" style="--n: ${noteSpan}"></i>` : '';
  return `<div class="${classes.join(' ')}" data-t="${track.id}" data-r="${row.id}" data-s="${step}">${noteHtml}</div>`;
}

/** HTML for one track: optional banner plus one row per pitch/drum. */
function buildTrackSectionHtml(track, isSingleTrack) {
  const rows = getVisibleRows(track, isSingleTrack);
  const cellHeight = getCellHeight(track, isSingleTrack);

  let html = `<div class="track-section" style="--tc: var(--c-${track.id}); --ch: ${cellHeight}px">`;

  if (!isSingleTrack) {
    html += `<div class="track-banner"><span>${track.name}${track.mute ? ' (muted)' : ''}</span></div>`;
  }

  rows.forEach((row) => {
    html += '<div class="roll-row">';
    html += `<div class="row-label ${row.isBlackKey ? 'black-key' : ''}" data-t="${track.id}" data-r="${row.id}">${row.label}</div>`;
    for (let step = 0; step < ui.totalSteps; step++) {
      html += buildCellHtml(track, row, step);
    }
    html += '</div>';
  });

  return `${html}</div>`;
}

/** Re-render the whole editor (header + ruler + grid). */
export function renderRoll() {
  const isSingleTrack = ui.editorView !== 'all';
  const visibleTracks = isSingleTrack ? [ui.selectedTrack] : TRACKS;

  renderHeader(visibleTracks, isSingleTrack);

  let html = buildRulerHtml();
  visibleTracks.forEach((track) => {
    html += buildTrackSectionHtml(track, isSingleTrack);
  });

  $('#piano-roll').innerHTML = `${html}<div id="playhead"></div>`;
  ui.playheadEl = $('#playhead');
}

/* --------------------------------------------------------------------------
   Pointer interaction
   -------------------------------------------------------------------------- */

/** Add or remove the note under a cell, depending on the current draw mode. */
function toggleGridCell(cellEl) {
  const track = getTrackById(cellEl.dataset.t);
  const key = `${cellEl.dataset.r}|${cellEl.dataset.s}`;

  if (ui.drawMode === 'add' && !track.pattern[key]) {
    const span = track.isDrum ? 1 : ui.noteLength;
    track.pattern[key] = span;
    cellEl.innerHTML = `<i class="note-block" style="--n: ${span}"></i>`;
    auditionNote(track, cellEl.dataset.r);
  } else if (ui.drawMode === 'del' && track.pattern[key]) {
    delete track.pattern[key];
    cellEl.innerHTML = '';
  }
}

/**
 * Click a row label to hear it; press on a cell to start drawing.
 * Starting on an empty cell draws notes; starting on a note erases.
 */
export function initPianoRollEvents() {
  const roll = $('#piano-roll');

  roll.addEventListener('pointerdown', (e) => {
    const labelEl = e.target.closest('.row-label');
    if (labelEl) {
      auditionNote(getTrackById(labelEl.dataset.t), labelEl.dataset.r);
      return;
    }

    const cellEl = e.target.closest('.grid-cell');
    if (!cellEl) return;

    e.preventDefault();
    ui.isDrawing = true;
    const track = getTrackById(cellEl.dataset.t);
    const key = `${cellEl.dataset.r}|${cellEl.dataset.s}`;
    ui.drawMode = track.pattern[key] ? 'del' : 'add';
    toggleGridCell(cellEl);
  });

  roll.addEventListener('pointerover', (e) => {
    if (!ui.isDrawing || e.buttons !== 1) return;
    const cellEl = e.target.closest('.grid-cell');
    if (cellEl) toggleGridCell(cellEl);
  });

  window.addEventListener('pointerup', () => {
    ui.isDrawing = false;
  });
}
