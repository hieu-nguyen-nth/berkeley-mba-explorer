# Prototype QA — v0.1 and v0.2

**Automated:** seven Node tests passing: unique IDs/references, all twenty 7×4 weekly calendars, shared core and personal time, no-answer fallback, weighted role matching, multi-select/undecided normalization, valid state/milestones/bookmarks, and role-diverse suggested journeys.

**Browser walkthrough:** verified on local HTTP server in Chromium. Desktop ~1200 CSS px and narrow mobile ~354 CSS px; no horizontal overflow on the sampled calendar/journey. Tested all-six-question completion with multiple roles, all-questions-skipped fallback (10 cards), search/role switching, Fall A/Fall B and phase selection, clicking an activity and its contextual detail, bookmarking, trail milestones, local feedback save/export control, restoration after reload, Bay Area filter, reset. Console returned no warnings/errors in the final walkthrough. Embedded Barlow and Inter loaded successfully in the browser; the final banking calendar retained all 28 blocks and no desktop horizontal overflow. Actual export download, every external link, all browser engines, assistive-technology compatibility and every phase on every persona have not been manually tested. Test feedback was cleared.

**Known content limitations:** research-informed composites, not actual calendars or future event guarantees. Peer-school examples inform patterns and are not Haas-specific schedules. School activities and future dates require revalidation. This is a local prototype, not a published site.


## v0.2 refinement (historical)
- Nine automated model/content tests pass, including career club matching for all ten personas, all affinity groups without identity inference, place/opportunity links, real photo manifest and trip group coverage.
- Verified representative calendar cells are uniform in the browser (28 blocks at 132px desktop), source links, club filters and persona-specific recommendations; verified actual photo gallery, photo source links, regional trips and the Lands End detail-to-map flow. The OpenStreetMap iframe rendered after load. No console errors in that walkthrough. Mobile responsiveness for the added views still needs complete manual validation.
- At v0.2, real low-resolution source thumbnails were used as reference, no generated photos in source/build. Rights for public redistribution are unverified. Pixel icons used when no images exist; optional map needs network. Future dates, exact venues, access, schedules, full external-link freshness, and accessibility require validation before publication.
- Archive uses an explicit allowlist, excluding local hosting configuration, private files, generated images, and student records. At v0.2, no GitHub commits or deployments. See docs/REPOSITORY_PLAN.md and docs/ASSET_REGISTER.md.
- Clean checkout rehearsal without the private photo folder: build succeeded and all nine tests passed. Pattern scan found no common API key, private key, library ID, hosting ID or absolute user-path matches in the approved text payload. This check does not replace a manual staged-diff review before committing.

## v0.2.1 quality and public-release checks
- Eleven tests pass, including minimum image dimensions, license/hash allowlist, and rejection of low-resolution, changed or uncredited files.
- Local build has 16 high-resolution credited reference images; public build has four separately licensed, hash-pinned Commons images and icon fallbacks. Freehouse uses an icon. Source credits do not imply permission for other local images.
- No real-user testing or centrally measured product outcomes: proposed pilot thresholds and metrics are defined in the PRD.
- Browser review after refresh confirmed the study-lounge photo renders sharply at its new 1536px source resolution; the Freehouse card uses the no-photo fallback. The public demo audit verifies the four embedded image byte hashes and no other raster image payloads.

**Photo/resource update:** 15 public photos meet the minimum dimensions and match their approved hashes; 31 curated resources have unique IDs, validated link fields and valid persona/club/experience references. The automated suite now has 12 passing tests.

Browser walkthrough (public build): confirmed embedded images on home and trips, resource topic and text filtering, product-persona recordings, core activity photo and detail resources, and finance club recommendation changes.

## Calendar correction
- All 12 automated tests pass. Each of the 20 persona/phase weeks contains 35 blocks; eight protected Monday–Thursday core sessions and explicit homework on both weekend days. Every persona-specific overlay is verified in a valid flexible period. Public build still contains 15 licensed, hash-verified photos.

- Evening correction: tested all 20 calendars for Monday focus, Tuesday speakers, one Wednesday monthly community example, Thursday optional BOTW, and Friday free; protected shared evening slots from persona overlays.
