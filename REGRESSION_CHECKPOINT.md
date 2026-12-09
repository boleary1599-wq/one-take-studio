# One Take Studio — regression checkpoint, 6 December 2026

Goal: one-prompt lyrics, generated/uploaded/Suno backing, microphone and count-in, automatic mix without manual mixer, export.

R1–R6: source audits only; browser execution not verified. R7 RMS balance and peak normalization (5396f36); R8 estimated startup offset (0d788d7); R9 export guards (238336c); R10 backing readiness and failed playback recovery (bc2f6e9ebdd70494747352cf72d22fe04a39abf0). All changes verified by source readback, not runtime. Existing backing is pre-generated; Suno is manual import; lyrics still require external ChatGPT and paste. No permanent autosave. Hardware latency, playback, exports and deployment unverified. Next: browser smoke tests and secure integrated lyrics/generation design; no paid service assumed. Do not mark production ready.

## Cycle 2 R10
User reported initial playback sounded OK; headphones recommended. R1 fresh local synthesis, R3 structured arrangements, R5 lyric timing, R6 import validation, R8 vocal processing committed. R9 PCM tests passed with simulated Blob. R10 syntax and six seeded audio renders executed; results [{"tempo":104,"root":50,"prog":"0,5,7,0","peak":0.4452185034751892,"seconds":110.76925170068027},{"tempo":111,"root":52,"prog":"0,5,7,0","peak":0.39438629150390625,"seconds":103.78380952380952},{"tempo":117,"root":55,"prog":"0,5,7,0","peak":0.4020700752735138,"seconds":98.46154195011339},{"tempo":94,"root":47,"prog":"0,5,7,0","peak":0.431024968624115,"seconds":122.55319727891157},{"tempo":93,"root":55,"prog":"0,4,5,7","peak":0.40787622332572937,"seconds":123.87097505668935},{"tempo":102,"root":47,"prog":"0,5,7,0","peak":0.4141257703304291,"seconds":112.941179138322}]. R2 variety sampled here; R7 hardware recording not tested. Integrated AI lyrics and direct Suno remain unresolved. Live deployment and browser playback unverified. Ready for exploratory user test only.

R10 follow-up: seed mixing improved; same six seeds now produce 4 distinct progressions. Code commit abb2788a9f58d39bca7f52f375d4899b6eb35281. Source readback true.

User listening test 2: sounded not bad, lead vocal too loud; requests FX and backing vocals. Lead RMS target reduced from 0.16 to 0.10 (~4.1 dB), commit 52df640c66ab503c41bc910ec234fd7230c84fcd. FX and overdub layers pending. Audible result unverified.


## Cycle 3 — R10 checkpoint (6 December 2026)

Latest commits and verified source readbacks:
- R1 MP3 default export, optional WAV: 3d25b58979ff23837ec29deba4b395ee78517536.
- R2 Drive folder lookup/create and upload helper: 11c144dfddd10d8d019ef42f5cc9dcc97733fdf3.
- R3 limited-scope Drive OAuth and Save Song wiring: afe042475848e24ab0bba0c3008f7738dda1c536.
- R4 multipart/related upload correction: cb530537e06ed2f387aec469bfa4d5ade96c05cf.
- R7 lead plus backing-vocal overdub layers: 6537a72a4ced8add42f4588167ad1240441af4a7.
- R8 room reverb and stereo backing-vocal processing: 949a74232e3ccdc0178a2519f202d3aa4bbfb2fc.
- R9 lead monitoring and overdub cancellation handling: de50ebd768500a057524e225b1db215e975b5e07.

R10 source regression checks passed for MP3 default button, Drive OAuth hook, multipart upload, overdub storage, lead monitoring, convolution reverb, stereo panning, reduced lead target and optional WAV export. Full inline JavaScript parsed successfully. No live Google OAuth, Drive upload, MP3 browser encoding, browser microphone, audible overdub, effect quality or deployment test has been performed. OAuth client ID is not configured. Integrated AI lyrics and direct Suno remain unresolved. User feedback: initial playback sounded acceptable; lead vocal too loud; requests effects and backing vocals. Lead target reduced; effects and overdubs implemented in source but need user listening test. R10 is a source-level regression pass only, not production sign-off. Master Bible Index not updated.


