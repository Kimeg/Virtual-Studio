/**
 * Built-in genre example patterns (2 bars = 32 sixteenth-note steps).
 *
 * Each preset has a tempo and a `build()` function that fills track patterns
 * using `placeNotes`. To add a genre, add another entry to GENRE_PRESETS and it
 * will appear in the dropdown automatically.
 */
import { PRESET_STEPS } from '../config.js';
import { getTrackById } from '../state/tracks.js';

/** Steps 0..31 that fall on every `interval`-th step, starting at `offset`. */
const everyNthStep = (interval, offset = 0) =>
  Array.from({ length: PRESET_STEPS }, (_, i) => i).filter((i) => i % interval === offset);

/**
 * Write notes into a track's pattern.
 * @param {string} trackId
 * @param {string|string[]} rowIds  a note/drum id, or several (a chord)
 * @param {number[]} steps          step indexes where the notes start
 * @param {number} [duration=1]     length in steps
 */
function placeNotes(trackId, rowIds, steps, duration = 1) {
  const track = getTrackById(trackId);
  [].concat(rowIds).forEach((rowId) => {
    steps.forEach((step) => {
      track.pattern[`${rowId}|${step}`] = duration;
    });
  });
}

export const GENRE_PRESETS = {
  Rock: {
    bpm: 120,
    build() {
      placeNotes('drums', 'kick', [0, 8, 10, 16, 24, 26]);
      placeNotes('drums', 'snare', [4, 12, 20, 28]);
      placeNotes('drums', 'hat', everyNthStep(2));
      placeNotes('drums', 'crash', [0]);

      placeNotes('bass', 'E1', everyNthStep(2).filter((i) => i < 16), 2);
      placeNotes('bass', 'A1', [16, 18, 20, 22], 2);
      placeNotes('bass', 'B1', [24, 26, 28, 30], 2);

      placeNotes('guitar', ['E2', 'B2', 'E3'], [0, 6, 8, 12], 2);
      placeNotes('guitar', ['A2', 'E3', 'A3'], [16, 22, 24], 2);
      placeNotes('guitar', ['B2', 'F#3', 'B3'], [28], 4);

      placeNotes('piano', ['E3', 'B3'], [0], 16);
      placeNotes('piano', ['A3', 'E4'], [16], 12);
      placeNotes('piano', ['B3', 'F#4'], [28], 4);
    },
  },
  'Hip-hop': {
    bpm: 90,
    build() {
      placeNotes('drums', 'kick', [0, 7, 10, 16, 18, 26]);
      placeNotes('drums', 'snare', [8, 24]);
      placeNotes('drums', 'clap', [8, 24]);
      placeNotes('drums', 'hat', everyNthStep(2));
      placeNotes('drums', 'ohat', [14]);

      placeNotes('bass', 'E1', [0], 6);
      placeNotes('bass', 'E1', [10], 4);
      placeNotes('bass', 'G1', [16], 6);
      placeNotes('bass', 'D2', [26], 4);

      placeNotes('piano', ['E3', 'G3', 'B3'], [0, 10], 4);
      placeNotes('piano', ['D3', 'F#3', 'A3'], [16, 26], 4);

      placeNotes('guitar', 'E3', [12], 2);
      placeNotes('guitar', 'G3', [22], 2);
      placeNotes('guitar', 'B3', [30], 2);
    },
  },
  House: {
    bpm: 124,
    build() {
      placeNotes('drums', 'kick', everyNthStep(4));
      placeNotes('drums', 'clap', [4, 12, 20, 28]);
      placeNotes('drums', 'ohat', everyNthStep(4, 2));
      placeNotes('drums', 'hat', everyNthStep(4, 3));

      placeNotes('bass', 'A1', [2, 6, 10, 14], 2);
      placeNotes('bass', 'F1', [18, 22, 26, 30], 2);

      placeNotes('piano', ['A3', 'C4', 'E4'], [0, 3, 6, 10]);
      placeNotes('piano', ['F3', 'A3', 'C4'], [16, 19, 22, 26]);

      placeNotes('guitar', 'A3', [7, 15, 23, 31]);
    },
  },
  Funk: {
    bpm: 105,
    build() {
      placeNotes('drums', 'kick', [0, 3, 10, 16, 19, 26]);
      placeNotes('drums', 'snare', [4, 12, 20, 28]);
      placeNotes('drums', 'hat', everyNthStep(1));
      placeNotes('drums', 'ohat', [14, 30]);

      placeNotes('bass', 'E1', [0, 3, 16, 19], 2);
      placeNotes('bass', 'G1', [6, 22]);
      placeNotes('bass', 'A1', [8, 24], 2);
      placeNotes('bass', 'E2', [10]);
      placeNotes('bass', 'D2', [14, 30]);
      placeNotes('bass', 'B1', [26]);

      placeNotes('guitar', ['E3', 'G#3', 'D4'], [2, 5, 7, 10, 13, 15, 18, 21, 23, 26, 29, 31]);
      placeNotes('piano', ['E3', 'G3', 'B3', 'D4'], [0, 6, 16, 22], 3);
    },
  },
  Reggae: {
    bpm: 76,
    build() {
      placeNotes('drums', 'kick', [8, 24]);
      placeNotes('drums', 'snare', [8, 24]);
      placeNotes('drums', 'hat', everyNthStep(2));

      placeNotes('bass', 'A1', [0], 6);
      placeNotes('bass', 'C2', [8], 4);
      placeNotes('bass', 'D2', [12], 4);
      placeNotes('bass', 'G1', [16], 6);
      placeNotes('bass', 'B1', [24], 4);
      placeNotes('bass', 'D2', [28], 4);

      placeNotes('guitar', ['A2', 'E3', 'A3'], [2, 6, 10, 14]);
      placeNotes('guitar', ['D3', 'A3', 'D4'], [18, 22, 26, 30]);

      placeNotes('piano', ['A3', 'C4'], [0, 4, 8, 12]);
      placeNotes('piano', ['D4', 'F4'], [16, 20, 24, 28]);
    },
  },
  'Pop ballad': {
    bpm: 70,
    build() {
      placeNotes('drums', 'kick', [0, 10, 16]);
      placeNotes('drums', 'snare', [8, 24]);
      placeNotes('drums', 'hat', everyNthStep(4));

      placeNotes('bass', 'C2', [0, 8], 8);
      placeNotes('bass', 'G1', [16, 24], 8);

      placeNotes('piano', 'C3', [0], 4);
      placeNotes('piano', 'G3', [2, 10, 14], 2);
      placeNotes('piano', 'C4', [4, 8, 12], 2);
      placeNotes('piano', 'E4', [6], 2);
      placeNotes('piano', 'D3', [16], 4);
      placeNotes('piano', 'G3', [18, 26, 30], 2);
      placeNotes('piano', 'B3', [20, 24, 28], 2);
      placeNotes('piano', 'D4', [22], 2);

      placeNotes('guitar', ['C3', 'E3', 'G3', 'C4'], [0], 16);
      placeNotes('guitar', ['B2', 'D3', 'G3', 'B3'], [16], 16);
    },
  },
  'Blank canvas': {
    bpm: 100,
    build() {},
  },
};
