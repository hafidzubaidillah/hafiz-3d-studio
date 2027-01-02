# Sky dan Rose · R15.1

[Buka Studio Gerak](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r15.html) · [Render Blender](demo.mp4) · [Kerangka R14](../r14/README.md)

Pilih **Rangkaian** untuk melihat kedua karakter berjalan, mempercepat langkah, berlari, melambat, berhenti, duduk, dan bangkit. Kamera mengikuti masing-masing karakter. Penanda di bawah penggeser waktu membawa pemutar ke fase pilihan dalam keadaan jeda. Jika WebGL 2 tidak tersedia, Rangkaian dengan kedua karakter berseragam Sekolah dapat diputar sebagai video Blender. Centang **Tampilkan kerangka** untuk mengubah sudut pandang. Untuk klip atau set lain, perangkat tanpa WebGL menampilkan kerangka. Tombol ±1 frame memajukan waktu 1/24 detik pada video dan 1/60 detik pada pratinjau interaktif.

## Perubahan R15.1

- Waktu ayunan dan tinggi kaki saat berlari diperhalus. Perubahan sudut maksimum per 1/60 detik di enam klip R15 turun dari 10,12° ke 7,86°.
- Tangan bergerak mendekati pangkuan, dada bergerak ringan saat jeda duduk, dan pinggul maju saat bangkit.
- blend.mjs mengambil pose yang sedang terlihat, termasuk lipatan, arah telapak dan dudukan. IK menjaga pergelangan kaki ketika sudut pinggul dan lutut dibaurkan. Pergantian menu memerlukan 0,46 detik atau 0,88 detik dari posisi rendah atau menuju klip Berdiri pada kecepatan normal. Tombol penanda tetap melompat langsung ke waktu yang diminta.
- Pembauran antarklip bersifat interaktif. ZIP menyimpan 12 klip termasuk Rangkaian lengkap. Pilihan terakhir di menu menentukan klip aktif saat membuka ZIP.

## Klip

| Nama | Gerakan |
| --- | --- |
| Jalan | Mulai dari diam, bergantian menumpu, lalu berhenti setelah 1,52 m |
| Lari | Akselerasi, fase kedua kaki melayang dan pengereman sepanjang 2,16 m |
| Duduk | Dari berdiri ke duduk dalam 2 detik |
| Berdiri | Dari pose akhir Duduk ke posisi tegak dalam 2 detik |
| Kursi | Duduk, jeda satu detik, lalu bangkit |
| Rangkaian | Urutan lengkap selama 11,77 detik, menempuh 2,847 m |

Keenam klip R14 tetap tersedia. Gunakan Langkah bila ingin berjalan di tempat. Gerakan baru memiliki perpindahan Root pada sumbu +Z. Jangan tambahkan gerak maju kedua pada model. Transisi disusun dalam klip. Pemutar membaurkan pose saat ini dengan awal klip pilihan. Klip dengan perpindahan tidak dirancang untuk mengulang dari posisi akhir.

## Cara kerja

- motion.mjs menyusun waktu tumpuan dan lintasan kaki. Interpolasi Hermite menyambung kecepatan maju. Gerak pinggul lateral mengikuti sisi penopang, sementara bahu dan lengan mengimbangi langkah. IK dua ruas R14 menjaga sasaran pergelangan kaki. Simulasi ini kinematik.
- Duduk dimulai dengan condong ke depan sebelum pinggul turun dan mundur. Saat bangkit, tubuh lebih dulu condong ke depan. Kedua telapak tetap di tempat. Dudukan acuan SeatGuide setinggi 21,8 cm muncul setelah lintasan bebas. Posisi ini khusus untuk proporsi Sky dan Rose.
- drape.mjs menambahkan koreksi SeatedFold pada bawahan sebelum pembobotan tulang. Bentuk asal saat berdiri dipertahankan. Belum ada simulasi tabrakan kain. Periksa pose ekstrem dan pakaian baru dari samping.
- rig.mjs menggunakan GLB R14 dan menambahkan klip baru pada 60 Hz. Blender memerlukan action yang sesuai pada armature, shape key serta dudukan. File ZIP memakai hafiz-custom-v1 dengan kamera tetap. Video demonstrasi memakai kamera bergerak dan dudukan acuan yang sama.

## Reproduksi

Dari akar repositori dengan Node 22 dan Python 3, gunakan folder keluaran baru.

```sh
npm ci
python3 assets/wardrobe/restore.py --output hafiz-local-assets/r15-base
python3 -m zipfile -e hafiz-local-assets/r15-base/HAFIZ-Hoodie-R9.zip hafiz-local-assets/r9
node assets/wardrobe/r15/test.mjs hafiz-local-assets/r9
node assets/wardrobe/r15/build.mjs hafiz-local-assets/r9 hafiz-local-assets/r15-project Sekolah Rangkaian
node assets/wardrobe/r15/transitions.mjs hafiz-local-assets/r15-project
node assets/wardrobe/r15/blend-test.mjs hafiz-local-assets/r15-project
python3 skills/hafiz-3d-director/scripts/pack_project.py hafiz-local-assets/r15-project hafiz-local-assets/HAFIZ-Gerak-R15.1.zip
npm test
npm run test:motion
```

Opsional untuk menyunting rig di Blender 4.3.2 dengan adegan bersih tanpa lampu atau kamera

```sh
blender -b --factory-startup --python-exit-code 1 -P assets/wardrobe/r15/blender.py -- hafiz-local-assets/r15-project hafiz-local-assets/R15.blend
```

## Cakupan pengujian

test.mjs memeriksa 15 set × 2 karakter, 20 tulang, geometri asli, kesamaan kanal gerak, gerak dudukan dan tumpuan pada keyframe. transitions.mjs menguji kedua GLB paket sekolah pada 120 sampel per detik, termasuk sela keyframe. Selisih terbesar pergelangan kaki dari target tumpuan 0,201 mm pada 9.458 pengukuran. Angka ini tidak mengukur setiap titik sol sepatu. Pemeriksaan visual Blender menggunakan set Sekolah. Status visual set Hujan mengikuti R13.2.

blend-test.mjs memeriksa 264 perpindahan terarah pada dua model Sekolah, termasuk pergantian yang disela. Pengujian mencakup kesinambungan pose awal, kesamaan pose akhir dengan klip tujuan, nilai hingga, dan tumpuan dari Kursi ke Netral.
