# One Take Studio — regression checkpoint, 6 December 2026

Goal: one-prompt lyrics, generated/uploaded/Suno backing, microphone and count-in, automatic mix without manual mixer, export.

R1–R6: source audits only; browser execution not verified. R7 RMS balance and peak normalization (5396f36); R8 estimated startup offset (0d788d7); R9 export guards (238336c); R10 backing readiness and failed playback recovery (bc2f6e9ebdd70494747352cf72d22fe04a39abf0). All changes verified by source readback, not runtime. Existing backing is pre-generated; Suno is manual import; lyrics still require external ChatGPT and paste. No permanent autosave. Hardware latency, playback, exports and deployment unverified. Next: browser smoke tests and secure integrated lyrics/generation design; no paid service assumed. Do not mark production ready.

## Cycle 2 R10
User reported initial playback sounded OK; headphones recommended. R1 fresh local synthesis, R3 structured arrangements, R5 lyric timing, R6 import validation, R8 vocal processing committed. R9 PCM tests passed with simulated Blob. R10 syntax and six seeded audio renders executed; results [{"tempo":104,"root":50,"prog":"0,5,7,0","peak":0.4452185034751892,"seconds":110.76925170068027},{"tempo":111,"root":52,"prog":"0,5,7,0","peak":0.39438629150390625,"seconds":103.78380952380952},{"tempo":117,"root":55,"prog":"0,5,7,0","peak":0.4020700752735138,"seconds":98.46154195011339},{"tempo":94,"root":47,"prog":"0,5,7,0","peak":0.431024968624115,"seconds":122.55319727891157},{"tempo":93,"root":55,"prog":"0,4,5,7","peak":0.40787622332572937,"seconds":123.87097505668935},{"tempo":102,"root":47,"prog":"0,5,7,0","peak":0.4141257703304291,"seconds":112.941179138322}]. R2 variety sampled here; R7 hardware recording not tested. Integrated AI lyrics and direct Suno remain unresolved. Live deployment and browser playback unverified. Ready for exploratory user test only.

R10 follow-up: seed mixing improved; same six seeds now produce 4 distinct progressions. Code commit abb2788a9f58d39bca7f52f375d4899b6eb35281. Source readback true.

User listening test 2: sounded not bad, lead vocal too loud; requests FX and backing vocals. Lead RMS target reduced from 0.16 to 0.10 (~4.1 dB), commit 52df640c66ab503c41bc910ec234fd7230c84fcd. FX and overdub layers pending. Audible result unverified.
