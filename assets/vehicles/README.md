# Garasi HAFIZ Studio

[Buka Garasi](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/vehicles/) · [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html)

Pilih kendaraan, periksa empat gambar (delapan untuk Scoopy dan Ninja, dua belas untuk Avanza) atau jalankan Putar 3D pada perangkat WebGL 2. Seret untuk berputar dan gulir untuk memperbesar. Kontrol lampu mengubah emisi material pada model baru, tanpa proyeksi sorot. Tombol ZIP menyediakan proyek hafiz-custom-v1. Ekstrak GLB dari models bila ingin menyusun adegan lain. Berkas *-source.zip khusus Blender, jangan dimuat ke Render Studio.

| Paket | Isi | Radius ban desain |
|---|---|---|
| scoopy.zip | Prestige Green seri 02, ban 100/90-12 | 0,2424 m |
| ninja.zip | ZX-25R ABS SE seri 02 | depan 0,2929 m dan belakang 0,3059 m |
| avanza.zip | 1.5 G CVT seri 02, 7 kursi, 5 pintu | 0,3202 m |
| supra.zip | Kupe, 2 pintu | 0,332 m |
| carry.zip | Pikap, 2 pintu, pintu bak | 0,285 m |
| jalan.zip | Kelima kendaraan melaju 8 m dalam 6 detik | Sesuai model |
| laguna.zip | Demo asli sepeda kota | Lihat paket lama |
| satria.zip | Demo asli Suzuki Satria FU V1, menunggu tinjauan | Lihat paket lama |

Model baru adalah interpretasi bergaya sederhana tanpa logo, dengan ukuran perkiraan. Foto pada references.json digunakan untuk mempelajari siluet, tidak dibundel. Nama dan merek milik pemegangnya. Tidak ada klaim lisensi atau persetujuan produsen. Perbedaan bentuk dicatat di review. Kabin, sambungan, engsel dan komponen penggerak disederhanakan. Pemeriksaan visual terbatas pada gambar Blender, belum disetujui untuk pengambilan dekat.

## Avanza 1.5 G CVT seri 02

Ninja ZX-25R seri 02 dan Scoopy seri 02 telah disetujui pemilik proyek. Pertahankan paket dan gambar keduanya. Avanza sedang ditinjau.

