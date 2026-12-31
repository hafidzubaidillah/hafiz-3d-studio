# HAFIZ Studio — roadmap kolaborasi dua AI

## Baseline dan keputusan arsitektur

Audit 31 Desember 2026 berdasarkan commit `3c6db05d13ad58616b11ffe132d4f73710f0bc65` (handoff aset); baseline engine R5 `221ebf0d17111f73b1aa8f8d28618ab70af9cf0b`. Sumber kebenaran: [AGENTS.md](../AGENTS.md), [handoff](../assets/handoff/README.md), [manifest](../assets/handoff/manifest.json), [Director](../skills/hafiz-3d-director/SKILL.md) dan kode runtime.

- Pertahankan Render Studio statis, Three.js 0.160.0, Audio JSON V6, format lama, roster 12 karakter, dan R5 opt-in. Tidak ada migrasi engine atau pemodelan ulang aset terpilih.
- GLB baru masuk lewat `hafiz-custom-v1` terlebih dahulu, tanpa mencampur schema roster lama. Custom loader saat ini mendukung model root dan satu klip loop bernama tepat per instance, tetapi belum menyediakan retargeting skeleton atau wearable roster pada custom scene. Sistem compositing/attachment modular harus opt-in dan diuji terpisah sebelum integrasi.
- RESTORASI: 7/7 paket cocok SHA-256 dan berhasil diekstrak. Katalog menemukan 15 GLB unik (17 entri termasuk salinan dalam ZIP uji), 11 sumber BLEND, 3 project ZIP. Ketiga ZIP lulus preflight packer biasa; bukan verifikasi visual. Semua GLB pada saat audit tidak memiliki skin; rambut dan Laguna tidak memiliki klip, tubuh V3 dan Dress memiliki Wave, Satria dan LOD memiliki Showcase/Roll_5m/Steer. Jangan menganggap skin, retargeting, simulasi kain atau ayunan rambut sudah tersedia.
- CI commit baseline dan deployment GitHub Pages sukses. Lokal: npm ci, npm test (177/177), npm run test:motion, QA katalog dan preflight ketiga ZIP lulus. Browser lokal tidak berhasil diluncurkan karena executable Chromium tidak lengkap; visual dan MP4 belum diverifikasi pada audit ini.

## Urutan sprint dan pemilik

| Prioritas | ChatGPT (engine/QA/integrasi) | AI kedua (aset dan review Blender) | Gate selesai |
|---|---|---|---|
| P0: fondasi (selesai secara struktural) | Restore, katalog, regression suite, CI, roadmap; pertahankan semua bit aset | Tidak membuat ulang; konfirmasi daftar aset dan status visual lama | 7 checksum, katalog cocok, CI hijau |
| P1: karakter modular | Rancang kontrak metadata/anchor kepala, badan, tangan; uji attachment/disposal, cache URL, kompatibilitas ZIP/roster lama; demo body + rambut yang tidak mengubah model asli | Verifikasi anchor tubuh V3 dan tujuh rambut dari depan/samping/belakang/motion; buat French Crop, Two Block, Short Spiky sebagai model baru dengan referensi; ajukan satu hijab universal | Demo pada custom scene, tidak ada clipping yang terlihat, warna fleksibel; rambut tersembunyi dengan hijab; persetujuan pengguna terpisah |
| P2: wajah ekspresif | Kontrak ekspresi + gaze, blink dan lip-sync dengan 20 preset; transisi halus, ekspresi komedi; tes timing/seek dan fallback roster | Desain wajah chibi orisinal pada kepala yang ada, termasuk iris gradasi, highlight dan bulu mata; konsultasikan referensi yang dipilih di handoff, bentuk wajah dan review shot close-up | 20 preset terdefinisi, transisi dan audio diuji; wajah dasar disetujui sebelum produksi preset lanjutan |
| P3: pakaian dan aksesori | Slot modular, prioritas lapisan, anchor pegangan, pasang/lepas, uji tangan/pose/clearance; legacy wearables tetap bekerja | Dress R3 revisi hanya pada versi baru bila diizinkan; kandidat pakaian/aksesori berdasarkan prioritas pengguna; periksa bahu, lengan, pinggang dan semua pose | Tidak mengubah tubuh/tangan oval; tidak ada penetrasi yang mengganggu; review pengguna |
| P4: kendaraan | Pipeline vehicle anchors, wheel/steer/lamp/door motion, pose pengendara, refleksi dan LOD, QA kamera | Review Satria V1 dulu; berikutnya Scoopy, Ninja ZX-25R, Avanza, GR Supra, Carry Pickup berdasarkan foto yang benar, setelah prioritas disetujui | Referensi, ergonomi, detail R4/R5 minimum, render beberapa sudut dan gerak; approval eksplisit |
| P5: studio produksi | Asset picker opt-in, preset project, preview, validasi paket, performance/MP4; pertahankan jalur lama | Uji episode menggunakan aset tervalidasi, laporkan masalah visual | Regresi, browser dan export uji, hasil persetujuan pengguna |

