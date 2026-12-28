# HAFIZ Studio schema reference

Use the section for the chosen route. Examples use paths relative to the Director folder. Creative defaults are in SKILL.md. Character shots with sources disable ambient fill and studio environment reflections. Legacy looks and independent visual.lights are separate options.

## Leaf

Example: {"type":"leaf","position":[0,0.41,0],"size":[0.25,0.8,0.22],"rotation":[0.2,0,0],"color":"#53984e"}. Size is positive [width, length scale, forward bend scale]. The base pivot grows toward +Y, curling toward +Z. Rotate a parent group about Y to distribute blades radially. Use 7–15 leaves for foreground plants. Reuse built-in scenery for background plants.

## Character shot lighting

Set sources to {} for sun (morning, noon or sunset) or moon (night). Optional direction [x,y,z] points toward the source in world space with y > 0. skyPower scales it from 0 to 4. lamps accepts up to four stationary point lights with position [x,y,z], power 0–300, range (0,100], optional color "#rrggbb" and optional keys [[shotSeconds,level],...] in strictly increasing time order (1–60 entries, level 0–1). Vector components are limited to ±1000. Model the fixture separately. No ambient, camera fill or studio reflection map. Unlit graphics and luminous materials remain visible. Point lights do not cast shadows. Use WebGL for directional shadows.

## smooth transitions

See examples/camera-553.json. Add "cameraBlend":1.2 on the incoming shot to bridge the two camera angles from 0.6 seconds before the cut until 0.6 seconds after it. Use only when both shots have rig or pov with the same actor, environment, and location. Keep any subject visible on both sides. Duration in seconds must be positive and no longer than either shot. Omit on the first shot of each scene, intentional cuts, or location changes. Keep the same cast positions, light and props across the transition. Maintain a continuous blocking path. Inspect the full arc and foreground, especially vertical framing and obstacles at mid-turn.

Rig to rig uses a shortest horizontal arc with eased height, radius, focus and field of view. Start with 1.2–2 seconds for larger angles. A POV boundary uses a live dissolve, usually 0.13–0.20 seconds to limit ghosting. Put "smooth":true inside rig for gently eased waitAt releases or inside pov for a gently eased glance. Never crossfade audio or stretch dialogue for these moves.

## blocking and motivated cameras

See examples/camera-552.json. Choose a destination for each action, then cut on movement. Let the viewer see the destination before the actor arrives. Keep a consistent screen direction across cuts. Use reactions only when information changes. Avoid moving an actor simply to fill time.

For a level walk, use "blocking":[{"actor":"hafiz","marks":[[0,-3,0],[2,0,0],[4,0,2]]}] on a flat project or inside a story scene. Marks are [seconds,x,z], local to the scene. Use 2–64 marks, at least 0.25 s and 0.1 unit per leg, maximum 6 units/s. Keep the same path across cuts. Set motionTransitions to continuous at project level. Keep a clear route. For actor obstacle avoidance use explicit performance clips with contact instead. Do not overlap the generated walk with another performance for that actor. Resume at its final position.

Use one camera owner per shot. Keep camera set to wide as fallback. Choose rig, pov, orbit or camera keys. All times below are relative to the shot. With rig, fov is vertical degrees (25–90), aim is height above root and frameX is horizontal screen shift (-0.32 to 0.32, positive right). Check the actual composition at the target aspect.
- Wait and pan from a fixed world eye with "rig":{"actor":"hafiz","mode":"pan","eye":[-0.7,2.4,5.35],"waitAt":[-2.65,1.4,0],"wait":0.45,"blend":0.65}. Omit waitAt, wait and blend for immediate framing.
- Track with world-axis offset "rig":{"actor":"hafiz","mode":"track","eye":[-4.8,1.7,1.2],"frameX":-0.06,"fov":49}. Leave space ahead of the walk.
- Over shoulder "rig":{"actor":"hafiz","mode":"shoulder","subject":"papa","eye":[1.96,2.38,1.75],"frameX":0.13,"fov":52}. Eye is [signed lateral offset, height, distance behind]. Keep both actors visible. Reverse both actor order and lateral sign to remain on one side of the dialogue axis.
- Look from a known world point to an animated object or actor with "pov":{"actor":"hafiz","object":"hp","fov":53,"glance":{"from":[0.25,2.1,5.6],"delay":0.12,"duration":0.55}}. Keep enough hold time for reading.
- Add "blocks":["wall","door"] inside rig or pov to check named local top-level custom objects. For rig the camera arm retracts against padded world bounding boxes and uninvolved cast heads. A blocked eye or insufficient distance requires repositioning. This is not automatic scene occlusion removal. Check opening, turn, frame edges, every cut and final frame.

## custom window lighting and foot contact

For a room with a physical window, add one virtual pane per shot. Example for a back wall facing +Z:

