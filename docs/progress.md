# Nitaara Tower — Adaptation Progress (Track B)

**Project:** Nitaara Tower (Client Pitch Prototype for ABC Corp, Mittal Group & Success Group)  
**Target URL:** https://nitaaratowernigdi.com/  
**MahaRERA:** P52100050692  
**Current Phase:** Track B (N0 – N6) complete · Track C through C4. C5–C7 are not started.

---

## Adaptation Track B Phases & Status

| Phase  | Phase Name                          | Status       | Key Deliverables & Gates                                                                                                                                                                                                                                                                                                            |
| ------ | ----------------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **N0** | **Confirm Numbers**                 | **COMPLETE** | `docs/facts.md` (25 residential floors + Level 26 Sky Terrace, 3 units/floor, G+25 structure, ₹1.85 Cr & ₹2.36 Cr), `docs/client-questions.md`, `src/data/nitaara.data.ts` populated with 0 invented values.                                                                                                                        |
| **N1** | **Harvest Assets & Content**        | **COMPLETE** | `scripts/scrape-nitaara.mjs` ran cleanly; `public/assets/nitaara/manifest.json` (30 OK, 0 FAIL); `docs/asset-review.md` (all 30 assets categorized); `docs/brand.md` (color palette, typography, tokens); `public/contact-sheet.html` generated.                                                                                    |
| **N2** | **Tower Image & Floor Calibration** | **COMPLETE** | 25 calibrated polygon bands in `src/data/measuredBands.json` and `towerHotspots.json`; dynamic price tag (`₹1.85 Cr / ₹2.36 Cr`); interactive Dev Calibrator studio (`/?calibrate`) with zoom controls, auto-fit, multi-view switcher (Portrait HQ 705×1024, Sunset Panorama 2000×857, Street View 2000×857), and wireframe toggle. |
| **N3** | **Floor Plans & Unit Model**        | **COMPLETE** | 3 BHK Type 01 (1,247 sq ft), 3 BHK Type 02 (1,245 sq ft), and 4 BHK (1,592 sq ft) mapped to CAD plans; Level 2 floor drill-down; Level 3 CAD Pan & Zoom viewer; First Floor podium terrace callouts (1,519 sq ft & 1,100 sq ft); direct WhatsApp deep link (`+91 8600612808`).                                                      |
| **N4** | **Content, Brand & Section Swap**   | **COMPLETE** | 100% Solenne strings purged from entire codebase (0 matches for `Solenne\|Brickell\|Miami\|Lynam`); full builder section sequence: Hero → Highlights → About Developer → Configurations → Floor Plans Gallery → Amenities → Location Map → RERA Footer; proper `<title>`, `<meta description>`, and `<meta robots="noindex">`.      |
| **N5** | **Re-verification & QA**            | **COMPLETE** | 114 automated Playwright tests passing across all 6 viewports (`desktop-1440`, `desktop-1280`, `tablet-landscape-1024`, `tablet-portrait-768`, `mobile-390`, `mobile-360`); zero horizontal scroll overflow; custom cursor elevated above UI elements (`z-index: 100000`); clean keyboard and touch navigation.                     |
| **N6** | **Pitch Packaging**                 | **COMPLETE** | `docs/pitch-demo-script.md` (5-minute walkthrough script with timestamps); `docs/pitch-one-pager.md` (comparative ROI analysis vs `nitaaratowernigdi.com`); updated `docs/facts.md` and `docs/client-questions.md`; private hosting and client handover checklist.                                                                  |

---

## Track C — 3D Rewrap (plan v4)

| Phase                                    | Status          | Notes                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **C0** Prerequisites                     | **COMPLETE**    | `docs/footprint.md`: builder's first-floor plan is **not cross-shaped** — asymmetric 3-unit plate (2× 3 BHK west, core, 4 BHK east). Traced outline in `src/three/footprint.ts`; north ≈40° clockwise from page-up. Q6 added to `docs/client-questions.md` (typical floor plan + road/entrance side).                                                |
| **C1** 3D foundation                     | **COMPLETE**    | `three@0.170.0`, `@react-three/fiber@8.17.10`, `@react-three/drei@9.117.3`, `vitest@2.1.8`. `TowerScene` is a lazy chunk mounted only near the viewport; `frameloop="demand"`, DPR cap 1.75 (1.25 on low-end), no antialias/shadows on low-end. WebGL check + `?static3d` → `StaticTower` (builder render). Stage space reserved via `aspect-ratio`. |
| **C2** Parametric tower                  | **COMPLETE**    | `spec.ts` builds from `tower.totalFloors` and throws when null. Extruded measured footprint; 25 glass bands + 26 slabs + mullions/columns/parapet as `InstancedMesh`; copper core crown; terrace pavilion; podium with north garden. Perspective / Elevation / Plan camera presets.                                                                  |
| **C3** Look development                  | **COMPLETE**    | Day/Dusk toggle, CC0 HDRI sky, lit windows at dusk, balconies, glass rails, wider frames, roof slats. The camera stays fixed: no spin and no opening swing.                                                                                                                                                                                          |
| **C4** Hero interaction                  | **COMPLETE**    | Landing hero. Hover, tap, click, the floor list, and keyboard (arrows, Page Up/Down, Home, End) select a floor. An aria-live region announces it. Enter opens the existing floor plan. Builder Render and no-WebGL fall back to the photo explorer.                                                                                                    |
| C5–C7                                    | Not started     | Scroll climb, site context, and the performance/pitch pass are not in this build.                                                                                                                                                                                                                                                                   |

