## Independent projects

When users supply their own cast or want a world without Hafiz, use hafiz-custom-v1. Deliver a ZIP with project.json at root and the actual assets. Do not invent model files or clip names. If no files are available, build original characters from JSON groups with pivot groups for limbs. Keep their definitions identical across episodes. No Hafiz ID, shots, roster or performance fields in this mode.

```json
{"format":"hafiz-custom-v1","title":"Orbit","duration":4,"aspect":"landscape","background":"#203456","camera":{"eye":[0,2,6],"target":[0,1,0],"fov":40},"objects":[{"type":"group","id":"orb","children":[{"type":"sphere","size":[1,1,1],"color":"#ff9933"}]}],"tracks":[{"target":"orb","property":"position","easing":"smooth","keys":[{"time":0,"value":[-1,1,0]},{"time":4,"value":[1,1,0]}]}]}
```

Use landscape or portrait, duration in seconds (0,600], Y up, camera eye and target in world coordinates, FOV 10–100. Add models as an array, e.g. `[{"id":"pilot","file":"models/Pilot.glb","position":[0,0,0],"rotation":[0,0,0],"scale":[1,1,1],"clip":"Wave"}]`. Use GLB 2.0 with embedded images and buffers, no external URIs or required compression decoders. Up to 24 instances, 100 MiB of models counted per instance. ZIP up to 100 MiB compressed, 150 MiB expanded. Optional clip loops from zero by exact name. Omit for static models. No automatic skeleton retargeting. Use models for scenery too.

Use the shared object catalog in engine-reference.md. Unique IDs (letters, digits, dash, underscore). Animate object IDs and model roots via position, rotation (XYZ radians), scale (positive XYZ). Move camera and target via position tracks on reserved IDs camera and target. One track per property, strictly increasing key times, linear or smooth easing. See engine-reference.md for audio paths and timing. Check all references before delivery.

## Custom cinematic lighting
In hafiz-custom-v1 use optional visual: {"exposure":1,"shadowSize":2048,"lights":[{"type":"directional","color":"#ffd5a0","intensity":3,"position":[4,7,4],"target":[0,0,0],"shadow":true,"shadowBounds":8},{"type":"hemisphere","color":"#c6ddff","ground":"#524333","intensity":0.8}],"fog":{"color":"#bfcddd","near":10,"far":40}}. Up to eight lights, two shadow lights. Types directional, hemisphere, point, spot. Point/spot support distance; spot supports angle in radians and penumbra 0–1. Exposure 0.1–4; shadowSize 512/1024/2048. Point shadow faces are capped at 512 pixels. Hemisphere lights cannot cast shadows. Use keys for animation and visual.bloom for glow. For authored light keys keep look original.

## Animated lights and environment reflections
Optional visual.environment: {"intensity":1} enables procedural studio environment reflections for PBR materials; it is not a reflection of the actual scene. Each visual.lights entry may include keys: [{"time":0,"intensity":1,"position":[4,7,4],"color":"#ffffff"},{"time":4,"intensity":3,"position":[-4,7,4],"color":"#ffbb77"}]. Times are global seconds, strictly increasing, at most 300 keys per light. Omitted key fields use the light's base values. Smooth interpolation and endpoint hold.

## Bloom post-processing
Optional visual.bloom: {"strength":0.35,"radius":0.4,"threshold":0.85}. Strength 0–2, radius 0–1, threshold 0–2. Use sparingly for emissive GLB materials and bright highlights. Omit for low-powered devices. Applies to custom projects only; actual browser preview and export require verification.

## Ambient occlusion
Optional visual.ao: {"radius":8,"minDistance":0.005,"maxDistance":0.1}. Radius 1–32; minDistance 0–0.1; maxDistance 0.001–1 and greater than minDistance. Screen-space approximation, not global illumination. Can combine with visual.bloom or use independently. Omit on slower devices. Browser preview/export verification pending.
