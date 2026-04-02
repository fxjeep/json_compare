# Requirements: JSON Compare

**Defined:** 2026-04-01
**Core Value:** Users can instantly see the exact differences between two JSON documents, with clear visual highlighting of what changed.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Input

- [x] **INP-01**: User can paste JSON text into two side-by-side input panels
- [x] **INP-02**: User sees real-time syntax highlighting while typing/pasting
- [x] **INP-03**: User sees validation errors with line/column information when JSON is invalid
- [x] **INP-04**: User can upload a .json file to populate an input panel
- [x] **INP-05**: User can fetch JSON from a URL (with documented CORS limitations)

### Comparison

- [x] **CMP-01**: User can trigger comparison and see results in a side-by-side visual diff
- [x] **CMP-02**: User sees additions highlighted in green, deletions in red, changes in yellow
- [x] **CMP-03**: User can format/prettify JSON with standard 2-space indentation
- [x] **CMP-04**: User can toggle "sort keys" to compare JSONs ignoring key order
- [x] **CMP-05**: User sees diff summary stats (count of additions, deletions, changes)

### Navigation

- [x] **NAV-01**: User can expand/collapse nested objects and arrays in a tree view
- [x] **NAV-02**: User sees diff markers on collapsed parent nodes indicating changes within

### Appearance

- [x] **APP-01**: User can toggle between light and dark theme
- [x] **APP-02**: User's theme preference persists across page refreshes (localStorage)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### SEO & Discoverability

- [x] **SEO-01**: Meta tags (title, description, keywords) present in index.html for search engines
- [x] **SEO-02**: OpenGraph tags for social sharing preview cards (Facebook, LinkedIn)
- [x] **SEO-03**: Twitter Card meta tags for Twitter sharing
- [x] **SEO-04**: robots.txt and sitemap.xml generated for search engine discovery

### Advanced Input

- **ADV-01**: User can swap left and right panels
- **ADV-02**: User sees sample data pre-loaded on first visit

### Advanced Comparison

- **ADV-03**: User can toggle array comparison mode (positional vs content-based)
- **ADV-04**: User can copy JSON path of a selected node
- **ADV-05**: User can navigate diff with keyboard shortcuts

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Persistence/history | Keeping it stateless, no storage complexity |
| Shareable URLs | Would require URL encoding large JSON or backend |
| Large file optimization | Focused on typical JSON (<100KB) |
| Export/download | Not requested, can use browser copy |
| Copy to clipboard button | Not requested for v1 |
| Mobile support | Monaco/CodeMirror limited on mobile, desktop focus |
| Backend/server | Client-side only, no hosting costs |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| INP-01 | Phase 1 | Complete |
| INP-02 | Phase 1 | Complete |
| INP-03 | Phase 1 | Complete |
| INP-04 | Phase 3 | Complete |
| INP-05 | Phase 3 | Complete |
| CMP-01 | Phase 2 | Complete |
| CMP-02 | Phase 2 | Complete |
| CMP-03 | Phase 2 | Complete |
| CMP-04 | Phase 2 | Complete |
| CMP-05 | Phase 2 | Complete |
| NAV-01 | Phase 3 | Complete |
| NAV-02 | Phase 3 | Complete |
| APP-01 | Phase 1 | Complete |
| APP-02 | Phase 1 | Complete |
| SEO-01 | Phase 5 | Planned |
| SEO-02 | Phase 5 | Planned |
| SEO-03 | Phase 5 | Planned |
| SEO-04 | Phase 5 | Planned |

**Coverage:**
- v1 requirements: 14 total
- Mapped to phases: 14
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-01*
*Last updated: 2026-04-01 after roadmap creation*
