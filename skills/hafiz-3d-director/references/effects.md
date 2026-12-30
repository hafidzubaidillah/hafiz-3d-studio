## Water reflections • Studio 5.3.74

Use a water entry such as the following in effects.

```json
{"type":"water","position":[0,0,0],"size":3.5,"depth":2.25,"reflection":0.81,"start":0,"end":6}
```

The optional reflection strength ranges from 0 to 1. The default is 0.62. Use 0 to skip the mirror pass and glints. In direct mode the water still responds to available light. Each active reflective pool adds a small CPU scene pass per camera view, including in WebGL mode. Keep the camera above the surface. For an evening composition place bright objects across the pool and leave space below the subject. For a packable project use samples/water. See [lighting priorities](lighting.md). Reflective water uses linear color blending, an angle-dependent Fresnel term, measured wave slopes and highlights from the active sun or moon, lamps and fire. Shadow visibility on water approximates the 32 largest eligible opaque box casters on a 33 by 33 grid. Fine details, other shapes and moving characters may still leak light. The decorative puddle effect has no mirror.

The renderer projects the current scene onto a horizontal plane, clips submerged geometry and distorts the image with surface waves. Other water surfaces are hidden during this pass. Materials, fine details and transparency can look different from the main WebGL view. The effect does not simulate underwater refraction.

## Water and fire appearance • Studio 5.3.66

Existing water and fire entries use the updated look automatically. Use shots with an oblique view of the surface for moving highlights and the wake. Leave room for the wave crests. Set shots[].timeOfDay to night or sunset for a darker or warmer water palette.

Keep the fire base near the fuel and frame nearby surfaces so the flickering light is visible. The direct lighting mode keeps the flame as a light source. Avoid a second orange lamp at the fire base. Embers, smoke and steam follow the effect clock. Check examples/pond-565.json and examples/fire-565.json with the current renderer.

## Water and fire • Studio 5.3.65

Add these to effects, using scene-local times for stories. Choose the matching entries for your shot.

```json
[
 {"type":"water","position":[0,0,0],"size":3.5,"depth":2.25,"start":0,"end":6},
 {"type":"fire","position":[5,0,0],"size":1.24,"count":38,"start":0,"end":6},
 {"type":"splash","position":[5,0,0],"size":0.91,"start":3.62,"end":4.58}
]
```

- Water is a circular surface. Position is its center at water level. Size is radius. Depth is required in (0,20]. Keep the approach at water level with a clear opening. Build the bed below the water, leave the surface clear of opaque floors and use a bridge at least 0.2 actor heights in rig units above it. Keep water active for the whole crossing.
- The shore slopes over the smaller of 70% radius or 1.7 scaled rig units. The deepest overlapping pool wins. Walk paths retain their authored horizontal timing. At depths from 1.12 to 1.72 scaled units the base gait blends into treading water. Manual upper poses and grips have priority. Check hand and prop clearance. Use a fixed orbit baseY when the subject sinks. Two surface rings follow each immersed actor. Time separate splash bursts to the actual entry frame.
- Fire position is the base. Size scales tongues and light range. Count sets smoke and ember density. The first four visible fires may illuminate nearby surfaces. A splash starting within its own radius of the base in XZ and within 45% of that radius vertically triggers extinction. A water zone covering the base also extinguishes it. The fire fades over 0.28 s and steam clears by 1.55 s after contact. Keep fire active long enough to show this. Rain is decorative. Add an explicit splash at the intended impact time. A new fire entry starts a new flame.
- Budget 96 units per water zone and 12 plus count per fire (default count 24). These are scripted interactions. There is no fluid transport, flame spread or automatic prop buoyancy.

## Slow motion or frozen action • Studio 5.3.63

Place this inside one shot in an articulated project or story scene. Times are local seconds from shot start, even when the scene starts later.

```json
"slowMotion":{"at":1.6,"duration":2.8,"ramp":0.45,"rate":0.1}
```

In a 6 s shot, the slowdown begins at 1.60 s, reaches 10% speed at 2.05 s, holds to 3.95 s and ends at 4.40 s. Set rate to 0 for a complete hold. Use one smooth orbit to reveal that the camera is still moving. A fixed orbit baseY keeps the ground in frame during a jump.

Characters, poses, attachments, object tracks, scenery, weather and effect particles use the world clock. Audio, subtitles, opening text, cuts and orbit/rig camera timing use output seconds. Keep important spoken action outside the warp or test the sync. Do not retime narration. Use a single shot around a short action and review both ramps. This is not a standalone GLB effect.

The shot keeps its length by gently speeding up the lead-in and tail. Leave positive room at both ends. Rate is in [0,1), ramp must be positive and shorter than half the effect duration. The time recovered, (1−rate) × (duration−ramp), must be at most 1.5 times the unused shot length. Center the event and the world animation on the same midpoint for an easy sync. No slower sampling or repeated video frames are needed.

## Atmosfer

Contoh terkait di examples/water-548.json. Gunakan Render Studio untuk meninjau hasilnya.

## Untuk pembuat ZIP

Dalam project.json, tulis properti atmosphere di tingkat proyek atau pada tiap elemen shots. Nilai per adegan lebih diutamakan. Contoh untuk lokasi yard yang sudah terdaftar di proyek.

```json
{
  "start": 0, "end": 3, "environment": "custom",
  "location": "yard", "motion": "idle", "camera": "wide",
  "atmosphere": "rain", "timeOfDay": "noon",
  "eye": [0, 2.2, 6.25], "target": [0, 1.5, 0]
}
```

Pilih satu efek per adegan. Gunakan off untuk mematikan efek. Pada mode Otomatis, adegan tanpa arahan memakai debu dan sinar lembut jika ada jendela bawaan dengan pencahayaan pagi, siang, atau sore. Adegan lain tetap seperti sebelumnya. Pilihan manual di web berlaku lintas adegan dan tidak menulis ulang ZIP.

## Batas efek

- Dalam mode Ringan jumlah partikel berkurang. Berkas cahaya memerlukan mode Sinematik, jendela bawaan di kelas, kantin atau dapur dan cahaya siang hari. Lampu khusus atau cahaya malam tidak menghasilkan berkas tersebut.
- Pada preset siang hari, hujan juga meredupkan cahaya dan mengubah warna langit. Pengaturan lampu khusus tetap diutamakan.
- Gunakan hujan dan daun pada adegan luar ruangan. Partikel mengikuti waktu proyek dan memakai ketinggian tanah standar. Efek belum mendeteksi atap, benturan, genangan atau permukaan yang basah.
- Pengaturan ini berlaku pada jalur render Studio, di luar mode GLB mandiri. Jika pemutaran lambat, gunakan mode Ringan atau matikan Atmosfer.

For built-in projects add an effects array at project level. In hafiz-story-v1 put effects on scenes in local seconds. Example: `"effects":[{"type":"splash","position":[0,0,0.4],"start":1,"end":1.85,"size":1.1,"count":36,"color":"#59cffa"}]`. Required fields: type, position [x,y,z] in world coordinates, start, end. Types: water, fire, puddle, ripple, splash, rain, steam, dust, sparkle. Optional size .05–20 (default 1), count 1–256 (puddle always one), hex color #RRGGBB. Limit 128 effects and 4096 particles across the timeline. Place a puddle and ripple at floor height. Time splash start to foot contact and set its position manually. Rain falls in a box above its origin. Decorative puddles do not affect footsteps. Check face visibility and floor height. See examples/water-548.json.