```json
{
  "timeOfDay":"sunset",
  "windowLight":{"position":[1.7,2.2,-2.38],"width":2.6,"height":2.52,"yaw":0},
  "contactFloor":0
}
```

Place the center just inside the glass. Width and height must be 0.1–30 world units, optional yaw in degrees from -360 to 360. Aim the local +Z axis into the room (0 for +Z, 90 for +X, -90 for -X, 180 for -Z). Keep window placement consistent through cuts. Build the real glass, frame and wall as objects. The renderer simulates one rectangular crossed pane, without tracing obstructions between the pane and each surface. Avoid placing opaque cabinets across its path.

Use automatic daylight with morning, noon, sunset or night. Custom cinematic lighting, special sets, non-original looks and lights-off shots can disable daylight. Use Sinematik for projected light, glass tint, occlusion and visible shafts. Atmosphere auto uses fine dust by day. Choose atmosphere off to remove dust and shafts. Ringan retains directional rim, fill and contact shading, without film post-processing. Leave the window unset to preserve the usual set lighting.

Set contactFloor to the global Y coordinate of a flat supporting surface. The shadow under each visible shoe fades as the foot rises. Omit it on uneven terrain, open voids or stairs. For multi-location stories, configure the fields on the relevant local shots. Inspect the face, window and floor from each camera. See examples/light-551.json.

## first-person shots and natural motion

Direct each shot around what the audience needs to see. For a phone beat, establish the hand movement from a three-quarter or profile angle, cut to the reader's POV for the message, then show a brief reaction from a different distance. For dialogue, frame the speaker from near the listener's shoulder or use their POV. Keep screen direction consistent. Avoid consecutive straight-on shots, constant orbits, or switching angles in the middle of a readable message. Use a plain shot with camera "wide" plus orbit for external views. Orbit angles in world degrees relative to +Z for a forward-facing actor: ±30–50 three-quarter, ±65–90 profile, ±125–155 rear oblique. Check occlusion and radius in the actual room. See examples/pov-550.json.

On a shot set `"pov":{"actor":"hafiz","object":"hp","fov":48}` for a top-level object in the current custom location or `"pov":{"actor":"hafiz","subject":"nisa","fov":55}` for another visible actor. Include the relevant supporting actors in shot.cast. Use exactly one target. Do not combine POV with orbit or cinematic.camera. Vertical FOV 25–90 degrees, default 55. Camera follows the animated head with a small forward offset, horizon level, aimed at the target. Keep the target beyond 0.12 units from the lens. Only the viewer's head is hidden during painting. Hands, walls and props can occlude the target. Face the physical screen toward the viewer, add real legible text and check the full shot.

Use acting expressive and leave actingGesture on auto for most lines. Automatic gestures relax after the initial beat and soften on closely repeated same-expression clips. Save explicit gestures for unique actions. Never repeat the same dramatic pose on successive lines. Prefer a small delayed glance, an elbow adjustment or a shift of attention. Keep continuity across camera cuts by spanning them with one performance clip. On poseKeys clips add `"poseEase":"flow"` to maintain velocity through intermediate poses. Direction changes and flat holds still settle. Omit poseEase for the previous stop-at-each-key interpolation.

## timed poses with handheld props

Use performance `poseKeys` instead of `pose` for a timed sequence on idle, sit or talk without travel. See examples/phone-549.json. Each of 2–64 keys has clip-relative time in seconds and the same joint names, e.g. `"poseKeys":[{"time":0,"pose":{"head":[0,0,0]}},{"time":0.6,"pose":{"head":[0.25,0,0]}}]`. Times must increase within clip duration. Absolute local XYZ radians per axis are bounded by ±0.85 for head, ±0.42 for spine and ±2.4 for left/right Arm, Elbow and Hand. Smooth interpolation holds endpoints. Match neighboring poses at cuts. Avoid redundant keys as each key eases to a stop.

For a phone, use a group attached to one hand. Key that arm and elbow, then time head movement and a free-hand reaction to the audio. Existing static pose suppression during attachments still applies to plain pose. Keys allow direct control during single-anchor attachments. The object follows the anchor position and retains its own rotation. Check offsets, face clearance and framing visually. No automatic finger grip or collision. Avoid simultaneous joint tracks. lookAt overrides head and spine. Split clips before and after transfers using attachment.to, which cannot overlap keys for either actor.

## Grounded movement and contact

Use contiguous grounded walk/run clips with matching endpoints and timestamps and "gait":"natural" on both. The engine rounds the corner while moving and preserves foot planting. Set project-level "motionTransitions":"continuous" explicitly to opt in for all grounded gait clips; omit it for natural-to-natural only. "off" disables automatic transitions. See examples/continuous-5431.json. For a U-turn, author two connected curved paths with matching tangents and adequate room, rather than reversing an exact straight segment. Tight, unsafe or near-reversal corners may use the planted pivot fallback. Do not promise mesh-level collision. Review turns in the actual renderer.

