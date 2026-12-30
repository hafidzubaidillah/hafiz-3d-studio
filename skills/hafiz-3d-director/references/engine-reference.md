# HAFIZ Studio schema reference

Use the section for the chosen route. Examples use paths relative to the Director folder. Creative defaults are in SKILL.md. Character shots with sources disable ambient fill and studio environment reflections. Legacy looks and independent visual.lights are separate options.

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

## Topic index

- [characters](characters.md)
- [motion](motion.md)
- [camera](camera.md)
- [acting](acting.md)
- [interaction](interaction.md)
- [lighting](lighting.md)
- [materials](materials.md)
- [effects](effects.md)
- [audio](audio.md)
- [custom](custom.md)
- [dance](dance.md)
- [classroom](classroom.md)
- [plants](plants.md)
- [props](props.md)
- [environment](living-environment.md)

### Camera on a moving group (5.3.73)

See [vehicle cameras](vehicles.md) for shot.mount. A custom shot may bind local eye, target and vertical fov to one top-level group in its active location. Use a single camera owner.
