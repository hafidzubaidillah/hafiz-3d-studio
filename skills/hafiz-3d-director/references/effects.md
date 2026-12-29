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

For built-in projects add an effects array at project level. In hafiz-story-v1 put effects on scenes in local seconds. Example: `"effects":[{"type":"splash","position":[0,0,0.4],"start":1,"end":1.85,"size":1.1,"count":36,"color":"#59cffa"}]`. Required fields: type, position [x,y,z] in world coordinates, start, end. Types: puddle, ripple, splash, rain, steam, dust, sparkle. Optional size .05–20 (default 1), count 1–256 (puddle always one), hex color #RRGGBB. Limit 128 effects and 4096 particles across the timeline. Place a puddle and ripple at floor height. Time splash start to foot contact and set its position manually. Rain falls in a box above its origin. Effects are deterministic with no automatic collision, tracking or fluid simulation. Check face visibility and floor height. See examples/water-548.json.
