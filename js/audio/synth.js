/**
 * Low-level sound generation shared by every instrument:
 * a subtractive synth voice and a sample-buffer player.
 */
import { audioCtx } from './context.js';

/**
 * Waveshaper curve for guitar overdrive. Higher `amount` = more distortion.
 * @param {number} amount
 * @returns {Float32Array}
 */
function createDistortionCurve(amount) {
  const curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = i / 128 - 1;
    curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

/**
 * Play one note with a multi-oscillator subtractive synth voice.
 *
 * Patch shape:
 *   f     base frequency in Hz
 *   osc   list of [waveType, frequencyMultiplier, detuneCents, level]
 *   peak  peak amplitude after the attack
 *   a, d  attack and decay times (seconds)
 *   s     sustain level (exponential ramp target, must be > 0)
 *   r     release time (seconds)
 *   lp    [startHz, endHz] lowpass filter sweep over attack + decay
 *   dist  (optional) distortion amount
 *
 * @param {AudioNode} bus       destination node
 * @param {object} patch        see above
 * @param {number} time         start time (audioCtx clock)
 * @param {number} duration     time until note-off, in seconds
 */
export function playSynthTone(bus, patch, time, duration) {
  const envGain = audioCtx.createGain();
  const releaseGain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  // Amplitude attack & decay
  envGain.gain.setValueAtTime(0.0001, time);
  envGain.gain.linearRampToValueAtTime(patch.peak, time + patch.a);
  envGain.gain.exponentialRampToValueAtTime(patch.s, time + patch.a + patch.d);

  // Lowpass filter sweep
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(patch.lp[0], time);
  filter.frequency.exponentialRampToValueAtTime(patch.lp[1], time + patch.a + patch.d);

  const stopTime = time + duration + patch.r + 0.05;

  patch.osc.forEach(([type, multiplier, detune, level]) => {
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = patch.f * multiplier;
    osc.detune.value = detune;
    oscGain.gain.value = level;

    osc.connect(oscGain);
    oscGain.connect(envGain);
    osc.start(time);
    osc.stop(stopTime);
  });

  envGain.connect(filter);
  let outputNode = filter;

  if (patch.dist) {
    const shaper = audioCtx.createWaveShaper();
    shaper.curve = createDistortionCurve(patch.dist);
    shaper.oversample = '4x';
    filter.connect(shaper);
    outputNode = shaper;
  }

  outputNode.connect(releaseGain);
  releaseGain.connect(bus);

  // Release stage at note-off
  releaseGain.gain.setValueAtTime(1, time + duration);
  releaseGain.gain.exponentialRampToValueAtTime(0.0001, time + duration + patch.r);
}

/**
 * Play a decoded audio buffer (used for custom stems).
 * @param {AudioNode} bus
 * @param {AudioBuffer|null} buffer
 * @param {number} [time]      defaults to "now"
 * @param {number|null} [duration]  optional max playback length in seconds
 */
export function playBuffer(bus, buffer, time = audioCtx.currentTime + 0.01, duration = null) {
  if (!buffer) return;
  const src = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  src.buffer = buffer;
  gain.gain.value = 0.8;

  src.connect(gain);
  gain.connect(bus);
  src.start(time, 0, duration ? Math.min(duration, buffer.duration) : undefined);
}
