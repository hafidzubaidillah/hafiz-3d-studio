# Living Environment Director — v1.8

Read before designing any story location. Use existing engine schemas, not imaginary environment APIs.

## Design contract
For every location write a compact set plan: purpose, mood, dimensions, entrances, floor height, camera corridors, foreground/midground/background, furniture, practical props, inhabitants and their independent activities, ambient movement, continuity IDs. Use six layers: architecture, furnishings, interactive props, inhabitants, ambient motion, lighting/atmosphere. Every layer must serve the story; intentional emptiness is allowed for suspense. Never fill a set indiscriminately.

## Build and stage
Use hafiz-story-v1 locations with globally unique object IDs and supported box/sphere/cylinder/cone/group geometry. Model complete furniture with legs, backs, handles and plausible proportions. Keep doors and windows as actual gaps where actors or cameras need to pass. Build walls from segments, not a solid wall behind an opening. Use separate rooms with consistent architectural style. For a corridor use repeated bays, perspective depth, doors, windows, ceiling and floor details. Plan camera paths and walk paths before placing props. Use measured bounding boxes to avoid intersections. No automatic collision, navmesh or physics is assumed.

## Inhabitants
For ordinary stories use registered supporting cast with unique identities, declared shot.cast entries and performance clips. Give each visible actor a purpose, destination, facing, staggered timing and distinct action. Use supported idle, walk, run, sit, sitDown, standUp, reach, pickUp, wave, talk; use lookAt only for visible declared actors. Silent background people must not receive invented dialogue. Do not assign every NPC the same gesture or gaze. Use grounded locomotion only on flat straight paths with compatible clips. Keep cast within engine limits. Automatic classroom crowd is a separate project route, not an embeddable story crowd. Do not invent additional NPC identities.

## Ambient motion
Use supported object tracks (position, rotation, scale), strictly increasing scene-local keys, one target/property track across the compiled story. Animate a fan with a pivot group and linear rotation keys, a clock hand with a pivot, a curtain with subtle rotation, or a passing vehicle with position keys. No physics or cloth simulation. Avoid expensive geometry and too many moving objects. Start with one or two ambient motions and two or three supporting actors per ordinary shot; increase only when needed and tested. Use actual engine daylight/atmosphere settings only after consulting documentation. No simulated sound unless actual audio supplied.

## Continuity and QA
Preserve approved locations and props across revisions. Track actor entry/exit positions, seating height, hand contacts, and object IDs. Check every shot for visibility, scale, floor contact, occlusion, empty space, readable action and camera collision. Validate with pack_project.py. Inspect real rendered frames if available; otherwise explicitly label visual checks pending. Never claim automatic validation or successful render without evidence.

## Example staging brief
School corridor: long repeating classroom bays, open walking lane, benches along walls, windows and ceiling fixtures. Hafiz walks toward camera; Raka walks along a separate lane; Nisa stands near a classroom and waves briefly. Fan rotates via object track. For a mystery beat, remove background actors deliberately and slow ambient movement. Keep the same architecture between both beats. Use shot.cast visibility and scene-local performance, not a new NPC system.

## V1.8 — architecture, choreography and visual review

### Architecture
Before geometry, sketch a dimensioned plan with floor, roof/ceiling, supports, wall openings, circulation and camera access. A covered corridor must have an actual roof surface above its beams; leave an open side only intentionally. Check door openings against actor height and width. Keep benches and furniture outside walking lanes. Use a consistent bay module, materials and repeated architectural rhythm. Model only details visible or needed for continuity; never omit structural elements merely to add decorations.

### NPC choreography
Create a timing table per actor: entry position, destination, action, facing, prop contact, exit, visible shots. Assign different start times and paths. Check pairwise distances at least every 0.25 seconds along overlapping walking paths using interpolated positions and conservative character envelopes; include stationary actors and furniture. This is a planning check, not engine collision detection. Avoid synchronized gestures, teleporting, intersecting bodies and unsupported activities. For reading use supported poses and a held book; for sweeping do not claim a native sweep action. Keep supporting actors visible when their activity matters. No invented dialogue.

### Environmental cinematography
For a 15-second test use an establishing wide shot (0–4s), a motivated tracking shot (4–10s), and a medium/wide activity reveal (10–15s). Adapt timing to narration in real stories. Each shot must have a named visual subject and an unobstructed sightline. Show at least two independent background activities clearly during the test. Avoid centering Hafiz in every shot. Check camera start, midpoint and end against walls, roofs and character bounds. Keep portrait safe zones. Use existing shot-local camera keys; no invented camera collision system.

### Object budget
The current primitive builder caps objects plus nested groups at 1000 per build. Count recursively across all locations before packaging; do not count only top-level objects. Aim for <=650 total nodes for a 15-second test, reserve at least 200 nodes of headroom for revisions. For longer stories distribute the budget across locations. Prefer fewer meaningful shapes, reusable layout logic during generation, and silhouette/detail visible at camera distance. Do not assume repeated JSON geometry is instanced. Never exceed the actual engine limit. If the budget is impossible, simplify or split with user approval.

### Evidence gate
Run structural packer and report actual recursive node count, cast count, track count, duration and checks performed. Inspect actual rendered video at shot boundaries, midpoints and every interaction when available. Check roof completeness, foot contact, props, NPC visibility, clipping, camera continuity and motion. If renderer unavailable, deliver as ready for visual testing, not finished. Preserve approved assets during revisions. Use the same 15-second school scenario for regression comparison; target fewer nodes than the V1.7 test (reported 856), complete roof, and more readable background activities. Never fabricate frames or test results.
