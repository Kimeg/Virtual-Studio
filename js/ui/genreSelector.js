/** Genre dropdown: loads an example pattern and tempo, then re-renders. */
import { $ } from '../utils/dom.js';
import { TRACKS } from '../state/tracks.js';
import { GENRE_PRESETS } from '../data/genrePresets.js';
import { renderRoll } from './pianoRoll.js';

export function loadGenre(genreName) {
  TRACKS.forEach((track) => {
    track.pattern = {};
  });

  const preset = GENRE_PRESETS[genreName];
  preset.build();
  $('#bpm-input').value = preset.bpm;
  renderRoll();
}

export function initGenreSelector() {
  const select = $('#genre-select');
  Object.keys(GENRE_PRESETS).forEach((name) => select.add(new Option(name)));
  select.addEventListener('change', () => loadGenre(select.value));
}