## Cycle 4 — R3 checkpoint (6 December 2026)
User listening feedback after Cycle 3: lead still too loud, backing vocal button did not work, Drive save uncertain, backing tracks sound the same, lyrics workflow only creates a prompt and cannot clear old lyrics.
- d684a5f7af6fd96ebf292dbc7321ed4558e9ccca: lead RMS target .045 vs backing .11 (another 6.9 dB reduction); permit simultaneous lead/backing playback during active recording; display returned Drive file ID on successful save. Hardware and upload unverified; OAuth client ID still missing. BV button still requires microphone re-enable; guard may silently return while record button disabled.
- 929809615a0c2af0dfe9617beb2c762f914743fe: Clear lyrics removes stored draft; misleading external prompt workflow removed. Integrated lyric generation remains unavailable, no backend configured. No mandatory paid subscriptions.
- R1 2b3e5f835e9a3fe0da7a0509c8e96ab80c95232e: four backing styles (Dub, Slow electronic, Garage, Motorik), different tempos, bass and chord rhythms, timbres. Six seeded audio renders finite/non-silent, all four styles represented.
- R2 e34c899b923ee1a1f505fe9b54eb627ea67490a3: style-specific kick/snare/hat grooves. Four rendered samples finite, non-silent and unclipped; peaks .4645, .3825, .4236, .3991.
- R3 447c863de02b0f932faafba0e6bc047621ea9e2d: style-specific section structures and envelopes. Four actual generated sample arrays tested: Dub 40 bars/120s, Slow electronic 36/99s, Garage 40/60s, Motorik 64/121s. Peaks .4062/.3759/.3914/.3917, finite and non-silent. Source readbacks and syntax passed for each commit. No listening or browser deployment verification.
Next R4: backing generation controls and arrangement-aware lyric timing (currently stale 48-bar guide). Then genuine integrated lyric generation, reliable one-click BV recording, Drive OAuth and confirmed MP3 save, automatic production. Do not claim production readiness until browser recording, listening and upload verified. Master Index not updated.


## Cycle 5 — ONE TAKE functional battery, 9 December 2026 (in progress, not 10 passes)
User approved full-width CARE: Composition / Augmentation / Recording in three equal desktop columns with large type; Editing full-width underneath. Do not change layout. No live microphone monitoring or visible mixer. No browser/hardware test may be represented as a pass without execution.
R1 source-level audit discovered regression: lead was targeted to RMS .15 against backing .075, contradicting user's quieter-lead instruction. Corrected to lead .045 / backing .11; committed 4add68ab29222b773d698f869e5945cc48b3d712; GitHub readback verified. **R1 source fix PASS, listening NOT VERIFIED.**
R2 source audit found no durable take recovery, only beforeunload warning. Added IndexedDB preservation of lead blob, captured backing, overdubs and offsets, restoration on reload, and deletion on discard; committed 3c29b25f16ad73c15bd54f0058b03b6fff9e6120; GitHub readback of all recovery hooks verified. **R2 source implementation PASS, runtime reload test NOT VERIFIED.** Browser storage may be evicted. Further test required to check actual successful storage, runtime behavior, and failure cases.
Other tested-by-inspection issues: recording requires HTTPS/mic permission; Google Drive Save Song requires unconfigured Google OAuth client ID; MP3 encoding loads lamejs externally; only the generated original's pre-authored cues are synchronized, and new compositions have no verified timed cues. Overdubs exist but no hardware acceptance. The existing mix applies effects and background processing offline; audible quality untested.
Next execution R3: browser static/functional validation; R4–R10: mic, mixed playback and balance, BV, FX, lyric sync, recovery reload, Drive OAuth, MP3. Do not mark the full battery passed. No personal recordings go to public repository. User's Christmas payment plan is separate BizMan note and not part of studio code.

