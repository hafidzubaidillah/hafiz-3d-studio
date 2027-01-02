# Garasi HAFIZ Studio

[Buka Garasi](https://hafidzubaidillah.github.io/hafiz-3d-studio/assets/vehicles/) · [Render Studio](https://hafidzubaidillah.github.io/hafiz-3d-studio/render.html)

Pilih kendaraan, periksa empat gambar atau jalankan Putar 3D pada perangkat WebGL 2. Seret untuk berputar dan gulir untuk memperbesar. Kontrol lampu mengubah emisi material pada model baru, tanpa proyeksi sorot. Tombol ZIP menyediakan proyek hafiz-custom-v1. Ekstrak GLB dari models bila ingin menyusun adegan lain. Berkas *-source.zip khusus Blender, jangan dimuat ke Render Studio.

| Paket | Isi | Radius ban desain |
|---|---|---|
| scoopy.zip | Skuter, jok dan pijakan, kemudi | 0,251 m |
| ninja.zip | Motor sport, visor dan jok bertingkat | 0,310 m |
| avanza.zip | MPV, 3 baris, 4 pintu | 0,311 m |
| supra.zip | Kupe, 2 pintu | 0,332 m |
| carry.zip | Pikap, 2 pintu, pintu bak | 0,285 m |
| jalan.zip | Kelima kendaraan melaju 8 m dalam 6 detik | Sesuai model |
| laguna.zip | Demo asli sepeda kota | Lihat paket lama |
| satria.zip | Demo asli Suzuki Satria FU V1, menunggu tinjauan | Lihat paket lama |

Model baru adalah interpretasi bergaya sederhana tanpa logo, dengan ukuran perkiraan. Foto pada references.json digunakan untuk mempelajari siluet, tidak dibundel. Nama dan merek milik pemegangnya. Tidak ada klaim lisensi atau persetujuan produsen. Perbedaan bentuk dicatat di review. Kabin, sambungan, engsel dan komponen penggerak disederhanakan. Pemeriksaan visual terbatas pada gambar Blender, belum disetujui untuk pengambilan dekat.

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
python3 $D/pack.py
python3 $D/drive.py
for k in scoopy ninja avanza supra carry; do
  montage "$D/$k"?.jpg -tile 2x2 -geometry 720x480+0+0 -quality 88 "$D/$k.webp"
done
npm ci
node --import ./tools/dom-stub.mjs --loader ./assets/wardrobe/r16/cdn-loader.mjs $D/test.mjs
npm test
npm run test:motion
```

test.mjs memuat ZIP melalui customScene tanpa layar, memeriksa transformasi di delapan waktu per demo serta kecocokan sudut roda dengan perpindahan pada 145 waktu per kendaraan untuk jalan.zip. Ini tidak memeriksa benturan atau ekspor video.

