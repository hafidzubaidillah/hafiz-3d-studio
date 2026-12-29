# Kain dan kontak tangan

Gunakan pada proyek versi 1 dengan pemeran bawaan atau NPC, atau di dalam masing-masing scene cerita. Waktu lokal dalam detik. Kelas otomatis dan GLB mandiri tidak mendukung fitur ini.

## Pakaian luar

Contoh [Hafiz mengangkat jaket lalu menjatuhkannya](../examples/fabric-572.json). Masukkan baris berikut dalam wearables.

```json
{"actor":"hafiz","slot":"top","at":"cloth","start":0,"end":4,"fabric":"jacket","release":2}
```

- Kedua tangan meraih kain selama 0,4 detik lalu menariknya selama 0,65 detik. Posisi tangan dikendalikan otomatis. Sisakan kedua tangan dan hindari track lengan, attachment serta gerakan memegang lain. Lapisan pakaian dasar tetap dikenakan.
- Tanpa release, kain kembali ke bentuk semula menjelang akhir interval. Dengan release, isi waktu relatif sejak start. Nilai minimum 1,1 detik dan maksimum durasi dikurangi 0,75 detik. Saat interval berakhir kostum kembali terpasang. Akhiri adegan saat itu jika kain seharusnya masih tergeletak.
- Gunakan pada aktor diam dengan kedua kaki di lantai dan arah badan tetap sejak start sampai end. Kain mengikuti koordinat lokal aktor termasuk setelah jatuh. Kain menyesuaikan skala karakter. Jangan membuat aktor berpindah sambil meninggalkan kain.
- Slot yang tersedia meliputi top, bottom, apron, hijab, tie, bowTie, leftSock dan rightSock. Utamakan top dan apron. Untuk aksesori kecil atau jauh dari tangan, periksa jarak secara visual karena lintasan tangan disederhanakan. Lepas sepatu terlebih dahulu untuk kaus kaki. Bros mengikuti hijab. Jangan gabungkan dengan all atau transformasi manual pada slot yang sama.
- Sistem mendekati bentuk dan lipatan menggunakan jaring 11 × 11 pada 60 langkah per detik. Tidak mensimulasikan tiap jahitan, gesekan antarlapisan, atau jalur lengan keluar dari lubang baju. Pilih sudut yang memperlihatkan tangan dan periksa siluet di tengah tarikan.

## Tirai dan handuk

Contoh [tirai dan handuk](../examples/panels-572.json). Tambahkan daftar clothPanels di tingkat proyek atau scene.

```json
{"clothPanels":[{"start":0,"end":4,"pin":"corners","position":[1,2.44,0.02],"width":1.15,"height":1.04,"color":"#fe7244","fabric":"cotton","release":1.65,"barriers":[[-0.06,0.76,-0.67,2.06,0.9,0.67]]}]}
```

Position adalah tengah tepi atas dalam koordinat dunia, tiap komponen dari -20 hingga 20. Panel menggantung di bidang XY. Width dan height dari 0,2 hingga 4. Pin rail menahan tepi atas, corners menahan kedua ujung corner hanya kiri dan fourCorners menahan keempat sudut. Wind opsional dari -2 hingga 2. Buat sendiri palang atau penjepit visual. Setelah kain bebas, simulasi memberi jarak antar titik jaring yang tidak bertetangga. Ini hanya pendekatan kontak antarlipatan. Kain menghilang di akhir interval. Maksimal 15 panel.

## Bahan, benturan dan biaya

Pilih cotton, denim, jacket, scarf atau stretch. Masing-masing mengatur redaman, ketahanan terhadap tekukan dan gesekan. Setiap interval berdurasi 2,4 sampai 12 detik. Jumlah durasi seluruh panel dan pakaian mode cloth maksimal 36 detik per proyek, termasuk yang berjalan bersamaan.

Lantai berada di Y=0. Berikan hingga delapan bidang penghalang berbentuk kotak lewat barriers. Tiap kotak berisi [xmin,ymin,zmin,xmax,ymax,zmax] dalam rentang -20 hingga 20. Gunakan koordinat lokal aktor untuk kostum dan koordinat dunia untuk panel. Samakan kotak dengan posisi meja atau kursi. Engine tidak mendeteksi furnitur otomatis. Uji sudut samping dan depan saat menyentuh permukaan. Geometri tipis, gerak cepat dan lipatan rapat masih dapat saling menembus.
