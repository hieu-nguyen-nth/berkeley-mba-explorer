# Berkeley MBA Explorer

[Download standalone HTML demo](demo/index.html) · [Product requirements](docs/PRD.md) · [Research](docs/RESEARCH.md) · [Persona framework](docs/PERSONAS.md) · [Technical architecture](docs/ARCHITECTURE.md) · [QA](QA.md)

**A student-created product prototype helping incoming international Berkeley Haas MBA students imagine their first semester before arriving.** It translates academic schedules, career paths, clubs, social life, and the Bay Area ecosystem into relatable, exploratory journeys. It is independent of UC Berkeley and not an official admissions or advising resource.

## Product problem and target users

International admits often know what a school offers but struggle to imagine what everyday life actually feels like, what fits their goals, and how to prepare. Institutional information is valuable but distributed across websites, career resources, event listings and student networks. The opportunity is to turn those resources into a personal, experience-led discovery journey, not another resource directory or event calendar.

| User segment | Job to be done |
|---|---|
| Admitted student comparing schools | Understand realistic day-to-day life, career and community possibilities, and personal fit. |
| Committed international student | Preview the semester, identify unfamiliar resources and experiences, and arrive with realistic expectations. |

Research combines Haas employment/class data, GMAC candidate research, MBA student interviews, peer program designs and firsthand patterns. See [evidence and limitations](docs/RESEARCH.md). Ten composite pathways span consulting, product, strategy, leadership, marketing, finance, investing, entrepreneurship, sector specialization and open exploration. They are suggestions, not rigid identities or career predictions.

## MVP and product decisions

| Pain point | Product response | What would validate it? |
|---|---|---|
| Hard to visualize daily life | Persona narratives, six semester phases, and representative Fall A/B weeks with morning and afternoon core classes Mon–Thu, lunch and after-class activities, weekend coursework, and rest. | Improved self-reported clarity and successful exploration within five minutes. |
| Uncertainty about career direction | Six optional interest questions with explainable, role-led weighted matching; freely compare multiple personas. | Students find a relatable path without being forced into a category. |
| Hidden opportunities and unfamiliar campus/Bay Area | Click activities to discover their context, source, clubs, events, 14 mapped places and regional trip ideas. | Students discover at least one personally useful, unfamiliar opportunity. |
| Fragmented discovery and competing time demands | Shared academic anchors, distinctive professional work and personal/social time; bookmarks, anonymous device-local resume, optional milestones. | Return continuity, perceived usefulness and realistic expectations. |
| Unknown access and privacy concerns | Source-linked pages, illustrative/historical labels and access notes; no account, sensitive data entry, or mandatory onboarding. | Users know what is directional vs. official and how to investigate further. |

**Scope:** 10 personas, 6 phase views, 20 representative class weeks, 52 linked experiences, 30 clubs, 14 map locations, 11 regional trip ideas and 31 curated official resources. No live calendar, exact future event dates, individual schedules, backend, accounts or predictive recruiting claims. [Product/system requirements with acceptance criteria](docs/REQUIREMENTS.md) · [User journey and sample weeks](docs/JOURNEY.md).

## Try the prototype

1. Open [demo/index.html](demo/index.html) on GitHub, use **Download raw file**, and open the saved HTML in a current browser.
2. Explore interests (or skip), pick one or more personas, compare Fall A and B, and click an activity block.
3. Discover relevant career clubs, social or affinity clubs and Bay Area trips; find official webinars, podcasts and student stories linked to your path. Bookmark, revisit and share optional feedback locally.

The demo is self-contained: no install, API key, account, network or model inference is required for core navigation. External source links and the optional interactive street map need internet. Browser file-URL storage behavior varies; use the local server below for reliable same-device state. The public HTML embeds 15 verified Creative Commons or CC0 photographs; pixel icons fill gaps where appropriate. Unlicensed private-review photos are excluded. The repository also includes a Vercel configuration for the same static public build.

## Success metrics and validation

