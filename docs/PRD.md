# Product requirements document — Berkeley MBA Explorer

**Owner:** International Student Rep initiative · **Version:** v0.9 / prototype v0.2.1 · **Scope:** incoming international full-time MBAs, initial first semester.

Read alongside [Research](RESEARCH.md), [Personas](PERSONAS.md), [Journey](JOURNEY.md), [Product and system requirements](REQUIREMENTS.md), and [Architecture](ARCHITECTURE.md). The following sections define the product, goals, and development stage.

## Product vision and goals

**Help incoming international MBA students imagine their life at Berkeley before they arrive.** Berkeley Explorer is a student-created experience that enables them to discover different ways of experiencing the MBA based on their interests, see how students spend their time, and explore possibilities across Haas, UC Berkeley, and the Bay Area.

It should help students answer:

- What could my life at Berkeley look like, both inside and outside Haas?
- What experiences could I pursue based on my career, learning goals, and lifestyle?
- What should I expect, explore, or prepare for before arriving?

The differentiator is authentic student perspective: university resources provide information, while lived experiences show its relevance, context, and possibilities. The interface should enable intuitive discovery, not presume a single correct MBA journey.

**Long-term ambition:** cover the two-year MBA. **Initial scope:** the first semester, where we have firsthand experience. Extend into subsequent semesters and summer as we learn from classmates and our own experience. The product should accommodate new phases without needing to fully design them now.

## Target users and pain points

| Audience | Primary need | Desired outcome |
|---|---|---|
| International admits deciding between schools | Understand Berkeley's distinctive possibilities, lifestyle, and fit with their interests. | Picture themselves here and make a more informed choice. |
| Committed international students | Understand the rhythm of MBA life and discover what to explore or prepare for. | Arrive with realistic expectations, excitement, and confidence. |

### User pain points (research-informed hypotheses)

| Pain point | User implication | Product response |
|---|---|---|
| Difficult to visualize the MBA before arriving from abroad | Abstract school information does not convey everyday life or personal fit. | Relatable personas, representative weeks, and first-semester journeys. |
| Hard to find opportunities beyond familiar resources | Students may not know which clubs, courses, company visits, university programs, or Bay Area communities exist. | Connect experiences across all three ecosystems to interests and student journeys. |
| Unclear timing and pace | Students underestimate early recruiting, academic intensity, elective choices, competing events, and tradeoffs. | Show semester progression, seasonal patterns, and realistic use of time. |
| Career direction or priorities may change | Students exploring multiple industries/functions cannot easily translate interests into relevant experiences. | Multi-interest discovery, suggested personas, and unrestricted switching. |
| International transition adds uncertainty | Unfamiliar career norms, cultural context, relocation, and family circumstances may affect choices. | Incorporate optional international-context perspectives and link to verified official advice when needed. |
| Existing information can feel fragmented or formal | Students spend effort assembling information from separate sources without understanding how it fits into daily life. | Student-curated context and clear connections between journey, calendar, and opportunities. |

These pain points are directional hypotheses; validate them through incoming-student feedback rather than assume their prevalence.

## Goals and success metrics

**North-star value hypothesis:** the share of pilot respondents who identify at least one personally useful, previously unknown opportunity after exploration. Success is clearer expectations and meaningful discovery, not page views or enrollment conversion.

| Goal | Metric / measurement definition | Initial pilot target (hypothesis, not result) |
|---|---|---|
| Discover meaningful possibilities | Respondents naming at least one useful, previously unknown opportunity ÷ respondents answering the post-exploration question. | ≥70% |
| Visualize personal fit and MBA life | Paired clarity score before/after (1–5); share with an increase of at least one point. | ≥60% of paired respondents |
| Activate in five minutes | Moderated participants who independently open a relatable persona and a sample week or linked experience within 5 minutes. | ≥80% |
| Feel better prepared | Post-session usefulness rating (1–5), reasons and missing content; segment by decision vs. committed stage. | Median ≥4/5 |
| Engage and return | Questionnaire completion/skip, persona switches, calendar/experience exploration and return visits when measurable; return intent in interviews. | Establish baseline; no forced onboarding |

