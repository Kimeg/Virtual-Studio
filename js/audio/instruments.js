/**
 * Single entry point for making sound from a track.
 * The sequencer, the piano roll (auditioning), and the row labels all call
 * `playInstrument`; it decides which engine to use.
 */
import { noteToHz } from './notes.js';
import { playSynthTone, playBuffer } from './synth.js';
import { playDrumHit, play808Kick } from './drums.js';
import { playOrchestraNote } from './orchestra.js';
import { INSTRUMENT_PATCHES } from './patches.js';

/**
 * Trigger a note (or drum hit) on a track, honouring its selected sound preset.
 * Priority: custom stem > orchestral voice > drums > piano/guitar/bass patches.
 *
 * @param {object} track     a track from state/tracks.js
 * @param {AudioNode} bus    destination (normally `track.bus`)
 * @param {string} rowId     note id ("C4") or drum id ("kick")
 * @param {number} time      start time (audioCtx clock)
 * @param {number} duration  note length in seconds
 */
export function playInstrument(track, bus, rowId, time, duration) {
  if (track.customBuffer) {
    playBuffer(bus, track.customBuffer, time, duration);
    return;
  }

  if (track.orchestra) {
    playOrchestraNote(track, bus, rowId, time, duration);
    return;
  }

  if (track.isDrum) {
    const useDeepKick = track.sound === 1 && rowId === 'kick';
    if (useDeepKick) play808Kick(bus, time);
    else playDrumHit(bus, rowId, time);
    return;
  }

  const patches = INSTRUMENT_PATCHES[track.id];
  const patch = patches[track.sound] || patches[0];
  playSynthTone(bus, { f: noteToHz(rowId), ...patch }, time, duration);
}
