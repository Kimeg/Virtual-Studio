/**
 * Virtual Studio — entry point.
 * Imports are kept in dependency order; `init()` wires everything together.
 */
import { TRACKS } from './state/tracks.js';
import { initChannelStrips, selectTrack } from './ui/channelStrips.js';
import { initPianoRollEvents } from './ui/pianoRoll.js';
import { initGenreSelector, loadGenre } from './ui/genreSelector.js';
import { initAudioLab } from './ui/audioLab.js';
import { initTransport } from './transport/controls.js';
import { updateTransportUI } from './transport/playback.js';
import { startPlayheadAnimationLoop } from './transport/playhead.js';

function init() {
  initChannelStrips();
  initPianoRollEvents();
  initGenreSelector();
  initAudioLab();
  initTransport();

  selectTrack(TRACKS[0]);
  loadGenre('Rock');
  updateTransportUI();
  startPlayheadAnimationLoop();
}

init();
