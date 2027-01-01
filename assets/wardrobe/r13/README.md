# Lemari R13

## R13.2 · revisi set 10

Empat belas set R13 disetujui pemilik proyek pada 1 Januari 2027. Pertahankan set 01–09 dan 11–15, termasuk jas formal 06. Set 10 menunggu tinjauan setelah revisi. Tudung jas hujan terpasang di kepala dan mengikuti putaran kepala. Celana memakai warna kuning jaket, lis reflektif, dan manset biru tua.


[Buka lemari di GitHub Pages](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/wardrobe/r13.html)

Pilih set Sky dan Rose secara terpisah. **Samakan set** mengikuti pilihan Sky. **Putar semua** menampilkan 15 pasang selama 24 detik. Tekan **Unduh ZIP katalog** saat pemutaran atau **Unduh ZIP pilihan** untuk dua set tetap selama 6 detik. Impor hasilnya di Render Studio. Setiap GLB membawa semua set dan project.json memilih klip awal. Penampil GLB tanpa animasi akan membuka seragam sekolah.

## Isi dan batasan

- `Sekolah` — Putih abu-abu
- `Raglan` — Kaos pendek
- `Santai` — Kaos panjang
- `Kemeja` — Kemeja harian
- `Batik` — Batik kawung
- `Jas` — Jas formal
- `Ibadah` — Koko & sarung · Gamis
- `Lebaran` — Koko & chino · Gamis
- `Varsity` — Jaket varsity
- `Hujan` — Jas hujan bertudung
- `Tim` — Olahraga
- `Dapur` — Celemek kanvas
- `Patroli` — Seragam polisi fiksi
- `Hoodie` — Hoodie R12
- `Tidur` — Piyama

Setiap model memuat klip Katalog dan 15 klip pilihan. Set berganti seketika dengan keyframe STEP pada skala grup. Kepala bergerak ringan. Set baru dibuat untuk pose berdiri. Belum ada simulasi kain, klip jalan, duduk, atau lepas-pakai per bagian. Untuk animasi membuka ritsleting dan melepas hoodie tetap gunakan R12. Seragam patroli menggunakan ornamen fiksi. Ini prototipe untuk format hafiz-custom-v1, di luar roster bawaan.

## Referensi bentuk

Foto berikut dipakai untuk mengamati potongan. Tidak ada foto atau logo yang disalin ke GLB. Lisensi foto tidak diverifikasi. Motif kawung dibuat khusus di pattern.svg lalu dirasterisasi menjadi tile.png. Piyama memakai potongan kemeja dan celana panjang dengan lis kontras.

- [Raglan dengan panel lengan kontras](https://www.daraz.com.bd/products/raglan-t-shirt-half-sleeve-t-shirts-for-men-i322095990.html)
- [Kemeja putih, manset, rok lipit abu-abu](https://shopee.co.id/Setelan-Seragam-Sekolah-SMA-Putih-Abu-Abu-Anak-Perempuan-Baju-Lengan-Panjang-Manset-Putih-Rok-Rempel-i.419367756.27969579722)
- [Kemeja bermotif dan belahan depan](https://wearemandalas.com/id-id/products/robusta-mandalas-kemeja-batik-pria-premium-lengan-pendek)
- [Jas biru tua dengan lapel dan saku](https://www.ludwigbeck.de/cg-sakko-jacket-cg-trf-ted-bv-102194627-62.html)
- [Koko berkerah tegak dan sarung kotak](https://elshinta.com/indeks/ramadan/rekomendasi-model-sarung-stylish-pria-untuk-ramadan-lebaran-150277)
- [Gamis melebar hingga mata kaki](https://shopee.co.id/Gamis-Lebaran-Wanita-Terbaru-Mewah-Elegan-Bahan-Adem-Nyaman-M-XXL-i.104338858.25964943625)
- [Jaket dua warna dan rib bergaris](https://celio.tn/blouson-bomber-varsity-marine-cuvarsity-navy.html)
- [Setelan hujan dengan pita reflektif](https://xuongaomua.com/bo-ao-mua-2-lop-pu-phan-quang.html)
- [Atasan tim dan celana pendek senada](https://www.ssg.com/item/itemView.ssg?itemId=1000533212648)
- [Celemek bertali dengan saku depan](https://www.walmart.com/ip/19068556322)
- [Kemeja dinas dengan bidang bahu dan saku ganda](https://homecare24.id/baju-pdh-polri/)
- [Chino kaki lurus](https://leecooperindonesia.co.id/products/lee-cooper-slim-fit-long-chino-logan-khaki)
- [Hoodie beritsleting](https://www.ginifab.com/wholesale_clothing/pure-100-cotton-oversized-drop-shoulder-zip-hoodie.html)
- [Lipit vertikal rok panjang](https://shopee.co.id/Ahlami-Yuri-Skirt-Rok-Plisket-Plisket-Skirt-Premium-Rok-Formal-Rok-Kerja-Premium-Rok-Formal-Kantor-Rok-Kuliah-i.91281096.2865251253)

## Uji lokal

Dari root repo setelah npm ci, gunakan folder ekstraksi ZIP R12 yang berisi models/.

```sh
node assets/wardrobe/r13/test.mjs /path/to/R12
```

Uji Three.js memeriksa kedua GLB, isi buffer sumber, jumlah klip, indeks, nilai geometri dan hanya satu set yang aktif pada setiap sampel 24 fps. Decoder gambar disimulasikan di Node. Render Blender terpisah digunakan untuk menilai tampilan dan tekstur.

