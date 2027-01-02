# HAFIZ Studio R16 · kain dinamis

## R16.5 · dialog dan lirikan

[Buka mode dialog](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html?dialog=1). Mode ini memakai gerakan Bernapas selama empat detik. Ekspresi Senyum menambahkan lirikan ke arah lawan bicara dan alis terangkat. Sakelar lirikan tidak mengubah pengaturan kedipan.

1. Pilih gerakan, ekspresi dan satu pembicara. Masukkan MP3 atau WAV berisi suara bersih.
2. Pilih awal rekaman dalam detik, lalu tekan **Pakai suara**. Studio memakai durasi klip, memotong audio panjang atau menambahkan hening di akhir audio pendek. Gunakan **Lepas suara** sebelum mengganti pembicara atau gerakan.
3. Putar, geser waktu, atau unduh ZIP. Gerakan Bernapas dengan suara diekspor memakai kamera dekat. Hanya potongan yang dipilih disimpan sebagai audio/narration.wav mono 24 kHz. Pemrosesan berlangsung di perangkat.

Bukaan mulut menggunakan empat tingkat volume setiap 50 milidetik. Musik dan derau dapat memicu gerakan. Tidak ada pengenalan fonem atau pemisahan pembicara. Animasi mulut hanya terpasang pada klip terpilih. Semua pose memakai kanal STEP glTF. Untuk memeriksa ZIP dialog yang telah diekstrak, jalankan `node assets/wardrobe/r16/dialogue-test.mjs DIREKTORI`.

## R16.4 · kedipan dan peralihan ekspresi

[Buka pratinjau](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html?ekspresi=1). Gunakan **Kedip Sky** dan **Kedip Rose** untuk mengatur masing-masing tokoh. Centang keduanya saat menjalankan uji demo di bawah. Matikan untuk mempertahankan ekspresi statis atau pergantian langsung R16.3.

Senyum, Ceria, Puas, Bingung, Kaget, Marah, Kesal, Sedih dan Terharu memakai kedipan otomatis. Pose mata tertutup, kedip satu mata dan efek grafis dipertahankan. Jadwal mengikuti waktu klip. Kedipan pertama Sky dimulai pada detik 1,13 dan Rose pada 1,88 jika waktu tersisa cukup untuk membuka mata kembali. Satu kedipan berlangsung 190 milidetik.

Demo memakai enam emosi yang sama dengan R16.3. Klip mulai 2,4 detik memakai pose peralihan saat kelopak turun dan terbuka. Klip singkat memakai pergantian langsung. Setiap pose ditampilkan melalui kanal STEP standar GLB. Posisi wajah dapat ditinjau ulang dengan penggeser waktu. Tidak ada interpolasi bentuk mulut atau sinkronisasi suara. Aktifkan WebGL 2 untuk melihat wajah di Studio.

## R16.3 · ekspresi Sky dan Rose

[Buka demo ekspresi](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html?ekspresi=1). Pilih satu dari 21 ekspresi untuk setiap karakter atau gunakan Demo 6 emosi. Demo membagi durasi klip menjadi tujuh bagian yang sama dari senyum, bingung, kaget, marah, sedih, tertawa hingga kembali tersenyum. Gunakan penggeser waktu untuk membandingkan pose.

