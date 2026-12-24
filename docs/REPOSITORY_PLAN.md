# Repository and publication approach

Repository publication was approved for the public GitHub project. The earlier Spotify project provides a useful pattern: outcome-oriented README, clear reproducibility instructions, cross-linked requirements, evidence, technical architecture, and separately identified limitations. Borrow the structure, not private data or infrastructure.

The consolidated working PRD is maintained for owner review; the repository separates the product vision, research, personas, journey and requirements into focused documents. Structured content is centralized in src/content.js; pure model, UI, photo gate, tests and build remain separate. Split content/view modules only when size and maintenance justify it. Preserve IDs across evolving versions.

## Public release gate
- Public files contain composite journeys, public sources, generic sample weeks, synthetic test inputs, original pixel UI and licensed dependencies. No personal contact details, private evidence/calendars, real student submissions, accounts, keys, local feedback exports or hosting identifiers.
- Public demo is produced with node build.js --public --demo, containing only hash-pinned, rights-verified photos; private review-only images and local dist output are ignored. Photo rights do not extend to other code or assets. A real image below the minimum 1000 × 540 pixel floor is rejected.
- Review source, exact staged files, links, test results and reproducibility before each release. The downloadable HTML is a publicly reviewable prototype, not a hosted service. A production deployment and data collection require a separate consent and privacy review.
