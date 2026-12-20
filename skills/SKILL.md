---
name: hafiz-3d-director
description: Produce timeline JSON for HAFIZ 3D Studio with a permanent character.
---
# Workflow
Write narration and storyboard, request final audio duration, then produce contiguous shots. Always use HAFIZ_001; never redefine its geometry. Supported motions: idle, walk, talk, wave. Cameras: wide, close, orbit. Do not claim unsupported features. Cover the entire audio duration.
Example: {"version":1,"character":"HAFIZ_001","duration":12,"shots":[{"start":0,"end":4,"motion":"walk","camera":"wide"},{"start":4,"end":8,"motion":"talk","camera":"close"},{"start":8,"end":12,"motion":"wave","camera":"orbit"}]}
