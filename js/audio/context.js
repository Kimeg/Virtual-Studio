/**
 * Web Audio setup and master routing.
 *
 * Signal flow:
 *   track bus -> sessionGain -> masterGain -> compressor -> speakers
 *
 * `sessionGain` sits between the tracks and the master so that pressing Stop
 * can instantly fade out every sounding voice by swapping in a fresh node.
 */

const AudioContextClass = window.AudioContext || window.webkitAudioContext;

export const audioCtx = new AudioContextClass();

export const masterGain = audioCtx.createGain();
masterGain.gain.value = 0.8;

const compressor = audioCtx.createDynamicsCompressor();
masterGain.connect(compressor);
compressor.connect(audioCtx.destination);

/** Current session bus. Read-only for other modules (it is replaced on Stop). */
export let sessionGain = audioCtx.createGain();
sessionGain.connect(masterGain);

/**
 * Create the bus for a track and attach it to the current session.
 * @returns {GainNode}
 */
export function createTrackBus() {
  const bus = audioCtx.createGain();
  bus.connect(sessionGain);
  return bus;
}

/**
 * Fade out everything currently playing and start a clean session bus.
 * Scheduled-but-unplayed notes die with the retired bus.
 * @param {GainNode[]} trackBuses  buses to re-attach to the new session
 */
export function resetSessionBus(trackBuses) {
  const retiring = sessionGain;
  retiring.gain.setTargetAtTime(0, audioCtx.currentTime, 0.015);
  setTimeout(() => retiring.disconnect(), 200);

  sessionGain = audioCtx.createGain();
  sessionGain.connect(masterGain);

  trackBuses.forEach((bus) => {
    bus.disconnect();
    bus.connect(sessionGain);
  });
}

/** Two seconds of white noise, shared by all percussion voices. */
export const noiseBuffer = (() => {
  const length = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    channel[i] = Math.random() * 2 - 1;
  }
  return buffer;
})();