Pilihan disimpan di GLB saat ZIP diunduh. Wajah tetap memakai tekstur R11 untuk senyum. Mode demo memakai pergantian langsung (STEP) dengan satu permukaan kepala untuk kontak kain. Tidak ada sinkronisasi audio. Pratinjau wajah memerlukan WebGL 2. Variasi emosi mengacu pada [contoh お紡つむ di foriio](https://www.foriio.com/otsumugitsumu/wk_AeB2sRMMVFzU5tMDRmC00L03YRtgJ3Q78I2cLtwaDTUSYZrxXA). Semua bentuk tambahan digambar melalui kode, tanpa menyertakan ilustrasi referensi.

Uji demo setelah memilih Demo 6 emosi pada kedua tokoh dan mengekstrak ZIP dengan perintah `node assets/wardrobe/r16/expression-test.mjs models/Sky.glb models/Rose.glb` dari root repo.

## R16.2 · rok sekolah panjang

[Buka seragam Rose dengan hijab Gading](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html?sekolah=1). Rok abu-abu berlipit mencapai mata kaki dan melipat di atas lutut saat duduk. Pilihan hijab dapat diganti atau dilepas sebelum mengunduh ZIP.

## R16.1 · hijab Rose

[Buka gamis dan hijab Mawar](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html?hijab=1). Pilih **Hijab Rose** untuk mengganti warna atau mengembalikan rambut. Pilihan diterapkan juga saat mengunduh ZIP. Tanpa parameter hijab, halaman tetap dibuka dengan model asli.

Satu bergo dengan pilihan Mawar, Sage, Gading, Nila dan Hitam. Referensi [bergo oval tampak depan, samping dan belakang](https://down-id.img.susercontent.com/file/id-11134207-7r98p-lxcp39dys2yle1) dan [jatuh kain di dada](https://shopee.co.id/Peef-Hijab-Hijab-Bargo-Hamidah-Instant-Menutupi-Dada-i.1161344819.27259389652). Model prosedural orisinal tanpa salinan tekstur foto. Bagian kepala mengikuti tulang Head. Panel bawah mengikuti Head dan Chest dengan simulasi tambahan di R16. Rambut dan telinga disembunyikan di salinan GLB. Tanpa WebGL, proyeksi kain hanya menggambar panel simulasi. Tidak ada animasi melepas hijab. Kontak dengan lengan dan tudung saat bergerak cepat masih perlu tinjauan visual.

Contoh dari root repo setelah menyiapkan direktori R9 seperti di bawah. Uji menggunakan folder hasil ekstraksi ZIP lemari R13.2 yang berisi models/.

```sh
node assets/wardrobe/r16/build.mjs "$D/r9" "$D/mawar" Ibadah Rangkaian Mawar
node assets/wardrobe/r16/hijab-test.mjs /path/to/R13.2
```

[Buka Studio Kain](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html) · [Video Blender](demo.mp4) · [Hasil per set](audit.csv)

Pilih set Sky dan Rose secara terpisah. Gunakan penanda gerakan dan kendali angin samping. Perangkat tanpa WebGL 2 menampilkan proyeksi kain 2D. Video lama dengan rok pendek hanya tersedia sebagai arsip lewat ?arsip=1. Untuk melihat rok dari samping, putar tampilan lalu pilih Duduk dan Bangkit.

## Apa yang dihitung

- Pada setiap langkah, cloth.mjs mengambil posisi panduan dari kerangka dan lipatan R15.1. Semua titik panel pakaian memperoleh massa, gravitasi, redaman, gaya angin, inersia dan batas jarak dari panduan. Jahitan, tepi, diagonal dan kelenturan antarsegi dihitung dengan metode position-based dynamics. Daerah longgar seperti ujung rok bebas bergerak lebih jauh. Sepatu tetap mengikuti tulang kaki.
- fabric.mjs menautkan salinan titik pada sambungan UV dan memisahkan titik kain yang mendekat dengan indeks spasial. Lapisan yang sudah berdekatan sejak pose awal dikecualikan agar jahitan tidak terlepas. Kontak antarkain masih berupa pendekatan titik, bukan pemeriksaan kontinu semua pasangan sisi dan segitiga.
- contact.mjs membentuk selubung cembung tiap bagian tubuh dari titik mesh asli, lalu menggerakkan bidang batas bersama tulang. Pemeriksaan akhir mencari bidang pemisah bersama untuk ketiga sudut setiap segitiga. guard.mjs membagi segitiga yang belum terpisah dan mempertahankan bagian luarnya beserta UV. Koreksi ini dapat mengurangi permukaan kain pada daerah yang sangat terjepit. Mesh tubuh tetap tampil. Dudukan dan lantai memiliki batas sederhana. Rambut, aksesori rambut dan sepatu tidak termasuk selubung tubuh.
- Simulasi mengikuti waktu pemutar. Lompatan waktu mundur atau lebih dari 120 ms mengatur ulang kecepatan. Posisi setelah melompat dapat berbeda dari pemutaran kontinu. Beban CPU meningkat terutama saat memakai hoodie dan jas hujan. Untuk frame yang konsisten, buat cache pada 24 fps.

## Format dan kompatibilitas

ZIP memakai hafiz-custom-v1. Render Studio mengaktifkan pemrosesan hanya untuk clothVersion 16 dan menggunakan clothWind dari −1 sampai 1. Model dasar dan 12 klip GLB tetap identik dengan R15.1. Pemutar GLB biasa atau engine lama hanya menampilkan animasi dasarnya. Pemutar baru menghitung fisika saat diputar. Buka ZIP di Render Studio versi repositori ini untuk memakai simulator.

## Reproduksi

Jalankan dari akar main dengan Node 22, Python 3 dan direktori keluaran baru.

```sh
npm ci
D=hafiz-local-assets/r16
R=assets/wardrobe/r16
python3 assets/wardrobe/restore.py --output "$D/base"
python3 -m zipfile -e "$D/base/HAFIZ-Hoodie-R9.zip" "$D/r9"
node "$R/build.mjs" "$D/r9" "$D/pack" Sekolah Rangkaian
python3 skills/hafiz-3d-director/scripts/pack_project.py "$D/pack" "$D/HAFIZ-Kain-R16.zip"
node "$R/audit.mjs" "$D/r9"
node "$R/wind-test.mjs" "$D/pack"
node --import ./tools/dom-stub.mjs --loader "./$R/cdn-loader.mjs" "$R/runtime-test.mjs" "$D/HAFIZ-Kain-R16.zip"
npm test
npm run test:motion
```

Ganti Sekolah dengan Raglan, Santai, Kemeja, Batik, Jas, Ibadah, Lebaran, Varsity, Hujan, Tim, Dapur, Patroli, Hoodie atau Tidur. Untuk dua set berbeda, gunakan pemilih di halaman R16. Status persetujuan visual tetap mengikuti R13.2.

## Blender 4.3.2

Opsional untuk menyimpan hasil simulasi Rangkaian sebagai adegan mandiri. Cache berisi posisi, indeks, UV dan jumlah segitiga per bahan. File Blender berukuran besar karena setiap frame dapat memiliki jumlah segitiga berbeda. Setiap frame memiliki dua mesh aktif dengan visibilitas yang dianimasikan. Setelah mengubah gerakan atau pakaian buat ulang cache. Tidak perlu mengaktifkan skrip untuk memainkan hasil bake.

```sh
node "$R/bake.mjs" "$D/pack" "$D/cache"
blender -b --factory-startup --python-exit-code 1 -P assets/wardrobe/r15/blender.py -- "$D/pack" "$D/clean.blend"
blender -b "$D/clean.blend" --python-exit-code 1 -P "$R/render.py" -- "$D/cache" "$D" --bake
blender -b "$D/HAFIZ-Kain-R16.blend" --python-exit-code 1 -P "$R/verify-blend.py" -- --all
```

Untuk PNG, ganti dua argumen terakhir pada perintah render.py dengan "$D/frames" setelah "$D/cache". Pembuatan ulang dari clean.blend memakai kamera dan pencahayaan sederhana. Video contoh dan bake yang dibagikan memakai panggung R15.1.

## Hasil pengujian

- 30 kombinasi × 14 sampel Rangkaian. Setelah koreksi, 0 dari 12.973.074 pengujian segitiga keluaran gagal terhadap selubung tubuh. Kolom koreksi di audit.csv menghitung segitiga masukan yang perlu diperiksa dan dipartisi, termasuk yang hanya dekat selubung.
- Set Sekolah pada 283 frame × 2 karakter. Sebanyak 171.000 segitiga masukan memerlukan pemeriksaan tambahan. Tidak ada kegagalan pemisahan pada 14.937.196 segitiga keluaran. Blender memeriksa perpotongan langsung terhadap mesh tubuh dengan BVH.
- Uji angin dua arah pada empat fase, pemulihan pose, format ZIP, pemuatan engine R16 dan R15.1 tanpa layar. Angka uji hanya berlaku untuk frame dan model yang diuji. Tidak ada jaminan untuk posisi baru, waktu antarframe atau semua kombinasi angin.
