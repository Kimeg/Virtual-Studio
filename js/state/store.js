/**
 * Shared mutable application state.
 *
 * ES module bindings can't be reassigned from other modules, so mutable values
 * live as properties on these two objects. Import the object and read/write
 * its properties.
 */
import { DEFAULT_TOTAL_STEPS } from '../config.js';
import { TRACKS } from './tracks.js';

/** Editor and UI state. */
export const ui = {
  selectedTrack: TRACKS[0],
  noteLength: 1, // in 16th-note steps; fractional values are triplets
  editorView: 'all', // 'all' | 'single'
  hideUnusedRows: true,
  totalSteps: DEFAULT_TOTAL_STEPS,

  playheadEl: null, // re-created every time the roll re-renders
  isDrawing: false,
  drawMode: 'add', // 'add' | 'del'

  uploadedAudioBuffer: null, // decoded file in the Audio lab
};

/** Transport and scheduler state. */
export const transport = {
  isPlaying: false,
  isPaused: false,
  isEnding: false, // loop is off and the last step has been scheduled
  isLooping: true,

  endTime: 0, // audio-clock time when a non-looping song finishes
  currentScheduleStep: 0, // next step to hand to the scheduler
  nextNoteTime: 0, // audio-clock time of that step
  visualStepQueue: [], // { step, time } entries the playhead catches up with
  schedulerTimer: null,
  displayStep: 0, // step currently shown by the playhead / LCD
};