R4 (9 December): found FX selection invalidated the finished audio without exposing a rebuild control. Added visible Rebuild mix and automatic rebuild on idle FX change; commit d1d802296eaa53df0106703baf99a40385d0c3f7. Readback verified button, handler, both mix inputs and CARE grid. Runtime audio and hardware remain unverified; R3 not passed. Next R5 overdub.

R5: overdub previously used whichever instrumental was currently selected, risking mismatched backing after source changes or recovery. Restore captured lead instrumental before overdub, await canplay with timeout/error handling. Source readback verified; real microphone, timing and audible BV unverified. Commit d1301dc3040c302d75a0c48dd00262916ff1a6d4. Next R6 FX.

R6: clean preset previously multiplied zero reverb by feedback, making more reverb ineffective. Added bounded roomAmount and reset production feedback control. Numeric formula checked for four presets at .8/1/1.25; clean 0/0/.05. Repository readback verified. Actual audio effects/listening remain unverified. Commit 922d3a76787700295683c45d9595ce6191601772. Next R7 lyric timing.

R6 second pass: reset cumulative production feedback on successful new lead capture (not overdubs); normalize turn/bring vocals/backing up/down and my/the phrasing. Five normalization examples checked, source readback verified. Audio and browser acceptance remain outstanding. Commit 8c5bf263fec62d604efa3c664d5b2cf05357827b.

R6 third pass: extracted productionChanges, added word boundaries, atomic rejection of conflicting instructions, clear applied text to prevent accidental repeat. Source readback verified; execution of parser and audible mix not yet verified. Commit 3e839b744b35096d3c37af2afc5c978c81c50c0b.

R6 fourth pass: executed productionChanges directly from repository source in JS. Seven cases passed (vocal down, backing up, reverb up, combined changes, contradictory request rejected atomically, unsupported guitar, false substring). Thirty repeated requests confirmed lower vocal bound .25 and upper room bound 2, backing unchanged 1. Parser acceptance only; browser rendering/listening still outstanding.

R7: added provisional generated-arrangement lyric cues at two-bar intervals, excluding intro/outro/break slots, cycling draft lines. Executed timing helper at 78/92/132/156 BPM. Source readback verified. Limitations: line repetition and cue persistence through instrumental gaps need refinement; imported audio lacks arrangement map; no browser/listening validation. Commit 46d225750c493505488c86a19553c04c73ece2b6.

R8: serialized recovery writes/deletion, snapshot take state before async backing resolution, preserve zero lead offset, expose recovery status and discard alongside Rebuild mix. Source readback verified. Actual IndexedDB reload, storage eviction and browser interaction untested. Commit f9daa1cd90562c491a51122402e3ab583e36f048. Next R9 Drive OAuth.

R9: added visible Drive OAuth client configuration/reset, origin guidance, client ID validation, script and authorization timeout handling. Existing drive.file scope and metadata byte-size verification retained. Source readback verified. Blocker: no configured OAuth web client for deployed origin, no real authorization/upload verified. Commit a32c116ee2bb86c6c03bcbbdbf3accc4e8940eed. Next R10 MP3 acceptance.

R10: snapshot finished mix at export click to prevent async source replacement; reject empty or invalid MP3 signature. All inline scripts parsed successfully using JS Function constructor; source readback verified. Cycle 5 closes as implementation battery, NOT functional acceptance: R3 microphone unverified; R4 audible mix, R5 overdub, R6 audible FX, R7 browser cues, R8 IndexedDB reload, R9 OAuth/upload, R10 actual MP3 encoding/playback all outstanding. R6 parser and R7 timing helper executed. No claim of production readiness. Commit 6fc82ba0e54fa3122e2effdfcbc0cb7c96f5cf6a.

