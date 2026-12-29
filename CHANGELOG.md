## Studio 5.3.73 + Director 1.37.0 — 2026-12-30

- Compile optional v1 rigid physics, navigation and motion cues to tracks with the repository packer. Blend reach tracks only within their authored windows.
- Add optional FXAA and vignette, four-corner cloth anchoring, approximate fold separation and a reusable furniture GLB example.

## Studio 5.3.72 + Director 1.36.0 — 2026-12-30

- Add optional two-arm cloth gestures, garment deformation and recovery, release, friction, floor and authored box contacts in a fixed-step simulation. Support pinned cloth panels with wind.
- Validate project and scene intervals, hand conflicts and simulation budgets. Add regression tests for seeking and surface contact.

## Studio 5.3.71 + Director 1.35.0 — 2026-12-30

- Add identity-specific athletic base outfits for Mama, Bu Ratna and Bu Sari, with full-length tops for other identities and NPCs.
- Store every registered wearable with one interval, manage left and right socks separately, and reject conflicting intervals in the player and ZIP packer.

## Studio 5.3.70 + Director 1.34.0 — 2026-12-30

- Add optional timed wearable slots for the built-in cast and NPCs, including separate shoes, hair under hijabs, protected base garments and hand or world placement.
- Validate local story intervals, reject unknown slots and test reverse playback.

## Studio 5.3.69 + Director 1.33.0 — 2026-12-30

- Add adjustable box edges with projected UVs, clear plastic and CPU material highlights.
- Include reusable jug and jar examples with detachable caps and photo notes. Check research coverage and animated child IDs with optional strict packaging.

## Studio 5.3.68 + Director 1.32.0 — 2026-12-29

- Add balanced and quiet dressing for village, market, warung, street and yard. Keep one automatic density per location based on peak visible cast. Keep classic scenery for authored custom sets and allow explicit overrides.
- Add a three-location example and check shot cast expressions during packaging.

## Studio 5.3.67 + Director 1.31.0 — 2026-12-29

- Project the posed scene onto horizontal water from the reflected camera position. Clip underwater geometry and distort reflections with waves and wakes. Add adjustable strength and a night example with two fires.

## Studio 5.3.66 + Director 1.30.0 — 2026-12-29

- Animate displaced water, highlights, broken wake arcs and contact shading. Render moving flame gradients, smaller sparks and soft smoke. Blend smoke into steam after impact.
- Keep flame illumination active in the direct lighting pass and resolve its world position for CPU rendering. Preserve existing project data and actor motion.

## Studio 5.3.65 + Director 1.29.0 — 2026-12-29

- Add circular water zones, shallow entry, floating, treading and surface rings before manual poses and grips. Preserve decorative puddles.
- Add animated flames, smoke, embers and localized light with seekable extinction on splash or water contact. Include two examples and matching packer validation.

## Studio 5.3.64 + Director 1.28.0 — 2026-12-29

- Support independent upper-body poses on grounded walks and runs. Add torso-relative props with one or two wrist anchors, rotation and world release. Include two curved walking examples and checks for grip contact, stride preservation and random seeking.

## Studio 5.3.63 + Director 1.27.0 — 2026-12-29

- Add a seekable world clock for slow motion and freezing inside shots. Retain original shot duration, camera timing, captions and audio.
- Allow jump arcs with manual airborne poses and a fixed vertical orbit reference. Improve CPU contact shadows and render only the front surface of splash droplets.

## Studio 5.3.62 + Director 1.26.0 — 2026-12-29

- Add opt-in stationary full-body poses with a hip pivot, shoulder offsets, virtual neck, bilateral or single-foot planting, and manual legs. Preserve older upper-body clips. Include two examples and motion checks.

## Studio 5.3.61 + Director 1.25.0 — 2026-12-29

- Support independent joint timing on stationary clips with poseSparse.
- Add carry attachments for one-handed pickup, transport and release. Solve the wrist target from the prop path with optional tabletop clearance and preserve each drop on seek. Include a 6 s demo and regression tests.

## Studio 5.3.60 + Director 1.24.0 — 2026-12-29

- Elevate the trailing camera and lead the route with trailRise. Return to the original composition during arrival.
- Add lateral step and close with planted foot targets, weight transfer and matching body headings. Include a 10 s demonstration and regression tests.

## Studio 5.3.59 + Director 1.23.0 — 2026-12-29

- Add actor-relative follow shots with timed arrival arcs and reverse grounded walks with shorter steps. Include a portrait example and seek, heading and planted-foot tests.

## Studio 5.3.58 + Director 1.22.0 — 2026-12-28

