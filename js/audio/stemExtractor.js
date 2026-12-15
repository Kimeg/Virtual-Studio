/**
 * Approximate "stem" extraction using simple band-pass filtering.
 * This is NOT AI source separation; it just isolates a frequency band
 * (and, for drums, emphasizes transients).
 */
import { audioCtx } from './context.js';

/** Frequency band (Hz) kept for each stem type. */
const STEM_BANDS = {
  drums: { low: 35, high: 180 },
  piano: { low: 180, high: 3500 },
  guitar: { low: 500, high: 6500 },
};

/**
 * @param {AudioBuffer} sourceBuffer
 * @param {'drums'|'piano'|'guitar'} stemId
 * @returns {AudioBuffer} a new buffer containing the filtered audio
 */
export function extractStemBuffer(sourceBuffer, stemId) {
  const { sampleRate, numberOfChannels, length } = sourceBuffer;
  const output = audioCtx.createBuffer(numberOfChannels, length, sampleRate);
  const band = STEM_BANDS[stemId] || STEM_BANDS.guitar;

  // One-pole filter coefficients: (low-pass at `high`) minus (low-pass at `low`) = band-pass.
  const alphaLow = 1 - Math.exp((-2 * Math.PI * band.high) / sampleRate);
  const alphaHigh = 1 - Math.exp((-2 * Math.PI * band.low) / sampleRate);

  for (let ch = 0; ch < numberOfChannels; ch++) {
    const src = sourceBuffer.getChannelData(ch);
    const dst = output.getChannelData(ch);
    let lowState = 0;
    let highState = 0;
    let prevSample = 0;

    for (let i = 0; i < length; i++) {
      lowState += alphaLow * (src[i] - lowState);
      highState += alphaHigh * (src[i] - highState);
      const bandPassed = lowState - highState;

      if (stemId === 'drums') {
        // Emphasize sudden changes (hits) and attenuate sustained material.
        const transient = Math.abs(src[i] - prevSample);
        dst[i] = bandPassed * Math.min(1, transient * 18 + 0.12);
        prevSample = src[i];
      } else {
        dst[i] = bandPassed;
      }
    }
  }

  return output;
}
