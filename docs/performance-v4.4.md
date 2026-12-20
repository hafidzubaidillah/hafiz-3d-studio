# V4.4 Character Performance
Set motionRig to "articulated" to use independent elbows, knees, and hand anchors. The head, hair, clothes colors, and character identity are retained. Legacy mode remains default; old project files retain their original rig.
- performance: array of non-overlapping clips per actor with actor, start, end, action, position [x,y,z]. Optional to [x,y,z], yaw, yawEnd (radians), expression.
- actions: idle, walk, run, sitDown, sit, standUp, reach, pickUp, wave, talk. Moving clips interpolate position and derive gait phase from travel distance. Sit clips use a fixed -0.43 root drop; arrange a seat accordingly. Motion is procedural, not contact-aware IK or physics.
- Use adjacent clips with matching positions and yaw for continuity. All times are project seconds. Existing per-joint tracks override procedural poses; attachments apply afterward.
- New joint targets include left/rightElbow, left/rightKnee, left/rightHand. The hand anchor is the center of the hand.
- dialogue: non-overlapping entries with actor, start, end, text (up to 120 characters). Captions render into the video and mouth movement is restricted to the speaking character. With uploaded narration, mouth opening uses the audio level. Without audio the preview uses a deterministic speaking motion and silent output. Text does not generate speech automatically.
