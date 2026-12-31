# Product and system requirements

The MVP requirements trace back to the [PRD](PRD.md) and [journey](JOURNEY.md). Priorities and acceptance criteria distinguish current prototype scope from future work.

## MVP features and product requirements

**Priority:** P0 = core launch experience; P1 = desirable refinement if feasible; Later = deferred. Priorities and acceptance criteria below are proposed for review, not an agreed implementation commitment.

| ID | Feature / priority | Product requirement | Acceptance criterion |
|---|---|---|---|
| P01 | Explorer entry (P0) | Public landing with interest-led and free exploration paths. | Both paths lead to personas without sign-in; questionnaire can be skipped. |
| P02 | Interest questionnaire (P0) | Gather optional interests and recommend relevant personas without restricting access. | Multi-select and undecided/skip supported; suggestions have simple reasons; all personas remain visible. |
| P03 | Persona explorer (P0) | Present relatable characters with career, academic, lifestyle and international context. | Each launch persona has a concise narrative, clear interests, first-semester journey, provenance and linked experiences. Students can switch freely. |
| P04 | Semester progression (P0) | Show the first-semester rhythm and key opportunity windows. | Phase sequence is understandable; historical patterns and verified future information distinguished. Later semesters can be added without implying incomplete content is available. |
| P05 | Representative weekly calendar (P0) | Show realistic weekly activities for each persona and phase where content is available, with aligned equal-size example blocks. | Show Fall A and B for every persona, protect both Mon–Thu core class periods, include weekend homework, and place optional activities at lunch, after class, evenings or flexible days. Label illustrative schedules. |
| P06 | Opportunity navigation (P0) | Discover and open relevant experiences via persona, calendar, or independent browsing. | Opportunities are linked to their source, relevant interests, ecosystem and timing when known. Essential access/eligibility caveats are visible; no duplicated descriptions across routes. |
| P07 | Return continuity (P0) | Resume discovery without redoing onboarding. | Same-device return preserves last relevant selection if supported; students can reset/switch and continue if persistence is unavailable. |
| P08 | Feedback (P0) | Capture perceived usefulness and discovery of unfamiliar opportunities. | Optional rating/question and feedback route; no mandatory identity or account. |
| P09 | Contribution workflow (P1) | Gather student suggestions and experience submissions with consent. | A simple form (external or integrated) captures relevant input; curator approves publication. |
| P10 | Enhanced discovery (P1; prototype included) | Persona- and interest-linked career clubs, affinity/community options, events, trip discovery, map and bookmarks. | All personas have relevant career recommendations and all affinity clubs remain available; search/filter clubs and experiences, view relevant source links and maps; real photos or pixel-icon fallback. |
| P12 | Contextual resource discovery (P1; implemented) | Help prospective and admitted students learn further through official recordings, podcasts, visits, pre-arrival guidance and event/club pages. | Search/filter by topic; see relevant resources on persona journeys and experience details, with explicit media/action, collection section and access caveats. |
| P11 | Discovery trail (P1; prototype included) | Lightweight gamification via a pixel-bear guide and personal discovery milestones. | Recognize exploration across paths and experiences; no competitive scores, locked content or required completion. |

**Implementation status:** P01–P07 and P10–P12 are implemented in the prototype. P08 is a local feedback/export flow, not centralized measurement. P09 is deferred until a consent-aware submission and review process is defined.

**Later:** detailed subsequent semesters, individual schedule planning, cloud accounts and cross-device saved plans, calendar synchronization, live event aggregation, richer recommendation logic, and permissioned named outreach/analytics.

## System and functional requirements

Keep the first version lightweight: a browser-local, dependency-free prototype. No cloud account, database, production hosting or live-event integration is required.

| ID | System function | Requirement |
|---|---|---|
| S01 | Content model | Maintain a reusable structured dataset with stable IDs linking personas, interests, phases, representative weeks/activities, opportunities, clubs, trip groups, locations, curated resources and photo attribution records. One opportunity can be referenced from multiple journeys. |
| S02 | Persona recommendation | Map selected interests to relevant existing personas using transparent matching. Support multiple selections, partial/empty responses, ties and no matches; fallback to browsing all. No AI or external model required for MVP. |
| S03 | Journey and calendar rendering | Display ordered phases and corresponding sample weeks using shared academic anchors and persona-specific activity blocks; calendar items can link to opportunity detail. Handle missing phases and incomplete examples gracefully. |
| S04 | Opportunity retrieval | Support browsing and linking by persona, interest, category, ecosystem and relevant season; display source, timing/provenance and missing information clearly. Match professional clubs by persona and interests, never infer affinity identities. Link places without assuming fixed event venues. |
| S05 | Session continuity | Persist non-sensitive preferences and last viewed journey locally where available (candidate: browser storage); support reset and anonymous use. Cross-device sync not required. |
| S06 | Feedback and measurement | Collect optional usefulness/discovery feedback and aggregate engagement signals such as questionnaire completion/skip, persona views, opportunity clicks, and returning visits where feasible. Minimize personal data; document measurement definitions. |
| S07 | Publishing/maintenance | Support manual curation and updates to shared content without rewriting multiple linked journeys. Keep student submissions/private evidence separate from published records; verify consent and provenance. |
| S08 | Public access and resilience | Explorer accessible without Berkeley login or account; basic responsive mobile/desktop experience, readable calendars, accessible navigation, equal-size representative blocks, and useful empty/error states. Core browsing remains available if optional feedback, analytics or persistence fails. |
| S09 | Privacy and trust | Avoid mandatory names, immigration status, or sensitive profiles. Do not publish raw calendars or third-party identifying details. Clearly mark composite personas, historical/estimated timing, and verified sources; no AI-generated or low-resolution images. Public build must exclude assets without a verified redistribution license and match approved image hashes; use the icon fallback for missing or rejected photos. Exclude private student calendars, names and credentials. Any future identified tracking or admissions matching requires consent, authorization, security and retention controls. |

**Minimum content objects (proposed, not a finalized schema):**

- **Persona:** ID, narrative, interests/role and industry tags, priorities, provenance, phase references.
- **Phase:** ID, order, seasonal/verified timing, overview, representative week references.
- **Representative week:** ID, phase, persona, shared anchors and persona-specific blocks.
- **Calendar activity:** day/time or approximate period, category, description, cadence (weekly, occasional or seasonal), optional linked opportunity, example/verified status.
- **Opportunity:** ID, title, short description, ecosystem, tags, season/timing, source/verification, essential access or cost caveats if known.
- **Club:** ID, category, name, interests, related career personas, official URL; affinity access independent of identity.
- **Resource:** ID, title, topic, format, benefit, URL, collection section, access and related persona/experience/club IDs.
- **Place / photograph:** reference location and approximate coordinates, related opportunities, photo subject, source credit and reuse/license status.
- **Preference/session:** optional selected interests and last viewed persona; anonymous, resettable.

A browser-local prototype now implements structured content, transparent matching and device-local state. Keep stable IDs and portable data to support later semesters and accounts; backend and production architecture remain open.
