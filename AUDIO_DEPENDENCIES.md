# Audio dependency register — E1

Budget: zero incremental expenditure; no local installation. Public GitHub standard hosted runner only. No paid service.

- FreePats FSBS clean electric guitar / Yamaha RBX YR picked-bass bank: immutable commit bad4a9b22b7747dbc1658196ab35c9816ae37921; CC0 1.0; original creator README and licence files retained upstream; E1 job verifies every manifest hash and copies notices into this repository.
- Tone.js: exact npm release 15.1.22, MIT upstream release notice; E1 job obtains published package, locks resolved dependencies, verifies npm SHA-512 integrity, records SHA-256 and preserves original archives/notices. Upstream tag package.json reports 15.1.0; package authenticity must use actual npm package metadata, not tag version alone. No Tone engine enabled in production yet.
- Existing MP3 export: lamejs@1.2.1 CDN URL is versioned but not vendored; its licence and distribution obligations require separate audit before declaring whole-app dependency closure. Google OAuth and Datamuse are optional external services, not part of the new audio engine; their availability is not controlled by this lock.
- Further instruments and Faust, amp/cabinet, drum libraries: not approved until exact versions, licences, costs and browser tests are verified.

Import status is established only by the committed VERIFY.json and its corresponding successful workflow. A source-map/package graph review is needed before treating every upstream prebuilt-bundle component as fully accounted for; E2–E5 must not silently activate unreviewed code.

## Verified import — 17 December 2026

GitHub Actions run 49945454616 / job 153943909193 succeeded and committed cb0bc464258ba2407a27d3791e01e4c662c7c5cc. All 33 sample-bank files (26 FLAC, 6,185,652 bytes) match published SHA-256. Actual npm Tone 15.1.22 plus @babel/runtime 7.29.20, automation-events 7.1.19, standardized-audio-context 25.3.77, tslib 2.9.1 archived with SHA-512 npm integrity verified and SHA-256 recorded. Original licences retained (four MIT, one 0BSD), including the original bundle notice. Browser Tone.Offline rendered valid finite PCM, peak 0.9759371280670166 (Chromium runner). Browser bundle SHA-256 e290952fa43d9a7a780182a83c6fccf44d79cb7ae2cba102ef1f2b9d98124e22.

Independent source-map review: 445 source entries, four third-party package families, all names accounted for by lock. Upstream release-tag package-lock lists older dependency versions (Babel 7.26.10, automation-events 7.0.4, standardized-audio-context 25.3.70, tslib 2.6.2) than the newly resolved npm ESM lock; exact bundled component versions and their notices must be reconciled or the production bundle rebuilt from locked sources before activation. Physical import and integrity accepted; full E1 browser/licence activation gate remains partial. Safari and live app integration not tested.
