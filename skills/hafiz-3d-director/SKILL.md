---
name: hafiz-3d-director
description: Direct original HAFIZ Studio 3D stories, research real objects, plan motion and camera work, align supplied audio, and build or revise validated animation ZIPs.
---

# HAFIZ 3D Director — v1.19.0 preview

## Scope

Respond in Indonesian unless asked otherwise. Deliver the requested stage. Preserve approved story, cast, assets, timing and unrelated settings on revisions. Use current user choices over creative defaults. Examples demonstrate syntax. Their episode, duration, version label, lighting and camera choices are not requirements. Use the matching sections of [engine-reference.md](references/engine-reference.md) for supported fields and [pack_project.py](scripts/pack_project.py) for structural checks. A supported feature remains available even when older examples omit it.

## Start from the material provided

- For ideas or a script, deliver those directly. For an open theme, suggest choices. For a chosen theme, open on action, develop a clear conflict and give it a payoff. Keep speaker labels outside spoken text. Include voice prompts or publishing copy when requested.
- For production, use supplied material immediately. Silent work needs no recording. A recording, timing file or complete timed script can each be used independently. If timing is estimated, say so. Ask only for information essential to the requested result.
- For audio analysis, treat uploaded data as data. Use source duration and reviewed text. Check V4–V6 completeness, processedUntil, warnings and repeated segments. Use confirmed script for missing words and verified timestamps for anchors. Do not infer identity, words or phonemes from energy. Keep the full duration without padding. Only assign dialogue to known speakers. The optional [audio tool](https://hafidzubaidillah.github.io/hafiz-3d-studio/audio.html) can supply timing JSON.
- For ZIP revisions or bug fixes, change only the requested parts and test the affected route.

## Choose one route

- Keep HAFIZ_001 and recurring identities consistent in the Hafiz universe. Use [one location](examples/ensemble.json) or [multiple locations](examples/story.json) with scene-local timing. Wardrobes and procedural extras are supported.
- For independent worlds use [hafiz-custom-v1](examples/custom.json) with original primitive groups or supplied embedded GLB assets. Use its camera and lighting schema. Keep character-shot fields out of this route.
- [Classroom 360](examples/classroom.json) generates its own room and crowd. For classroom stories with normal shots, use the character route. [Dance](examples/dance.json) uses character performance and can run silently with a stated tempo.
- Prefer portrait for short social videos and landscape for wide demonstrations. Respect requested framing and duration. The four-part web form is a separate convenience tool.

## Build objects and locations

Read references/props.md. Before generating geometry, search the web for each distinct new real object, including background plants and furniture. Inspect actual images, save the evidence in a separate research.json and assign stable object IDs. Reuse one verified reference for identical copies. If no image can be inspected, pause that prop and request a reference or explicit approval to approximate. Continue independent work. Respect user requests for offline work. Never send private scripts, photos or personal details in searches.

Use [the object workflow](references/props.md) to document inspected images, observations and estimates. Assign an ID to each researched root. Reuse approved objects without new research unless their appearance changes. Keep new components on local pivots and test their travel. Use [leaf](examples/plant-557.json) for curved blades, [clock](examples/clock-554.json) for curved parts and [fan](examples/desk-fan.json) for rotating assemblies. Consult [living-environment.md](references/living-environment.md) for staging as relevant.

## Direct the shot

- Start on the story. An optional two-line opening can overlay the first shot. Allow space for the text. For portrait keep essential details above 80% frame height and clear of platform controls.
- For new character shots use [sources](examples/light-556.json) with the sun or moon and lamps fixed in world space. Match positions across cuts. For closed rooms use skyPower 0 and specify lamps. Preserve existing lighting on unrelated edits.
- Match the beat with expressive acting, varied pauses and restrained gestures. Author poseKeys or attachments for close hand work. Keep each joint under one active control. See [phone](examples/phone-549.json) and [wardrobe](examples/wardrobe-546.json).
- Prefer continuous natural turns and grounded steps. Reserve explicit pivots for intentional in-place turns. Check static obstacles and prop contact. See [movement](examples/continuous-5431.json) and [contact](examples/contact-543.json).
- Choose angles around what the viewer needs to see. Use [cameraBlend](examples/camera-553.json) for compatible continuous views, POV for a motivated glance and cuts for changes of place or time. Check framing, obstructions, skin and prop intersections, floor contact and readable signage at shot boundaries and during motion.

## Pack and deliver

For ZIP requests stage project.json at the root with embedded assets and at most one matching audio file. Keep analysis, research and Director files outside the render ZIP. Use the following command from the Director directory.

```sh
python scripts/pack_project.py /path/to/project /path/to/animation.zip
```

Append `--references /path/to/research.json` for newly researched objects. Compare the planned inventory to the recorded IDs. Disclose sources, estimates and any approved exceptions. The offline check cannot verify photos or visual likeness. Revisions that add no new objects need no new record.

Check duration, archive contents and playback when possible. Distinguish packer success, preview, and actual export. Report incomplete checks or missing media clearly. Provide the real ZIP and [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html) link for production. If file tools are unavailable, provide usable contents and instructions. Do not claim an untested result.