For grounded walk/run add "gait":"natural" to use the new stride. See examples/contact-543.json. The engine plans static obstacle avoidance at load time. Set "collider":"solid" only on upright top-level box objects with a unique id, explicit size, and no tracks or attachment. The floor and decorative parts need no collider. For a stationary performance use "contact":"check" to report a conflict in the Ready status. For grounded travel use "contact":"avoid" to detour, or "contact":"check" to only report. Keep clips within one location. Avoid manually tracked actor roots, crowded paths or blocked endpoints. Allow room for the head and hands. Inspect the whole shot after rendering. This is not a full mesh or limb simulation.

### Intentional stationary rotation

Use [pivot.json](../examples/pivot.json) for a signed turn with weight transfer and alternating feet. Each performance clip needs action `idle`, locomotion `pivot`, a stationary position, yaw and yawEnd in radians. Use a signed difference up to π (45° ≈ 0.785398, 90° ≈ 1.570796, 180° ≈ 3.141593). Allow about 0.45 s per step for 1 + ceil(abs(difference) / (π/4)) steps, at least 0.2 s per step. Match the adjoining walk endpoint and heading. Omit to, gesture, lookAt, curve and overlapping joint tracks. For a 180° return use yaw 3.141592653589793 and yawEnd 0. Use full precision.

### Opening, acting and orbit

For built-in cast or story scenes start the action immediately. Optionally put "opening":["Kota yang","Mendadak Kaya"] on the first shot. Use two nonempty lines of up to 32 characters each. The animated overlay runs from 0.08 to 2.8 seconds or the shot end. Reserve headroom and allow about 3 seconds for a full title when desired.

Optionally add "intensity":0.85 to an idle, talk, wave or grounded walk/run performance. Range 0–1, default 0. Choose surprised, confused, laugh or angry for a distinct response. Protect hands by using attachments. Authored joint tracks take precedence.

For an explicit camera path, put "orbit":{"actor":"hafiz","from":0,"to":360,"height":2.25,"radius":6.8,"aim":1.55} on a shot. Angles are degrees. Height and aim are vertical offsets from the actor root. Use a clear path, avoid cinematic.camera on that shot, and preview the entire turn. See examples/acting-542.json.

### Grounded clip parameters

For version 1, universe hafiz-v1, motionRig articulated, use performance clips with action walk or run, locomotion "grounded", position and to on the same level. Each clip needs at least 0.25 s and nonzero distance. Aim for 1–1.5 units/s walking and 2–3 running (max average 6). Omit yaw and yawEnd. The path sets facing. Use identical end/start times and endpoints in consecutive clips traveling in the same direction for continuous steps. A stationary clip after movement should start at the arrival position and yaw atan2(dx,dz). Optionally add gesture "wave" for a left-handed greeting during a moving clip. Avoid overriding leg or root tracks. No automatic terrain following. Existing projects without locomotion retain their original gait.

## Dance
Use a version 1 project with universe "hafiz-v1", motionRig "articulated", one or more shots and performance clips. Set shot.motion to "idle". Use action "dance" in performance only. Define each additional dancer in cast and shot.cast. Hafiz can be hidden using hideCharacter on a custom shot. Optional top-level stage "sunset" adds a rooftop stage to a single-location project using environment "custom". Avoid a second floor. Use landscape for groups and allow at least 2.6 units of spacing. Preserve the same timing for all dancers unless the user wants a canon.

Each dance clip accepts actor, start, end, position, yaw in radians, expression, bpm (60–200, default 120), offset (seconds relative to clip start, -10 to 10, default 0), mirror (boolean), style (mix, step, groove, kick, point). Omit to, yawEnd, lookAt and reachTarget. Duration in seconds equals number of beats times 60 divided by bpm. The mix repeats step, groove, kick and point for four beats each. Avoid joint tracks on dancers because they override the solver. BPM is constant per clip. Use separate clips for tempo changes. No automatic video motion capture.

## Classroom 360

For the Studio build with the Kelas button. Use environment "classroom", teacher "BU_RATNA_008", duration 1–600 seconds, a title and an ordered views array of 1–30 strings. The views "wide", "students", "hafiz", "teacher" take equal time. "wide" shows the class, "students" frames the front row, "hafiz" follows the lead, "teacher" frames Bu Ratna. Use landscape for the group. The board is a fixed arithmetic example. There is no built-in narration. The teacher mouth animation is illustrative.
 
Set crowd.type to "students" and crowd.count to the total number of pupils (1–100), including named pupils and excluding the teacher. Use a fixed integer crowd.seed (0–4294967295). Preserve the same count, seed and ordered list across related views. The optional crowd.students list must contain HAFIZ_001, with optional RAKA_006, NAUFAL_007, NISA_011, BIMO_012, ATQO_005 or HANA_004. No duplicate IDs. Do not exceed count. By default the first four are included up to count. Place important actors first for the central seats. The engine generates the rest as background extras. They cannot be addressed by dialogue or tracks. Keep 30 as the usual class size. Larger sizes are intended for testing. No GLB or room assets are required.