Pembagian ini adalah rencana awal; pengguna dapat mengubah prioritas P1–P5. Jangan mengerjakan dua perubahan runtime pada file yang sama secara bersamaan.

## Serah terima antara kedua AI

- ChatGPT mengelola kontrak runtime, pengujian, review integrasi, dokumentasi katalog; AI kedua produksi model/aset Blender dan bukti visual. Hafidz menjadi satu-satunya pemberi status approved.
- Mulai setiap tugas dari `main` terbaru, baca AGENTS dan handoff, catat commit dasar, ruang lingkup file, definisi selesai. Jangan menimpa revisi yang belum direview. Jika HEAD berubah saat tes berjalan, periksa diff dan ulangi tes yang terdampak sebelum publikasi.
- Aset baru diserahkan sebagai BLEND + GLB dengan tekstur tertanam, metadata, referensi aktual, lisensi bila diverifikasi, pratinjau depan/samping/belakang/close-up/motion. Cantumkan unit, orientasi, pivot/anchor, hirarki bagian bergerak, daftar klip tepat, ukuran file dan SHA-256. Gunakan nama versi baru, jangan ubah aset lama.
- Paket proyek custom berisi project.json di root dan GLB dalam models/. Gunakan batas 24 instance, 100 MiB total model, 100 MiB ZIP dan 150 MiB expanded. Model wajib tanpa URI eksternal atau decoder kompresi yang tidak tersedia. Jangan memasukkan ZIP master langsung ke renderer.
- Sebelum publikasi jalankan npm ci, npm test, npm run test:motion dan QA katalog. Untuk perubahan modul, bump cache-buster konsisten; setelah perubahan Director/Studio version jalankan tools/sync_director.py dan --check. Untuk perubahan visual/runtime lakukan preview ZIP di browser dan pemeriksaan ekspor bila relevan; jangan menandai visual lulus tanpa bukti.
- Setelah tes lokal berhasil, publikasikan perubahan tervalidasi ke main sesuai instruksi pengguna. Periksa GitHub Actions dan deployment GitHub Pages terbaru. Jangan melakukan force-push atau mengubah status aset yang belum mendapat persetujuan.

## Tugas pertama AI kedua (siap diserahkan)

Prioritas P1-A: inventarisasi anchor body-head/hair dari aset V3 dan tujuh rambut yang sudah ada; kembalikan metadata anchor (nama node, transform asal, unit), screenshot depan/samping/belakang, serta daftar masalah posisi/keterikatan. Jangan mengubah model dasar, engine, roster, atau menciptakan ulang tujuh model. Apabila pengerjaan visual di Blender tersedia, siapkan French Crop, Two Block dan Short Spiky sebagai aset versi baru sesudah penelitian foto. Jangan mengklaim approved atau menambahkan aset baru ke manifest sebelum review dan QA. Laporkan daftar path yang diubah, hasil tes, dan bukti visual pada akhir tugas.

## Risiko utama

- Banyak fitur engine lama matang, tetapi custom GLB belum memiliki integrasi modular dan retargeting skeleton; jangan memaksakan skema baru masuk roster.
- Tidak ada bukti bahwa Satria V1, Dress R3, atau semua model rambut telah disetujui pengguna. Status prototipe tetap pada handoff.
- Validasi offline tidak membuktikan kualitas siluet, PBR, refleksi, deformasi kain, clipping, atau MP4. Review visual diperlukan.
- Browser mengandalkan modul CDN dan kemampuan perangkat. Uji perangkat rendah sebelum menambah fitur yang mahal; gunakan LOD dengan nama dan batas yang jelas.