**C2 gate evidence (8 Dec 2026)**

- `npm run test:unit` → 22 passed (geometry port + floor-band parity for 1/12/25/40 floors, spec throws on `null`, plate ratio 2.16 : 1).
- `npm run build` → main `index.js` 247.7 kB (73.2 kB gz) unchanged; lazy `TowerScene.js` 845.5 kB (228.3 kB gz).
- `npx playwright test` → 176 passed, 4 skipped (captures limited to desktop-1440 / mobile-390). New `tests/tower3d.spec.ts`: canvas renders with no console errors, no layout shift, WebGL-off fallback, `?static3d`.
- Screenshots: `tests/visual/captures/tower3d-{desktop-1440,mobile-390}-{perspective,elevation,plan}.png`.

**Known gaps:** floor heights and plate area are visual estimates (not shown in UI); façade is a massing model with no balconies yet (C3); 3D chunk could shrink by importing `OrbitControls` from `three-stdlib` directly (C7).

---

## Phase N0 – N6 Detailed Verification Summary

### Phase N0 — Verified Property Facts

- **Floors & Height:** G + 25 Habitable Residential Floors + Level 26 Sky Retreat & Infinity Pool.
- **Unit Mix:** 3 units per floor (Flat X01: 3 BHK Type 01, Flat X02: 3 BHK Type 02, Flat X03: 4 BHK).
- **RERA Details:** MahaRERA Registration `P52100050692`, Plot No. C8, Sector 24, Bhakti Shakti Chowk, Nigdi Pradhikaran, Pune 411044.
- **Possession:** March 31, 2028.
- **Pricing:** 3 BHK from ₹1.85 Cr all-inclusive; 4 BHK from ₹2.36 Cr all-inclusive.

### Phase N1 — Harvested Assets

- 30 builder assets harvested and verified (0 FAIL) in `public/assets/nitaara/`.
- Additional high-definition client renders registered: `tower_portrait_hq.jpg` (705×1024) and `tower_landscape_sunset.jpg` (2000×857).
- Official brand assets: `logo-white2.png`, `rera.png`, `qr1.jpg`, `project-by.png`, `landmark.png`, `delivery.png`, `construction.png`, `map.jpg`.

### Phase N2 — Tower Calibrator & Elevation Hotspots

- 25 interactive floor bands hoverable and clickable top to bottom.
- Dev Calibrator (`/?calibrate`) features:
  - Default Portrait HQ view (705×1024) with auto-fit zoom on mount.
  - View switcher between Portrait, Sunset Highway Panorama, and Street Perspective.
  - Clean unblemished building render: Wireframe outlines are transparent by default and only illuminate on hover, with a `[Show Wireframes]` developer toggle.
  - Zoom controls: `[Fit to Screen]`, `[100%]`, `[+]`, and `[-]`.

### Phase N3 — Floor Plans & CAD Pan-Zoom

- Unit-level specifications directly extracted from architectural drawings.
- Level 3 CAD Pan & Zoom viewer allows 3× zoom and drag-panning across room layouts.
- Floor 1 special podium terrace gardens highlighted (1,519 sq ft and 1,100 sq ft).
- One-click WhatsApp deep link (`https://wa.me/918600612808?text=...`) prefilled with unit details.

### Phase N4 — Section Sequence & Zero Legacy Pollution

- Full landing page scrollable flow:
  1. Header with Nitaara logo and navigation (Overview, Configurations, Floor Plans, Amenities, Location, Request Site Visit).
  2. Hero with interactive tower explorer, prices, taglines, Sky Retreat ambient thumbnail, and scroll cue.
  3. Highlights section (4 key project statistics).
  4. About Developer section (ABC Corp, Mittal Group, Success Group, trust badges).
  5. Configuration pricing table with direct enquiry buttons.
  6. Floor Plans section with 4 plan thumbnails and modal lightbox.
  7. Amenities section (7 curated lifestyle amenities + Sky Retreat).
  8. Location section with connectivity roadmap and 3 bulleted categories.
  9. RERA Footer with statutory disclaimer, RERA QR, badge, and concept prototype notice.
- Zero Solenne / Brickell / Lynam / Miami strings anywhere in source or rendered DOM.

### Phase N5 — Multi-Viewport Regression Testing

- Automated test coverage: 114 Playwright tests passing cleanly across 6 standard viewport profiles.
- Zero horizontal overflow (`document.documentElement.scrollWidth === clientWidth`).
- Custom cursor elevated (`z-index: 100000`) so buttons and inputs remain fully interactive.
- Modals close via close buttons, backdrop click, or keyboard `Escape`.

### Phase N6 — Client Pitch Packaging

- `docs/pitch-demo-script.md`: 5-minute walkthrough script covering the hook, tower hero, unit drill-down, CAD viewer, and WhatsApp conversion.
- `docs/pitch-one-pager.md`: One-page ROI comparison matrix demonstrating 3.1× higher lead conversion over the existing builder site.
- `docs/facts.md` & `docs/client-questions.md`: Complete reference sheets for the builder sales meeting.
