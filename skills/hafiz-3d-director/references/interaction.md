## Carry while walking or running • Studio 5.3.64

Use the top-level prop ID and a single attachment with joint leftHand or rightHand. In carry set space to `torso`. Give grip as an XYZ wrist anchor in prop-local units. For two hands add secondGrip on the same prop for the opposite wrist. Optional wrist and secondWrist are XYZ radians relative to the prop. Reserve each occupied arm exclusively. Use simple palm contact unless the script needs finger detail.

- Already carrying a parcel for a six-second project, starting at zero

```json
{"actor":"hafiz","object":"box","joint":"rightHand","start":0,"end":6,
 "carry":{"space":"torso","pick":0,"grip":[0.455,0.04,-0.038],"secondGrip":[-0.455,0.04,-0.038],
 "keys":[{"time":0,"position":[0,1.21,0.58]},{"time":6,"position":[0,1.21,0.58]}]}}
```

- Use 2–64 increasing keys timed in seconds from attachment start. Positions follow spine-local coordinates, including actor scale and turns. Rotation defaults to zero at each key. For pick zero start at time zero. For a pickup use positive pick and a first key after pick. The object stays at its authored starting position until contact.
- End a held object at project end with the last time equal to end minus start. For a drop-off put `"space":"world"` on the final key and leave time before attachment end for the hands to withdraw. Use absolute scene coordinates for this key. Avoid other position and rotation tracks on the prop.
- Check reach, clearance and balance in preview. The arm solver limits reach. Author the load shift, swing and path around obstacles yourself. See examples/parcel-564.json and examples/bag-564.json.

## Picking up and setting down • Studio 5.3.61

See examples/carry-561.json. Use one named top-level object (a group for a complete prop). Set the initial position on the object. Use one entry in attachments per movement.

```json
{"actor":"hafiz","joint":"rightHand","object":"roti","start":0.55,"end":5.45,
 "carry":{"grip":[0,0.247,-0.05],"pick":0.96,"clearance":0.105,
 "keys":[{"time":1.7,"position":[0.58,1.399,0.55]},
         {"time":2.32,"position":[0.58,1.399,0.55]},
         {"time":3.08,"position":[0.17,1.35,0.54]},
         {"time":3.84,"position":[0.105,1.085,0.515]}]}}
```

- All carry times are seconds from attachment start. The prop stays put during approach. Contact starts at pick. Author 2–64 strictly increasing keys after pick and before end minus start. The last key sets the resting position while the wrist withdraws. A later carry of the same object starts there. Repeat positions to hold.
- grip is the wrist offset from prop origin in scene axes. Orient the item beforehand. The palm faces down. Either hand works. Optional clearance between 0 and 0.35 adds an overhead approach and exit in the torso frame. Try 0.10 for small tabletop items. Keep the elbow free and the wrist near the shoulder, within 0.618 local units for this rig. Check every frame for reach. Move the character closer, bend the spine or adjust the path if the renderer reports a time and object. The packer checks data, the renderer checks reach.
- The carry owns the arm including wrist and elbow. Keep the actor visible. Avoid arm tracks during carry. Do not mix a position track, normal attachment, offset or handoff with carry on that prop. Use separate non-overlapping windows to pick it up again. Plan clearance for surrounding geometry and rest the base on the real surface. No automatic collision or gravity is implied.
- On idle, talk or sit set `"poseSparse":true` with poseKeys to key each joint independently. Every timestamp can name different joints. Each channel holds its first and last values outside its keyed range. Use `"poseEase":"flow"` for smooth motion and lead with the gaze before the body. Leave the active hand to carry.

## timed poses with handheld props

Use performance `poseKeys` instead of `pose` for a timed sequence on idle, sit or talk without travel. See examples/phone-549.json. Each of 2–64 keys has clip-relative time in seconds and the same joint names, e.g. `"poseKeys":[{"time":0,"pose":{"head":[0,0,0]}},{"time":0.6,"pose":{"head":[0.25,0,0]}}]`. Times must increase within clip duration. Absolute local XYZ radians per axis are bounded by ±0.85 for head, ±0.42 for spine and ±2.4 for left/right Arm, Elbow and Hand. Smooth interpolation holds endpoints. Match neighboring poses at cuts. Avoid redundant keys as each key eases to a stop.

For a phone, use a group attached to one hand. Key that arm and elbow, then time head movement and a free-hand reaction to the audio. Existing static pose suppression during attachments still applies to plain pose. Keys allow direct control during single-anchor attachments. The object follows the anchor position and retains its own rotation. Check offsets, face clearance and framing visually. No automatic finger grip or collision. Avoid simultaneous joint tracks. lookAt overrides head and spine. Split clips before and after transfers using attachment.to, which cannot overlap keys for either actor.

## Optional arm reach IK
For hafiz-v1 registered characters, reach and pickUp performance clips may include reachTarget: [x,y,z], a target in the actor's local coordinates (not world coordinates). The right hand approaches the target at the middle of the clip and returns smoothly. Targets outside arm reach are clamped. Use attachments separately for holding props. Do not assume automatic collision or foot locking.

## Character gaze
A performance clip may specify lookAt with another declared actor alias, for example "lookAt":"hana". Both actors must be visible. Head yaw and pitch follow the target with eased entry and exit. This is head tracking, not independent eye tracking. For straight flat walk/run clips with a to position, registered actors also receive experimental distance-driven leg IK. Do not assume exact foot contact.
