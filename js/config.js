/**
 * Shared constants. Change these to tune layout, timing, and defaults
 * without hunting through the rest of the code.
 */

/** Width of one sequencer step in pixels (must match `--cw` in styles.css). */
export const CELL_WIDTH = 26;

/** Grid resolution: the sequencer works in 16th-note steps. */
export const STEPS_PER_BAR = 16;
export const STEPS_PER_BEAT = 4;

/** Length of the pattern when the app first loads (2 bars). */
export const DEFAULT_TOTAL_STEPS = 32;

/** Genre presets are authored for a 2-bar (32 step) pattern. */
export const PRESET_STEPS = 32;

/** Scheduler timing: how far ahead to queue audio, and how often to check. */
export const SCHEDULE_AHEAD_SECONDS = 0.12;
export const SCHEDULER_INTERVAL_MS = 25;

/** Fallback tempo if the BPM input is empty or invalid. */
export const FALLBACK_BPM = 100;
