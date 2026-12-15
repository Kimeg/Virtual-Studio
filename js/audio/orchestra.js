/**
 * Orchestral and brass synth profiles.
 * Every instrument has three presets (matching the labels in tracks.js);
 * each preset is a patch as described in `playSynthTone`.
 */
import { noteToHz } from './notes.js';
import { playSynthTone } from './synth.js';

const ORCHESTRA_PROFILES = {
  trumpet: [
    { osc: [['sawtooth', 1, 0, 0.72], ['square', 2, 4, 0.18]], peak: 0.48, a: 0.035, d: 0.45, s: 0.72, r: 0.16, lp: [5200, 1700] },
    { osc: [['sawtooth', 1, -5, 0.55], ['triangle', 2, 0, 0.12]], peak: 0.38, a: 0.055, d: 0.5, s: 0.55, r: 0.2, lp: [2600, 900] },
    { osc: [['sawtooth', 1, 0, 0.65], ['sawtooth', 1, 7, 0.2]], peak: 0.46, a: 0.018, d: 0.4, s: 0.68, r: 0.12, lp: [6500, 2100] },
  ],
  trombone: [
    { osc: [['sawtooth', 1, 0, 0.55], ['triangle', 2, -3, 0.18]], peak: 0.5, a: 0.07, d: 0.5, s: 0.75, r: 0.2, lp: [3000, 900] },
    { osc: [['triangle', 1, 0, 0.7], ['sawtooth', 2, 0, 0.12]], peak: 0.36, a: 0.1, d: 0.6, s: 0.6, r: 0.24, lp: [1900, 650] },
    { osc: [['sawtooth', 1, -4, 0.5], ['sawtooth', 1, 4, 0.5]], peak: 0.45, a: 0.04, d: 0.4, s: 0.7, r: 0.18, lp: [4200, 1200] },
  ],
  clarinet: [
    { osc: [['square', 1, 0, 0.42], ['sine', 3, 0, 0.18]], peak: 0.4, a: 0.045, d: 0.45, s: 0.72, r: 0.18, lp: [3600, 1300] },
    { osc: [['triangle', 1, 0, 0.65], ['square', 3, 0, 0.1]], peak: 0.35, a: 0.08, d: 0.6, s: 0.62, r: 0.22, lp: [2400, 850] },
    { osc: [['square', 1, 0, 0.35], ['sine', 5, 0, 0.12]], peak: 0.38, a: 0.025, d: 0.5, s: 0.7, r: 0.15, lp: [5000, 1700] },
  ],
  flute: [
    { osc: [['sine', 1, 0, 0.8], ['sine', 2, 0, 0.12]], peak: 0.32, a: 0.06, d: 0.5, s: 0.8, r: 0.22, lp: [8000, 3600] },
    { osc: [['sine', 1, 0, 0.7], ['triangle', 2, 0, 0.12]], peak: 0.25, a: 0.16, d: 0.7, s: 0.72, r: 0.35, lp: [6500, 2600] },
    { osc: [['sine', 1, 0, 0.75], ['sine', 3, 0, 0.12]], peak: 0.3, a: 0.025, d: 0.35, s: 0.65, r: 0.12, lp: [9000, 4200] },
  ],
  violin: [
    { osc: [['sawtooth', 1, -4, 0.42], ['sawtooth', 1, 4, 0.42], ['sine', 2, 0, 0.1]], peak: 0.38, a: 0.12, d: 0.5, s: 0.8, r: 0.28, lp: [5200, 1800] },
    { osc: [['triangle', 1, -3, 0.45], ['triangle', 1, 3, 0.45], ['sine', 2, 0, 0.12]], peak: 0.32, a: 0.2, d: 0.7, s: 0.78, r: 0.4, lp: [4200, 1500] },
    { osc: [['sawtooth', 1, 0, 0.5], ['square', 2, 0, 0.08]], peak: 0.4, a: 0.008, d: 0.28, s: 0.3, r: 0.08, lp: [6000, 1900] },
  ],
  cello: [
    { osc: [['sawtooth', 1, -3, 0.42], ['sawtooth', 1, 3, 0.42], ['sine', 0.5, 0, 0.2]], peak: 0.48, a: 0.13, d: 0.55, s: 0.8, r: 0.3, lp: [2600, 700] },
    { osc: [['triangle', 1, 0, 0.7], ['sine', 2, 0, 0.15]], peak: 0.4, a: 0.2, d: 0.7, s: 0.78, r: 0.38, lp: [1800, 550] },
    { osc: [['triangle', 1, 0, 0.65], ['sine', 2, 0, 0.12]], peak: 0.42, a: 0.005, d: 0.3, s: 0.08, r: 0.12, lp: [3200, 900] },
  ],
  saxophone: [
    { osc: [['sawtooth', 1, 0, 0.55], ['square', 2, 5, 0.12]], peak: 0.42, a: 0.05, d: 0.5, s: 0.72, r: 0.2, lp: [4200, 1200] },
    { osc: [['sawtooth', 1, -6, 0.4], ['triangle', 2, 0, 0.18]], peak: 0.35, a: 0.1, d: 0.6, s: 0.65, r: 0.25, lp: [3000, 850] },
    { osc: [['square', 1, 0, 0.35], ['sawtooth', 2, 0, 0.12]], peak: 0.4, a: 0.025, d: 0.45, s: 0.6, r: 0.16, lp: [5200, 1500] },
  ],
};

/**
 * Play one orchestral note using the track's selected preset.
 * Unknown instrument ids fall back to the flute profile.
 */
export function playOrchestraNote(track, bus, noteId, time, duration) {
  const presets = ORCHESTRA_PROFILES[track.id] || ORCHESTRA_PROFILES.flute;
  const patch = presets[(track.sound || 0) % presets.length];
  playSynthTone(bus, { f: noteToHz(noteId), ...patch }, time, duration);
}
