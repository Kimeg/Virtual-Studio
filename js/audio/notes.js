/** Pitch helpers: note names, frequencies, and piano-roll row generation. */

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Convert a pitch name like "C#4" into a frequency in Hz (A4 = 440 Hz).
 * @param {string} noteId
 * @returns {number}
 */
export function noteToHz(noteId) {
  const match = /^([A-G]#?)(\d)$/.exec(noteId);
  const pitchClass = NOTE_NAMES.indexOf(match[1]);
  const octave = Number(match[2]);
  const midiNumber = (octave + 1) * 12 + pitchClass;
  return 440 * Math.pow(2, (midiNumber - 69) / 12);
}

/**
 * Build piano-roll rows for a MIDI range, highest note first
 * (so high notes appear at the top of the grid).
 * @param {number} lowMidi
 * @param {number} highMidi
 * @returns {{id: string, label: string, isBlackKey: boolean}[]}
 */
export function buildNoteRange(lowMidi, highMidi) {
  const rows = [];
  for (let midi = highMidi; midi >= lowMidi; midi--) {
    const name = NOTE_NAMES[midi % 12];
    const octave = Math.floor(midi / 12) - 1;
    rows.push({
      id: `${name}${octave}`,
      label: `${name.replace('#', '♯')}${octave}`,
      isBlackKey: name.includes('#'),
    });
  }
  return rows;
}