New user-tested battery R1: user reports audible mix good, premature autoplay on Stop, no opportunity for BVs, lyric generation absent and lyric scrolling/timing absent. Requests basic Edit buttons for reverb, effects, pitch correction and timing. Removed automatic mix invocation after both lead and overdub capture; manual Rebuild mix retained. Inline JS parsed and repository readback verified. Actual browser retest pending. R2 BV stage; R3 lyric service; R4 timed scrolling; R5 edit UI; R6 FX; R7 pitch; R8 timing; R9 compare; R10 acceptance. Commit 1e9febc195cedb2a86626b42aebcc4a52e74c4ba.

New battery R3: visible HTTPS lyric endpoint configuration and copy writing prompt fallback. Inline JS syntax and repository readback verified. No live generation endpoint available; automatic generation remains blocked. R2 not verified in this turn. Commit dc3189baa0b5766ed9c01ed4f1e3bb8d0837a44c.

New battery R4: scrolling lyric panel with active cue highlighting, seek updates and explicit instrumental gaps. Executed helper at 120 BPM with intro/verse/break/chorus, syntax and readback verified. Two-bar cyclic lyric allocation remains approximate; imported backing and browser scroll unverified. Commit fe9a674a42800e58b277123b69096a1d97505ad6.

New battery R5: Edit now prioritizes mix player, build/rebuild, six wired quick buttons (BV, reverb, effects, quieter/louder vocals, reset), Save; advanced settings collapsed. Syntax and unique HTML IDs checked; exact repository readback verified. Effects button toggles existing gritty/warm presets, not new DSP. Pitch and timing intentionally not exposed until implemented. Browser/audio retest pending. Commit 62a4e8f9852e5d5a490ded7457d45c02c1bd0549.

New battery R6: reverb toggle adds .24 wet gain above default, reversible; effects toggle gritty/warm; active button labels and aria state, reset sync. Executed roomAmount tests for four presets, bounds and reset; JS syntax and exact readback passed. Actual audible effect and browser interaction pending; advanced preset changes may need state sync. Commit 680780c530a61d323cbfc33727b086ee556ca781.

New battery R8: reversible Tighten timing button estimates consistent vocal onset offset against eighth-note grid, bounded ±80 ms, abstains on inconsistent or insufficient evidence. Four synthetic timing tests passed; syntax and exact source readback verified. Global offset only, not phrase-level warping; BPM taken from current UI, imported BPM and changed backing may be unreliable; actual audio untested. R7 pitch correction not verified. Commit 6da6a1761832eb4c7dc7034792d6f292623c9f28.

New battery R9: first rendered mix retained in memory as comparison baseline, latest render retained as edited mix; selection preserves playback position approximately and selects export audio. New lead, BV and discard clear comparison. Syntax, unique IDs and exact source readback verified. Baseline is first render (may already include effects); comparison not persisted across reload; browser/audio switching untested. Commit 713b5bb6e2f03c0952c8531fb08ff984dc447845.

New battery R10: audited full inline script syntax, 62 unique HTML IDs, no missing literal el() references, no automatic mix after capture. Fixed timing and vocal preset leaking into new lead. Exact source readback verified. User previously confirmed good audible mix, not current build. R2 BV stage and R7 pitch skipped/unverified; pitch not implemented. R3 lyric endpoint absent; R4/R5/R6/R8/R9 browser/audio acceptance pending; R8 only global timing correction. Development checkpoint banked, full acceptance NOT passed. Commit 29e13179f03139a49d486955793f35b5bb97085f.

User practical test after R10: mix playback works after pressing Build mix; move Build mix above audio player. BVs work, but mix/BV levels reported too low (clarify balance in listening test). Vocal timing did not reposition lyrics/phrases as desired. Automatic lyric generation still absent; user proposes local songwriting bank as alternative to difficult AI integration. Next battery prioritizes these issues; preserve working recording and playback. No new implementation claimed.

Latest practical-feedback battery R1: moved existing Build / rebuild mix button directly above mixAudio in Edit, preserving ID, handler and disabled state. JS syntax and exact repository readback verified; browser visual test pending. Commit 1fe13cc116cb9d0f129e6ed7cef51c1b87bdb025.