## Independent projects

When users supply their own cast or want a world without Hafiz, use hafiz-custom-v1. Deliver a ZIP with project.json at root and the actual assets. Do not invent model files or clip names. If no files are available, build original characters from JSON groups with pivot groups for limbs. Keep their definitions identical across episodes. No Hafiz ID, shots, roster or performance fields in this mode.

```json
{"format":"hafiz-custom-v1","title":"Orbit","duration":4,"aspect":"landscape","background":"#203456","camera":{"eye":[0,2,6],"target":[0,1,0],"fov":40},"objects":[{"type":"group","id":"orb","children":[{"type":"sphere","size":[1,1,1],"color":"#ff9933"}]}],"tracks":[{"target":"orb","property":"position","easing":"smooth","keys":[{"time":0,"value":[-1,1,0]},{"time":4,"value":[1,1,0]}]}]}
```

Use landscape or portrait, duration in seconds (0,600], Y up, camera eye and target in world coordinates, FOV 10–100. Add models as an array, e.g. `[{"id":"pilot","file":"models/Pilot.glb","position":[0,0,0],"rotation":[0,0,0],"scale":[1,1,1],"clip":"Wave"}]`. Use GLB 2.0 with embedded images and buffers, no external URIs or required compression decoders. Up to 24 instances, 100 MiB of models counted per instance. ZIP up to 100 MiB compressed, 150 MiB expanded. Optional clip loops from zero by exact name. Omit for static models. No automatic skeleton retargeting. Use models for scenery too.

Use the shared object catalog in this reference. Unique IDs (letters, digits, dash, underscore). Animate object IDs and model roots via position, rotation (XYZ radians), scale (positive XYZ). Move camera and target via position tracks on reserved IDs camera and target. One track per property, strictly increasing key times, linear or smooth easing. Use the shared audio paths and timing tolerance below. Check all references before delivery.

## Permanent cast

Use the same identity value in every episode. Each supporting player has one stable lowercase alias for shots, performance, dialogue, attachments and animation targets. Include only participating cast members. Hafiz is implicit as hafiz. Never add him to cast.

| Alias | Identity | Role |
|---|---|---|
| hafiz | HAFIZ_001 | Lead, navy hoodie, H emblem, watch |
| mama | MAMA_002 | Mother, sage hijab |
| papa | PAPA_003 | Father, rectangular glasses |
| hana | HANA_004 | Younger sister, twin tails |
| atqo | ATQO_005 | Older brother, center part |
| raka | RAKA_006 | Best friend, curls and round glasses |
| naufal | NAUFAL_007 | Best friend, headphones |
| bu_ratna | BU_RATNA_008 | Teacher, berry hijab |
| pak_bayu | PAK_BAYU_009 | School guard, cap |
| bu_sari | BU_SARI_010 | Vendor, bun and apron |
| nisa | NISA_011 | Classmate, bob and star pin |
| bimo | BIMO_012 | Classmate, short spikes and stripes |

Use universe "hafiz-v1", character "HAFIZ_001" and motionRig "articulated". A supporting declaration uses id and either identity or npc, with optional outfit or wardrobe. Optional outfit values are default, school, sport, sleep. Set the lead's outfit on the project. Clothes are project-wide. Do not override hair, faces, proportions or individual joint scales to change identity. Keep locations and props flexible. No mandatory batik theme.

## Minimal example

```json
{
 "version":1,"title":"Pagi di sekolah","character":"HAFIZ_001","universe":"hafiz-v1","motionRig":"articulated","aspect":"landscape","duration":5,
 "cast":[{"id":"raka","identity":"RAKA_006","outfit":"school"}],
 "objects":[{"id":"floor","type":"box","size":[14,0.2,12],"position":[0,-0.1,0],"color":"#b6c9b5"}],
 "shots":[{"start":0,"end":5,"motion":"wave","camera":"wide","environment":"custom","eye":[0,2.4,7.5],"target":[0,1.55,0],"position":[-1,0,0],"cast":{"raka":{"position":[1,0,0],"motion":"idle"}}}],
 "dialogue":[{"actor":"hafiz","start":0.5,"end":3,"text":"Raka, siap untuk hari ini?"}]
}
```

## Production

Create project.json at ZIP root. Use ../examples/ensemble.json for a working example. Keep the complete timeline in seconds with no gaps, overlaps or empty shots. Use at most 600 seconds. Use landscape or portrait. For portrait, reframe small groups to fit. Each shot requires motion idle/walk/talk/wave and camera wide/close/orbit. Use environment custom for ZIP geometry. Each visible supporting character needs a shot.cast entry with position [x,y,z], optional motion and yaw in radians. Omitted supporting characters are hidden. To hide Hafiz use hideCharacter true in a custom shot.

