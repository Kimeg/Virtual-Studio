/**
 * Track definitions: names, note ranges, colors, and per-track runtime state
 * (volume, mute, selected sound, pattern, audio bus).
 *
 * To add a new instrument, add an entry here, give it patches (audio/patches.js
 * or audio/orchestra.js), and give it a `--c-<id>` color in styles.css.
 */
import { buildNoteRange } from '../audio/notes.js';
import { createTrackBus } from '../audio/context.js';

const DRUM_ROWS = [
  ['crash', 'Crash'],
  ['ohat', 'Open hat'],
  ['hat', 'Hi-hat'],
  ['clap', 'Clap'],
  ['snare', 'Snare'],
  ['tom1', 'Tom 1'],
  ['tom2', 'Tom 2'],
  ['kick', 'Kick'],
].map(([id, label]) => ({ id, label }));

/** [id, name, lowest MIDI note, highest MIDI note, color, three sound names] */
const ORCHESTRAL_TRACK_CONFIGS = [
  ['trumpet', 'Trumpet', 58, 82, '#ffb347', ['Bright trumpet', 'Muted trumpet', 'Jazz trumpet']],
  ['trombone', 'Trombone', 40, 64, '#e6a15c', ['Tenor trombone', 'Muted trombone', 'Brass section']],
  ['clarinet', 'Clarinet', 55, 79, '#66d6b3', ['Concert clarinet', 'Warm clarinet', 'Reed clarinet']],
  ['flute', 'Flute', 60, 84, '#7bdcff', ['Concert flute', 'Soft flute', 'Piccolo']],
  ['violin', 'Violin', 55, 79, '#f28ab2', ['Solo violin', 'Warm strings', 'Staccato violin']],
  ['cello', 'Cello', 36, 60, '#b69cff', ['Solo cello', 'Warm cello', 'Pizzicato cello']],
  ['saxophone', 'Saxophone', 48, 72, '#f3d36b', ['Alto sax', 'Tenor sax', 'Breathy sax']],
];

export const TRACKS = [
  { id: 'drums', name: 'Drum kit', isDrum: true, vol: 85, rows: DRUM_ROWS },
  { id: 'piano', name: 'Digital piano', isDrum: false, vol: 80, rows: buildNoteRange(48, 72) },
  { id: 'guitar', name: 'Electric guitar', isDrum: false, vol: 70, rows: buildNoteRange(40, 64) },
  { id: 'bass', name: 'Bass guitar', isDrum: false, vol: 85, rows: buildNoteRange(28, 52) },
  ...ORCHESTRAL_TRACK_CONFIGS.map(([id, name, lowMidi, highMidi, color, sounds]) => ({
    id,
    name,
    isDrum: false,
    orchestra: true,
    vol: 72,
    color,
    sounds,
    rows: buildNoteRange(lowMidi, highMidi),
  })),
];

export const getTrackById = (id) => TRACKS.find((track) => track.id === id);

/** Apply a track's volume and mute state to its audio bus. */
export function applyTrackGain(track) {
  track.bus.gain.value = track.mute ? 0 : track.vol / 100;
}

/*
 * Runtime fields added to every track:
 *   bus          GainNode feeding the session bus
 *   mute         boolean
 *   sound        index of the selected sound preset
 *   pattern      { "<rowId>|<step>": lengthInSteps }
 *   customBuffer AudioBuffer from the Audio lab, or null
 */
TRACKS.forEach((track) => {
  track.bus = createTrackBus();
  track.mute = false;
  track.sound = 0;
  track.pattern = {};
  track.customBuffer = null;
  applyTrackGain(track);

  // Built-in tracks get their color from styles.css; orchestral ones define theirs here.
  if (track.color) {
    document.documentElement.style.setProperty(`--c-${track.id}`, track.color);
  }
});
