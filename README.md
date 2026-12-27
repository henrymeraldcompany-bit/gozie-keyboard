# GOZIE KEYBOARD

A standalone browser-based arranger workstation, inspired by the functional categories of high-end arranger hardware. Original synthesized voices and original generic accompaniment patterns; no Yamaha firmware, sample library, style data, branding, or demos imported. Free static hosting, local-first, no account required.

## Use

Open the GitHub Pages app, tap Enable sound, then play the touch keyboard, computer keys (A W S E D F T G Y H U J K), or a supported Web MIDI controller. The left chord zone changes accompaniment harmony, or select chord root and quality on Performance. Use Start/Stop, Sync Start, section controls, voice layers, mixer, and registration memory. Saved settings remain on the device. The offline indicator confirms the current worker cache is complete. Install from the browser menu where supported.

## Feature delivery / parity tracker

Benchmark: [Genos2 overview](https://usa.yamaha.com/musical-instruments/keyboards/products/arranger-workstations/genos2/) and [official specifications](https://usa.yamaha.com/musical-instruments/keyboards/products/arranger-workstations/genos2/specs.html). The independent app has **not** achieved complete parity. Every milestone must implement and test real behavior; placeholders do not count.

| Area | 0.9 implementation | Remaining to approximate the flagship |
|---|---|---|
| Touch interface | Responsive workstation, landscape stage with full-width keybed, all visible keys fit without horizontal scrolling, 88-key range overview and octave navigation, full-screen control, fixed compact non-scrolling primary control deck, automatic clockwise full-app rotation on portrait phones and native landscape orientation in supported installed PWAs, animated splash, 24/36/61/88-key ranges, glissando, QWERTY, polyphonic touch | Accessible performance shortcuts and detailed help |
| Voice generation | 32 original oscillator/FM voices, separate right 1/2/3 and left parts, Voice Lab with 13 synthesis models, custom dual oscillators, editable ADSR/filter/resonance, FM ratio/depth, vibrato, velocity and spread, 32 named user voice slots | Large licensed multisample library, round-robin, velocity layers, multi-operator FM algorithms, articulation, expansion memory, realistic percussion |
| Keyboard control | Split, transpose, octave, sustain, harmony/arpeggio and mono, bend, tuning | Aftertouch, modulation, scale tuning, detailed harmonizer, legato and articulation controls, assignable controllers/pedals |
| Styles | 12 original patterns, chord-following bass/harmony, 3/4 and 4/4, main A–D, differentiated intros I–III and endings I–III, fill, break, dynamics, tempo/tap, sync | More sophisticated multi-bar sections and dedicated fills per variation, audio styles, 800-scale original/authorized library, all chord fingering modes, OTS banks and detailed style creation/transposition rules |
| Mixer | Ten channels, mute, solo, level, stereo pan, master volume, individual three-band EQ and reverb/delay sends for 10 performance channels, synthesized reverb and delay | Per-channel compressor, inserts, routing, DSP, master effects and multiple outputs |
| Chord Looper | Editable 32-chord sequence, chord lengths from ¼ to 16 beats (or style bar), 16th-note live capture and playback, per-chord Main A–D choice, reorder, eight stored slots and project backup | Dedicated intro/fill/ending sequence automation, additional portable banks |
| Multi Pads | Four original triggered arpeggio/strum/percussion patterns | More banks, chord sync, repeat/stop, audio link and pad creator |
| Song recording | Realtime note recording for keyboard and backing, editable recorded songs, SMF formats 0/1 import and format 1 export, independent 16-channel sequencer with tempo map, step entry/recording, note edits, quantization, track voice/mute/solo/volume/pan, playback/seek/pause, saved sequence copies, browser-format audio capture, local audio playback, offline 44.1 kHz stereo PCM16 mix and selected-channel WAV export (180-second / 4,000-note render limits) | Advanced MIDI controllers/automation, punch-in/out, batch stem export, live PCM capture, MP3 encoding, lyrics/score, dual song playback |
| Registration/playlist | Ten setup slots, named playlist, recall, full V2 project export/import including recordings, playlists, patches, chords, registrations and active/saved sequences, compatible V1 restore, portable sequence files | Individual bank files, freeze filters, registration sequencing |
| Media and mic | Local audio playback; no microphone access | Mic input, safe monitoring, vocal harmony/vocoder, lyrics/score/external display web mode, USB multi-track export |
| Connectivity and storage | Web MIDI input where browser supports it, IndexedDB workspace persistence with legacy localStorage migration and small reload journal, versioned offline PWA assets, GitHub Pages | MIDI output, configurable mappings/clock, expansion packages, real-device MIDI/latency testing |
| Hardware equivalents | Digital sliders, controls, on-screen keys | Hardware keys/aftertouch, physical knobs, ports, HDMI, audio interface, storage and Bluetooth require appropriate external devices/browser support; not directly reproducible in a web app |

Test: `npm test` for music logic. Automated browser verification via GitHub Actions before publishing. No claim of real Android MIDI peripheral or hardware equivalence until tested on actual hardware.

Project backups include note recordings and sequencer data, not downloaded browser audio files or external MIDI files as raw files. V1 restores included collections and preserves missing ones; invalid files are rejected before replacing current data. Use Export project before switching devices or clearing browser data.
On a phone, the main instrument always renders sideways. If the OS remains upright, the entire UI is rotated clockwise with a fixed control deck and piano; turning the phone physically horizontal removes that CSS rotation. The initial performance controls do not scroll. Dedicated editors (Voice Lab, Sequencer, Settings, etc.) can scroll in their own center panel to keep the piano available.

Sequencer WAV export renders the current arrangement using the original synthesis engine, track controls and tempo map. Mix respects mute/solo; Channel WAV isolates the selected track, keeps original timing and retains volume/pan/effects. Offline rendering is bounded to 180 seconds including effect tail and 4,000 notes; export MIDI for larger works.