Latest practical-feedback battery R2: raised BV active RMS target .018 to .032 (+5 dB nominal), gain cap 2 to 3, retained square-root layer scaling and stereo pan. Five executed gain tests passed (single, four layers, cap, silence, invalid RMS); syntax and exact source readback verified. Lead/instrumental/master unchanged. Listening test required. Commit 8be30d93a836c07d8ea10c114ed8dd6e5de2cef8.

Latest practical-feedback battery R3: master active RMS target .14 to .20 (+3.1 dB nominal), sample peak ceiling .89 to .94, gain cap 4 retained. Five executed masterGain tests passed (normal, peak limited, gain cap, loud input, silence); syntax and exact readback verified. No compression/true peak measurement added; audible improvement depends on crest factor, listening test pending. Commit dae4dbe0c8f9c847b00fa2aa0052c0dfe2c28ff0.

Latest practical-feedback battery R4: embedded local lyric bank with 6 themes, 72 unique imagery phrases, 16 verbs, 12 four-word rhyme families and 12 line templates. Executed data integrity checks and script syntax; exact source readback verified. Seed bank only, not yet wired to Generate lyrics; R5 implements prompt-driven generation. Rhyme/syllable quality not validated. Commit e4b339f33ca6b04d391ae059311ff18021e6a437.

R4 scope correction from user: do NOT build/host an in-house lyric vocabulary bank as the songwriting solution. User points out established non-AI lyric-writing software already exists; investigate and use/recommend external specialist tools. Candidates researched: Enodo (free private browser tools: songwriting scaffold, notepad with live syllable counts, lyric analyser, rhyme finder; no AI claim), KlangFeder (free local macOS/Windows/Linux, English stress/metre/rhyme and singability; has optional AI step but core analysis works independently), The Forge (free browser studio, extensive editor/rhyme/stress/genre/technique/teleprompter; verify what its lyric engine does before asserting non-AI). R4 seed bank commit remains historical but should not be treated as the product direction. Next decide on a proven external workflow / possible permitted integration; no copying proprietary code or scraping.

Latest practical-feedback battery R7: added Find vocal phrases button. Decodes lead take, estimates adaptive noise floor, detects voiced regions, filters short noise, merges gaps <280ms, displays phrase start/end times. Synthetic two-phrase test passed; all inline scripts parse; exact repository readback verified. Not yet connected to phrase repositioning; threshold may miss breathy/quiet vocals and browser test outstanding. R5 integration and R6 lyric fitting still outstanding. Commit a51ee845e78f5b652d2102c9907714a881aa0f4e.

Latest practical-feedback battery R9: added Analyse pitch button using autocorrelation on 40ms frames, first credible periodic peak, confidence gating and note-frequency reporting. Executed pure-tone tests 110, 220, 440, 660Hz; all within 12Hz. Inline scripts parse and exact repository readback verified. Analysis only, NO pitch correction applied. Polyphonic backing not used for pitch analysis; browser test pending. Commit d327dbbd3883716a370e99a144f7285b4864138d.

Latest practical-feedback battery R10 acceptance audit: one inline JS bundle parses; 66 unique HTML IDs, zero duplicate IDs, zero missing literal el() references; Build mix appears before audio player; recording stop path does not autoplay. Source functions present for BV gain, master gain, phrase detection and pitch analysis. R5 integrated external non-AI lyric tools NOT completed; R6 true lyric-to-music fitting NOT completed; R8 phrase repositioning NOT completed (R7 detects phrases only); R9 pitch correction NOT completed (pitch analysis only). No browser-based full end-to-end acceptance run; audio balance and effect quality require user listening. Development battery closed as PARTIALLY VERIFIED, NOT production accepted. Next recommended: integrate legitimate non-AI rhyme/phonetic library in Composition; then phrase alignment and actual pitch shifting. Audit source commit d327dbbd3883716a370e99a144f7285b4864138d.

