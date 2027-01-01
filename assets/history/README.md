# HAFIZ Studio · Serah terima lengkap untuk AI berikutnya

Gunakan branch **main**. Seluruh bahan pemulihan berada di repository. Tidak memerlukan akses ke percakapan, tautan penyimpanan pribadi, Git LFS, atau unggahan dari pemilik. Ambil seluruh repo, termasuk semua bagian biner di bawah assets. Membaca README lewat pencarian kode saja tidak mengunduh model.

## Mulai

Baca [AGENTS.md](../../AGENTS.md), [panduan aset lama](../handoff/README.md), [manifest awal](../handoff/manifest.json) dan [catatan R7–R9](../wardrobe/README.md). Dari root clone baru jalankan perintah ini. Siapkan sekitar 4 GB ruang kosong di luar clone. Gunakan Python 3.9+ dengan lzma dan zlib.

```sh
python3 assets/history/restore_all.py --workspace
```

Perintah ini juga menjalankan kedua pemulih lama. Jangan menimpa folder kerja lama. Pakai --output dengan direktori baru bila perlu. Folder default di bawah `hafiz-local-assets/full/` diabaikan Git.

| Folder | Isi dan kegunaan |
|---|---|
| legacy/ | Tujuh paket awal dan ekstraksinya, termasuk model dasar oval, rambut, Laguna, Satria, gaun dan proyek Blender R5. |
| wardrobe/ | Delapan ZIP R7–R9 yang bisa dipulihkan terpisah dengan ../wardrobe/restore.py. |
| history/ | 96 berkas hasil kerja. Termasuk 30 ZIP, 6 HTML mandiri, 6 MP4, 51 gambar dan 3 berkas Blender langsung. Sumber Blender lain ada di dalam ZIP. |
| work/ | Proyek siap edit. Ada salinan skrip, material, sumber, GLB dan project.json. Jalur ke repo disesuaikan saat ekstraksi. Arsip asli tetap utuh. |

Mulai tanpa Blender dengan membuka `history/HAFIZ-Hoodie-R9.html` atau memasukkan `history/HAFIZ-Hoodie-R9.zip` ke Render Studio. Untuk mengganti kombinasi kaos dan bawahan buka `history/HAFIZ-Lemari-R8.html`. HTML mandiri berisi model dan Three.js. WebGL 2 diperlukan untuk mode 3D. Jangan memilih ZIP bertuliskan Sumber sebagai proyek render.

## Peta pekerjaan

| Dalam work/ | Versi dan fungsi |
|---|---|
| base, eyes | Karakter V3 dengan wajah 2D, ekspresi SVG, revisi bentuk mata R2. |
| hair, r4 | Rambut R3, lalu tujuh gaya R4 di Pria dan Wanita. |
| tee, tee2, wear | Kaos R1/R2, kerah, sambungan bahu, lipatan, chino dan rok selutut. |
| soft, wind | Material kain lemas R2, pengaruh angin R3. |
| move | Gerak R4 saat berjalan, berlari, duduk dan transisi. |
| cloth, dress | Pilihan pakaian R5, interaksi tangan R6. |
| face | Wajah 2D diturunkan 23 mm pada R7. Gunakan sebagai basis wajah yang dipertahankan. |
| sets | Koleksi R8 Pesisir, Tim, Rimba. Tiga tema per karakter, 18 kombinasi di pratinjau. |
| hood | Hoodie R9 untuk Sky dan Rose. Gunakan project/models/Sky.glb dan Rose.glb atau HAFIZ-Hoodie-R9.blend. |

**Prioritas berikutnya** adalah memastikan WebGL 2 aktif dan menguji interaksi, impor ZIP serta ekspor video situs. Pada pemeriksaan sebelumnya GitHub Pages menampilkan video cadangan karena browser gagal membuat konteks WebGL. Uji kontak tangan di manset dan ritsleting, buat gerakan memakai hoodie yang independen dari gerak lepas, kemudian integrasikan hoodie R9 ke lemari R8. Uji lagi jalan, lari, duduk dan angin setelah integrasi. Saat ini R9 berdiri sendiri, tudung tetap di belakang dan animasi pakai membalik gerak lepas. Gerak pakaian memakai bentuk peralihan dan belum bebas dari risiko kain menembus tubuh.

Pertahankan wajah 2D, rambut, pakaian dan aset yang sudah disetujui. Cari referensi foto saat membuat aset baru. Gunakan Blender atau GLB yang tersedia dan pertahankan kompatibilitas engine lama. Hasil audit lama di history adalah bukti historis, bukan pengujian versi terkini. Lihat juga [peta kerja dua AI](../../docs/development-roadmap.md).

## Verifikasi

```sh
npm ci
npm test
npm run test:motion
python3 assets/handoff/catalog_assets.py --assets hafiz-local-assets/full/legacy --check assets/handoff/catalog.json
(cd hafiz-local-assets/full/work/hood && node verify.mjs && node uitest.cjs)
(cd hafiz-local-assets/full/work/sets && node check.mjs)
```

[Inventaris SHA-256](inventory.json) memuat 96 keluaran, lokasi sumber dan hash bagian arsip. Pemulihan penuh memeriksa hash, anggota ZIP dan data model. Tambahkan --strict saat pemulihan untuk mewajibkan hasil identik hingga byte terkompresi. Perbedaan versi zlib dapat menghasilkan ZIP atau HTML dengan kompresi berbeda. Pemulih memberi peringatan jika ada perbedaan. Verifikasi asli dilakukan dengan zlib 1.4. Gunakan folder kosong setiap kali menguji.

Folder history/draft menyimpan salinan kerja alternatif kaos R2, termasuk Blender dan ZIP, serta paket Lemari R5 sebelum Ganti R5. Untuk melanjutkan gunakan versi utama di history dan work. Skrip pengembangan historis dikemas di scripts.zip. Beberapa skrip eksperimen lama bergantung pada berkas perantara lokal. Gunakan hasil final yang dipulihkan untuk melanjutkan, tanpa menjalankan ulang seluruh proses pembuatan.

Folder parts berisi arsip media dan blok XZ. Berkas yang sama dipakai ulang dari model R7 dan master R7/R9. Jangan mengubah bagian arsip satu per satu. Tambahkan revisi baru secara terpisah. Hasil render sementara, cache, cadangan .blend1 dan duplikat proses tidak termasuk dalam inventaris hasil yang diserahkan.
