# Nitaara Tower — 3D Rewrap Plan (Track C, v4)

**Goal:** Replace the photo-based tower explorer with a **real-time 3D tower** whose floor count is data-driven, then re-wrap the whole site around it with scroll choreography. Keep what already works (hover a floor → floor view → unit plan, enquiry flow, builder content) and keep the builder's real renders as gallery and fallback.

**Builds on:** `nitaara_client_adaptation_brief_v3.md` (Track B, phases N0–N6). Do N0–N1 first; Track C replaces **N2** (photo hotspot calibration) with a procedural 3D tower and then extends the rest.

**Companion files in this folder**
- `towerGeometry.ts` → `src/three/towerGeometry.ts` — pure, tested helpers: cross-shaped footprint, floor boundaries, hit-height → floor index. (`towerGeometry.test.mjs` passes: 12-vertex footprint, area check, floors 0..N−1 map exactly once, terrace and out-of-range return `null`.)
- `nitaara.data.ts` — data source (all unknowns are `null`).

Operating rules from v2/v3 apply: verify before claiming, stop at gates, `docs/progress.md` handoff, tag each phase.

---

## 0. Honest scope and what must be true first

1. **It is a massing model, not the builder's design.** A procedural tower will match the *floor count and plan shape*, not the façade details of the builder's render. It must be labelled **"Illustrative 3D model — not to scale; actual design per approved plans."** Keep the builder's real renders visible in a gallery so no one mistakes the model for the final façade.
2. **Inputs that are still unknown** (see v3 §0.1): total floors, floor numbering, tower height, units per floor. Until `tower.totalFloors` is sourced, the 3D tower **must not render a count**. Height in metres is shown in the UI **only if** the builder/RERA confirms it; otherwise proportions are visual only.
3. **Footprint source.** One aggregator describes the plan as **cross-shaped, single building** — but that text reads auto-generated, so treat it as a hypothesis. Verify against the builder's typical floor plan / wing plan images (Phase C0) and measure arm lengths/widths from them.
4. **No invented data**: no unit allocation, availability or floor-wise prices (same as v3).
5. **RERA:** keep P52100050692, the badge/QR, and the builder's disclaimer visible, plus the "illustrative" label near the 3D view.

---

## 1. Architecture

