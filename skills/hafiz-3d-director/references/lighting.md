## Character shot lighting

Set sources to {} for sun (morning, noon or sunset) or moon (night). Optional direction [x,y,z] points toward the source in world space with y > 0. skyPower scales it from 0 to 4. lamps accepts up to four stationary point lights with position [x,y,z], power 0–300, range (0,100], optional color "#rrggbb" and optional keys [[shotSeconds,level],...] in strictly increasing time order (1–60 entries, level 0–1). Vector components are limited to ±1000. Model the fixture separately. No ambient, camera fill or studio reflection map. Unlit graphics and luminous materials remain visible. Use WebGL for cast shadows. CPU preview and the mirrored image use simplified lighting.

### Precedence for Studio 5.3.74

1. On character shots an explicit sources object wins over the UI checkbox, look, stage fill and cinematic.lighting. Camera and aperture keys still work. Leave look original. A manual time selection overrides timeOfDay. With automatic time, shot overrides project. Default is night for bedroom and noon elsewhere.
2. Without sources, the direct checkbox supplies the sun or moon and retains the bedroom fixture unless light is off. Set sources.lamps explicitly for custom fixtures. Use skyPower 0 for a closed room. This also suppresses window beams. Define the needed lamps even if a bulb is visible as geometry.
3. Without either switch, legacy presets and automatic environment lighting remain available. Only that route uses camera fill. Active fire participates in direct mode. Rain and fog attenuate daytime sunlight before the water pass.
4. For hafiz-custom-v1 use visual.lights instead. Character effects and sources do not apply there.

Use optional sources.shadowCenter [x,y,z] to place the directional shadow area over the action without changing light direction. Keep the main action within roughly eight units of that fixed point laterally in light space. Use at most one lamp with shadow true per shot. Otherwise the highest nominal power eligible lamp gets shadows. Set shadow false to exclude a lamp. Dimming does not transfer its slot. With no fixtures the first visible fire gets the local shadow. Point shadows have six faces, 512 pixels per face or 256 on coarse pointer devices.

```json
{"sources":{"direction":[-4,6,3],"shadowCenter":[12,0,1],"lamps":[{"position":[13,2,2],"power":8,"range":6,"shadow":true,"color":"#ffca91"}]}}
```

Run python scripts/pack_project.py samples/water water.zip from the Director folder. Compare the three shots and seek back to verify lamp timing.

## custom window lighting and foot contact

For a room with a physical window, add one virtual pane per shot. Example for a back wall facing +Z:

```json
{
  "timeOfDay":"sunset",
  "windowLight":{"position":[1.7,2.2,-2.38],"width":2.6,"height":2.52,"yaw":0},
  "contactFloor":0
}
```

Place the center just inside the glass. Width and height must be 0.1–30 world units, optional yaw in degrees from -360 to 360. Aim the local +Z axis into the room (0 for +Z, 90 for +X, -90 for -X, 180 for -Z). Keep window placement consistent through cuts. Build the real glass, frame and wall as objects. The renderer simulates one rectangular crossed pane, without tracing obstructions between the pane and each surface. Avoid placing opaque cabinets across its path.

Use automatic daylight with morning, noon, sunset or night. Outside direct mode, custom cinematic lighting, special sets, non-original looks and lights-off shots can disable daylight. Use Sinematik for projected light, glass tint, occlusion and visible shafts. Atmosphere auto uses fine dust by day. Choose atmosphere off to remove dust and shafts. Outside direct mode, Ringan retains directional rim, fill and contact shading, without film post-processing. Leave the window unset to preserve the usual set lighting.

Set contactFloor to the global Y coordinate of a flat supporting surface. The shadow under each visible shoe fades as the foot rises. Omit it on uneven terrain, open voids or stairs. For multi-location stories, configure the fields on the relevant local shots. Inspect the face, window and floor from each camera. See examples/light-551.json.

## Preset warna opsional

Untuk tampilan alternatif pada hafiz-story-v1, proyek version 1 dan hafiz-custom-v1, tersedia opsi "look" di tingkat teratas project.json. Pada dua format dengan shots, setiap shot juga boleh memiliki "look" sendiri. Shot mengalahkan pilihan proyek. Studio mengikuti pengaturan proyek dan shot secara otomatis; tidak ada pemilihan preset manual.

- "candle" untuk adegan dengan sumber cahaya jingga dekat wajah, bayangan ungu kecokelatan dan kedipan halus. Letakkan mesh kecil berbentuk sphere ber-ID "candle_flame" pada sumbu lilin. Mesh akan berpijar dan lampu mengikutinya jika lightOrigin tidak ditentukan. Gunakan hanya satu mesh aktif dengan nama tersebut.
- "moon" untuk malam biru keabu-abuan dan cahaya tepi dingin.
- "daylight" untuk siang dengan saturasi rendah dan bayangan lembut.
- "original" untuk memakai lampu asli proyek. Proyek lama tanpa look tetap memakai pencahayaan aslinya.

Contoh pengaturan dalam shot atau proyek
```json
{"look":"candle","lightOrigin":[-0.315,1.54,1.22]}
```

lightOrigin opsional, koordinat dunia [x,y,z] sumber cahaya lokal untuk candle atau moon. Jika tidak ada titik atau api, posisi bawaan [-0.8,1.45,1.15]. Sesuaikan dengan lokasi karakter. Tanpa sources atau mode langsung, preset menggantikan lampu, warna latar dan environment map selama frame itu dirender. Untuk mempertahankan keyframe lampu buatan sendiri gunakan original. Bloom dan AO proyek GLB tetap berlaku. Teks dialog ditampilkan setelah koreksi warna. Pengaturan proyek berlaku otomatis pada pratinjau dan ekspor. Untuk proyek custom dengan pencahayaan dinamis, gunakan visual.lights dan keyframe, tanpa preset yang menggantikan lampu tersebut.

## Optional visual controls

## Cahaya lingkungan

Contoh terkait di examples/light-556.json. Gunakan Render Studio untuk meninjau hasilnya.

## Pengaturan ZIP

Tambahkan "timeOfDay": "morning" pada tingkat utama project.json atau satu elemen shots. Gunakan morning, noon, sunset atau night. Nilai adegan mengalahkan nilai proyek. Contoh satu shot untuk proyek yang telah mendefinisikan lokasi kelas.

```json
{
  "start": 0, "end": 3, "environment": "custom", "location": "kelas",
  "timeOfDay": "sunset", "motion": "idle", "camera": "wide",
  "eye": [0, 2.12, 5.85], "target": [0, 1.42, 0]
}
```

Pilihan waktu manual berlaku untuk semua adegan biasa selama pengaturan itu dipilih. Pilihan tersebut tidak menulis ulang ZIP. Di luar mode langsung, pengaturan cinematic.lighting, look khusus, lampu mati dan panggung tari khusus mempertahankan pencahayaan bawaan. Tanpa timeOfDay, Otomatis memilih siang untuk adegan biasa dan mempertahankan suasana kamar tidur bawaan. GLB mandiri memakai renderer terpisah.

## Performa dan batas efek

Mode Ringan menerapkan warna dan arah cahaya. Mode Sinematik juga menghaluskan bayangan dan memproyeksikan pola cahaya dari jendela bawaan kelas, dapur dan kantin jika Lingkungan hidup aktif. Proyeksi menggunakan kedalaman titik yang terlihat di layar. Cahaya pengisi hanya berlaku di luar mode sources. Keduanya merupakan pendekatan waktu nyata dan tidak menghitung seluruh jalur pantulan atau penghalang. Jendela buatan pengguna di ZIP belum dikenali otomatis.