### Shared object catalog

Use unique IDs for referenced objects and all top-level location objects. Use positive size [x,y,z] for box, cylinder, cone, sphere, leaf and text. Use children for group. Use profile for lathe, path and radius for tube, majorRadius and radius for torus. Omit size on these three curved types. See [props.md](props.md) for dimensions, finishes and pivots. Use hex colors, local position and XYZ rotation in radians. Each geometry build supports up to 2000 nodes including nested groups, depth 12 with roots at 0, and 64 text meshes.

### Character timelines

 Add details and lighting appropriate to the story. Place feet at ground level. Keep the camera clear of obstacles. A shot may have cinematic.camera keys with time local to the shot, eye, target and fov 15–100. Optional cinematic.fadeIn and fadeOut are seconds.

Use performance clips with actor, start, end, position, action, optional to, yaw, yawEnd and expression. Actions are idle, walk, run, sitDown, sit, standUp, reach, pickUp, wave, talk and dance. Performance expressions include happy, neutral, sad, excited, laugh, smirk, angry, sleepy, dizzy, annoyed, pout, furious, surprised, blush, shy, worried, content, panic, giggle, scold, love, confused, awkward, blank. Use contiguous end poses. Never overlap clips for the same actor. Dialogue cues use actor, start, end, text (maximum 120 characters per cue). Keep them short and sequential. One cue at a time. For hand contact use attachments with object (top-level ID), actor, joint (leftHand or rightHand), offset, start, end. Optional to with actor, joint and offset transfers the object. For tracks use target such as hafiz.head, property rotation, easing smooth, keys of time and value [x,y,z]. A track holds its endpoint and overrides procedural animation.

For multiple locations use format "hafiz-story-v1", title, universe, motionRig, cast, locations and scenes in place of version, duration and global shots. Each location has id and objects, with unique object IDs throughout. Each scene has id, title, location, duration, shots and optional performance, dialogue, tracks, attachments. Use scene-local times. Cover every scene completely. Camera keys stay shot-local. Each absolute target/property pair is unique across the story. Supported additive accents may repeat in disjoint windows.

Optional audio/narration.mp3 or audio/narration.wav must match total duration within 0.15 seconds. A single audio/soundtrack.wav or .mp3 can be used instead for effects without voice. The studio does not synthesize speech. Include only supplied or original audio. Check the archive opens and the JSON parses. Give the user the actual project ZIP when file tools are available. Never include the skill directory inside a render project. Do not require changes to the website for a new story using these features.

## Optional arm reach IK
For hafiz-v1 registered characters, reach and pickUp performance clips may include reachTarget: [x,y,z], a target in the actor's local coordinates (not world coordinates). The right hand approaches the target at the middle of the clip and returns smoothly. Targets outside arm reach are clamped. Use attachments separately for holding props. Do not assume automatic collision or foot locking.

## Character gaze
A performance clip may specify lookAt with another declared actor alias, for example "lookAt":"hana". Both actors must be visible. Head yaw and pitch follow the target with eased entry and exit. This is head tracking, not independent eye tracking. For straight flat walk/run clips with a to position, registered actors also receive experimental distance-driven leg IK. Do not assume exact foot contact.

## Custom cinematic lighting
In hafiz-custom-v1 use optional visual: {"exposure":1,"shadowSize":2048,"lights":[{"type":"directional","color":"#ffd5a0","intensity":3,"position":[4,7,4],"target":[0,0,0],"shadow":true,"shadowBounds":8},{"type":"hemisphere","color":"#c6ddff","ground":"#524333","intensity":0.8}],"fog":{"color":"#bfcddd","near":10,"far":40}}. Up to eight lights, two shadow lights. Types directional, hemisphere, point, spot. Point/spot support distance; spot supports angle in radians and penumbra 0–1. Exposure 0.1–4; shadowSize 512/1024/2048. These are static scene settings, not animated lighting. No bloom or depth of field yet.

## Animated lights and environment reflections
Optional visual.environment: {"intensity":1} enables procedural studio environment reflections for PBR materials; it is not a reflection of the actual scene. Each visual.lights entry may include keys: [{"time":0,"intensity":1,"position":[4,7,4],"color":"#ffffff"},{"time":4,"intensity":3,"position":[-4,7,4],"color":"#ffbb77"}]. Times are global seconds, strictly increasing, at most 300 keys per light. Omitted key fields use the light's base values. Smooth interpolation and endpoint hold. Browser rendering not yet verified for this patch.

## Bloom post-processing
Optional visual.bloom: {"strength":0.35,"radius":0.4,"threshold":0.85}. Strength 0–2, radius 0–1, threshold 0–2. Use sparingly for emissive GLB materials and bright highlights. Omit for low-powered devices. Applies to custom projects only; actual browser preview and export require verification.