**Stack** (additions to the existing React + TS + Vite app; pin exact versions at install time):
- `three` + `@react-three/fiber` + `@react-three/drei` (scene, camera, controls helpers)
- `gsap` + `ScrollTrigger` **or** drei `ScrollControls` for scroll choreography (pick one in C5; don't mix)
- `vitest` for unit tests (geometry), Playwright for browser/visual tests
- Optional: `postprocessing` (bloom, subtle) only if the frame budget allows

**Data flow** (one source of truth, no hard-coded floor counts):
```
nitaara.data.ts (tower.totalFloors, units, plans)
   ↓
TowerSpec (spec.ts)  ──►  towerGeometry.ts  (footprint, floorBoundaries, floorFromY)  ← unit tested
   ↓
<TowerScene/>  (R3F)  ──► hover/select state  ◄──►  DOM floor selector + floor/unit panels
   ↓
Scroll timeline drives camera path + which panel is visible
```

**Floor picking.** Do **not** use per-floor meshes for picking logic. Render the tower as a few meshes (or one `InstancedMesh` for slabs), raycast against a single invisible "pick volume" and convert the hit's world Y to a floor with `floorFromY(y, boundaries, totalFloors)`. Highlight with a translucent band mesh placed at `boundaries[i]..boundaries[i+1]`. This stays exact for any floor count and for non-uniform heights (taller ground floor, terrace level).

**Folder layout (suggested)**
```
src/three/   towerGeometry.ts  spec.ts  Tower.tsx  Site.tsx  Lighting.tsx  CameraRig.tsx  FloorHighlight.tsx  useTowerState.ts
src/sections/ Hero.tsx  Explorer.tsx  Plans.tsx  Amenities.tsx  Location.tsx  Developer.tsx  Enquire.tsx
src/fallback/ StaticTower.tsx (builder render + 2D floor bands)  
```

---

## 2. Phases

| Phase | Name | Gate |
|---|---|---|
| C0 | Prerequisites: numbers & plan measurements | `tower.totalFloors` sourced; footprint measured; decisions logged |
| C1 | 3D foundation, lazy loading, fallback shell | Empty scene renders; non-WebGL fallback works; no layout shift |
| C2 | Parametric tower + geometry tests | Tower with N floors from data; unit tests green |
| C3 | Look development (materials, light, environment) | Reviewed screenshots at 3 camera angles, day + dusk |
| C4 | Interaction: hover, select, keyboard, touch, DOM sync | Every floor 1..N selectable by all input types |
| C5 | Scroll choreography & camera paths | Smooth on mid-range phone; reduced-motion path works |
| C6 | Site context + floor/unit views integration | Plans, units, enquiry flow wired; master plan orientation consistent |
| C7 | Content rewrap, performance, a11y, QA, pitch packaging | Final checklist (§4) |

### C0 — Prerequisites (no 3D code yet)
- Finish v3 **N0** (floors, numbering, height, units/floor) and **N1** (assets reviewed).
- From the typical floor plan / wing plan images, measure the plan: overall span in X and Z, arm widths, core position; record in `docs/footprint.md` with the image used. Express as ratios (arm width ÷ span). If the plan is **not** cross-shaped, say so and write a different footprint function — don't force a plus sign.
- Record the **orientation** (north arrow from the master plan) and where the entrance/road is, so the 3D site matches the master plan.
- Decide floor typology: how many ground/podium levels, whether a top terrace/amenity level exists ("Ground Floor + Top Terrace amenities" appears on the builder's site), and whether floor 13 is skipped.
**Prompt**
```text
Execute C0 only. No 3D code. Using the builder's floor plan and master plan images in
public/assets/nitaara, measure the tower's plan shape and orientation and write
docs/footprint.md (ratios, source image, confidence). Record floor typology (ground levels,
terrace, numbering) in docs/facts.md with sources. Anything unverified goes to
docs/client-questions.md. Stop and report.
```

### C1 — 3D foundation
- Install deps; create `<TowerScene/>` in its own lazy chunk (`React.lazy` + `Suspense`) so the 3D bundle never blocks first paint.
- Canvas settings: cap device pixel ratio (e.g. `dpr={[1, 1.75]}`), `frameloop="demand"` when idle, no antialias on low-end.
- **Capability detection:** WebGL available? `prefers-reduced-motion`? low memory / low core count? If not capable → render `StaticTower` (builder render + 2D floor bands from the old approach) instead. The fallback is a **required feature**, not a nice-to-have.
- Reserve the canvas's space with CSS aspect-ratio to avoid layout shift. Add a loading state.
**Gate:** scene shows a placeholder box; fallback path works when WebGL is disabled (Playwright test); build passes.

### C2 — Parametric tower
- `spec.ts`: build `TowerSpec` from `nitaara.data.ts`; throw if `totalFloors` is null.
- Use `crossFootprint()` (or your measured alternative) → `THREE.Shape` → `ExtrudeGeometry`. Per-floor look: glass band + thin slab edge + subtle mullion pattern (texture or instanced thin boxes, **not** thousands of unique meshes).
- Use `floorBoundaries()` for vertical layout (taller ground floor, terrace cap). Keep units abstract; numeric height UI only if confirmed.
- Roof terrace: simple parapet/amenity deck consistent with the builder's "top terrace amenities".
- **Tests (Vitest, in CI):** floor-count parity (`N` floors → `N` highlight bands), boundaries monotonic, every sampled Y maps to exactly one floor, terrace/out-of-range → `null`, throws when floors unset. The provided `towerGeometry.test.mjs` is the starting point; port to Vitest.
**Gate:** change `totalFloors` in data → tower height/slab count change accordingly; tests green.
**Prompt**
```text
Execute C2 only. Copy src/three/towerGeometry.ts (provided, already tested) and build the
parametric tower from src/data/nitaara.data.ts via spec.ts. Never hard-code the floor count.
Use instancing or merged geometry; keep draw calls low. Port the geometry tests to Vitest and
add parity tests (N floors => N bands). Run tests and build and report real output with
screenshots from three angles. Stop.
```

### C3 — Look development
- Materials: PBR glass with controlled reflectivity, concrete slabs, warm window emissive at dusk. Avoid expensive real-time reflections/refraction; use an environment map instead.
- Lighting: one key (sun) + environment; soft contact shadows on the ground. Two presets: **Day** and **Dusk** with a toggle (cheap, high impact).
- Environment/HDRI: use one with a license you have checked (CC0 sources exist); record license in `docs/asset-log.md`. Keep file small (compressed, low-res is fine for reflections).
- Brand: palette from builder's site (N1 `docs/brand.md`).
**Gate:** side-by-side screenshots vs. builder's render at similar angle; it should *feel* like the same project without pretending to be identical.

### C4 — Interaction (the part that must be rock solid)
- **Hover (desktop):** highlight band + floor indicator + summary card (reuse Solenne's card UI): floor number, unit mix (only if known), "Enter floor".
- **Touch:** tap to select (no hover on phones); drag to orbit with limits; pinch zoom clamped; avoid hijacking page scroll (use `touch-action` carefully and a clear "interactive area" boundary).
- **Keyboard & screen readers:** a **DOM floor selector** (vertical slider or list, N items) in sync with the 3D selection — ↑/↓/PgUp/PgDn/Home/End, `aria-live` announcing "Floor 12 selected". The canvas gets `aria-label` and is not the only way to operate anything.
- **Enter floor:** animate camera toward that floor (and optionally fade the floors above to show a slab/plan cut), then show the floor plan with units. Back button returns smoothly.
- State: one store (`useTowerState`): `hoveredFloor`, `selectedFloor`, `view: 'tower' | 'floor' | 'unit'`.
**Tests:** for floors 1..N: DOM selector → highlight state; programmatic picks at known world heights → correct floor; keyboard traversal covers all N exactly; mobile tap selects.
**Gate:** all tests pass; manual run on a real phone.

### C5 — Scroll choreography
Define the story as a scroll timeline (pinned section), e.g.:
1. **Hero:** slow orbit/dolly around the tower at dusk, tagline "The Tallest Landmark of Nigdi Pradhikaran" (builder's words) and prices (3 BHK ₹1.85 Cr / 4 BHK ₹2.36 Cr all inc.).
2. **Rise:** camera climbs the facade, floor numbers tick up in the indicator.
3. **Explorer handoff:** scroll stops driving the camera; user-controlled hover/select takes over (clear affordance: "Hover a floor to explore" / "Tap a floor").
4. **Cutaway/plan reveal** when entering a floor.
- Implement with one scroll library; drive camera along a spline/keyframes; **never** let scroll fight with orbit controls (disable one while the other is active).
- Phones: lower scene complexity during scroll, avoid per-frame React state updates (use refs/`useFrame`).
- `prefers-reduced-motion`: no camera sweeps; instant state changes; static hero.
**Gate:** 60 fps on a desktop, smooth (no visible jank, target ≥ 30 fps) on a mid-range Android phone — measure with the browser's performance tools and record numbers in `docs/perf.md`.

### C6 — Site context + floor/unit integration
- **Site:** ground plane, podium, driveway/amenity zones, trees as simple instanced shapes, oriented per the master plan from C0. Keep it abstract; label as illustrative.
- **Floor view (level 2):** floor number, units on that floor (only from sourced data), area, builder's all-inclusive price per type, "Enquire".
- **Unit view (level 3):** the builder's unit floor plan image with zoom/pan, caption "Floor 12 · 3 BHK · 1,245 sq ft carpet".
- Master / Site / Wing plans as in v3 N3; enquiry dialog prefilled with floor/unit; WhatsApp deep link; simulated submit unless the client supplies an endpoint.
**Gate:** every unit type shows the correct plan; the enquiry carries the selected floor/unit.

### C7 — Rewrap, performance, QA, packaging
**Page structure (top to bottom):** Hero 3D → Highlights → **Tower explorer** (pinned) → Configuration table → Floor plans (All / Site / Wing / Master) → Amenities gallery → Location (map + three lists) → Developer trust → Contact + RERA + QR → Enquire Now / Site Visit → Disclaimer + "illustrative" note.
**Performance budget (targets, adjust after measuring):** 3D chunk lazy-loaded; first contentful content without waiting for WebGL; DPR cap; low draw-call count; textures compressed and sized; frame loop idle when nothing moves; 3D chunk size and Lighthouse recorded in `docs/perf.md`.
**QA:** responsive 360–1440; touch; keyboard-only run; reduced-motion; WebGL-off fallback; tab-visibility (pause rendering when hidden); memory (dispose geometries/materials/textures on unmount); no console errors.
**Pitch packaging:** 5-minute demo script, before/after against the builder's current site, open-questions list, "concept prototype" labelling, private hosting (unlisted/password) until permission is given.

---

## 3. Risks and how the plan handles them

| Risk | Mitigation |
|---|---|
| Floor count wrong → pitch embarrassment | Gate C0; data-driven; fail loudly when `null` |
| Model looks generic vs. builder's render | Keep their render in gallery; label model illustrative; tune materials to brand (C3) |
| Heavy on phones | Lazy chunk, DPR cap, demand rendering, capability-based fallback |
| Scroll vs. orbit conflicts | Single scroll lib, explicit handoff state, disable one control while the other is active |
| Misrepresenting a RERA project | "Illustrative" label, RERA + disclaimer visible, no invented availability/height |
| Builder's IP | Private hosting; written permission before public launch |

## 4. Final checklist
- [ ] `tower.totalFloors` sourced; the 3D tower has exactly that many floors; no hard-coded counts
- [ ] Floor picking exact for every floor (mouse, touch, keyboard, DOM selector) with passing tests
- [ ] Footprint matches measured plan (or documented deviation)
- [ ] Day/Dusk look reviewed; brand tokens from the builder's site
- [ ] Fallback works with WebGL disabled and with reduced motion
- [ ] Scroll choreography smooth on a real mid-range phone; numbers in `docs/perf.md`
- [ ] Floor plans/unit data exactly as the builder states; no invented availability, prices-by-floor, height or interiors
- [ ] RERA number, QR/badge, disclaimer and "illustrative 3D" label present
- [ ] No Solenne leftovers (`grep -ri "solenne\|brickell\|lynam\|miami"`)
- [ ] Build, lint, unit and Playwright tests run with real output reported
