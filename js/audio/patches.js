/**
 * Synth patches for the piano, guitar and bass sound presets.
 *
 * Each array is indexed by the track's selected sound (the dropdown in its
 * channel strip). Index 0 is the default. Patch fields are documented on
 * `playSynthTone` in synth.js; the base frequency `f` is added at play time.
 */

/** Dropdown labels for the non-orchestral tracks. Order matches the patch arrays. */
export const SOUND_PRESETS = {
  drums: ['Studio kit', '808 kit', 'Soft kit'],
  piano: ['Digital piano', 'Warm piano', 'Bell keys', 'Electric piano'],
  guitar: ['Electric guitar', 'Clean guitar', 'Muted pluck', 'Synth lead'],
  bass: ['Bass guitar', 'Deep sub', 'Picked bass', 'Synth bass'],
};

export const INSTRUMENT_PATCHES = {
  piano: [
    // Digital piano
    { osc: [['triangle', 1, 0, 0.7], ['sine', 2, 0, 0.25], ['sine', 3, 0, 0.1]], peak: 0.5, a: 0.005, d: 2, s: 0.05, r: 0.3, lp: [4500, 900] },
    // Warm piano
    { osc: [['sine', 1, 0, 0.8], ['triangle', 2, -3, 0.2]], peak: 0.42, a: 0.012, d: 1.5, s: 0.08, r: 0.45, lp: [3000, 700] },
    // Bell keys
    { osc: [['sine', 1, 0, 0.7], ['sine', 2, 0, 0.5], ['sine', 3, 0, 0.25]], peak: 0.4, a: 0.002, d: 1.2, s: 0.03, r: 0.18, lp: [7000, 1800] },
    // Electric piano
    { osc: [['triangle', 1, 0, 0.7], ['sine', 2, 4, 0.35]], peak: 0.45, a: 0.008, d: 1.2, s: 0.12, r: 0.25, lp: [5000, 1200] },
  ],

  guitar: [
    // Electric guitar (distorted)
    { osc: [['sawtooth', 1, -7, 0.5], ['sawtooth', 1, 7, 0.5], ['square', 2, 0, 0.08]], peak: 0.4, a: 0.004, d: 1.4, s: 0.2, r: 0.12, lp: [4000, 1400], dist: 45 },
    // Clean guitar
    { osc: [['triangle', 1, -4, 0.55], ['triangle', 1, 4, 0.55], ['sine', 2, 0, 0.08]], peak: 0.36, a: 0.008, d: 1.1, s: 0.14, r: 0.22, lp: [3600, 900] },
    // Muted pluck
    { osc: [['triangle', 1, 0, 0.7], ['sine', 2, 0, 0.12]], peak: 0.32, a: 0.003, d: 0.45, s: 0.05, r: 0.1, lp: [5000, 1300] },
    // Synth lead
    { osc: [['sawtooth', 1, -8, 0.45], ['sawtooth', 1, 8, 0.45]], peak: 0.35, a: 0.02, d: 0.8, s: 0.22, r: 0.2, lp: [2500, 700] },
  ],

  bass: [
    // Bass guitar
    { osc: [['sawtooth', 1, 0, 0.6], ['sine', 0.5, 0, 0.9]], peak: 0.75, a: 0.01, d: 0.6, s: 0.35, r: 0.15, lp: [1000, 260] },
    // Deep sub
    { osc: [['sine', 1, 0, 1]], peak: 0.8, a: 0.01, d: 0.4, s: 0.5, r: 0.18, lp: [400, 120] },
    // Picked bass
    { osc: [['triangle', 1, 0, 0.7], ['sawtooth', 1, 0, 0.3]], peak: 0.65, a: 0.003, d: 0.35, s: 0.28, r: 0.1, lp: [1300, 320] },
    // Synth bass
    { osc: [['square', 1, 0, 0.35], ['sine', 0.5, 0, 0.8]], peak: 0.65, a: 0.015, d: 0.55, s: 0.35, r: 0.16, lp: [700, 180] },
  ],
};
