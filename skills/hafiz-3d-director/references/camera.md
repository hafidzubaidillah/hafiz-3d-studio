## Orbit during a jump • Studio 5.3.63

Set `"baseY":0` in orbit to measure height and aim from the floor while the character rises. Omit it to follow root height as before. In shots with slowMotion, orbit, rig and POV timing continues in output seconds. See examples/slow-563.json.

## Show the road • Studio 5.3.60

Prefer this rear shot for a walking approach in portrait. See examples/trail-560.json.
`"rig":{"mode":"follow","actor":"hafiz","eye":[0.24,2.05,5.55],"aim":1.56,"fov":47,"trailRise":2.2,"arrive":{"at":3.95,"duration":2.65,"angle":-150}}`

trailRise adds height in scene units (0–4, default 0), shifts to the shoulder selected by the sign of eye[0] and aims farther ahead. Check that the route and shoes stay visible and the lens clears branches and buildings. Start with 1.2 for a small lift or 2.2 to show a turn. The lift and extra offset ease out during arrive. Omit arrive for a sustained walking shot. Use a lower value for enclosed spaces.

## Rear follow and arrival • Studio 5.3.59

Use a continuous shot when a walk leads to a reaction. See examples/follow-559.json.
`"rig":{"mode":"follow","actor":"hafiz","eye":[0.24,2.05,5.55],"aim":1.56,"fov":47,"arrive":{"at":3.95,"duration":2.65,"angle":-150}}`

Eye is [local X offset, height, positive distance behind the actor ≥0.8]. Aim is height above root. Follow uses body heading, including on curves. For idle, keep the last tangent yaw in radians. Use a smooth curve rather than an instant heading change. Omit arrive for rear tracking only. Otherwise set at in shot seconds, duration positive, ending within the shot and angle in signed degrees from −180 to 180. Time the arc to the stop yourself. Inspect the whole path for scenery occlusion, specify blocks for named obstacles and change the path or angle if needed. Keep track for a fixed world offset.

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

## first-person shots and natural motion

Direct each shot around what the audience needs to see. For a phone beat, establish the hand movement from a three-quarter or profile angle, cut to the reader's POV for the message, then show a brief reaction from a different distance. For dialogue, frame the speaker from near the listener's shoulder or use their POV. Keep screen direction consistent. Avoid consecutive straight-on shots, constant orbits, or switching angles in the middle of a readable message. Use a plain shot with camera "wide" plus orbit for external views. Orbit angles in world degrees relative to +Z for a forward-facing actor: ±30–50 three-quarter, ±65–90 profile, ±125–155 rear oblique. Check occlusion and radius in the actual room. See examples/pov-550.json.

On a shot set `"pov":{"actor":"hafiz","object":"hp","fov":48}` for a top-level object in the current custom location or `"pov":{"actor":"hafiz","subject":"nisa","fov":55}` for another visible actor. Include the relevant supporting actors in shot.cast. Use exactly one target. Do not combine POV with orbit or cinematic.camera. Vertical FOV 25–90 degrees, default 55. Camera follows the animated head with a small forward offset, horizon level, aimed at the target. Keep the target beyond 0.12 units from the lens. Only the viewer's head is hidden during painting. Hands, walls and props can occlude the target. Face the physical screen toward the viewer, add real legible text and check the full shot.

### Opening, acting and orbit

For built-in cast or story scenes start the action immediately. Optionally put "opening":["Kota yang","Mendadak Kaya"] on the first shot. Use two nonempty lines of up to 32 characters each. The animated overlay runs from 0.08 to 2.8 seconds or the shot end. Reserve headroom and allow about 3 seconds for a full title when desired.

Optionally add "intensity":0.85 to an idle, talk, wave or grounded walk/run performance. Range 0–1, default 0. Choose surprised, confused, laugh or angry for a distinct response. Protect hands by using attachments. Authored joint tracks take precedence.

For an explicit camera path, put "orbit":{"actor":"hafiz","from":0,"to":360,"height":2.25,"radius":6.8,"aim":1.55} on a shot. Angles are degrees. Height and aim are vertical offsets from the actor root. Use a clear path, avoid cinematic.camera on that shot, and preview the entire turn. See examples/acting-542.json.
