# Changelog

## 2026-12-23 — Audio cleanup

- Removed legacy audio entry points and workers (original, v4, v5).
- Retained Audio V6, shared audio core, resilience modules and tests.
- Checked active HTML entry points, studio and V6 modules for legacy references.
- Runtime regression tests and deployment verification pending.

## 5.3.37 — Camera visibility correction

- Occlusion samples now use each candidate eye-to-subject direction.
- Reject undersampled camera paths before interpolation.
- Browser rendering regression verification pending.

## 5.3.38 — Adaptive framing

- Expanded camera candidates to 18.
- Added torso visibility samples for full shots.
- Fit full shots and object inserts using world bounds and conservative safe margin.
- Visual regression pending.