User's latest practical listening feedback: lyric generation still absent; backing-vocal recording works; finished mix remains too quiet; when recording BVs, play the original lead vocal as a guide (this is backing-track/lead playback, not live microphone self-monitoring); preserve the exact same backing track across lead and BV takes and do not regenerate/replace it during overdubs. User also mentioned generating a new one; clarify whether they mean a new backing track or a new lyric draft before implementing. Next work should prioritize audible guide playback during BV capture, BV and master mix loudness, immutable backing-track continuity, then lyric generation via integrated non-AI tools. No implementation claimed for these items.


Latest battery R1 (9 December): existing lead guide was quiet and playback failure silently continued. Explicitly unmute original recorded take, set guide volume .8, seek to lead offset plus backing position, prime playback before count-in, and fail capture if guide playback rejects. Stop/error paths pause guide. Inline scripts parsed; mocked guide success (offset, volume, mute) and rejection tests executed; exact source readback verified. Commit 1a2a4916a2bd7c6cb460dccb80205be3f5750e00. No live microphone monitoring added. Browser autoplay, audible guide and hardware timing remain unverified; R1 source pass only. Next R2 immutable backing continuity.


Latest battery R2: BV capture now retains exact original leadBacking promise instead of fetching the current playback URL again. Executed identity, fresh-lead and missing-original tests; syntax and exact source readback verified. Commit 9f87cb2a3e5d0e3ea69d26dbe773a9b5ab6756f5. Existing original backing restore retained. Browser playback and source-change races not tested; source pass only. Next R3 loudness.


Latest battery R3: master active RMS target .20 to .26 (+2.3 dB nominal), gain cap 4 to 6, sample peak ceiling .94 retained. Added symmetric soft peak shaping above .35 before normalization to reduce peak-limited loudness. Seven executed numerical tests passed; syntax and exact source readback verified. Commit 13fc60adfb8fd0b01ae4975ddf30a3fc8d595ffd. Soft shaping may alter transients; no LUFS/true-peak measurement or listening acceptance. Next R4 BV balance.


Latest battery R4: BV active RMS target .032 to .042 (+2.36 dB nominal), gain cap 3 to 4; square-root layer scaling and existing panning retained. Six numerical tests passed, inline syntax and exact source readback verified. Commit 7d12987ec2eafd48f3b820c988b7b8c9615a5c9f. Lead/backing targets unchanged. Actual balance, noise amplification and interaction with R3 master shaping require listening; source pass only. Next R5 backing variation.


Latest battery R5: new generation explicitly chooses a different style from previous successful generation within the current page session, among Motorik, Dub, Slow electronic and Garage. Existing randomized tempo/key/progression and arrangement synthesis retained. 25 executed style-selection cases passed; syntax and exact source readback verified. Commit 94b446373a86a4a3476c13dd34d6e6e34ea102c9. No new audio renders or listening test in this round; style history resets on reload, and existing synthesis palette remains limited. Next R6 external lyric tools.


Latest battery R6: added non-AI songwriting tools in Composition: Datamuse single-word rhyme lookup with syllable counts, timeout/error handling, RhymeZone external fallback. Four executed query/response tests, syntax and exact source readback passed. Commit ea09231a71f20d2677d930b096dd0ea40d7ffb52. Only entered rhyme word sent to external API; no automatic lyric generation implemented, no live API/browser verification, API key requirement anticipated February 2027 and not configured. Partial R6 source pass, not complete lyric workflow. Next R7 lyric phrasing.


Latest battery R7: lyric cues now parse bracketed verse/chorus/bridge headings, allocate successive verse blocks, reuse chorus when needed, preserve instrumental gaps and distribute section time by line word count rather than fixed two-bar cycling. Six assertions passed for section order, boundaries, repeat chorus, empty and invalid tempo; syntax and exact source readback verified. Commit 0139f496f7c74e0db3df935ccc33b929845ead0d. Word count is a heuristic, not syllable/stress or sung alignment; unlabelled blocks reused when exhausted, imported tracks unsupported, browser scroll unverified. Next R8 actual vocal timing.


