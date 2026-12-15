# Virtual Studio

A browser-based multi-track step sequencer and synthesizer built with vanilla JavaScript and the Web Audio API. No frameworks, no build step, no dependencies.

Pick a genre, edit the pattern on a piano-roll grid, mix 11 synthesized instruments, and (optionally) upload an MP3/WAV to make approximate stems you can play from the sequencer.

![alt text](./assets/images/app.png)

## Features

- **11 instruments, all synthesized in the browser**: drum kit, digital piano, electric guitar, bass, trumpet, trombone, clarinet, flute, violin, cello and saxophone.
- **Sound presets** per instrument (e.g. Studio kit / 808 kit, Warm piano / Bell keys, Clean guitar / Deep sub).
- **Piano-roll editor** with two views: *All tracks* on one sheet, or a zoomed *Track editor*. Click or drag to draw notes, click a note to remove it.
- **Straight and triplet note lengths**, from 1/16 up to a full bar.
- **Genre examples**: Rock, Hip-hop, House, Funk, Reggae, Pop ballad, or a blank canvas.
- **Mixer**: per-track volume, mute, and color, plus a master volume.
- **Transport**: play, pause, stop, loop, tempo (40–240 BPM), 1–16 bar sheet length, and a bar·beat·step LCD. Space toggles play/pause.
- **Audio lab**: upload an MP3/WAV and create approximate drum, piano or guitar stems using band-pass filtering, then use them as custom sounds. *This is simple filtering, not AI source separation.*
- Light and dark themes (follows your system setting).

## Getting started

**Just want to use it?** Open `index.html` in your browser. It loads a pre-built bundle (`dist/app.js`), so no server or install is needed.

Browsers require a user gesture before audio can start, so sound begins when you press **Play** or click a note.

### Developing

The source lives in `js/` as ES modules. The page loads the bundled copy in `dist/`, so rebuild after editing any file in `js/`:

```bash
npm install        # once, installs esbuild
npm run build      # js/ -> dist/app.js
npm run watch      # rebuild automatically on save
```

`dist/app.js` is committed on purpose so the app (and GitHub Pages) works without a build step. Remember to rebuild before committing.

> **Why a bundle?** Browsers block ES modules on `file://`, so opening a module-based page by double-click shows only the static HTML. The bundle avoids that. If you prefer to run the modules directly, serve the folder (`npm run serve`) and change the script tag in `index.html` to `<script type="module" src="js/main.js"></script>`.

## Project structure

```
.
├── index.html            Page markup (loads dist/app.js)
├── styles.css            Themes, layout, piano-roll styling
├── package.json          Build scripts (esbuild)
├── dist/
│   └── app.js            Generated bundle of js/ (run `npm run build`)
└── js/
    ├── main.js           Entry point: wires everything together
    ├── config.js         Shared constants (grid size, timing, defaults)
    │
    ├── audio/            Sound engine (no DOM access)
    │   ├── context.js        AudioContext, master chain, session bus, noise buffer
    │   ├── notes.js          Note names, pitch -> Hz, piano-roll row generation
    │   ├── synth.js          Subtractive synth voice + sample-buffer player
    │   ├── drums.js          Synthesized drum hits
    │   ├── orchestra.js      Brass / woodwind / string patches
    │   ├── patches.js        Piano / guitar / bass patches and preset names
    │   ├── instruments.js    playInstrument(): picks the right engine for a track
    │   └── stemExtractor.js  Band-pass "stem" extraction from uploaded audio
    │
    ├── state/            Application data
    │   ├── tracks.js         Track definitions + per-track runtime state
    │   └── store.js          Shared UI and transport state objects
    │
    ├── data/
    │   └── genrePresets.js   Example patterns for each genre
    │
    ├── ui/               DOM rendering and user interaction
    │   ├── pianoRoll.js      Grid rendering, header controls, note drawing
    │   ├── channelStrips.js  Sidebar mixer (volume, mute, color, sound)
    │   ├── genreSelector.js  Genre dropdown
    │   └── audioLab.js       File upload and stem chips
    │
    ├── transport/        Playback
    │   ├── scheduler.js      Lookahead note scheduler
    │   ├── playback.js       Play / pause / stop + button states
    │   ├── playhead.js       Playhead and LCD animation loop
    │   └── controls.js       Transport buttons, loop, bar count, Space key
    │
    └── utils/
        └── dom.js            $() query helper
```

### How the pieces fit together

```
 ui/*  ──edits──▶  state/tracks.js  ◀──reads──  transport/scheduler.js
   │                (track.pattern)                      │
   │                                                     ▼
   └──────auditions───────▶ audio/instruments.js ◀──plays notes
                                     │
                                     ▼
                    track bus → session bus → master → speakers
```

- **Patterns** are stored per track as `{ "<rowId>|<step>": lengthInSteps }`, e.g. `{ "kick|0": 1, "C4|8": 4 }`.
- **Dependencies point one way**: `audio/` knows nothing about the UI; `ui/` and `transport/` use `audio/` and `state/`.
- **Mutable state** lives on the `ui` and `transport` objects in `state/store.js` (ES module imports can't be reassigned, so values are properties on a shared object).
- **Timing** uses a lookahead scheduler: a 25 ms timer queues notes that fall in the next 120 ms on the audio clock, so playback stays tight even if the page is busy. The visual playhead follows the audio clock separately.

## Extending the app

**Add a genre**: add an entry to `GENRE_PRESETS` in `js/data/genrePresets.js`. It shows up in the dropdown automatically.

```js
'My genre': {
  bpm: 110,
  build() {
    placeNotes('drums', 'kick', [0, 8, 16, 24]);
    placeNotes('bass', 'E1', [0, 16], 8);
  },
},
```

**Add a sound preset to piano, guitar or bass**: add a patch to the array in `js/audio/patches.js` and its name to `SOUND_PRESETS`. Patch fields are documented on `playSynthTone` in `js/audio/synth.js`.

**Add an orchestral instrument**: add a row to `ORCHESTRAL_TRACK_CONFIGS` in `js/state/tracks.js` (id, name, MIDI range, color, three sound names) and three patches under the same id in `js/audio/orchestra.js`.

**Add a new kind of instrument**: add the track in `js/state/tracks.js`, add a `--c-<id>` color in `styles.css`, and handle it in `js/audio/instruments.js`.

## Browser support

Any modern browser with Web Audio and ES module support (current Chrome, Edge, Firefox and Safari).

## Limitations

- Stem extraction is approximate band-pass filtering and will not cleanly separate real mixes.
- Patterns are not saved; reloading the page resets to the Rock example.
- Playback uses the browser's audio output only (no MIDI import/export or audio export yet).

## License

Add a license of your choice (for example MIT) before publishing.
