## Permanent cast

Use the same identity value in every episode. Each supporting player has one stable lowercase alias for shots, performance, dialogue, attachments and animation targets. Include only participating cast members. Hafiz is implicit as hafiz. Never add him to cast.

| Alias | Identity | Role |
|---|---|---|
| hafiz | HAFIZ_001 | Lead, navy hoodie, H emblem, watch |
| mama | MAMA_002 | Mother, sage hijab |
| papa | PAPA_003 | Father, rectangular glasses |
| hana | HANA_004 | Younger sister, twin tails |
| atqo | ATQO_005 | Older brother, center part |
| raka | RAKA_006 | Best friend, curls and round glasses |
| naufal | NAUFAL_007 | Best friend, headphones |
| bu_ratna | BU_RATNA_008 | Teacher, berry hijab |
| pak_bayu | PAK_BAYU_009 | School guard, cap |
| bu_sari | BU_SARI_010 | Vendor, bun and apron |
| nisa | NISA_011 | Classmate, bob and star pin |
| bimo | BIMO_012 | Classmate, short spikes and stripes |

Use universe "hafiz-v1", character "HAFIZ_001" and motionRig "articulated". A supporting declaration uses id and either identity or npc, with optional outfit or wardrobe. Optional outfit values are default, school, sport, sleep. Set the lead's outfit on the project. Clothes are project-wide. Do not override hair, faces, proportions or individual joint scales to change identity. Keep locations and props flexible. No mandatory batik theme.

## wardrobe, NPCs and pose targets

Use the existing HAFIZ_001 actor, registered identities for recurring family and friends, and extra actors with unique aliases for other roles. Set universe "hafiz-v1" and motionRig "articulated". Never rebuild the lead from primitives. Example in examples/wardrobe-546.json.

- For Hafiz set project-level `"wardrobe":{"style":"blazer","top":"#163856","trim":"#326482","pants":"#223040","shoes":"#422E29"}`. Supporting actors use their own wardrobe field. Choose wardrobe OR legacy outfit. Styles: shirt, hoodie, blazer, apron. Colors optional, six-digit hex. Clothing persists across scenes. No cloth simulation.
- In cast, choose either a registered identity or a procedural NPC, e.g. `{"id":"seller","npc":{"cut":"hijab","scarf":"#216857","glasses":true},"wardrobe":{"style":"apron","trim":"#9A342C"}}`. Cuts: crop, part, curl, spike, bob, bun, hijab. Optional NPC skin and hijab scarf colors use hex, height scale .8–1.15, glasses boolean. Hair remains black. The 30 supporting actor limit includes registered characters. Use fewer simultaneous actors on low-memory devices. Each visible alias needs a shot.cast entry. Stagger reactions.
- In idle, talk or sit performance clips use `"pose":{"head":[0,-0.25,0.08],"rightArm":[-0.85,0,1.15],"rightElbow":[-1.2,0,0.12]}`. Sparse absolute local XYZ radians blend in/out over up to .25s. Per-axis limits: head .85, spine .42, left/right Arm, Elbow and Hand 2.4. No travel, pivot, leg or root pose targets. LookAt owns head and spine. Active attachments suppress targets. Joint tracks are applied last. Inspect hands and clothing in the renderer for intersections.