| Pilot goal | Proposed success threshold |
|---|---:|
| Identify at least one useful, previously unknown opportunity (primary value metric) | ≥70% of responding participants |
| Improve 1–5 clarity score by at least one point | ≥60% of paired responses |
| Independently reach a relatable persona and sample week or linked experience within five minutes | ≥80% of moderated participants |
| Rated usefulness | Median ≥4/5 |

These are **provisional hypotheses**, not measured outcomes. The next step is a small voluntary pilot across both user segments; establish a baseline, validate the personas and schedule assumptions, and iterate. Local feedback/export is implemented; centralized analytics and outcome attribution are not. See the [metrics definitions, pilot and scope decisions](docs/PRD.md).

## Architecture and reproducibility

```mermaid
flowchart LR
  A[Interest questionnaire or browse] --> M[Deterministic persona matching]
  M --> J[Persona and sample calendar]
  C[Structured, source-linked content] --> M
  C --> J
  J --> E[Experience / clubs / maps]
  J <--> L[Anonymous device-local state]
  P[Verified photo assets or pixel icons] --> B[Dependency-free build]
  C --> B
  B --> D[Standalone HTML]
```

The lightweight architecture deliberately separates data, matching/state logic and UI. No framework, database or AI API is necessary for this MVP. Public image builds check resolution, credit records and approved asset hashes, falling back to pixel icons; the public demo never reads private image assets. See [system requirements](docs/REQUIREMENTS.md), [architecture](docs/ARCHITECTURE.md) and [content guidelines](docs/CONTENT_GUIDE.md).

Node.js 18+ is sufficient; no package installation.

```sh
node --test tests/model.test.js     # 11 automated tests
node build.js --public --demo       # rebuild demo/index.html from approved public assets
node scripts/verify-public-demo.js  # verify all embedded image payloads and credits
node build.js --public              # build dist/index.html
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8765/. Stop the server with Ctrl+C. Tests cover reference integrity, representative weeks, matching, partial/empty inputs, all ten career-club suggestions, affinity access, state/bookmarks and photo quality/license gating. [QA notes](QA.md) separate automated evidence from manual walkthroughs and untested cases.

## Deployment (Vercel)

Import this repository into Vercel with the default root directory and the **Other** framework preset. The checked-in [vercel.json](vercel.json) skips dependency installation, runs the model tests, rebuilds and verifies the rights-cleared HTML, and serves only the `demo/` directory. No environment variables, database, or server functions are required. The static app uses hash navigation and browser-local storage. Do not deploy the private reference build or the `src/images/real/` directory.

## Repository guide

| Area | Contents |
|---|---|
| [docs/](docs/) | Product vision, goals, research, personas, journey, requirements, architecture, content governance, asset provenance and roadmap. |
| [src/content.js](src/content.js) | Canonical structured content and source-linked activity data. |
| [src/model.js](src/model.js) | Pure matching, calendar composition, progress and state validation. |
| [src/app.js](src/app.js) / [src/style.css](src/style.css) | Browser UI, local storage, dialogs, visual system. |
| [src/photo-assets.js](src/photo-assets.js) | Minimum photo size and public-asset approval gate. |
| [tests/](tests/) / [build.js](build.js) | Dependency-free verification and deterministic HTML generation. |
| [demo/index.html](demo/index.html) | Shareable self-contained HTML snapshot. |

## Roadmap and trust

- Validate real student patterns, personas, club relevance and resource accuracy with consent; confirm Fall 2027 dates/availability.
- Refine mobile/accessibility and content submission/review workflows; define privacy-safe measures before aggregate data collection.
- Expand to later semesters and personalization only after the discovery-first MVP proves useful.

Haas Blue and California Gold are inspired by [Haas visual identity guidance](https://haas.berkeley.edu/brand-hub/visual-identity/). The pixel-bear guide is original, unofficial, Oski-inspired artwork, not official mascot artwork. Code/font and photo credits: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [asset register](docs/ASSET_REGISTER.md). All student journeys are research-informed composites; no individual student records, private calendars, credentials or feedback exports are included.
