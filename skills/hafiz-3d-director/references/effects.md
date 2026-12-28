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