- Separate preview and export sizes, add MP4 presets through 4K, 30/60 fps, adaptive sharpening, supersampling, texture filtering, shadow resolution and encoder negotiation. Include environment and upload guidance.

## Director 1.21.0 — 2026-12-28

- Route episode requests from README.md, CLAUDE.md, GEMINI.md and AGENTS.md to the same production guide. Preserve engineering guidance for code changes.
- Add a copyable GitHub message, a package fallback and path checks for both distribution formats. The renderer remains at 5.3.57.

## Director 1.20.0 — 2026-12-28

- Route Indonesian and English task descriptions to 16 topic references using the bundled manifest. Manual topic selection and a Markdown index are available.
- Reuse five bundled assets with unique IDs and remapped tracks. Keep existing project validation and photo research.
- Synchronize versions and check all 25 example paths during packaging. Studio remains at 5.3.57.

## Director 1.19.0 for Studio 5.3.57

- Consolidate production instructions and scope creative defaults to the requested work. Keep the existing renderer and ZIP format.
- Reconcile supported geometry, expressions, continuous turns, optional audio analysis, source lighting and object research.

## Director 1.18.0 for Studio 5.3.57

- Search for real photos before modeling new objects. Record observations, estimates and source links by object ID.
- Optional --references checks the supplied records offline without embedding them in the render ZIP.

## 5.3.57 preview — foliage

- Curved two-sided leaf meshes for custom props, living sets, grass and falling leaves. Updated tree crowns, branches and flower clusters.
- Floor-only custom yards get a facade behind door and window trim.
- Director 1.17.0 includes a rotating plant example and leaf preflight.

## 5.3.56 preview — direct lighting

- Character shots can opt into world-space sun or moon with up to four dimmable point lamps in WebGL and CPU.
- Director 1.16.0 includes source validation and a morning-to-night example.

## 5.3.55 preview — prop lighting

- Studio reflections on authored finishes, optional group contact shadows, CPU highlights and repeated UV sampling.
- Director 1.15.0 includes a five-second desk scene and validates contact shadow parameters.

## 5.3.54 preview — detailed 3D props

- Added lathe, tube and torus geometry with explicit material finishes. Legacy meshes retain existing defaults.
- Director 1.14.0 includes an articulated alarm clock, generator and packer validation. WebGL renders the new material finishes. CPU mode retains simplified shading.

## 5.3.53.1 preview — graphics compatibility

- Retry WebGL without MSAA and use a CPU triangle renderer when WebGL initialization fails. Keep the same 3D scene and timeline. CPU mode uses a reduced 360p frame and simplified lighting.
- Added depth, near-plane, texture, transparency and context-selection tests.

## 5.3.53 preview — Camera transitions and Director 1.13.0

- Includes 5.3.52 timed blocking, waiting pan, tracking, shoulder views and configurable obstacle checks.
- Optional cameraBlend bridges compatible rigs on a horizontal arc or briefly dissolves live POV views. Smooth gaze and pan timing are opt-in. Existing cuts remain unchanged.
- Director includes both camera examples, schema notes, packer checks and a sync tool for the download page.

## 5.3.48 — Facial accents and timeline effects (includes 5.3.47)

- Optional faceIntensity for performance clips. Expression-specific brow, mouth, eye, tear and sweat accents keep the original character rig.
- Instanced puddles, ripples, splash, rain, dust, steam and sparkles. Scene-local time for stories, fixed world positions, deterministic seeks. No automatic physical interaction.
- Director 1.9.7 includes the six-second example and packer checks.

## 5.3.46 — Wardrobe and pose targets (preview)

- Four project-wide wardrobe styles with independent top, trim, pants and shoe colors. Reuses the articulated chibi rig and fixed cast profiles.
- Up to 30 supporting actors with individual NPC profiles, seven cuts and independent motion. No adaptive LOD or general cloth collision.
- Stationary sparse pose targets on the spine, head and arms, with waist pivot and attachment protection. Director 1.9.6 includes a three-character example.

## 5.3.45 — Expressive Acting (preview)

- Opt-in expressive mode for locked built-in characters: asymmetric phrase gestures, body lean, head tilt, gaze, eyebrow, blink and reaction mouth; eight gesture styles and time-local dialogue cues. Previous projects keep legacy behavior.
- Supports disjoint additive upper-joint rotation track windows across scenes; protects contact, explicit gaze, reach, pickups and solver-owned dance/pivot; absolute tracks remain authoritative.
- Updated director v1.9.5, validator and diagnostic ZIP source. Automated tests exercise all registered rigs and timeline/track ownership. No general limb mesh collision or phoneme analysis.

## 5.3.44 — Advanced Body Mechanics (preview)

