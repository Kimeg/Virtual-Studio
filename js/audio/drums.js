/** Synthesized drum kit: filtered noise bursts and pitch-swept oscillators. */
import { audioCtx, noiseBuffer } from './context.js';

/**
 * Play a drum hit from the default "Studio kit".
 * @param {AudioNode} bus
 * @param {'kick'|'snare'|'hat'|'ohat'|'tom1'|'tom2'|'crash'|'clap'} drumId
 * @param {number} time  start time (audioCtx clock)
 */
export function playDrumHit(bus, drumId, time) {
  /** A burst of filtered noise (hats, snare body, clap, crash). */
  const triggerNoise = (filterType, freq, peak, decay, delay = 0) => {
    const src = audioCtx.createBufferSource();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    const startAt = time + delay;

    src.buffer = noiseBuffer;
    filter.type = filterType;
    filter.frequency.value = freq;

    gain.gain.setValueAtTime(peak, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + decay);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(startAt);
    src.stop(startAt + decay + 0.05);
  };

  /** An oscillator that drops in pitch (kick, toms, snare tone). */
  const triggerPitchSweep = (startFreq, endFreq, peak, decay, waveType = 'sine') => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = waveType;
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + decay * 0.6);

    gain.gain.setValueAtTime(peak, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + decay);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(time);
    osc.stop(time + decay + 0.05);
  };

  const drums = {
    kick: () => triggerPitchSweep(150, 42, 1.4, 0.5),
    snare: () => {
      triggerNoise('highpass', 1500, 0.8, 0.2);
      triggerPitchSweep(220, 120, 0.5, 0.12, 'triangle');
    },
    hat: () => triggerNoise('highpass', 7500, 0.45, 0.05),
    ohat: () => triggerNoise('highpass', 7500, 0.45, 0.35),
    tom1: () => triggerPitchSweep(230, 110, 1.0, 0.3),
    tom2: () => triggerPitchSweep(150, 70, 1.0, 0.42),
    crash: () => triggerNoise('highpass', 5000, 0.6, 1.5),
    clap: () => [0, 0.012, 0.026].forEach((offset) => triggerNoise('bandpass', 1500, 0.8, 0.12, offset)),
  };

  drums[drumId]();
}

/** The long, low kick used by the "808 kit" sound preset. */
export function play808Kick(bus, time) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(100, time);
  osc.frequency.exponentialRampToValueAtTime(35, time + 0.35);
  gain.gain.setValueAtTime(1.2, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.4);
  osc.connect(gain);
  gain.connect(bus);
  osc.start(time);
  osc.stop(time + 0.42);
}