Latest battery R8: edited lead buffer uses detected phrase regions, nearest eighth-note grid, bounded ±80 ms shifts, neighbor clearance and 12 ms boundary fades; original buffer unchanged. Four scheduling assertions, syntax and exact source readback passed. Commit 90f733acd4a10450e406a6cfeede403571b7024b. Actual sample rendering and listening not tested; grid heuristic can alter intentional phrasing, backing BPM metadata may be inaccurate, BV timing unchanged. Next R9 pitch correction.


Latest battery R9: experimental pitch edit toggle uses detected confident pitch frames, nearest chromatic note at 70% strength capped 35 cents, overlapping window resampling with fixed output length. Original vocal retained; reset/new take clears toggle. Four ratio assertions, syntax and exact source readback passed. Commit 8bbfcb07f39f27a0989a087e188db5182f9a1ac3. Actual frequency correction effectiveness NOT verified; granular overlap can cause phase cancellation or artifacts, detector expensive, no key-aware or formant correction. Partial source pass only. Next R10 acceptance.


Latest battery R10 acceptance: fetched current main index.html; all nine R1–R9 feature markers present, inline script parses, zero duplicate HTML IDs and zero missing literal el() targets. Static integration audit only, not browser or audio acceptance. R6 lyric generation remains unimplemented; R7 heuristic cues, R8 timing and R9 experimental pitch require listening, R1 guide and R2 continuity require hardware test, R3/R4 mix balance and R5 variation require listening. Ready for supervised user trial, NOT production acceptance. Next checkpoint: user records lead, adds BV with guide, rebuilds mix, generates fresh backing, checks lyrics and optional edits; report defects before next battery.


User practical trial Dec 9: lyric configuration exposes empty endpoint prompt; lyric generation fails; user rejects configuration/copy/rhyme clutter. Save Song to Drive exposes missing OAuth client ID prompt; upload unverified. Timing correction did not really work; pitch perhaps slightly effective; quieter vocals seems to work. Treat timing as failed practical acceptance, pitch inconclusive, quieter vocals provisional user pass. Reopen integrations and timing; preserve original takes. No code changes in this feedback checkpoint.


New battery R1: hide lyric service configuration, copy prompt and rhyme tools from Composition; retain handlers for now, explicitly report automatic generation unavailable rather than directing user to configure. Syntax and exact source readback verified. Commit db5255c269a18f3d2d9567c173dfa80108a8a809. Browser appearance unverified; no lyric engine connected. R2 investigate and connect actual generation provider without exposing secrets or requiring user configuration during recording.


New battery R5: Save Song (MP3) encodes using existing encoder and, if Drive client ID absent, offers explicit local MP3 download without OAuth prompt. Config button hidden; configured Drive route retained. Syntax and exact source readback verified, commit fc33edfb080013c14b166d96c79fe67fce01e0ee. Actual MP3 encoding/download not browser tested; Drive R4 remains blocked, R2/R3 remain open. Next R6 timing.


New battery R6: increased experimental lead phrase shift cap from 80 to 180 ms and changed target grid from eighth notes to quarter notes; neighbor clearance and fades retained. Four scheduling assertions and syntax/readback passed. Commit 6ca0a0e960ba1eacc46bf99c11d812c90e4b5e6d. Quarter-note assumption is experimental and can misalign syncopation; no listening verification. R7 should offer grid choice or phrase-specific control and test sample rendering.


New battery R7: executed actual sample-domain repositionPhrases with synthetic stereo phrase at 680 ms, moved to 500 ms at 120 BPM, both channels aligned, original unchanged, duration unchanged, silence preserved. Five assertions passed. No source change; current quarter-note heuristic remains experimental, real vocal listening and syncopation handling outstanding. Next R8 pitch improvement.


