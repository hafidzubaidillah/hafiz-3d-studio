# Living Environment Director — v1.7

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
