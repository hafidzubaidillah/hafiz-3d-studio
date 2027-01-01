# R14 · Kerangka bersama Sky dan Rose

[Buka Studio Gerak](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r14.html) · [Video dari Blender](demo.mp4)

Pilih gerakan, aktifkan **Tampilkan kerangka**, jeda dan geser waktu. Set pakaian bisa berbeda untuk tiap karakter. Tanpa WebGL 2, hanya kerangka yang tampil. ZIP berisi dua GLB dengan enam klip dan project.json untuk pemutar hafiz-custom-v1. Klip pilihan aktif untuk kedua karakter.

## Membuat ulang dari main

Jalankan dari akar repositori dengan Node, Python 3 dan direktori keluaran baru.

```sh
npm ci
python3 assets/wardrobe/restore.py --output hafiz-local-assets/r14-base
python3 -m zipfile -e hafiz-local-assets/r14-base/HAFIZ-Hoodie-R9.zip hafiz-local-assets/r9
node assets/wardrobe/r14/test.mjs hafiz-local-assets/r9
node assets/wardrobe/r14/build.mjs hafiz-local-assets/r9 hafiz-local-assets/r14-project Sekolah Sapa
python3 skills/hafiz-3d-director/scripts/pack_project.py hafiz-local-assets/r14-project hafiz-local-assets/HAFIZ-Rig-R14.zip
```

Opsional untuk menyunting tulang di Blender 4.3.2 tanpa kamera atau lampu tambahan

```sh
blender -b --factory-startup --python-exit-code 1 -P assets/wardrobe/r14/blender.py -- hafiz-local-assets/r14-project hafiz-local-assets/R14.blend
```

## Menambah gerakan

- source.mjs menerapkan R10, R11, R12 dan R13.2 pada salinan aset R9. Pertahankan nama dan urutan 20 simpul termasuk Root di motion.mjs untuk berbagi klip.
- Tambahkan durasi ke clips dan pose ke controller().sample(clip,time) dalam detik. Gunakan solve untuk sasaran tangan atau kaki dan arah tekuk siku atau lutut. Tambahkan label ke view.mjs. Rig menyimpan hasil sebagai keyframe 30 Hz. Blender menerima action dan trek NLA, tanpa kontrol IK interaktif.
- Netral, Napas, Sapa, Raih, Langkah (di tempat) dan Tekuk (lutut sedikit ditekuk) tersedia. Bagian tubuh mengikuti tulang asal. Pakaian diberi bobot sendi. Wajah 2D dan rambut tetap mengikuti kepala.
- Uji 15 set × 2 karakter memeriksa geometri asli, pose netral, transfer gerakan dan tumpuan. Set Hujan tetap dalam peninjauan visual. Bandingkan juga dari samping dan belakang sebelum menyetujui gerakan baru.
- Satu set per GLB. Pergantian pakaian lama tetap di jalur aslinya. Belum ada simulasi tabrakan kain. Ujung rok dapat terangkat saat lutut naik. Belum ada jari individual, lari atau duduk penuh di klip R14.
