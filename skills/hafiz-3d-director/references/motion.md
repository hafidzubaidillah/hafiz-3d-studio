## Airborne poses • Studio 5.3.63

See examples/slow-563.json. Add `"jump":{"takeoff":1.25,"land":2.29,"height":1.07}` to an idle performance with bodyMode manual and poseKeys. Times are local to this clip on the world clock. Use 0 ≤ takeoff < land ≤ clip duration and height above 0 and at most 5 scene units. Omit supportFoot. The root rises along a parabola and returns to its starting height. Author the anticipation, arm swing, bent knees, landing and recovery with poseKeys. Keep soles level at takeoff and landing. No automatic landing collision is implied. The shot can run at regular speed or use slowMotion from references/effects.md.

## Sidestep • Studio 5.3.60

Use a lateral step to make room, dodge or move along a counter while keeping the torso facing the same way. See examples/trail-560.json. Set `"sidestep":"right"` or `"sidestep":"left"` on a straight grounded walk. With yaw zero right travels towards +X. Specify position and to in travel order and leave yaw implicit. Adjacent paths must preserve body heading. The engine leads with one foot then closes with the other. Allow at least 0.45 seconds per step pair (ceil of distance divided by 0.42). Prefer 0.65–0.85 seconds. Avoid combining with gesture, backward, curve or contact avoid. Check the clear path with contact check.

## Step back • Studio 5.3.59

For a retreat add `"backward":true` to a grounded walk. Author position and to in travel order. The character faces away from travel. Leave yaw and yawEnd out. Use short distances and match the preceding body heading. A direct reversal along the same line comes to rest and steps back without a pivot. For a new heading use an explicit turn or a continuous curve. See examples/follow-559.json.

## Grounded movement and contact

Use contiguous grounded walk/run clips with matching endpoints and timestamps and "gait":"natural" on both. The engine rounds the corner while moving and preserves foot planting. Set project-level "motionTransitions":"continuous" explicitly to opt in for all grounded gait clips; omit it for natural-to-natural only. "off" disables automatic transitions. See examples/continuous-5431.json. For a U-turn, author two connected curved paths with matching tangents and adequate room, rather than reversing an exact straight segment. Tight, unsafe or near-reversal corners may use the planted pivot fallback. Do not promise mesh-level collision. Review turns in the actual renderer.

For grounded walk/run add "gait":"natural" to use the new stride. See examples/contact-543.json. The engine plans static obstacle avoidance at load time. Set "collider":"solid" only on upright top-level box objects with a unique id, explicit size, and no tracks or attachment. The floor and decorative parts need no collider. For a stationary performance use "contact":"check" to report a conflict in the Ready status. For grounded travel use "contact":"avoid" to detour, or "contact":"check" to only report. Keep clips within one location. Avoid manually tracked actor roots, crowded paths or blocked endpoints. Allow room for the head and hands. Inspect the whole shot after rendering. This is not a full mesh or limb simulation.

### Intentional stationary rotation

Use [pivot.json](../examples/pivot.json) for a signed turn with weight transfer and alternating feet. Each performance clip needs action `idle`, locomotion `pivot`, a stationary position, yaw and yawEnd in radians. Use a signed difference up to π (45° ≈ 0.785398, 90° ≈ 1.570796, 180° ≈ 3.141593). Allow about 0.45 s per step for 1 + ceil(abs(difference) / (π/4)) steps, at least 0.2 s per step. Match the adjoining walk endpoint and heading. Omit to, gesture, lookAt, curve and overlapping joint tracks. For a 180° return use yaw 3.141592653589793 and yawEnd 0. Use full precision.

### Grounded clip parameters

For version 1, universe hafiz-v1, motionRig articulated, use performance clips with action walk or run, locomotion "grounded", position and to on the same level. Each clip needs at least 0.25 s and nonzero distance. Aim for 1–1.5 units/s walking and 2–3 running (max average 6). Omit yaw and yawEnd. The path sets facing. Use identical end/start times and endpoints in consecutive clips traveling in the same direction for continuous steps. A stationary clip after movement should start at the arrival position and yaw atan2(dx,dz). Optionally add gesture "wave" for a left-handed greeting during a moving clip. Avoid overriding leg or root tracks. No automatic terrain following. Existing projects without locomotion retain their original gait.