## Ambient occlusion
Optional visual.ao: {"radius":8,"minDistance":0.005,"maxDistance":0.1}. Radius 1–32; minDistance 0–0.1; maxDistance 0.001–1 and greater than minDistance. Screen-space approximation, not global illumination. Can combine with visual.bloom or use independently. Omit on slower devices. Browser preview/export verification pending.

## Preset warna opsional

Untuk tampilan alternatif pada hafiz-story-v1, proyek version 1 dan hafiz-custom-v1, tersedia opsi "look" di tingkat teratas project.json. Pada dua format dengan shots, setiap shot juga boleh memiliki "look" sendiri. Shot mengalahkan pilihan proyek. Studio mengikuti pengaturan proyek dan shot secara otomatis; tidak ada pemilihan preset manual.

- "candle" untuk adegan dengan sumber cahaya jingga dekat wajah, bayangan ungu kecokelatan dan kedipan halus. Letakkan mesh kecil berbentuk sphere ber-ID "candle_flame" pada sumbu lilin. Mesh akan berpijar dan lampu mengikutinya jika lightOrigin tidak ditentukan. Gunakan hanya satu mesh aktif dengan nama tersebut.
- "moon" untuk malam biru keabu-abuan dan cahaya tepi dingin.
- "daylight" untuk siang dengan saturasi rendah dan bayangan lembut.
- "original" untuk memakai lampu asli proyek. Proyek lama tanpa look tetap memakai pencahayaan aslinya.

Contoh pengaturan dalam shot atau proyek
```json
{"look":"candle","lightOrigin":[-0.315,1.54,1.22]}
```

lightOrigin opsional, koordinat dunia [x,y,z] sumber cahaya lokal untuk candle atau moon. Jika tidak ada titik atau api, posisi bawaan [-0.8,1.45,1.15]. Sesuaikan dengan lokasi karakter. Preset menggantikan lampu, warna latar dan environment map selama frame itu dirender. Untuk mempertahankan keyframe lampu buatan sendiri gunakan original. Bloom dan AO proyek GLB tetap berlaku. Teks dialog ditampilkan setelah koreksi warna. Pengaturan proyek berlaku otomatis pada pratinjau dan ekspor. Untuk proyek custom dengan pencahayaan dinamis, gunakan visual.lights dan keyframe, tanpa preset yang menggantikan lampu tersebut.

## Audio analysis JSON (v4)
Optional analysis tool https://hafidzubaidillah.github.io/hafiz-3d-studio/audio.html. The format remains hafiz-audio-analysis-v1; analysisVersion 4 adds transcription.status, transcription.words, transcription.segments, warnings, and optional scriptAlignment. Use duration for overall timing, transcription.words/segments for approximate dialogue timing (timestamps are validated against duration), and energy/activity segments for sound intensity, not speech identification. A supplied script or reviewedText is more reliable for wording; reviewedText has no new timestamps. scriptAlignment contains exact token matches, coverage, optional speaker labels supplied by the user, and null times for unmatched words. Low coverage means use approximate scene timing rather than asserting exact lip sync. Never infer speakers, phonemes or emotions from these fields. If transcription.status is unavailable or no_timed_words, use the script and approximate activity timing. Include the original audio when provided for rendering. Analysis JSON does not replace audio.

### Audio V5 recovery
analysisVersion 5 adds `complete` and `processedUntil`. If `complete` is false or `transcription.status` is `partial`, treat the transcript as incomplete; never assume dialogue beyond processedUntil is absent. Use supplied script or timing for the remainder and disclose estimates. Ask for missing material only when necessary. Mobile mode uses short overlapping context windows and Tiny; word timing and text may be less accurate than Base/Small. A complete energy-only analysis can still have unavailable transcription.

### Audio V6 resume and quality flags
`analysisVersion:6` can resume incomplete transcription from an imported V5/V6 checkpoint. `resumedFrom` indicates the previous completed boundary; `transcription.models` lists models used if mixed. `transcription.suspiciousRepetitions` lists repeated tokens to review, not proof of hallucinations. Use original script or reviewed wording for these passages; retain approximate timestamps and do not invent missing words.


## Optional visual controls

## Cahaya lingkungan

Ekstrak paket Studio, buka render.html, lalu di tab Project masukkan Uji-Cahaya.zip tanpa mengekstraknya. Pilih Otomatis di Cahaya lingkungan dan Sinematik di Kualitas visual 3D. Geser waktu ke detik 1, 4, 7 dan 10 untuk melihat pagi, siang, sore dan malam. Untuk pembanding pada waktu yang sama, pilih Asli · V5.3.3. Kembalikan ke Otomatis setelah selesai.

## Pengaturan ZIP

Tambahkan "timeOfDay": "morning" pada tingkat utama project.json atau satu elemen shots. Gunakan morning, noon, sunset atau night. Nilai adegan mengalahkan nilai proyek. Contoh satu shot untuk proyek yang telah mendefinisikan lokasi kelas.

