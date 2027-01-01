# HAFIZ Studio — serah terima produksi aset (31 Desember 2026)

[Serah terima lengkap karakter dan aset HAFIZ](../history/README.md). Untuk memulihkan semua versi dari root repository, jalankan `python3 assets/history/restore_all.py --workspace`.

Untuk karakter Sky dan Rose versi R7–R9, lanjutkan ke [panduan pakaian dan pemulihan](../wardrobe/README.md).
Repo utama: `hafidzubaidillah/hafiz-3d-studio`, cabang `main`.
Baseline engine R5 adalah commit `221ebf0d17111f73b1aa8f8d28618ab70af9cf0b`.
Paket ini menambah inventaris model dan panduan untuk AI berikutnya; engine lama dipertahankan.

## Ambil aset

Clone repo (atau unduh ZIP GitHub), lalu jalankan dari root repo:

```sh
python3 assets/handoff/restore_assets.py --extract --output ./hafiz-local-assets
```

Script memakai pustaka standar Python saja. Ia menyatukan potongan biner, memverifikasi SHA-256 setiap potongan dan file akhir, serta mengekstrak ZIP ke folder sesuai nama paket. Untuk melihat daftar tanpa mengekstrak, gunakan `--list`. Jangan unggah semua ZIP paket induk ke renderer; gunakan ZIP proyek uji yang ada di dalam paket.

## Inventaris / status

| Aset | Paket | Status |
|---|---|---|
| V3 laki-laki dan perempuan, 18 bagian, tangan oval | HAFIZ-Oval-Test.zip | Model dasar yang dipilih; Wave sudah tersedia |
| Laguna sepeda keranjang | Laguna-01-Master.zip | Disimpan; jangan ulangi kecuali ada revisi |
| Bob, High Pony, Twin Buns, Long Waves | HAFIZ-Hair-Female.zip | 4 model tersimpan, BLEND & GLB |
| Side Sweep, Wild Crop, Curtain Wave | HAFIZ-Hair-Male.zip | 3 model tersimpan, BLEND & GLB |
| Dress R3 | Dress-R3-Melambai.glb | Prototipe dengan klip Wave; belum ada deformasi kain dinamis |
| Satria FU 150 karburator | HAFIZ-Satria-Assets.zip | V1 menunggu persetujuan visual; jangan tandai selesai |
| Kendaraan dan lingkungan R5 | Blender-R5-Project.zip | Eksperimen sumber Blender, tidak menggantikan aset R4/R5 runtime |

Model tubuh dan rambut disimpan terpisah. Model persetujuan lama tidak perlu dimodel ulang. Bila status persetujuan per model tidak jelas, jangan menandainya sebagai persetujuan eksplisit. Jangan hapus prototipe lama saat membuat revisi; gunakan versi baru.

## Daftar pekerjaan tersisa (aset terpilih)

- Kendaraan lain: Honda Scoopy, Kawasaki Ninja ZX-25R, Toyota Avanza, Toyota GR Supra, Suzuki Carry Pickup. Satria FU V1 masih membutuhkan review; R15 dan Supra X125 sudah diganti. Sepeda Laguna telah tersedia.
- Rambut laki-laki tambahan (target enam total): French Crop, Two Block, Short Spiky. Ketiga gaya adalah usulan yang belum diproduksi.
- Satu hijab universal yang menutup rambut/leher/dada, warna fleksibel, mengikuti kepala dan badan; sembunyikan rambut saat hijab dipakai.
- Wajah chibi modular perempuan/laki-laki. Referensi utama yang dipilih: https://www.foriio.com/works/1916210. Mata prioritas: iris gradasi, highlight, bulu mata jelas, wajah sederhana. Buat desain sendiri berdasarkan ciri visual. Pertahankan model kepala yang ada.
- 20 preset ekspresi: netral, senang, sangat gembira, tertawa, sedih, menangis, marah, sangat marah, terkejut, panik, bingung, pusing, malu, kesal, bosan, mengantuk, jahil, kagum, percaya diri, tidak percaya. Mendukung ekspresi chibi komedi (mata spiral/bintang/kosong), kedipan, gaze, lip sync, dan transisi halus. Sistem wajah belum diimplementasikan.
- Pakaian kandidat: kaos pendek/panjang, kemeja, celana panjang/pendek, rok, seragam sekolah, batik, jas, koko, gamis, sarung, hoodie, jaket, jas hujan, olahraga, celemek, seragam polisi. Daftar dapat direvisi.
- Aksesori kandidat: helm full/half face, kacamata, jam tangan, ransel, tas selempang, topi, peci, sepatu kasual/sekolah, sandal, masker, headphone, spion, box, keranjang, dudukan HP, pelat, lampu tambahan, rak, windshield. Sistem pasang/lepas dengan titik pegangan dan animasi belum lengkap.

