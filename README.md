# HAFIZ 3D Studio

[Serah terima lengkap karakter dan aset HAFIZ](assets/history/README.md). Untuk memulihkan semua versi dari root repository, jalankan `python3 assets/history/restore_all.py --workspace`.

**Serah terima koleksi aset Blender / GLB (31 Desember 2026):** [inventaris, pemulihan aset, standar kualitas, dan backlog AI](assets/handoff/README.md).

**Untuk membuat animasi dengan AI, mulai dari [panduan HAFIZ Director](skills/hafiz-3d-director/SKILL.md).** Untuk pengembangan kode, buka [AGENTS.md](AGENTS.md).

Contoh pesan untuk AI yang punya akses ke GitHub

> Baca [panduan Director](https://github.com/hafidzubaidillah/hafiz-3d-studio/blob/main/skills/hafiz-3d-director/SKILL.md). Buat ZIP animasi 15 detik tentang Hafiz yang mengejar bus. Format vertikal, tanpa audio.

Jika AI hanya menerima teks, salin alamat tautan panduan bersama permintaanmu. Jika AI tidak bisa membuka GitHub, [unduh paket Director](https://hafidzubaidillah.github.io/hafiz-3d-studio/claude.html). File [CLAUDE.md](CLAUDE.md) dan [GEMINI.md](GEMINI.md) mengarahkan agen yang membuka proyek ke panduan yang sama.

Buat animasi 3D dan ekspor MP4 di browser. Formulir Mulai Cerita memakai empat bagian. Proyek Director mengikuti naskah dan durasi yang kamu pilih. Kamu bisa mulai dari contoh atau menulis naskah sendiri. Tidak perlu memasang aplikasi atau mengunduh seluruh repositori.

**[Mulai Cerita](https://hafidzubaidillah.github.io/hafiz-3d-studio/mulai.html)** · [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html) · [Analisis audio](https://hafidzubaidillah.github.io/hafiz-3d-studio/audio.html)

## Director 1.21.0

Gunakan [panduan aktif](skills/hafiz-3d-director/SKILL.md) untuk produksi. Contoh proyek menunjukkan cara memakai fitur. Tema contoh, jumlah adegan, pilihan kamera, dan materi promosi bisa disesuaikan. Revisi yang tidak menambah benda baru dapat menggunakan aset yang sudah disetujui.

### Pilih referensi berdasarkan tugas

[Paket Director 1.21.0](https://hafidzubaidillah.github.io/hafiz-3d-studio/claude.html) berisi 16 topik, 25 contoh dan lima aset yang bisa digunakan kembali. Pemilihan topik memakai kata kunci Indonesia dan Inggris secara lokal. Jika hasilnya kurang tepat, pilih topik secara manual. Tanpa Python, buka [indeks topik](skills/hafiz-3d-director/references/engine-reference.md).

Jalankan contoh berikut dari folder `skills/hafiz-3d-director` untuk menampilkan rencana, membaca dua topik tertentu, lalu menyalin kipas dengan ID baru.

```sh
python scripts/context_router.py "Kamera POV"
python scripts/context_router.py --topics camera motion --read
python scripts/asset_builder.py fan meja1 bagian.json --origin 0 1 0
```

Pilihan aset tersedia melalui `python scripts/context_router.py --list`. Gabungkan objek dan track dari bagian.json ke proyek, sesuaikan waktunya dan jalankan pack_project.py. Aset contoh tetap perlu dicocokkan dengan referensi sebelum dipakai. Skrip tidak mengakses internet.

### Ukuran panduan yang dipilih

Perbandingan ini menjumlahkan karakter Unicode di SKILL.md dan panduan yang dipilih. Acuan 1.19.0 adalah pembacaan penuh SKILL.md dan engine-reference.md sebanyak 45.294 karakter. Hasil belum mencakup keluaran perintah, contoh JSON, percakapan, maupun penggunaan token model.

| Permintaan uji | Karakter 1.20.0 |
|---|---:|
| Kamera POV | 9.737 |
| Pencahayaan kamar | 11.019 |
| Hafiz berjalan sambil memegang HP | 13.507 |
| Sinkronkan audio | 5.945 |

### Riset objek

Aktifkan pencarian web pada AI. Sebelum membuat benda baru, Director diarahkan untuk memeriksa foto asli, mencatat tautan dan membedakan hasil pengamatan dari perkiraan. [Panduan riset](skills/hafiz-3d-director/references/props.md) menjelaskan pemeriksaan ID dengan `--references`. Untuk memeriksa skala sebelum mengemas ZIP, ikuti [contoh pengukuran](skills/hafiz-3d-director/references/props.md#skala-produksi). Render Studio tetap bisa membuka ZIP lama tanpa catatan riset.

## Visual otomatis 5.3.72.2

Buka ZIP proyek lama atau baru seperti biasa. Material dan tekstur aktif secara bawaan. Pilih Sinematik pada perangkat WebGL 2 yang mendukung HDR untuk fokus kedalaman, pendar dan warna film. Mode Otomatis memilih Sinematik jika WebGL 2 mendukung target float, kecuali jika browser melaporkan memori 4 GB atau kurang. Ukuran layar dan layar sentuh tidak lagi menentukan kualitas. CPU memakai pencahayaan sederhana. Kios malam dengan dressing balanced atau quiet mendapat lampu. Efek water memakai dasar prosedural dan efek steam memakai partikel berlapis. Posisi air dan uap ditentukan proyek.

## Kain dan kontak tangan • 5.3.72

Buka [panduan kain](skills/hafiz-3d-director/references/fabric.md), [contoh jaket](skills/hafiz-3d-director/examples/fabric-572.json) dan [tirai serta handuk](skills/hafiz-3d-director/examples/panels-572.json). Mode cloth mengatur kedua lengan, deformasi dan pelepasan pakaian luar pada aktor diam. Panel kain mendukung angin dan penjepit. Benturan furnitur memerlukan kotak yang diatur di proyek.

## Lapisan olahraga • 5.3.71

Gunakan [contoh perubahan kostum](skills/hafiz-3d-director/examples/layers-571.json) untuk menyimpan semua slot bawaan dengan satu interval wearables per aktor. Kaus kaki kanan dan kiri dapat diatur terpisah. Profil dasar khusus Mama, Bu Ratna dan Bu Sari mengikuti identitas. Proyek lama tetap dapat menggunakan slot individual.

## Karakter modular • 5.3.70

Atur pakaian luar, hijab, jam dan kedua sepatu memakai [panduan karakter](skills/hafiz-3d-director/references/characters.md). [Contoh enam detik](skills/hafiz-3d-director/examples/layers-570.json) memperlihatkan perubahan lapisan saat potongan kamera dan pengembalian kostum asli. Lapisan dasar selalu tersedia. Gerakan tangan dan penempatan benda perlu diarahkan.

## Bentuk dan bahan objek • 5.3.69

Director 1.33.0 meminta AI memeriksa foto benda baru, termasuk properti latar. Buka [panduan objek](skills/hafiz-3d-director/references/props.md) untuk contoh galon dan stoples, bahan plastik bening, tepi kotak dan tutup bergerak. AI melakukan pencarian saat menyusun proyek. Studio tetap merender geometri lokal. Pemeriksaan lengkap memakai `--references research.json --require-references` dan memeriksa cakupan ID serta bagian bergerak. Kemiripan visual tetap perlu dinilai lewat pratinjau.

## Suasana lingkungan • 5.3.68

Coba [Pagi di Kampung](skills/hafiz-3d-director/examples/morning-568.json) dengan opsi **Lingkungan hidup** aktif. Hafiz melewati teras rumah, mampir ke toko, lalu disapa teman di sekolah.

Atur `dressing` pada shot menjadi `balanced` untuk suasana sehari-hari, `quiet` untuk latar lebih sederhana, atau `classic` untuk tampilan lama. Di lokasi custom tanpa properti khusus, Studio menyesuaikan detail dengan jumlah pemeran yang terlihat. AI tetap menentukan orang dan aktivitas sesuai naskah. Baca [panduan lingkungan](skills/hafiz-3d-director/references/living-environment.md) untuk cakupan dan contoh penempatan.

## Pantulan permukaan air • 5.3.67

Efek `water` sekarang memantulkan karakter, objek dan nyala api sesuai posisi kamera. Lihat [contoh kolam malam](skills/hafiz-3d-director/examples/reflection-567.json). Atur `reflection` dari 0 sampai 1 pada efek air. Nilai bawaan 0.62. Gunakan 0 jika pratinjau terasa berat. Genangan `puddle` tetap dekoratif.

## Air dan api • 5.3.66

Proyek dengan efek `water` dan `fire` otomatis menggunakan tampilan baru. Gelombang dan kilau mengikuti waktu adegan, dengan riak di sekitar tubuh. Warna air berubah saat senja dan malam. Cahaya api menerangi benda di sekitarnya meski mode pencahayaan langsung aktif. Untuk membandingkan tampilan, gunakan kamera dan proyek lama yang sama.

- [Kolam hutan](skills/hafiz-3d-director/examples/pond-565.json) memperlihatkan Hafiz turun dari tepian lalu mengapung dan mengayuh. Gunakan `water` dengan kedalaman `depth`. Genangan `puddle` tetap dekoratif.
- [Api unggun](skills/hafiz-3d-director/examples/fire-565.json) memperlihatkan nyala api, bara dan uap. Hujan hanya efek visual. Letakkan `splash` di pangkal api untuk memadamkannya pada waktu yang diinginkan.
- Baca [panduan efek](skills/hafiz-3d-director/references/effects.md) untuk mengatur ukuran, kedalaman dan kontak.

## Tangan saat jalan dan lari • 5.3.64

Gunakan `bodyMode: "upper"` pada klip jalan atau lari grounded. Atur sendi yang perlu bergerak. Lengan yang dibiarkan bebas tetap mengayun. Untuk barang yang mengikuti badan saat berbelok, gunakan `carry.space: "torso"` dan tambahkan `secondGrip` untuk tangan kedua.

- [Membawa paket](skills/hafiz-3d-director/examples/parcel-564.json)
- [Menenteng tas sambil melambaikan tangan](skills/hafiz-3d-director/examples/bag-564.json)
- [Cara mengatur pegangan dan meletakkan barang](skills/hafiz-3d-director/references/interaction.md)

## Gerak lambat dan lompatan • 5.3.63

[Contoh Hafiz melompat di air](skills/hafiz-3d-director/examples/slow-563.json) memperlambat gerak dunia sampai 10% selama kamera mengorbit. Ubah `rate` menjadi 0 untuk menghentikan gerak dunia sesaat. Durasi video tetap sama, sehingga bagian sebelum dan sesudah efek dipercepat secara bertahap. Baca [pengaturan waktu](skills/hafiz-3d-director/references/effects.md) dan [pose saat melompat](skills/hafiz-3d-director/references/motion.md).

## Pose tubuh manual • 5.3.62

Gunakan `bodyMode` di klip performance dengan pose atau poseKeys. [Mengambil balok di lantai](skills/hafiz-3d-director/examples/body-562.json) memakai `planted` agar kedua kaki tetap menapak. [Mengangkat kaki kanan](skills/hafiz-3d-director/examples/lift-562.json) memakai `manual` dan `supportFoot` kiri. Lihat [panduan sendi dan batas gerak](skills/hafiz-3d-director/references/acting.md). Gerakan diatur melalui JSON proyek.

## Mengambil dan meletakkan benda • 5.3.61

[Contoh 6 detik](skills/hafiz-3d-director/examples/carry-561.json) memperlihatkan Hafiz memindahkan satu roti antar piring. Gunakan `carry` pada attachment untuk menentukan titik pegang, waktu mengambil, lintasan dan titik lepas. Aktifkan `poseSparse` untuk mengatur waktu tatapan, badan dan lengan secara terpisah. [Panduan interaksi](skills/hafiz-3d-director/references/interaction.md).

## Kamera lebih tinggi dan langkah menyamping • 5.3.60

[Contoh 10 detik](skills/hafiz-3d-director/examples/trail-560.json) menampilkan tikungan dari belakang, putaran kamera ke wajah, langkah mundur dan gerakan menyamping. Gunakan `"trailRise":2.2` di dalam rig follow untuk membuka pandangan ke jalan. Nilainya turun perlahan selama putaran arrive. Untuk melangkah ke samping gunakan `"sidestep":"right"` atau `"sidestep":"left"` pada walk grounded. Proyek lama mempertahankan komposisinya.

## Kamera mengikuti Hafiz dan langkah mundur • 5.3.59

[Contoh proyek 8 detik](skills/hafiz-3d-director/examples/follow-559.json) memperlihatkan Hafiz melewati tikungan, berhenti, lalu mundur. Kamera mengikuti dari belakang dan berputar 150° untuk memperlihatkan ekspresinya. Baca [panduan kamera](skills/hafiz-3d-director/references/camera.md) dan [panduan gerak](skills/hafiz-3d-director/references/motion.md).

## Ekspor MP4 5.3.58

Di [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html), pilih Portrait 9:16 untuk video vertikal. Social HD 1080p 30 fps menjadi bawaan. Untuk gerak cepat pilih 60 fps. Rasio mengikuti proyek. Ukuran pratinjau tetap 720p atau 360p pada CPU.

| Mode | Sisi pendek | Target Mbps 30 / 60 fps |
|---|---:|---:|
| Preview | 720 | 6 / 10 |
| Social HD | 1080 | 16 / 24 |
| Ultra | 1440 | 24 / 36 |
| Master | 2160 | 45 / 68 |

Ketajaman adaptif aktif secara default. Supersampling merender 1,5× di setiap sumbu lalu mengecilkan gambar. Matikan jika memori terbatas. WebGL meningkatkan penyaringan tekstur dan resolusi bayangan matahari saat ekspor HD. CPU tetap memakai pencahayaan sederhana. Proses menyimpan MP4 di memori, jadi coba klip singkat sebelum memilih 4K.

Studio mencoba H.264 High, Main lalu Baseline pada ukuran pilihan. Untuk audio, Studio mencoba AAC 256 lalu 128 kbps, kemudian Opus dengan urutan sama. Periksa status setelah ekspor. Bila platform menolak Opus, gunakan browser yang mendukung ekspor AAC. Bitrate aktual bergantung pada encoder dan isi gambar. Unggah MP4 asli dan pilih kualitas unggah tertinggi bila tersedia. Platform dapat mengompresi ulang.

## Tanaman 5.3.57

[Contoh tanaman 3D](skills/hafiz-3d-director/examples/plant-557.json) memakai objek `leaf` dengan pangkal di tanah. Ukuran mengatur lebar, panjang dan lengkungan. Tanaman bawaan bergerak mengikuti angin. Untuk tanaman kustom, animasikan rotasi di pangkal. Objek lama bertipe `sphere` tetap berbentuk bola.

## Pencahayaan 5.3.56

Centang **Hanya matahari, bulan dan lampu** di Render Studio untuk adegan karakter. [Contoh lima detik](skills/hafiz-3d-director/examples/light-556.json) mengaktifkannya lewat `sources` di tiap shot. Pilih waktu otomatis untuk mengikuti proyek. Atur `skyPower` ke 0 untuk ruangan tertutup dan tentukan posisi lampu secara eksplisit. Objek lampu dekoratif tidak otomatis memancarkan cahaya.

## Tampilan benda 5.3.55

[Contoh meja belajar](skills/hafiz-3d-director/examples/still-life-555.json) memakai pantulan studio, serat kayu, dan bayangan lokal di bawah benda. Gunakan mode WebGL dan aktifkan tekstur untuk melihat seluruh detail. Mode CPU menyederhanakan kilap bahan.

## Objek 3D 5.3.54

Buka [contoh jam beker](skills/hafiz-3d-director/examples/clock-554.json) di Render Studio. Lihat [panduan benda bergerak](skills/hafiz-3d-director/references/props.md) untuk profil putar, gagang melengkung, cincin, enam bahan dan poros terpisah.

## Render Studio

[Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html) mencoba WebGL dengan dan tanpa antialiasing. Jika keduanya gagal, indikator **CPU** muncul dan Studio menggambar mesh 3D ke Canvas 2D. Coba [adegan kamera 10 detik](skills/hafiz-3d-director/examples/camera-553.json) untuk memeriksa gerak dan tampilan HP.

- WebGL menggunakan 720 × 1280 untuk potret, CPU menggunakan 360 × 640. Ukuran dibalik saat lanskap.
- CPU memakai cahaya sederhana dan dapat lebih lambat. Material shader khusus, partikel titik, garis, bayangan sinematik, dan efek pascaproses tidak didukung sepenuhnya. Periksa pratinjau sebelum ekspor.
- Ekspor MP4 tetap memerlukan browser yang menyediakan WebCodecs H.264. Untuk kembali ke HD, aktifkan akselerasi grafis bila tersedia dan buka ulang Studio.

## Kamera dan POV 5.3.53

[Unduh Director 1.21.0 dan salin prompt](https://hafidzubaidillah.github.io/hafiz-3d-studio/claude.html) atau buka [contoh 10 detik](skills/hafiz-3d-director/examples/camera-553.json) di Render Studio. Gunakan versi Director terbaru untuk proyek baru. Proyek lama tetap memakai potongan langsung sampai kamu menambahkan `cameraBlend`.

Untuk pemelihara, jalankan `python3 tools/sync_director.py` setelah mengubah paket Director, kemudian `python3 tools/sync_director.py --check` untuk memeriksa unduhan.

## 1. Pilih cara memulai

### Belum punya tema

1. Buka [Mulai Cerita](https://hafidzubaidillah.github.io/hafiz-3d-studio/mulai.html) dan pilih **Belum punya tema**.
2. Pilih salah satu cerita dan tekan **Pakai contoh ini**. Naskah, ekspresi dan waktu tiap bagian akan terisi. Simpan naskah lama sebelum berganti contoh.
3. Ubah judul atau bagian yang kamu inginkan. Untuk langsung mencoba, unduh salah satu ZIP di bawah lalu lanjut ke langkah 3.

| Contoh | Durasi | Proyek siap render | Versi yang bisa disunting di editor teks |
|---|---:|---|---|
| Alarm Hari Minggu | 18 detik | [ZIP](https://hafidzubaidillah.github.io/hafiz-3d-studio/templates/cerita-1.zip) | [JSON](templates/cerita-1.json) |
| Paket Misterius | 21 detik | [ZIP](https://hafidzubaidillah.github.io/hafiz-3d-studio/templates/cerita-2.zip) | [JSON](templates/cerita-2.json) |
| Rahasia Grup Kelas | 19 detik | [ZIP](https://hafidzubaidillah.github.io/hafiz-3d-studio/templates/cerita-3.zip) | [JSON](templates/cerita-3.json) |

[Template untuk mencari ide cerita](templates/01-tanpa-tema.txt)

### Sudah punya tema atau naskah

Buka [Mulai Cerita](https://hafidzubaidillah.github.io/hafiz-3d-studio/mulai.html), pilih **Sudah punya tema**, lalu isi formulir berikut. Jika naskah sudah tersedia, bagi menjadi empat ucapan. Jika baru punya judul, gunakan pertanyaan di tiap kotak untuk menyusun alurnya.

```text
Judul singkat
Format video
Waktu atau suasana

1. Pembuka — apa yang bikin penasaran?
Kalimat Hafiz
Ekspresi dan durasi

2. Kejadian — apa yang Hafiz lakukan?
Kalimat Hafiz
Ekspresi dan durasi

3. Kejutan — apa yang baru dia sadari?
Kalimat Hafiz
Ekspresi dan durasi

4. Penutup — apa akibatnya?
Kalimat Hafiz
Ekspresi dan durasi
```

[Template tema sendiri](templates/02-tema-sendiri.txt) · [Template naskah dan waktu audio](templates/03-naskah-audio.txt)

## 2. Siapkan teks dan suara

- **Judul** maksimal 32 karakter. Judul tampil di adegan awal saat cerita sudah berjalan.
- **Format** 9:16 untuk Shorts atau 16:9 untuk layar lebar. Pilih cahaya pagi, siang, sore atau malam.
- **Narasi** maksimal 120 karakter per bagian. Atur durasi setiap bagian dari 1 hingga 60 detik dengan ketelitian 0,1 detik.
- **Tanpa rekaman** tekan **Unduh ZIP** atau **Unduh JSON**. Proyek bisa diputar dengan teks dan gerakan tanpa suara.
- **Dengan rekaman** tekan **Unduh naskah TXT** untuk panduan rekaman. Jika audionya sudah ada, samakan waktu bagian dengan rekaman. Misalnya batas ucapan di detik 0, 4, 9, 13 dan 18 berarti durasinya 4, 5, 4 dan 5 detik. Setelah mengubah waktu, unduh ulang proyek.

Formulir membuat monolog Hafiz di satu kamar dengan empat sudut kamera, ekspresi dan teks. Naskah tidak otomatis menghasilkan suara, properti, latar baru atau tokoh tambahan. Satu draf disimpan otomatis di browser dan perangkat yang sama bila penyimpanan lokal aktif. Tekan **Hapus draf** untuk menghapusnya. Unduh salinan sebelum mengganti contoh, membersihkan data situs atau berganti perangkat.

## 3. Render menjadi MP4

1. Buka [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html).
2. Di **Animation project**, pilih **Choose JSON or ZIP**. Pilih satu file proyek. ZIP proyek berisi `project.json` di tingkat teratas.
3. Jika ada rekaman, masukkan berkas audio asli pada **Narration / dialogue**. JSON analisis audio hanya untuk memeriksa waktu. Simpan rekaman asli bersama proyek. Memuat proyek baru melepas rekaman lama. Jika audio pengganti gagal dibaca, pilih ulang file yang benar.
   - Jika rekaman lebih panjang, gambar terakhir ditahan sampai audio selesai. Jika lebih pendek, sisa gambar diputar tanpa suara.
   - Periksa durasi di bawah nama audio. Waktu teks dan gerakan tidak berubah otomatis. Gunakan **Lepas audio** untuk kembali ke durasi asli.
4. Periksa **Aspect ratio**. Pilih **Ringan** untuk pratinjau atau **Sinematik** untuk efek cahaya tambahan bila perangkat mendukungnya.
5. Tekan **Preview / Stop**. Periksa perpindahan kamera, keterbacaan teks dan kesesuaian rekaman. Untuk video vertikal, aktifkan **Safe zone Shorts**.
6. Tekan **Export MP4**. Biarkan tab terbuka hingga selesai dan putar hasil unduhan untuk memeriksa gambar serta suara.

## Jika ada kendala

| Masalah | Langkah perbaikan |
|---|---|
| ZIP tidak bisa dibuat | Gunakan **Unduh JSON**. Render Studio menerima kedua format. |
| Proyek gagal dibuka | Pilih ZIP satu cerita atau JSON proyek. Hindari memasukkan paket kumpulan template, MP4, TXT atau JSON analisis audio. |
| Suara tidak ada | Muat ulang rekaman asli di **Narration / dialogue**. |
| Timing tidak cocok | Koreksi durasi di formulir, unduh ulang, lalu muat proyek dan audio kembali. |
| Render tersendat | Gunakan **Ringan**, tutup tab berat dan coba satu cerita pendek. Dukungan ekspor video tergantung browser dan perangkat. |

Contoh lanjutan untuk penyunting proyek 3D tersedia di [dokumentasi kamera](docs/Kamera.md), [pencahayaan](docs/Cahaya.md) dan [material](docs/Material.md).

## Kamera kabin 5.3.73

[Panduan mobil dan contoh ZIP](skills/hafiz-3d-director/references/vehicles.md) menjelaskan cara membuat demo kamera pengemudi, penumpang dan kursi belakang. Kamera juga bisa mengikuti grup bergerak lain dengan shot.mount. AI dapat menggunakan generator Python yang disertakan dalam unduhan Director.

### Riset visual untuk produksi baru

Buka [panduan foto dan perbandingan render](skills/hafiz-3d-director/references/props.md#produksi-baru) sebelum membuat aset. Mode pengemasan `--production --references research.json` memeriksa catatan foto dan cakupan komponen bernama untuk proyek dengan aset khusus. Pemeriksaan kemiripan tetap dilakukan pada hasil render. ZIP lama tetap bisa dibuka.
