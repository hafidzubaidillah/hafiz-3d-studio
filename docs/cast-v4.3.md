# V4.3: Cast and object attachments
Existing version-1 projects remain valid. The required primary character is still HAFIZ_001 (track prefix hafiz).
- Root-level cast is an array of up to five supporting characters, each with a unique lowercase id and optional shirt/hair hex colors. The rig is shared; Hafiz's original style is unchanged.
- A shot's cast object assigns each supporting character position [x,y,z], optional yaw (radians), motion (idle/walk/talk/wave), expression (neutral/surprised), and visible. Omitted supporting characters are hidden.
- Animate supporting joints using tracks such as raka.rightArm.rotation (target raka.rightArm, property rotation), with global keyframe times.
- Root-level attachments contain object (top-level object id), actor, joint, offset (joint-local xyz), start/end (project seconds). An optional to object with actor/joint/offset blends between moving anchors using smoothstep during that interval. Windows for one object must not overlap.
- Attachments override object position after the animation tracks are applied. They do not change object rotation, simulate physics, or implement automatic inverse kinematics. Outside an attachment window an object uses its original position or animated position. Use matching anchors or position keyframes to avoid discontinuities. Use custom environments for visible project objects.
- The preview and export evaluate the same deterministic pose. Camera and lighting remain shot-local as in V4.2.
