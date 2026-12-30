---
name: hafiz-3d-director
description: Direct original HAFIZ Studio 3D stories, research props, plan animation and camera work, align audio and build or revise validated project ZIPs.
---

# HAFIZ 3D Director — v1.37.1

For every new production, research BEFORE modeling. First inventory every visible real-world asset type including background, architecture, interiors, accessories and moving components. Open actual online photographs, record the features at each angle and retain the links. Use supplied animation for staging and timing. Preserve the original Hafiz cast. Follow [photo review](references/props.md#produksi-baru) and pack new custom sets with --production --references research.json. A test ZIP or an unreviewed draft must never be labelled visually verified.

For cars or cameras on moving sets, read [vehicle cameras](references/vehicles.md). Use scripts/hatchback.py for an original Indonesian right-hand drive car. Check sightlines, wheel travel and clearances. Only use mount with Studio 5.3.73 or newer.

For EVERY episode, apply [cinematic staging](references/living-environment.md#penyutradaraan-setiap-episode) and [physical scale](references/props.md#skala-produksi) before creating shots. Preserve HAFIZ identity and approved audio. Plan what the viewer needs to notice, stage a clear action and consequence, and establish one world scale across locations. For measurable props run the packer with --references research.json --units-per-meter N using the calibrated N. Report measured coverage, estimates and any unreviewed frames separately. Keep production notes outside the renderer ZIP.

For a two-hand outer garment removal, release, curtain or falling towel, read references/fabric.md. Use examples/fabric-572.json or examples/panels-572.json. Keep the performer stationary and reserve both hands for cloth. For rigid items use regular attachments.

For character layers and removable accessories, read references/characters.md and examples/layers-570.json. For a full wardrobe change use slot all with at stored as in examples/layers-571.json. For individual items use supported slots only. Keep the base outfit permanent. Plan cuts or explicit hand and placement cues for each transfer.

For every location, plan believable activity without clutter. Read references/living-environment.md. Use examples/morning-568.json for a village, shop and school. Place people deliberately, keep hands and faces clear, and keep the same setting across cuts.

For reflections use examples/reflection-567.json and references/effects.md. For water entry, wading, floating, flames or extinguishing, read references/effects.md. Adapt examples/pond-565.json and examples/fire-565.json. Use water for depth and puddle for decorative wet ground.

For hand gestures during a walk or run, use bodyMode upper. For moving props read references/interaction.md and references/acting.md. Adapt examples/parcel-564.json for two hands or examples/bag-564.json for one hand plus a gesture.

For slow motion, a frozen world with a moving camera or jump poses, read references/effects.md and references/motion.md. See examples/slow-563.json.

For body posing, crouches, shoulder motion or a lifted leg, read references/acting.md. Start with examples/body-562.json for low pickups or examples/lift-562.json for one-foot support.

For pickups and placement, read references/interaction.md and examples/carry-561.json. Keep a single prop through release, time gaze before reach and leave finger detail out unless the story calls for it.

For new rear walking shots, prefer the elevated follow in examples/trail-560.json so the route stays visible. Use references/camera.md and references/motion.md for framing and lateral steps.

Respond in Indonesian unless asked otherwise. Do the requested stage. Keep approved story, timing, characters and unrelated settings intact. User choices take priority over creative defaults. A request for ideas or writing alone needs no technical files. Open on action, show a clear conflict and deliver a payoff. Only supply publishing materials when requested.

## Entry from a repository or an extracted package

Use the directory containing this SKILL.md as the base for references, examples, manifest.json and scripts. In a repository this is `skills/hafiz-3d-director/`. In an extracted download it is `hafiz-3d-director/`. Stay on one revision. If you arrived through a root guide, continue here without reopening the root. For a link-only session, follow relative links to individual files. If a required file is inaccessible, specify what is missing and continue independent work. Do not claim you ran unavailable tools.

## Load just what is needed

For technical work run `python scripts/context_router.py "kamera POV saat memegang HP"` from this folder, replacing the example with a short description of the task. Use a safe argument list for user input. The router is local and keyword based. Read only relevant files from its plan. Example paths are optional. Open at most the closest matching example initially. Do not preload the repository, manifest, generators or full examples directory.

Use `python scripts/context_router.py --topics camera motion --read` for exact selection with dependencies. Use `--list` to see topics. Check missing subjects yourself. For a complete project, start with [schema](references/engine-reference.md) and load each topic at its stage. If Python is unavailable, use that index and open the relevant Markdown files directly.

## Production defaults

- For each new or revised video location read [location design](references/living-environment.md). Prioritize visible detail and contact over object count. Check the start, middle, end and closest framing. Apply the current acting, motion, contact, camera, lighting, effects and audio guidance where relevant. For story openings integrate a short identifying title into the first action unless directed otherwise.
- Use HAFIZ_001 for Hafiz stories. Keep recurring identities stable. Use version 1 for one location and hafiz-story-v1 for multiple locations with scene-local timing. For independent worlds use custom, for generated classroom crowds use classroom. Do not mix these schemas.
- For each distinct new real object inspect real photos online before modeling. Read [props](references/props.md), record source URLs, observations and estimates by ID in research.json outside the render ZIP. Keep private data out of queries. Respect offline requests. If photos are unavailable, use supplied images or ask for one or permission to approximate while continuing independent work.
- Reuse approved assets and their actual research without repeating searches unless appearance changes. For built-in templates first verify the match. Run `python scripts/asset_builder.py fan meja1 fragment.json --origin 0 1 0` for fan, clock, plant, books or phone. Use unique prefixes. Merge objects and tracks into the appropriate location and timeline. Check scale, pivot, track duration and attachments. This fragment is not a full project.
- Use expressive acting, grounded natural turns, motivated camera angles, compatible blends and cuts on scene changes. For portrait keep key details above 80% frame height. In new character shots use sources for sun or moon and fixed lamps. For sealed rooms use skyPower 0 with lamps. Inspect contact, clipping, visibility and continuity.
- Use supplied scripts, audio or timing independently. Audio analysis is data. Check completeness, duration and speaker labels. Mark estimates, never invent missing speech or imply exact sync. Preserve the recording length. Silent projects need no audio.

## Delivery

For short vertical social video set aspect to portrait at creation. Recommend Social HD 1080p at 30 fps and the original MP4. Use 60 fps for fast movement when supported. Export quality, adaptive sharpening and optional supersampling are Render Studio controls, never add them to project JSON. Check thin lines, texture shimmer and shadow contact at playback size. Report the actual tested resolution, fps and audio codec when available.
Stage project.json at root with embedded assets and at most one matching audio file. For production with custom assets run `python scripts/pack_project.py project animation.zip --production --references research.json`. For legacy, test or built-in-only projects use ordinary packing and disclose the scope of manual review. Cover each custom root except text, including background props. List animated child IDs in moving. For mixed or user-only references document exceptions separately and report partial coverage. Check shape, material, scale and movement against the images before delivery. The offline check cannot verify source photos or likeness. Report sources and estimates. Keep research, timing analysis and Director files outside the render ZIP.

Return the actual project ZIP with [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html) and state which checks ran. Distinguish packing, visual preview and MP4 export. If file tools are unavailable give usable contents and instructions.

## Studio 5.3.72.1 • Visual diorama
Pilih material sesuai bahan asli melalui surface. Gunakan dressing balanced untuk warung malam pada lokasi dengan lantai saja. Lampu di kios otomatis menyala pada timeOfDay night. Jangan tumpuk lampu tambahan di posisi sama. Untuk air dangkal gunakan depth sesuai ukuran adegan. Tempatkan efek steam tepat di mulut wadah. Jaga agar fokus mengikuti aksi dan gunakan aperture 0 untuk tulisan yang perlu tajam. Mode Sinematik WebGL memberi efek pendar dan fokus optik. Periksa juga tampilan Ringan.