New battery R8: pitch ratio target strength 70% to 95%, cap 35 to 50 cents; existing confidence gate retained. Six ratio assertions, syntax and exact source readback passed. Commit 066c7b224836353f68661934ebb1197c8b89888a. These test target ratios only, not effective output frequency; R9 must measure synthetic audio output and address overlap-add phase artifacts if needed. Real listening pending.


New battery R9: actual synthetic sine output spectral peak measurement (24 kHz, one second, central 0.8 s): [{"input":430,"output":430,"target":440},{"input":450,"output":450,"target":440}]. Existing overlap-add correction fails if dominant frequency does not move toward 440 Hz; no code change in this diagnostic round. Do not claim pitch correction acceptance. R10 regression must retain this outstanding defect.


New battery R10: static regression audit {"scripts":1,"duplicates":[],"missing":[],"mp3Fallback":true,"pitchStrength":true,"guide":true,"backing":true,"timing":true,"lyrics":true}. R1 cleanup verified; R2/R3 lyric engine blocked; R4 OAuth registration blocked; R5 local MP3 fallback source verified, browser pending; R6/R7 timing sample tests passed, musical acceptance pending; R8 ratio tests passed but R9 measured pitch output unchanged, algorithm failed. No full acceptance or live deployment verification. Next battery prioritize replacing pitch DSP and resolving service dependencies; retain original recording and CARE layout.


Practical user feedback after new battery R10: MP3 save outcome unclear (not confirmed failed or successful); backing track very basic; lyric generation did not work. Prioritize explicit export outcome and download verification, richer backing arrangement and functioning lyric generation in next battery, ahead of further pitch/timing experiments. No acceptance claimed.


## New ten-round battery — R1 (9 December 2026)
User priorities: reliable MP3 export; richer instrumentals; automatic lyric generation. R1 identified that local MP3 encoding only created a clickable download link and did not trigger a download. Updated local fallback to issue the anchor download click immediately, display generated filename and encoded size, and retain a manual retry link. Status deliberately says browser download was **requested**, not that a file was saved to disk; browser download completion is not observable through this path. GitHub commit `ccad1267fd8d19ccfdff0b738607575ffaceccfe`; exact source readback verified (new fallback present, old fallback absent). **R1 source change verified, browser download and playback NOT verified; R1 not a practical pass.** Preserve CARE, original recordings, BV lead guide, production controls; no changes to pitch/timing/Drive. R2 next: validate actual decoded MP3 and provide verifiable in-app output preview/clear completed-export state. R3–R6 richer arrangements; R7–R9 lyric generation; R10 regression. Do not claim any remaining rounds are complete.


R2 (new ten-round battery): MP3 export now decodes encoded bytes before download/upload, checks duration within 150 ms of source, nonempty finite samples and non-silence; local export shows duration/size and a playable MP3 preview with persistent retry link until next local export. Five executed synthetic decoded-buffer validation cases passed (valid, silent, truncated, nonfinite, empty); inline JS syntax and exact GitHub readback passed. Commit 67f311e267236e0883afaa5089981993f0c95596. No real browser MP3 encode/decode or disk download executed; validation is not fidelity measurement, 150 ms tolerance is provisional. Drive remains unresolved. CARE and recording paths unchanged. R2 implementation banked, practical acceptance pending. Next R3 richer backing instrumentation and arrangement.


R4 (new ten-round battery; R3 skipped by user request and remains outstanding): added style-specific verse/chorus counterlines, sustained chorus/outro harmonic pads, section-end percussion fills and bass pickups, section-entry noise accents. Executed actual synthesis for all four styles: Motorik 116.36s peak .423 RMS .074; Dub 120s peak .389 RMS .042; Slow electronic 89.07s peak .413 RMS .070; Garage 61.54s peak .405 RMS .069. All samples finite, non-silent and below clipping; JS syntax and exact repository readback passed. Commit 602e2406505ea7bf098a1d48ed9136c503bc0a1f. Still mono oscillator synthesis; no listening or browser acceptance, no claim of realistic instruments. CARE, recording and export unchanged. Next R5 improve instrument timbres and groove; R3 remains open.
