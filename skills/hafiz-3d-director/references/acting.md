## Moving upper-body controls • Studio 5.3.64

On a grounded walk or run with to, choose bodyMode upper and set pose or poseKeys. Omit a joint to retain its gait motion. Set leftArm, leftElbow and leftHand to wave independently while rightHand carries a bag. Mirror for the opposite side. Use head, neck, spine and shoulder offsets to anticipate a turn. Leave pelvis, hipOffset, supportFoot and both legs to the stride. Arrange matching endpoint poses across cuts. Prop grips solve after the manual pose and control the occupied arms. See references/interaction.md.

## Manual body controls • Studio 5.3.62

Set bodyMode on a stationary performance clip with pose or poseKeys. Use idle or talk. Leave to, locomotion and yawEnd out. Keep yaw fixed. Older clips without bodyMode retain the original upper-body limits. Use poseSparse and poseEase flow to stagger the head, shoulders, torso and hips. Angles are local XYZ radians. Displacements are local rig units before actor scale.

- `"bodyMode":"planted"` holds both feet level at standing width. Key hipOffset and pelvis. The engine bends both knees to keep soles on the floor and can lower unreachable hip heights. Do not key legs, knees or feet in this mode.
- `"bodyMode":"manual","supportFoot":"left"` locks the left foot and permits rightLeg, rightKnee and rightFoot. Swap sides to lift the left foot. Transfer weight over the supporting foot first. Do not key the support leg.
- `"bodyMode":"manual"` with no supportFoot gives direct bilateral leg control, including sit clips. Check floor penetration and sliding yourself.
- For a low pickup, use examples/body-562.json. Lower the hips before contact, fold forward from the waist and bring the shoulder toward the prop. Keep the prop within reach throughout carry. The wrist solver takes precedence on that arm. Use poseKeys when an attachment is active. lookAt controls the head and spine, so omit it when keying them directly. Root travel, automatic balancing, collisions, eating and drinking are separate concerns.

| Channel | Meaning | Allowed XYZ |
|---|---|---|
| hipOffset | Hip displacement | ±0.24, −0.52 to +0.12, ±0.32 |
| pelvis | Hip rotation around the sockets | ±0.36, ±0.55, ±0.30 |
| spine | Torso rotation at waist | ±0.98, ±0.75, ±0.48 |
| neck | Virtual pivot below head, combined with head rotation | ±0.40, ±0.45, ±0.32 |
| leftShoulder / rightShoulder | Offset of arm socket | ±0.08, ±0.12, ±0.12 |
| leftLeg / rightLeg | Thigh rotation | ±2.10, ±0.75, ±0.85 |
| leftKnee / rightKnee | Knee hinge | 0 to 2.60, 0, 0 |
| leftFoot / rightFoot | Foot rotation at ankle | ±1.00, ±0.75, ±0.50 |

Example stationary key inside poseKeys for a partial crouch

```json
{"time":1.1,"pose":{"hipOffset":[0,-0.30,-0.10],"pelvis":[0.04,0,0],"spine":[0.50,0,0],"neck":[-0.12,0,0],"rightShoulder":[0,-0.05,0.05]}}
```

Use examples/lift-562.json for a full single-support sequence. Verify the whole silhouette in a front and three-quarter view. Joint limits do not guarantee self-collision avoidance.

### Expressive acting (5.3.45)

Opt-in project `acting: "expressive"`. Performance `actingGesture`: auto/explain/shrug/recoil/laugh/insist/think/celebrate/listen. Existing expression and intensity still apply; default stationary intensity .91, stride/wave .65, zero disables. Deterministic phrase targets plus face blink/brow/gaze/reaction-mouth accents. Additive actor upper-joint rotation tracks require zero endpoints, three or more keys, bounded ±.75 rad, no overlapping windows per joint; absolute rotation tracks override. Total tracks ≤800 with ≤200 absolute. No mesh collision solver or cue-level phoneme analysis.

## face accents and 3D effects

Use performance `"faceIntensity":0.85` (0–1, default 0) to add facial accents independently of body intensity. Use the existing expression names. Try confused for uneven brows and sweat, angry for a pressure mark, laugh for a broad mouth and tears, panic for darting eyes, sad for tears, smirk for a sideways glance. Accents fade at clip edges. Mouth movement still uses dialogue level. Keep subtle scenes restrained.

Use acting expressive and leave actingGesture on auto for most lines. Automatic gestures relax after the initial beat and soften on closely repeated same-expression clips. Save explicit gestures for unique actions. Never repeat the same dramatic pose on successive lines. Prefer a small delayed glance, an elbow adjustment or a shift of attention. Keep continuity across camera cuts by spanning them with one performance clip. On poseKeys clips add `"poseEase":"flow"` to maintain velocity through intermediate poses. Direction changes and flat holds still settle. Omit poseEase for the previous stop-at-each-key interpolation.