```json
{
  "start": 0, "end": 3, "environment": "custom", "location": "kelas",
  "timeOfDay": "sunset", "motion": "idle", "camera": "wide",
  "eye": [0, 2.12, 5.85], "target": [0, 1.42, 0]
}
```

Pilihan waktu manual berlaku untuk semua adegan biasa selama pengaturan itu dipilih. Pilihan tersebut tidak menulis ulang ZIP. Pengaturan cinematic.lighting, look khusus, lampu mati dan panggung tari khusus mempertahankan pencahayaan bawaan. Tanpa timeOfDay, Otomatis memilih siang untuk adegan biasa dan mempertahankan suasana kamar tidur bawaan. GLB mandiri memakai renderer terpisah.

## Performa dan batas efek

Mode Ringan menerapkan warna dan arah cahaya. Mode Sinematik juga menghaluskan bayangan dan memproyeksikan pola cahaya dari jendela bawaan kelas, dapur dan kantin jika Lingkungan hidup aktif. Proyeksi menggunakan kedalaman titik yang terlihat di layar. Cahaya pengisi hanya berlaku di luar mode sources. Keduanya merupakan pendekatan waktu nyata dan tidak menghitung seluruh jalur pantulan atau penghalang. Jendela buatan pengguna di ZIP belum dikenali otomatis.


## Material dan tekstur

Ekstrak paket Studio dan buka render.html. Di tab Project, pilih Uji-Material.zip tanpa mengekstrak ZIP kecilnya. Geser waktu ke detik 1 untuk tampilan kelas, detik 4 untuk detail meja, dan detik 7 untuk lantai. Matikan dan nyalakan Material dan tekstur untuk membandingkan gambar pada waktu yang sama. Pilihan ini juga berlaku saat merender.

## Menentukan bahan dari ZIP

Di project.json, tambahkan surface pada objek primitif di objects atau children. Contoh papan meja berikut menggunakan satuan ukuran adegan.

```json
{
  "id": "papan_meja",
  "type": "box",
  "position": [0, 0.82, 1.8],
  "size": [3.9, 0.17, 1.44],
  "color": "#cb8146",
  "surface": "wood"
}
```

| Nilai surface | Hasil |
|---|---|
| wood | Serat kayu untuk meja atau kursi |
| planks | Lantai kayu dengan sambungan papan |
| plaster | Dinding berbutir halus |
| tile | Ubin dengan garis nat |
| fabric | Pola tenun halus |
| ceramic | Permukaan keramik mengilap |
| metal | Pantulan logam |
| glass | Kaca transparan dengan tepi berkilau |
| plain | Pertahankan tampilan lama untuk objek ini |

Jika surface kosong atau tidak dikenali, Studio memperkirakan bahan dari ukuran, posisi lokal dan warna balok. Koreksi hasil yang kurang sesuai dengan menulis surface secara eksplisit untuk setiap benda. Nilai pada grup tidak diwariskan. Warna dasar tetap mengikuti color.

## Batas material

Tekstur dibuat secara lokal dan dipakai ulang antarbenda. Di luar mode sources, pantulan dapat memakai gambar lingkungan studio sintetis yang tetap. Objek bergerak di sekitar kaca atau logam tidak tercermin secara langsung. Kaca tidak membiaskan gambar dan tidak melempar bayangan pekat. Beberapa lapis kaca bisa tampak kurang akurat. Fitur ini berlaku untuk objek geometris dari ZIP. Karakter, GLB mandiri dan dekorasi otomatis terpisah tidak diubah. Jika perangkat terasa lambat, pilih kualitas Ringan atau nonaktifkan Material dan tekstur.


## Atmosfer

Ekstrak paket Studio, buka render.html, lalu di tab Project masukkan Uji-Atmosfer.zip tanpa mengekstrak ZIP kecilnya. Pilih Atmosfer → Otomatis dan Kualitas visual 3D → Sinematik. Biarkan Lingkungan hidup aktif. Untuk membandingkan pada detik yang sama, pilih Atmosfer → Mati.

| Detik uji | Nilai atmosphere | Efek |
|---|---|---|
| 1 | dust | Debu dan berkas cahaya di kelas |
| 4 | fog | Kabut yang semakin pekat di kejauhan |
| 7 | rain | Hujan miring dan langit mendung |
| 10 | leaves | Daun berputar dan jatuh tertiup angin |

## Untuk pembuat ZIP

Dalam project.json, tulis properti atmosphere di tingkat proyek atau pada tiap elemen shots. Nilai per adegan lebih diutamakan. Contoh untuk lokasi yard yang sudah terdaftar di proyek.

```json
{
  "start": 0, "end": 3, "environment": "custom",
  "location": "yard", "motion": "idle", "camera": "wide",
  "atmosphere": "rain", "timeOfDay": "noon",
  "eye": [0, 2.2, 6.25], "target": [0, 1.5, 0]
}
```

