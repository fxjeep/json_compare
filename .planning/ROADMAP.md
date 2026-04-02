# Roadmap: JSON Compare

## Overview

A 3-phase journey from project scaffolding to a complete JSON comparison tool. Phase 1 establishes the foundation with syntax-highlighted input panels. Phase 2 delivers the core value—semantic JSON diffing with visual output. Phase 3 completes the experience with tree navigation and additional input methods.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Core Input** - Vue 3 scaffolding with syntax-highlighted JSON editor panels and theme support (completed 2026-04-01)
- [x] **Phase 2: Comparison Engine** - Semantic JSON diffing with visual output and formatting tools (completed 2026-04-01)
- [x] **Phase 3: Complete Experience** - Tree navigation, file upload, and URL fetch input methods (completed 2026-04-01)
- [ ] **Phase 4: Inline Diff View** - WinMerge-style side-by-side diff visualization directly in the editor panels

## Phase Details

### Phase 1: Foundation & Core Input
**Goal**: Users can paste JSON into two side-by-side panels with syntax highlighting, validation feedback, and theme preference
**Depends on**: Nothing (first phase)
**Requirements**: INP-01, INP-02, INP-03, APP-01, APP-02
**Success Criteria** (what must be TRUE):
  1. User can paste JSON into two side-by-side input panels
  2. User sees syntax highlighting as they type or paste
  3. User sees validation error messages with line/column when JSON is invalid
  4. User can toggle between light and dark theme
  5. User's theme preference persists after page refresh
**Plans**: 2 plans
**UI hint**: yes

Plans:
- [x] 01-01-PLAN.md — Vue 3 + Vite scaffolding with theme system and persistence
- [x] 01-02-PLAN.md — Two-panel JSON editors with syntax highlighting and validation

### Phase 2: Comparison Engine
**Goal**: Users can compare two JSON documents and see visual diff output with formatting options
**Depends on**: Phase 1
**Requirements**: CMP-01, CMP-02, CMP-03, CMP-04, CMP-05
**Success Criteria** (what must be TRUE):
  1. User can trigger comparison and see side-by-side visual diff
  2. User sees additions in green, deletions in red, changes in yellow
  3. User can format/prettify JSON with standard indentation
  4. User can toggle "sort keys" to compare ignoring key order
  5. User sees diff summary with counts of additions, deletions, and changes
**Plans**: 3 plans
**UI hint**: yes

Plans:
- [x] 02-01-PLAN.md — Install jsondiffpatch, create diff composable, add warning color
- [x] 02-02-PLAN.md — Toolbar with Compare button, Format button, Sort Keys toggle
- [x] 02-03-PLAN.md — DiffResultViewer with color-coded output and summary stats

### Phase 3: Complete Experience
**Goal**: Users can navigate complex JSON with tree view and load JSON from files or URLs
**Depends on**: Phase 2
**Requirements**: NAV-01, NAV-02, INP-04, INP-05
**Success Criteria** (what must be TRUE):
  1. User can expand/collapse nested objects and arrays in a tree view
  2. User sees diff markers on collapsed parent nodes indicating changes within
  3. User can upload a .json file to populate an input panel
  4. User can fetch JSON from a URL (with documented CORS limitations)
**Plans**: 2 plans
**UI hint**: yes

Plans:
- [x] 03-01-PLAN.md — File upload and URL fetch input methods
- [x] 03-02-PLAN.md — Tree view navigation with expand/collapse and diff markers

### Phase 4: Inline Diff View
**Goal**: Users see WinMerge-style side-by-side diff visualization directly in the JSON editor panels with synchronized scrolling and inline highlighting
**Depends on**: Phase 2
**Requirements**: TBD
**Success Criteria** (what must be TRUE):
  1. User sees diff highlighting directly in both editor panels (not just in a separate viewer)
  2. User sees additions highlighted in green, deletions in red, modifications in yellow — inline with the text
  3. Editor panels scroll together (synchronized scrolling)
  4. User can still edit JSON in the panels after comparison
  5. Diff highlighting updates when user modifies the JSON
**Plans**: TBD
**UI hint**: yes

### Phase 5: SEO & Discoverability
**Goal**: Search engines can discover and index the JSON Compare tool, social sharing shows rich previews
**Depends on**: Phase 1
**Requirements**: SEO-01, SEO-02, SEO-03, SEO-04
**Success Criteria** (what must be TRUE):
  1. Search engines can crawl and index the page
  2. Social sharing (Facebook, Twitter, LinkedIn) shows meaningful preview cards
  3. robots.txt allows crawling while protecting sensitive paths
  4. sitemap.xml helps search engines discover the page
  5. Core Web Vitals metrics are optimized (SPA hydration handled)
**Plans**: 1 plan
**UI hint**: no

Plans:
- [x] 05-01-PLAN.md — Static SEO meta tags, robots.txt, and sitemap.xml

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Core Input | 2/2 | Complete   | 2026-04-01 |
| 2. Comparison Engine | 3/3 | Complete   | 2026-04-01 |
| 3. Complete Experience | 2/2 | Complete   | 2026-04-01 |
| 5. SEO & Discoverability | TBD | Planned | - |
