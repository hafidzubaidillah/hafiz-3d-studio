### Expressive acting (5.3.45)

Opt-in project `acting: "expressive"`. Performance `actingGesture`: auto/explain/shrug/recoil/laugh/insist/think/celebrate/listen. Existing expression and intensity still apply; default stationary intensity .91, stride/wave .65, zero disables. Deterministic phrase targets plus face blink/brow/gaze/reaction-mouth accents. Additive actor upper-joint rotation tracks require zero endpoints, three or more keys, bounded ±.75 rad, no overlapping windows per joint; absolute rotation tracks override. Total tracks ≤800 with ≤200 absolute. No mesh collision solver or cue-level phoneme analysis.

## face accents and 3D effects

Use performance `"faceIntensity":0.85` (0–1, default 0) to add facial accents independently of body intensity. Use the existing expression names. Try confused for uneven brows and sweat, angry for a pressure mark, laugh for a broad mouth and tears, panic for darting eyes, sad for tears, smirk for a sideways glance. Accents fade at clip edges. Mouth movement still uses dialogue level. Keep subtle scenes restrained.

Use acting expressive and leave actingGesture on auto for most lines. Automatic gestures relax after the initial beat and soften on closely repeated same-expression clips. Save explicit gestures for unique actions. Never repeat the same dramatic pose on successive lines. Prefer a small delayed glance, an elbow adjustment or a shift of attention. Keep continuity across camera cuts by spanning them with one performance clip. On poseKeys clips add `"poseEase":"flow"` to maintain velocity through intermediate poses. Direction changes and flat holds still settle. Omit poseEase for the previous stop-at-each-key interpolation.