[Acuan Toyota Indonesia 2022](https://www.toyota.astra.co.id/sites/default/files/2022-07/brochures/leaflet_avanza_q2_0722.pdf). Enam tautan gambar ada di references.json. Dimensi acuan 4.395 × 1.730 × 1.700 mm dengan jarak sumbu 2.750 mm. Lebar badan nominal diukur tanpa aksesori. Lebar model termasuk spion sekitar 2.130 mm. Radius roda dihitung dari ban 195/60 R16.

- Di Putar 3D pilih kamera luar, pengemudi, dasbor atau lihat belakang. Geser waktu ke detik 4,5 untuk melihat empat pintu dan pintu bagasi terbuka. Lampu belakang bagian dalam dan wiper belakang ikut terangkat.
- Tujuh SeatTarget tersusun 2+3+2. Titik pertama di kanan depan. Penempatan karakter, sabuk, dan pemeriksaan benturan belum disiapkan. Kemudi dan roda memiliki kurva demo, instrumen serta tombol hanya visual.
- Untuk memperbarui Avanza saja jalankan dari assets/vehicles setelah semua ZIP kendaraan lain tersedia.

```sh
blender -b --python-exit-code 1 -P build.py -- avanza
blender -b avanza.blend --python-exit-code 1 -P studio-avanza.py -- 0,1,2,3,4,5,6,7,8,9,10,11 14
python3 -c "from pack import *; demo('avanza',2,json.loads((here/'references.json').read_text())[2])"
python3 drive.py
```

## Ninja ZX-25R ABS SE seri 02

[Acuan dimensi Kawasaki Indonesia 2023](https://www.kawasaki-motor.co.id/id-id/sepeda-motor/ninja/supersport/ninja-zx-25r/2023-ninja-zx-25r-abs-se). Desain hijau terinspirasi foto KRT dari beberapa pasar. Grafik dibuat sendiri tanpa logo. Lihat references.json untuk tautan enam foto. Model ini untuk animasi, dengan bentuk optik, panel, instrumen, sambungan dan mekanik yang disederhanakan.

- Acuan panjang 1.980 mm, lebar 750 mm, tinggi 1.110 mm, jarak sumbu 1.380 mm dan titik duduk pengemudi 785 mm. Pengukuran memakai pose lurus.
- Ban 110/70 R17 dan 150/60 R17. Radius nominal berasal dari 215,9 mm ditambah tinggi dinding ban masing-masing. Di jalan.zip kedua roda mempunyai kurva putaran terpisah. Pada perjalanan 8 m, roda depan berputar sekitar 4,35 kali dan roda belakang 4,16 kali.
- Klip Demo menggerakkan roda, garpu, spakbor, setang dan genggaman. Spion terpasang pada fairing tetap. Tampilan TFT, rantai dan pegas bersifat visual statis. Titik kontak belum dipasangkan ke karakter.
- Scoopy seri 02 disetujui pemilik proyek. Pertahankan ZIP dan sumber yang telah terbit. Untuk membangun Ninja saja di direktori ini jalankan perintah berikut. Jalankan drive.py setelah semua ZIP kendaraan tersedia.

```sh
blender -b --python-exit-code 1 -P build.py -- ninja
blender -b ninja.blend --python-exit-code 1 -P studio-ninja.py -- 72045163 16
python3 -c "from pack import *; demo('ninja',1,json.loads((here/'references.json').read_text())[1])"
python3 drive.py
```

## Scoopy seri 02

[Brosur Astra Honda Motor](https://imagewebsite.astra-honda.com/uploads/download/fa-e-brochure-honda-scoopy-1-27112026-033617.pdf#page=8). Perbandingan sudut foto ada di references.json. Warna dan profil mengikuti foto hijau, sedangkan desain panel dan stoplamp juga merujuk foto generasi sama dengan warna berbeda. Tidak menyertakan logo atau tekstur fotografi.

Model GLB saat setang lurus memiliki panjang 1.869,2 mm dan lebar 693 mm. Jarak sumbu 1.251 mm. Titik duduk pengemudi 746 mm, penumpang 793 mm. Radius nominal ban 242,4 mm diperoleh dari 12 inci × 25,4 / 2 + 100 × 0,90. Tinggi model 1.213 mm termasuk spion. Brosur menyebut 1.075 mm, dasar pengukuran tinggi belum dipastikan. Skala selain ukuran teruji adalah perkiraan.

Periksa bentuk dek dan bodi lewat Kanan dan Kiri. Lampu dan Buritan menampilkan detail optik. Panel menunjukkan angka statis. Kemudi memperlihatkan setang saat diputar. Indikator, garis grafis, pelek, sambungan, dan komponen mesin masih interpretasi. Tidak ada klaim presisi manufaktur. Untuk proyek baru, gunakan GLB dan radius terbaru secara berpasangan. Versi pertama tetap tersedia di commit a5db32e.

## Animasi dan pemasangan karakter

GLB baru memakai meter, +Y ke atas, −Z maju, +X kanan. Klip Demo menguji roda pada 0–2 detik, kemudi pada 2–3 detik, kemudian pintu pada 3–6 detik. Rotasi seluruh kendaraan berasal dari tracks proyek. Untuk menggerakkan kendaraan tanpa demo, hapus clip dan tracks. Di jalan.zip, klip Jalan memutar roda sumbu X dengan sudut −jarak/radius. Track posisi menerapkan profil percepatan dan pengereman yang sama pada 24 fps. Gunakan pasangan klip dan track ini bersama. Uji jalan berlatar polos tanpa pengemudi.

SeatTarget adalah titik permukaan kursi. Pada mobil pilih titik depan dengan X positif untuk pengemudi. SteeringWheel adalah pusat setir. Pada motor gunakan HandTarget di bawah kemudi, FootTarget dan PassengerTarget. Nama berulang memiliki akhiran angka. Transformasikan ke ruang dunia setelah animasi. Titik ini belum mengatur tangan dan kaki Sky atau Rose secara otomatis. Belum ada simulasi tabrakan, suspensi, pendakian, suara mesin atau animasi naik dan turun.

Laguna dan Satria memakai +X maju. Paket aslinya disalin utuh. Untuk berkas Blender dan metadata lama jalankan perintah pemulihan. Jangan menimpa sumber yang telah diedit.

## Reproduksi dari akar repo

Blender 4.3, Python 3, Node 22. Bekerjalah pada salinan untuk membangun ulang. Pemutar hanya memerlukan berkas yang sudah diterbitkan.

```sh
python3 assets/handoff/restore_assets.py --extract --output ./hafiz-local-assets
D=assets/vehicles
blender -b --python-exit-code 1 -P $D/build.py -- scoopy ninja avanza supra carry
blender -b $D/scoopy.blend --python-exit-code 1 -P $D/studio-scoopy.py -- 02136745 18
blender -b $D/ninja.blend --python-exit-code 1 -P $D/studio-ninja.py -- 72045163 16
blender -b $D/avanza.blend --python-exit-code 1 -P $D/studio-avanza.py -- 0,1,2,3,4,5,6,7,8,9,10,11 14
python3 $D/pack.py
python3 $D/drive.py
montage $D/scoopy[0-3].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/scoopy.webp
montage $D/scoopy[4-7].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/scoopy-detail.webp
montage $D/ninja[0-3].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/ninja.webp
montage $D/ninja[4-7].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/ninja-detail.webp
montage $D/avanza[0-3].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/avanza.webp
montage $D/avanza[4-7].jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/avanza-detail.webp
montage $D/avanza8.jpg $D/avanza9.jpg $D/avanza10.jpg $D/avanza11.jpg -tile 2x2 -geometry 900x600+0+0 -quality 91 $D/avanza-cabin.webp
for k in supra carry; do
  montage "$D/$k"?.jpg -tile 2x2 -geometry 720x480+0+0 -quality 88 "$D/$k.webp"
done
npm ci
node --import ./tools/dom-stub.mjs --loader ./assets/wardrobe/r16/cdn-loader.mjs $D/test.mjs
npm test
npm run test:motion
```

test.mjs memuat ZIP melalui customScene tanpa layar, memeriksa transformasi di delapan waktu per demo serta kecocokan sudut roda dengan perpindahan pada 145 waktu per kendaraan untuk jalan.zip. Ini tidak memeriksa benturan atau ekspor video.

