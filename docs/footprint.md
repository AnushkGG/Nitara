# Nitaara Tower — Footprint & Orientation (Track C, Phase C0)

**Source image:** `public/assets/nitaara/floorplan/master-plan.jpg` (builder's "First Floor Plan", 1000×543 px)
**Method:** gridded 2× crop of the plan; outer wall lines traced by eye in image pixels.
**Confidence:** medium for the tower outline (±5 px ≈ ±1.5% of span), low for the podium/garden outline.

## Finding: the plan is NOT cross-shaped

The aggregator text ("cross-shaped, single building") does not match the builder's drawing. The typical
floor is an **asymmetric three-unit plate**:

- **West/left wing** — 3 BHK Type 01 (flat X01, top) and 3 BHK Type 02 (flat X02, bottom), stacked mirror
  images, with a small recessed terrace notch on the outer wall between them ("Podium Garden 126 sq ft" on
  the first floor).
- **Central core** — 3 lifts, lift lobby (6'6" wide), 5' corridor, main staircase and fire staircase.
- **East/right wing** — 4 BHK (flat X03), wider and shallower than the west wing.

Therefore `crossFootprint()` is **not used** for the model. `src/three/footprint.ts` holds the traced
polygon and `normalizeFootprint()` (in `towerGeometry.ts`) centres and scales it.

## Traced tower outline (image px, x right / y down)

```
[143,143] [403,143] [403,189] [464,189] [464,246] [521,246] [521,227] [589,227]
[589,285] [859,285] [859,451] [570,451] [570,428] [467,428] [467,451] [373,451]
[373,474] [143,474] [143,331] [266,331] [266,270] [143,270]
```

| Ratio | Value |
|---|---|
| Overall span X : span Z | 716 : 331 ≈ **2.16 : 1** |
| West wing depth ÷ span Z | 331 / 331 = 1.00 (full depth) |
| East wing depth ÷ span Z | 166 / 331 ≈ **0.50** |
| West wing width ÷ span X | 260 / 716 ≈ 0.36 |
| Core width ÷ span X | ~125 / 716 ≈ 0.17 |
| East wing width ÷ span X | 270 / 716 ≈ 0.38 |

## Podium (ground + first-floor gardens) — low confidence

```
[143,30] [530,128] [830,178] [860,225] [860,478] [143,478]
```
Traced from the green "Podium Garden 1400 sq ft" / "1100 sq ft" boundary on the first-floor plan. The
ground-floor outline itself is not published; this is the first-floor terrace edge used as the podium.

## Scale (visual only)

Pixel units are converted to abstract tower units by scaling the plate to an **estimated** gross area of
~480 m² (sum of the three units' carpet + balcony ≈ 4,084 sq ft ≈ 380 m², plus core/walls). Floor heights
(typical 3.1, ground 4.5, terrace 3.5) are typical Pune high-rise values. **None of these numbers may be
shown in the UI as metres** until `tower.heightMeters` is confirmed (`docs/client-questions.md` Q1).

## Orientation

North arrow (bottom-left of the plan) points **up-right, ≈ 40° clockwise from page-up**. The 3D model is
built in plan coordinates (page-up = −Z) and the site/compass in C6 must rotate by this angle. Road /
entrance side is **not marked** on the plan → added to `docs/client-questions.md`.

## Floor typology (for the 3D stack)

From `docs/facts.md` / `src/data/nitaara.data.ts`:
- Ground level (podium, lobby, parking) — not selectable.
- Floors 1–25 residential, 3 units each, sequential numbering (`hasFloorThirteenSkipped: false`, still
  unconfirmed — Q3).
- Level 26 sky terrace (pool, gym, yoga deck) — rendered as roof pavilion + parapet, not selectable.
