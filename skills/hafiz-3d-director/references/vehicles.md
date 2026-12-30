# Mobil dan kamera kabin

Jalankan dari folder hafiz-3d-director. Generator memakai pustaka standar Python. Gunakan folder keluaran baru.

```sh
mkdir demo
python scripts/hatchback.py demo/project.json
python scripts/pack_project.py demo Kabin-Kota.zip
python scripts/hatchback.py mobil.json --asset
```

Buka ZIP dalam Render Studio 5.3.73 atau lebih baru. Demo kamera 11,5 detik tanpa audio atau pemeran terlihat. Jalan dan bangunan sederhana berfungsi untuk menguji pergeseran perspektif. File mobil.json hanya memuat grup mobil. Tambahkan ke objects pada lokasi terpilih. Untuk beberapa kendaraan panggil hatchback('taksi') dari Python dengan awalan berbeda. Gerakan ada di demo(), terpisah dari geometri. Ubah target track sesuai awalan yang dipilih.

## Pandangan relatif terhadap objek

Gunakan satu mount per shot custom. Pada story, tempatkan grup utama di lokasi aktif. Contoh bidang tambahan pada shot pengemudi berikut menghadap ke depan dan sedikit ke bawah.

```json
{"mount":{"object":"city","eye":[0.38,1.155,0.152],"target":[0.38,0.838,-0.705],"fov":82}}
```

Gunakan posisi mata dan sasaran dalam koordinat lokal grup utama. FOV vertikal 15–100 derajat. Kamera mengikuti perpindahan dan rotasi grup setelah tracks diterapkan. Jangan gabungkan dengan orbit, rig, pov, cameraBlend atau cinematic.camera. Gunakan potongan terpisah untuk pindah kursi. Untuk gerak kamera bebas gunakan cinematic.camera di shot lain. Pilihan shot() di generator mencakup driver, passenger, rear, dash, follow, front dan trunk.

## Arah, dimensi dan kontak

+X kanan, +Y atas, −Z depan. Skala contoh 1 unit per meter. Bodi sekitar 3,9 × 1,69 × 1,52 m tanpa spion. Semua ukuran merupakan perkiraan desain. Kalibrasi ke dunia episode sebelum menempatkan pemeran chibi. Jangan anggap kepala atau lutut pasti muat. Periksa di samping, depan dan dalam kabin. Duduk, masuk, keluar dan genggaman butuh pose serta track karakter tersendiri.

- city_frontR, city_frontL, city_rearR dan city_rearL adalah pangkal dudukan. Permukaan duduk sekitar 0,507 m dari tanah.
- city_steer berputar pada Z lokal. Lingkar setir berjari-jari 0,17. Pusat genggaman kiri dan kanan berada di X lokal ±0,17. Gunakan kedua titik saat menyusun gerakan tangan.
- city_doorAR untuk pintu kanan depan, AL kiri depan, BR kanan belakang dan BL kiri belakang. Putar Y positif di kanan dan negatif di kiri. Uji jarak bukaan terhadap pilar dan benda di luar. Kaca terpisah memakai city_glassAR dan akhiran serupa. Periksa batas rel saat mengubah Y.
- city_hatch berputar pada X negatif. city_gas dan city_brake memakai X lokal. city_bladeL dan city_bladeR berputar di bidang kaca pada Z lokal.
- Roda city_tireFL, FR, BL, BR memakai rotasi X dalam radian sebesar perpindahan Z dibagi 0,294 pada lintasan lurus. Untuk belokan gunakan panjang lintasan roda masing-masing dan yaw hub depan. Track demo memutar kemudi saat diam lalu meluruskan roda sebelum maju. Gerakan yang dicontohkan memakai keyframe tanpa simulasi kendaraan.
- Spion menggunakan material metalik. Belum ada gambar langsung dari kamera belakang, pembersihan hujan, suspensi dinamis atau pengikatan tubuh otomatis.

## Referensi bentuk

Foto [kabin setir kanan](https://philkotse.com/new-releases/2023-honda-brio-facelift-asean-debut-14630) memperlihatkan dua ventilasi di atas layar, panel gelap, aksen jingga, instrumen bundar dan konsol tengah. Foto [tampak depan](https://www.rushlane.com/2023-honda-brio-facelift-launch-price-rs-9-24-lakh-12468866.html) memperlihatkan kisi hitam, lampu memanjang dan rumah lampu bawah. Model orisinal tanpa logo. Desain belakang, geometri kursi dan mekanisme engsel merupakan interpretasi. Untuk meniru tipe tertentu, periksa foto tambahan dan dimensi resmi dahulu.

## Studi pengambilan gambar malam

Sampel video pengguna Part 5 memperlihatkan hubungan perhatian, tindakan dan akibat. Terapkan sesuai cerita tanpa menyalin tokoh atau urutan adegan.

- Sekitar 36 detik, kunci kecil di dalam kabin mengambil seluruh perhatian. Kembali ke sudut penumpang pada 37–38 detik agar tangan, konsol dan tatapan terhubung. Jika benda berpindah, tunjukkan arah perpindahannya.
- Pada 41–42 detik, bingkai bawah dari dasbor menjaga orientasi penonton terhadap jalan. Sekitar 46 detik sudut tinggi menjelaskan posisi relatif kendaraan. Sekitar 54 detik sisipan panel memperjelas perubahan kondisi. Selaraskan jarum dengan gerakan kendaraan.
- Sekitar 92 dan 100 detik, tangan dan benda kecil menceritakan peristiwa. Pastikan kontak dua tangan tidak tertutup dan skala benda tetap sama.
- Contoh pengamatan foto [kabin kupe](https://www.autocar.co.uk/car-news/used-cars/used-car-buying-guide-toyota-supra) menunjukkan konsol mengarah ke pengemudi, panel instrumen membulat dan tuas terpisah. Contoh [trotoar malam](https://avetahotelmalioboro.com/malioboro.html) menunjukkan urutan lampu hangat, bangku, pembatas dan aktivitas di kedalaman gambar. Gunakan hanya jika tipe kendaraan atau lokasi cocok. Cari foto baru untuk varian lain.
- Pada 101–105 detik, dua tokoh berjalan menjauh sambil bergandengan. Kamera dari belakang menjaga jalan di depan tetap terlihat. Biarkan panjang langkah masing-masing berbeda sambil menyelaraskan kecepatan maju. Jaga jarak kedua telapak. Pada 106–107 detik, sudut melalui kaca depan menunjukkan reaksi dan posisi benda di kursi yang sama. Gunakan sudut ini jika pantulan tidak menutup mata.
