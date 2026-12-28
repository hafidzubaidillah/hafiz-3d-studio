## timed poses with handheld props

Use performance `poseKeys` instead of `pose` for a timed sequence on idle, sit or talk without travel. See examples/phone-549.json. Each of 2–64 keys has clip-relative time in seconds and the same joint names, e.g. `"poseKeys":[{"time":0,"pose":{"head":[0,0,0]}},{"time":0.6,"pose":{"head":[0.25,0,0]}}]`. Times must increase within clip duration. Absolute local XYZ radians per axis are bounded by ±0.85 for head, ±0.42 for spine and ±2.4 for left/right Arm, Elbow and Hand. Smooth interpolation holds endpoints. Match neighboring poses at cuts. Avoid redundant keys as each key eases to a stop.

For a phone, use a group attached to one hand. Key that arm and elbow, then time head movement and a free-hand reaction to the audio. Existing static pose suppression during attachments still applies to plain pose. Keys allow direct control during single-anchor attachments. The object follows the anchor position and retains its own rotation. Check offsets, face clearance and framing visually. No automatic finger grip or collision. Avoid simultaneous joint tracks. lookAt overrides head and spine. Split clips before and after transfers using attachment.to, which cannot overlap keys for either actor.

## Optional arm reach IK
For hafiz-v1 registered characters, reach and pickUp performance clips may include reachTarget: [x,y,z], a target in the actor's local coordinates (not world coordinates). The right hand approaches the target at the middle of the clip and returns smoothly. Targets outside arm reach are clamped. Use attachments separately for holding props. Do not assume automatic collision or foot locking.

## Character gaze
A performance clip may specify lookAt with another declared actor alias, for example "lookAt":"hana". Both actors must be visible. Head yaw and pitch follow the target with eased entry and exit. This is head tracking, not independent eye tracking. For straight flat walk/run clips with a to position, registered actors also receive experimental distance-driven leg IK. Do not assume exact foot contact.