**Validation plan:** recruit a small voluntary pilot with both decision-stage and committed international admits (approximately 5–8 per segment, if feasible). Ask them to find a relevant career/community opportunity and explain how the week might feel. Capture before/after clarity, task time, discovery, usefulness and barriers; compare by stage qualitatively, log confusing labels/source gaps, and tune persona and journey content. Treat thresholds as provisional hypotheses and revise after baseline. The prototype currently stores feedback locally and supports voluntary export; no centralized event instrumentation, real-user data or measured impact yet. The sample is directional, not representative. Do not infer enrollment intent, career outcomes or causal effectiveness from engagement.

## Content collection and next development stage

ISR gathers voluntary classmate experiences, recommendations, previous calendar patterns, and things discovered late. Prefer general weekly patterns and shareable anecdotes; anonymize any calendar evidence, obtain consent before publishing identifiable stories, and verify opportunities and seasonal details. An external submission form and manual curation are lightweight candidates; exact ownership and update cadence remain open. The student-mentioned “Takeaway” example needs clarification before inclusion.

Next: test the local prototype with incoming students, refine representative weeks and linked opportunities, and collect classmate input during refinement. **Content structure:** maintain one consolidated working PRD for review and split public documentation across product, requirements, research, personas and journey documents; keep the source dataset centralized to avoid duplicate IDs. Use stable cross-references to reuse shared anchors and opportunity details.

**Design principles:** authentic student perspective; inclusive of diverse backgrounds and priorities; realistic rather than overpromising; interest-led, freely explorable; useful without login; privacy-conscious and maintainable.

## Prototype: implementation and result (v0.2.1)

| Workstream | Completed for initial prototype |
|---|---|
| Scope and data | All ten illustrative personas, six phases, 20 sample Fall A/B weeks; 53 linked experiences, 30 clubs, 14 map locations, 11 regional trip ideas. Protected morning and afternoon core classes Mon–Thu in Fall A and B, five daily periods, explicit weekend coursework + flexible persona overlays. |
| Discovery and interaction | Six optional questions; role-led, weighted interest matching with diversified suggestions; browse/switch freely; clickable weeks with aligned blocks, sources, filters and bookmarks; recommendations for clubs/events, 4-region trip discovery and map. |
| Visual design | [Haas visual identity](https://haas.berkeley.edu/brand-hub/visual-identity/): Haas Blue #003057, California Gold #FDB515, embedded Barlow and Inter (Larken not used in the web prototype). Original low-complexity pixel bear inspired by Oski, not official mascot art; five noncompetitive milestones. 16 high-resolution real reference photos for local review; four separately licensed images in the public demo. Pixel icons for missing or unlicensed images. No generated photography. |
| System | Standalone HTML; modular JS content/model/UI and CSS. Browser-local anonymous interests, progress, last persona/phase, bookmarks and optional feedback export. No backend or hosting. External map requires network; core exploration remains offline. |
| Reuse | MIT-licensed [Pixelarticons](https://github.com/halfmage/pixelarticons) and OFL fonts vendored with licenses. FullCalendar and SurveyJS reviewed but unnecessary for undated representative blocks and six simple questions. Native controls and storage keep prototype self-contained. |
| Validation | Eleven automated model/content/asset-gate tests and browser walkthrough on desktop and narrow mobile (initial build), with photo quality/license gate, clubs, calendar and map checks: matching/skip, schedule switching, opportunity detail, bookmark, return, feedback and reset. No aggregate analytics or actual-user testing yet. |

**Deliverables:** standalone local HTML and editable source archive with build instructions, plan, tests and QA notes. Prototype feedback is local-only; before production launch, validate content and visual identity with students/Haas, verify 2027 dates and access, replace unlicensed local photo references with rights-cleared images or icons, and choose a consent-aware feedback mechanism and hosting approach. Public source and downloadable HTML are distinct from a production deployment.

**Repository:** owner approved publication of public source and downloadable HTML with unlicensed photos excluded. Repository docs separate product vision, research, personas, journey, requirements, architecture, and content governance. Source is organized into content, pure model, UI, tests and build script. The public demo contains only hash-pinned licensed photos and icon fallbacks; local-only photo bytes, private submissions, calendars, feedback, state, credentials, and hosting identifiers are excluded. No hosted site is required.

**Resource discovery refinement:** Pair the imagined journey with actionable, context-specific official Haas and Berkeley materials (career/club spotlights, student stories, visits, BIO recordings, public events). Keep recorded content and historical examples distinct from future schedules. Embed only rights-cleared, quality-checked real photos and label contextual examples; use pixel icons when no appropriate image is available.
