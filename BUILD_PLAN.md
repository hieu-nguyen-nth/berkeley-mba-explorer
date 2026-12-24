# Berkeley Explorer — prototype delivery plan

Goal: a locally runnable, no-login product prototype of the first-semester discovery experience. Not an event directory or image mockup.

| Task | Deliverable / done criteria |
|---|---|
| 1. Scope & acceptance | One end-to-end journey: optional interest discovery, all persona browsing, phase/weekly exploration, linked experiences, revisit state and optional feedback. |
| 2. Content & data | 10 illustrative personas; six semester phases; two representative weeks per persona (shared anchors + distinct Fall A/B blocks); 52 source-linked experiences, 30 clubs, 14 places and 11 trip ideas across Haas, campus and Bay Area; transparent date/consent caveats. |
| 3. Recommendation design | Six skippable multi-select questions; weighted role/industry/goal/activity matching; explain suggestions, support mixed interests and full browsing. No sensitive data, no AI dependency. |
| 4. Interaction & visual design | Haas Blue #003057 and California Gold #FDB515, Embedded Barlow and Inter (SIL OFL); Arial fallback. Original pixel-bear guide inspired by Oski (not official mascot artwork). Discovery milestones, no competitive scores. Responsive, keyboard-friendly navigation, equal calendar blocks, real credited photographs or pixel icons (no AI-generated photography). |
| 5. Build | Buildless HTML/CSS/JS; modular content and logic, bundled into one offline-capable HTML file. LocalStorage selections, interests, milestones and local feedback only; interest/persona clubs, trip regions and public map; no backend, external metrics or accounts. |
| 6. QA | Automated schema/link/recommendation/calendar tests; desktop and mobile layout walkthrough; test onboarding/no answers, multiple roles, persona switching, phase switching, clicking calendar activity, save/return/reset and local feedback. |
| 7. Handoff | Local standalone HTML, editable source archive, instructions and known limitations; update living PRD with implementation decisions and remaining work. No hosting. |

Deferred: classmate-confirmed calendars, second semester+, real feedback submission/analytics, named profiles, live events, cloud persistence and permissions. Local evidence is a hypothesis to validate with incoming students.

## Reuse review
- **Selected:** Pixelarticons (MIT, GitHub halfmage/pixelarticons) for pixel UI iconography; source and license vendored. This avoids redrawing icons.
- FullCalendar and SurveyJS: useful for dated event scheduling or dynamic complex surveys, respectively; our calendar represents undated recurring blocks and our questionnaire is six simple questions, so the dependency/complexity is not justified for this prototype.
- localForage: durable asynchronous data storage is more than the small device-local preferences need. Native browser storage and HTML dialog/progress controls suffice.
- Driver.js: tours are useful for feature instruction, but guidance here is the product journey itself. No tutorial overlay.
- Pico CSS: not maintained as of late 2026; instead use a small scoped stylesheet to match Haas visual identity.

**Completion:** all seven tasks completed for the local prototype; eleven automated tests pass. Desktop and narrow-mobile walkthroughs passed. Final build uses embedded fonts, icons and 16 high-resolution local review photos and four licensed public alternatives; no dependencies or hosting required. See QA.md for verification limitations. The public repository handoff is approved; use only rights-cleared images in the shareable demo. See docs/REPOSITORY_PLAN.md.
