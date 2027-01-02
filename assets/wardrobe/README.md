# HAFIZ Studio · Sky dan Rose · R7–R16

## R16 · kain dinamis untuk Sky dan Rose

[Buka Studio Kain](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r16.html) · [Cara kerja, hasil dan batas uji](r16/README.md)

## R15.1 · perpindahan berat badan dan gerak maju

[Buka Studio Gerak R15.1](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r15.html) · [Gerakan, batasan dan pengujian](r15/README.md)

## R14 · kerangka bersama Sky dan Rose

[Buka Studio Gerak](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r14.html) · [Panduan dan pengujian](r14/README.md)

## R13 · lemari pakaian

[Buka lemari R13](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r13.html) · [Katalog, sumber foto, dan uji](r13/README.md)

Pilih satu dari 15 set untuk masing-masing karakter atau unduh katalog 24 detik. Gerakan melepas hoodie tetap tersedia di R12.

## R12 · rambut Sky dan Rose

[Pratinjau R12](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/?revision=12) · [Bandingkan dengan R11](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/?revision=11)

R12 membentuk ulang poni samping dan tengkuk Sky serta lengkungan bob Rose. Warna rambut tetap hitam dengan kilau yang lebih lembut. Tekstur wajah R11 dan animasi hoodie R10 tetap sama. Prototipe ini terpisah dari roster utama. Rambut mengikuti kepala tanpa simulasi. Video cadangan masih R9.

Unduh ZIP R11 dari tautan pembanding dan ekstrak. Setelah npm ci, jalankan dari root repo dengan jalur ke direktori yang berisi models/.

```sh
node assets/wardrobe/r12/test-hair.mjs /path/to/R11
```

## R11 · wajah dan rambut Sky & Rose

[Pratinjau R11](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/?revision=11) · [Bandingkan dengan R10](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/?revision=10)

Prototipe terpisah dari roster bawaan. R11 membuka tampilan dekat wajah. Geser sudut untuk memeriksa rambut, lalu gunakan Unduh ZIP untuk memperoleh proyek dengan dua GLB. Video cadangan masih R9. Tekstur netral 2048 × 2048 memakai posisi UV R7. Poni Sky dan Rose serta ujung bob Rose dibentuk ulang. Materi rambut tetap hitam, dengan kilau lebih lembut. Warna wajah, tangan, kaki dan telinga dihangatkan. Gerak hoodie R10 tetap sama.

Sumber vektor dan PNG berada di r11/. Untuk uji, unduh dan ekstrak ZIP R10, lalu jalankan setelah npm ci dari root repo dengan jalur folder berisi models/.

```sh
node assets/wardrobe/r11/test-portrait.mjs /path/to/R10
```

Uji membandingkan seluruh trek animasi dan memeriksa perubahan poni. Modul khusus untuk struktur GLB Sky dan Rose dari R10. Rambut masih mengikuti kepala tanpa simulasi, dan wajah memakai satu ekspresi netral. Pertahankan arsip terdahulu.

## R10 · prototipe gerak hoodie

[Buka pratinjau](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/). Tekan **Lihat ritsleting** untuk berhenti saat Sky dan Rose menarik ritsleting, lalu geser waktu atau sudut pandang. Tekan **Unduh ZIP R10** untuk membuat proyek 12 detik. Impor ZIP di Render Studio. Video cadangan tetap R9.

Halaman memeriksa SHA-256 paket R9 sebelum membangun salinan GLB baru dengan hoodie-r10.mjs. Arsip R9 dan roster lama tetap utuh. Jangan gunakan fungsi ini untuk GLB lain karena ia mengandalkan urutan titik kain R9. Klip Ganti, LepasHoodie dan PakaiHoodie tetap tersedia pada 24 fps. Pakai memakai penjadwalan terpisah, gestur pergelangan dan arah pandang baru, dengan bentuk kain lama. IK dua ruas mengikuti tarikan ritsleting. Baris titik manset dan lengan mengikuti perubahan posisi pergelangan dan siku.

### Uji setelah npm ci

Ekstrak HAFIZ-Hoodie-R9.zip ke folder r9 yang berisi models/ lalu jalankan dari root repo.

```sh
node assets/wardrobe/test-hoodie-r10.mjs r9
```

Pada sampel 24 fps saat ritsleting bergerak, jarak maksimum pusat tarikan ke permukaan tangan kanan Sky turun dari 42,16 menjadi 4,82 mm dan Rose dari 12,26 menjadi 4,80 mm. Ada 48 sampel R9 dan 57 sampel R10 per karakter karena perubahan tempo. Nilai ini adalah jarak absolut. Uji tidak mendeteksi arah penetrasi atau menjamin kain bebas tembus. Uji berikutnya mencakup WebGL, ekspor MP4 di Studio, gerakan memakai lengan independen sepenuhnya dan integrasi ke R8.

## Arsip R7–R9

[Serah terima lengkap karakter dan aset HAFIZ](../history/README.md). Untuk memulihkan semua versi dari root repository, jalankan `python3 assets/history/restore_all.py --workspace`.