- Natural grounded walk/run uses deterministic time-sampled speed and acceleration and path curvature to control forward pitch, braking lean, inward banking, small pelvis weight shifts, counterbalanced arms, wrist follow-through and head anticipation.
- Preserves the existing contact solver and authored timestamps; fallback pivots and the legacy gait remain unchanged. No new JSON fields or dependencies.
- Adds dynamic-body regression tests (both turning directions, acceleration/braking, planted contact, endpoint fidelity and random-access pose evaluation across all 12 registered rigs).
- Updates AI Director v1.9.4 and includes a linked walk/run/corner diagnostic scene.
- Local verification: 55 tests and all motion tools passed; 1,176 sampled legacy poses identical to 5.3.43.1. Kinematic motion only; full physics, jump/seat transitions, clothing and limb collision are not included.

## 5.3.43.1 — Continuous Turning (preview)

- Rounded compatible grounded walk/run joins, keeping motion continuous at ordinary corners and preserving planted contacts, clip timing and chain endpoints. Natural gait enables this by default; "motionTransitions":"continuous" opts in for legacy grounded gait.
- Retained planted pivot fallback for sharp reversals, insufficient turning room, or unsafe rounded paths. Explicit curves support U-turns.
- Integrated the preceding 5.3.42 acting, opening titles and orbit camera controls and 5.3.43 opt-in natural gait and static solid-contact checks/detours. Static contact is not full mesh, limb, camera or dynamic collision simulation.
- Updated the AI Director package, project schema preflight, diagnostic scenes and module cache versions.
- Local validation: 53 tests passed; motion suite passed; comparison and 8-second 1280x720/30 FPS project exported in Chromium.

## V5.3.41.2 - Camera Stabilization

- Added stationary subject framing stabilization.
- Prevented pose-driven camera jitter during hold shots.
- Preserved authored camera movements.

## V5.3.41.1 - Character Unification

- Removed legacy character model.
- Unified renderer with latest chibi characters.
- Added automatic legacy project migration.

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

## 5.3.41 - Multi-subject camera

- Add group framing for actors and objects.
- Validate subject lists and test moving group framing.
- Visual validation pending.

## 5.3.40 - Camera framing refinement

- Refine camera framing after interpolation.
- Preserve existing camera occlusion handling.
- Visual validation pending.

## 5.3.39 — Real head geometry for framing and occlusion

- Root cause: the camera treated the neck pivot with a 0.755 radius as the face; the Hafiz head spans about 1.9 x 1.8 units, mostly above that pivot.
- Framing and occlusion now use the head mesh bounds; the whole head is kept inside the safe frame.
- Same 18 camera candidates and the same rule for which shots are corrected.
- Added camera regression tests (needs `npm ci` for the pinned three.js dev dependency).
- Motion tests run again in Node (canvas stub) and are now part of CI.

## 5.3.41.3 - Natural Locomotion
- Synchronize arm swings with grounded gait phase.
- Improve elbow articulation during running.
- Smooth foot swing trajectory.
- All existing regression and motion tests passed.

## 5.3.41.4 - Run Cycle and Heel Recovery
- Separate walking and running gait cycles.
- Improve rear heel recovery during running.
- Reduce excessive knee bending during stance.
- Existing automated tests passed.

## 5.3.41.5 - Actual Locomotion
- Improve final grounded locomotion pose.
- Reduce excessive pelvis lowering.
- Increase rear heel recovery during running.
- Update locomotion module cache version.
- All existing automated tests passed.

## 5.3.41.7 - Natural Walk Cycle
- Centered the walk pelvis between alternating contacts and derived pelvis height from the stance leg's reach instead of a forced cosine crouch, reducing planted-knee flexion spikes from 48.4° to 16.1°.
- Added stronger swing knee flexion (70°), higher foot clearance, explicit toe-off/heel-strike foot pitch, and contralateral arm/elbow coordination.
- Kept root velocity continuous across linked walk joins and left pure running poses numerically unchanged.
- Added targeted walk-cycle regression coverage; all automated tests passed.

## 5.3.41.6 - Motion Pipeline Unification
- Added explicit per-frame pose ownership for stride/pivot, dance, procedural and shot fallback.
- Made stride/pivot and dance solvers the final authoritative pose writers and skipped overwritten planted gait, reach IK and secondary pose calculations.
- Preserved expressions, gaze, personality layers, clothing follow motion, authored tracks and attachments.
- Added pipeline unit and integration tests for ownership routing, final joint transforms, sequential playback versus random seeking across all roster characters, and track/attachment ordering.
- Updated module cache references and all automated tests passed.