Pilih satu efek per adegan. Gunakan off untuk mematikan efek. Pada mode Otomatis, adegan tanpa arahan memakai debu dan sinar lembut jika ada jendela bawaan dengan pencahayaan pagi, siang, atau sore. Adegan lain tetap seperti sebelumnya. Pilihan manual di web berlaku lintas adegan dan tidak menulis ulang ZIP.

## Batas efek

- Dalam mode Ringan jumlah partikel berkurang. Berkas cahaya memerlukan mode Sinematik, jendela bawaan di kelas, kantin atau dapur dan cahaya siang hari. Lampu khusus atau cahaya malam tidak menghasilkan berkas tersebut.
- Pada preset siang hari, hujan juga meredupkan cahaya dan mengubah warna langit. Pengaturan lampu khusus tetap diutamakan.
- Gunakan hujan dan daun pada adegan luar ruangan. Partikel mengikuti waktu proyek dan memakai ketinggian tanah standar. Efek belum mendeteksi atap, benturan, genangan atau permukaan yang basah.
- Pengaturan ini berlaku pada jalur render Studio, di luar mode GLB mandiri. Jika pemutaran lambat, gunakan mode Ringan atau matikan Atmosfer.


### Expressive acting (5.3.45)

Opt-in project `acting: "expressive"`. Performance `actingGesture`: auto/explain/shrug/recoil/laugh/insist/think/celebrate/listen. Existing expression and intensity still apply; default stationary intensity .91, stride/wave .65, zero disables. Deterministic phrase targets plus face blink/brow/gaze/reaction-mouth accents. Additive actor upper-joint rotation tracks require zero endpoints, three or more keys, bounded ±.75 rad, no overlapping windows per joint; absolute rotation tracks override. Total tracks ≤800 with ≤200 absolute. No mesh collision solver or cue-level phoneme analysis.

## wardrobe, NPCs and pose targets

Use the existing HAFIZ_001 actor, registered identities for recurring family and friends, and extra actors with unique aliases for other roles. Set universe "hafiz-v1" and motionRig "articulated". Never rebuild the lead from primitives. Example in examples/wardrobe-546.json.

- For Hafiz set project-level `"wardrobe":{"style":"blazer","top":"#163856","trim":"#326482","pants":"#223040","shoes":"#422E29"}`. Supporting actors use their own wardrobe field. Choose wardrobe OR legacy outfit. Styles: shirt, hoodie, blazer, apron. Colors optional, six-digit hex. Clothing persists across scenes. No cloth simulation.
- In cast, choose either a registered identity or a procedural NPC, e.g. `{"id":"seller","npc":{"cut":"hijab","scarf":"#216857","glasses":true},"wardrobe":{"style":"apron","trim":"#9A342C"}}`. Cuts: crop, part, curl, spike, bob, bun, hijab. Optional NPC skin and hijab scarf colors use hex, height scale .8–1.15, glasses boolean. Hair remains black. The 30 supporting actor limit includes registered characters. Use fewer simultaneous actors on low-memory devices. Each visible alias needs a shot.cast entry. Stagger reactions.
- In idle, talk or sit performance clips use `"pose":{"head":[0,-0.25,0.08],"rightArm":[-0.85,0,1.15],"rightElbow":[-1.2,0,0.12]}`. Sparse absolute local XYZ radians blend in/out over up to .25s. Per-axis limits: head .85, spine .42, left/right Arm, Elbow and Hand 2.4. No travel, pivot, leg or root pose targets. LookAt owns head and spine. Active attachments suppress targets. Joint tracks are applied last. Inspect hands and clothing in the renderer for intersections.

## face accents and 3D effects

Use performance `"faceIntensity":0.85` (0–1, default 0) to add facial accents independently of body intensity. Use the existing expression names. Try confused for uneven brows and sweat, angry for a pressure mark, laugh for a broad mouth and tears, panic for darting eyes, sad for tears, smirk for a sideways glance. Accents fade at clip edges. Mouth movement still uses dialogue level. Keep subtle scenes restrained.

For built-in projects add an effects array at project level. In hafiz-story-v1 put effects on scenes in local seconds. Example: `"effects":[{"type":"splash","position":[0,0,0.4],"start":1,"end":1.85,"size":1.1,"count":36,"color":"#59cffa"}]`. Required fields: type, position [x,y,z] in world coordinates, start, end. Types: puddle, ripple, splash, rain, steam, dust, sparkle. Optional size .05–20 (default 1), count 1–256 (puddle always one), hex color #RRGGBB. Limit 128 effects and 4096 particles across the timeline. Place a puddle and ripple at floor height. Time splash start to foot contact and set its position manually. Rain falls in a box above its origin. Effects are deterministic with no automatic collision, tracking or fluid simulation. Check face visibility and floor height. See examples/water-548.json.