Serah terima 1 Januari 2027. Mulai dari **Hoodie R9** untuk gerakan memakai pakaian. Lanjutkan dari **R8** untuk variasi kaos dan bawahan. Paket ini berdiri sendiri dan tidak mengganti karakter bawaan atau engine lama.

[Pratinjau interaktif R10](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/) · [Video 12 detik](hood/HAFIZ-Hoodie-R9.mp4) · [Panduan aset lama](../handoff/README.md)

![Hoodie Sky dan Rose dari depan dan belakang](hood/preview.jpg)

## Memulai dari main

Baca AGENTS.md, assets/handoff/README.md dan manifest.json di folder tersebut. Jalankan dari root repo dengan Python 3.9+.

```sh
python3 assets/handoff/restore_assets.py --extract --output ./hafiz-local-assets
python3 assets/wardrobe/restore.py
```

Perintah kedua memeriksa SHA-256 dan menghasilkan delapan ZIP di `hafiz-local-assets/wardrobe/`. Pilih ZIP proyek langsung di Render Studio, atau ekstrak untuk memakai models/Sky.glb dan models/Rose.glb. File sumber terpisah. Folder parts menyimpan potongan arsip. Data R8 memakai kembali bagian biner R7 dan diverifikasi per GLB. ZIP R8 dapat berbeda kompresi dan tanggal meskipun isinya identik. Jika ada hasil lama yang berbeda, pilih direktori baru dengan --output.

| Paket | Isi |
|---|---|
| HAFIZ-Wajah-R7.zip | Wajah 2D diturunkan 23 mm, rambut tetap, kaos lengan pendek, chino dan rok selutut. Klip Ganti, LepasKaos, PakaiKaos, LepasBawahan, PakaiBawahan. |
| HAFIZ-Pesisir-R8.zip, HAFIZ-Tim-R8.zip, HAFIZ-Rimba-R8.zip | Tiga tema per karakter. Potongan dasar R7 dengan motif berbeda. Klip gabungan 14 detik. |
| HAFIZ-Hoodie-R9.zip | Hoodie ritsleting, tudung di belakang, saku, tali, manset. Ganti 12 detik, LepasHoodie dan PakaiHoodie masing-masing 6 detik. |
| HAFIZ-Wajah-Sumber-R7.zip, HAFIZ-Sumber-R8.zip, HAFIZ-Hoodie-Sumber-R9.zip | Master Blender R7 dan R9, atlas SVG/PNG R8, skrip dan catatan. |

![Pesisir, Tim dan Rimba](sets/preview.jpg)

## Catatan historis R9

1. Pertahankan wajah 2D, bentuk mata, rambut, warna dan aset yang sudah disetujui. Buka GLB terlebih dahulu. Untuk mengedit gerak, buka HAFIZ-Hoodie-R9.blend di Blender 4.3.2 pada frame 1–289, 24 fps. Frame 145 menahan kain di tangan. Video lokal dirender di Blender pada 12 fps.
2. Uji halaman pratinjau di browser dengan WebGL 2. Coba kedua tombol lepas/pakai, jeda, sudut belakang, slider waktu, dan periksa console. Uji impor ZIP serta ekspor MP4 di Render Studio. Tes DOM lokal belum mencakup WebGL atau ekspor situs.
3. Periksa kontak di ritsleting, bahu dan manset terutama frame 115–137. Hoodie menggunakan IK dan 44 bentuk peralihan, tangan oval tanpa ruas jari. Gerakan pakai membalik gerak lepas. Buat gerak pakai mandiri, perbaiki tembus kain dan tambahkan aksi memakai tudung bila diinginkan. Belum ada simulasi kain bebas.
4. R9 belum menjadi pilihan di lemari R8. Bawahan R9 tetap dipakai. Integrasikan setelah verifikasi interaksi dan uji jalan, lari, duduk serta angin. Pertahankan rok jatuh ke bawah. Cari referensi foto sebelum membuat pakaian baru. Uji sebelum setiap commit ke main.

## Pengujian dan sumber

```sh
npm ci
npm test
npm run test:motion
python3 -m unittest discover -s assets/wardrobe -p test_restore.py
```

Hasil lokal saat serah terima mencakup 177 tes utama, rangkaian gerak, 4 tes katalog lama, pemulihan arsip dan pencocokan seluruh isi delapan ZIP dengan sumber. Klip R9 diuji di Three.js pada 289 sampel gabungan dan 145 sampel per klip pendek per karakter. Hasil ini tidak menjamin semua sudut bebas perpotongan.

Untuk menjalankan skrip arsip, gunakan folder saudara dari clone bernama hafiz-3d-studio. Ekstrak sumber R7 ke face/, proyek R7 ke face/project/, sumber R8 ke sets/, sumber R9 ke hood/ dan proyek R9 ke hood/project/. Salin face/project/project.json ke wind/project/project.json sebagai templat pack.py yang lama. Untuk menguji tanpa Blender, jalankan node verify.mjs dan node uitest.cjs dari hood/. Gunakan direktori kerja terpisah untuk regenerasi karena skrip ekspor menulis ulang file. Halaman index.html di sini memuat bagian ZIP melalui HTTP dan membutuhkan CDN Three.js dan JSZip. Jika pemuatan 3D gagal, halaman menyediakan video lokal.

