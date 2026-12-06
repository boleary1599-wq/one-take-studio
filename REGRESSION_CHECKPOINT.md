# One Take Studio — regression checkpoint, 6 December 2026

Goal: one-prompt lyrics, generated/uploaded/Suno backing, microphone and count-in, automatic mix without manual mixer, export.

R1–R6: source audits only; browser execution not verified. R7 RMS balance and peak normalization (5396f36); R8 estimated startup offset (0d788d7); R9 export guards (238336c); R10 backing readiness and failed playback recovery (bc2f6e9ebdd70494747352cf72d22fe04a39abf0). All changes verified by source readback, not runtime. Existing backing is pre-generated; Suno is manual import; lyrics still require external ChatGPT and paste. No permanent autosave. Hardware latency, playback, exports and deployment unverified. Next: browser smoke tests and secure integrated lyrics/generation design; no paid service assumed. Do not mark production ready.
