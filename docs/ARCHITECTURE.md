# Prototype architecture

```mermaid
flowchart LR
  C[Structured public content] --> M[Pure model: matching and week composition]
  M --> U[UI routes and components]
  U <--> L[Anonymous browser storage]
  U --> X[External official sources / map]
  A[Quality + license-gated photo assets or pixel fallback] --> B[Build: embedded HTML]
  C --> B
  M --> B
  U --> B
  B --> D[Standalone local prototype]
```

- **Content:** stable IDs across paths, calendar blocks, opportunities, clubs, places, trip groups and individually credited photos. Historical semester dates and illustrative patterns are distinct.
- **Model:** deterministic matching, interest normalization, persona-specific overlays, club matching and local state sanitation; no model inference or backend.
- **UI:** hash routes, native buttons/dialogs/links, responsive equal calendar blocks, optional map embed and region fallback. No sign-in; no remote personal-data collection. The street map fetches public map tiles from OpenStreetMap when displayed.
- **Build:** dependency-free Node script embeds JavaScript, styles, licensed fonts and allowlisted locally stored images. Local reference images must meet the quality floor; shareable builds use only licensed, hash-pinned files. Missing/rejected assets fall back to pixel icons; external source/direction links remain available.
- **Next:** extract further content modules and UI views when size and maintenance justify it. Add accessibility and mobile regression checks; choose data governance before collecting actual student contributions.

Curated media/resources use stable IDs, shared metadata (topic, action type, description, source URL, section and access) and explicit cross-links to personas, clubs and experiences. The resource view supports client-side topic and text filters; it does not scrape streaming media or schedule events.
