# Audio dependency register — E1

Budget: zero incremental expenditure; no local installation. Public GitHub standard hosted runner only. No paid service.

- FreePats FSBS clean electric guitar / Yamaha RBX YR picked-bass bank: immutable commit bad4a9b22b7747dbc1658196ab35c9816ae37921; CC0 1.0; original creator README and licence files retained upstream; E1 job verifies every manifest hash and copies notices into this repository.
- Tone.js: exact npm release 15.1.22, MIT upstream release notice; E1 job obtains published package, locks resolved dependencies, verifies npm SHA-512 integrity, records SHA-256 and preserves original archives/notices. Upstream tag package.json reports 15.1.0; package authenticity must use actual npm package metadata, not tag version alone. No Tone engine enabled in production yet.
- Existing MP3 export: lamejs@1.2.1 CDN URL is versioned but not vendored; its licence and distribution obligations require separate audit before declaring whole-app dependency closure. Google OAuth and Datamuse are optional external services, not part of the new audio engine; their availability is not controlled by this lock.
- Further instruments and Faust, amp/cabinet, drum libraries: not approved until exact versions, licences, costs and browser tests are verified.

Import status is established only by the committed VERIFY.json and its corresponding successful workflow. A source-map/package graph review is needed before treating every upstream prebuilt-bundle component as fully accounted for; E2–E5 must not silently activate unreviewed code.