## Standar produksi yang harus dipertahankan

1. Cari foto/referensi internet untuk setiap aset tampak; simpan sumber aktual. Kualitas minimum kendaraan R4 dan lingkungan R5. Prioritaskan siluet, ukuran, detail eksterior/interior, pencahayaan PBR, refleksi jalan basah yang mengikuti gerak kamera dan lingkungan, pohon dan gedung realistis.
2. Buat model detail di Blender jika tersedia, ekspor GLB dengan material/tekstur tertanam; gunakan LOD seperlunya. Simpan BLEND, GLB, metadata, referensi, pratinjau dan informasi lisensi bila tersedia. Jangan mengklaim lisensi yang belum diperiksa.
3. Bila pengguna memberi aset kendaraan, pertahankan desain; pisahkan roda, kemudi, pintu, lampu dll. Sesuaikan pose/ergonomi karakter dengan titik jok, genggaman dan pijakan; jangan ubah bentuk kendaraan untuk mengejar pose. Sedikit persinggungan tersembunyi dapat diterima setelah review pengguna.
4. Pakaian harus pas secara alami, rekonstruksi potongan jika perlu. Periksa terutama bahu, bukaan lengan, pinggang dan sambungan saat animasi. Pertahankan bentuk tubuh karakter dan tangan oval. Jangan memaksa kain membengkak atau lancip.
5. Aset rambut/hijab dan aksesori harus bisa diganti secara modular. Uji setiap model dari depan, samping, belakang, close-up, serta pose gerak. Gerakan kepala, tangan, kaki, belokan dan transisi harus halus; hindari foot sliding dan teleport.
6. Gunakan custom scene `hafiz-custom-v1` (lihat `engine/custom.js` dan contoh Director) untuk GLB baru. Jangan memaksakan model custom masuk ke sistem roster lama tanpa desain kompatibilitas. R5 adalah opt-in untuk judul episode terkait, bukan penggantian seluruh engine.
7. Hanya tandai aset approved setelah pengguna menyetujuinya. Simpan versi yang telah disetujui. Daftar tugas berikutnya hanya berisi aset yang belum dibuat/belum disetujui.

## QA dan keterbatasan

Satria V1 punya 239.854 tri, tiga LOD (136.856 / 68.117 / 31.939), klip Showcase, Roll_5m, Steer, dan titik ergonomi. Paket uji pernah dimuat di R5 lokal. Bentuk lampu/bodi/mesin interpretatif; rantai, lampu dan LCD masih statis, simulasi suspensi, IK dan pengendara belum selesai. Hair GLB belum memiliki fisika ayunan. Dress R3 belum memiliki cloth simulation. Jangan klaim model sudah sempurna atau seluruh aset telah disetujui.

Sebelum kode runtime diedit, baca AGENTS.md dan panduan Director. Untuk engine: `npm ci`, `npm test`, `npm run test:motion`. Uji render ZIP di browser, bump cache-buster jika module diubah, lalu commit/push ke main sesuai instruksi pengguna. Pastikan GitHub Pages dan CI aktual; publikasi aset saja tidak mengubah engine.

## Katalog QA aset (tanpa Blender)

Setelah restorasi, periksa paket asli dan metadata GLB tanpa membuat ulang model:

```sh
python3 assets/handoff/catalog_assets.py --assets ./hafiz-local-assets --check assets/handoff/catalog.json
python3 -m unittest discover -s assets/handoff -p 'test_catalog_assets.py'
```

Katalog [catalog.json](catalog.json) dihasilkan dari paket yang cocok dengan manifest. Notasi `paket.zip!/folder/model.glb` adalah lokasi di dalam arsip, bukan path yang dimasukkan ke project.json. Katalog mencatat hash, nama klip, jumlah node/mesh/skin, sumber Blender, dan paket proyek uji. Model yang sama di ZIP proyek dan paket induk dapat memiliki SHA-256 identik. Validasi meliputi SHA-256/ukuran paket, CRC ZIP, metadata GLB dasar, batas runtime custom, serta referensi model dan nama klip. Ini **bukan** validasi penuh glTF, pembuktian visual, persetujuan pengguna, atau tes export MP4.

Untuk memperbarui katalog setelah perubahan aset yang sah:

```sh
python3 assets/handoff/restore_assets.py --extract --output ./hafiz-local-assets
python3 assets/handoff/catalog_assets.py --assets ./hafiz-local-assets --output assets/handoff/catalog.json
python3 assets/handoff/catalog_assets.py --assets ./hafiz-local-assets --check assets/handoff/catalog.json
```

Jangan commit folder hasil restorasi `hafiz-local-assets/`. Lihat [roadmap pengembangan dua AI](../../docs/development-roadmap.md) untuk pembagian kerja dan kriteria penerimaan.
