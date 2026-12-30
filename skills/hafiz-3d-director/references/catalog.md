# Katalog otomatis Director

Jalankan dari folder hafiz-3d-director dengan Python 3.9 atau lebih baru. Untuk Claude Chat, ekstrak paket Director dahulu di ruang kerja yang mendukung Python. Katalog berjalan offline dan memakai catatan foto yang tersimpan.

1. Siapkan [project.json](../samples/catalog/project.json) dengan karakter, kamera dan durasi. Gunakan environment custom pada shot. Untuk cerita, siapkan locations dan scenes. Generator classroom tidak mendukung katalog.
2. Di folder yang sama, tulis [assets.json](../samples/catalog/assets.json). Satu baris data mewakili satu benda. Jangan menyalin benda yang sama ke objects. Setiap prefix harus unik di seluruh proyek.
3. Untuk benda tambahan di luar katalog, teliti foto nyata dan tulis research.json seperti pada [panduan riset](props.md). Jangan ulangi baris katalog. Sertakan juga sumber GLB jika ada.

```json
[
  {"asset":"studio","prefix":"bg"},
  {"asset":"fan","prefix":"biru","position":[0,0,0],"yaw":15,"scale":0.55,"grounded":true,"play":[1,3.8]},
  {"asset":"books","prefix":"bacaan","position":[1.4,0,0],"scale":0.48}
]
```

```sh
python scripts/pack_project.py samples/catalog contoh.zip --check
python scripts/pack_project.py samples/catalog contoh.zip
```

Ganti samples/catalog dengan folder proyek. Perintah pertama memeriksa data tanpa menyentuh ZIP. Perintah kedua memvalidasi kembali, menulis ZIP sementara dan menguji isinya sebelum mengganti hasil lama. Unggah hanya ZIP hasilnya. Skrip menampilkan ID, jumlah track dan tautan. Foto dan berkas sumber tidak dikirim ke renderer. Periksa kemiripan, kontak dan arah gerak lewat pratinjau. Packer tidak membuka tautan dan tidak mendeteksi semua benturan.

| Kunci | Titik asal dan bagian penting | Gerakan jika play diisi |
|---|---|---|
| fan | fan_base di alas, fan_rotor, fan_tilt, fan_swing | Tombol, motor, arah kepala |
| clock | clock di alas, clock_hammer | Jarum dan pemukul |
| books | books di alas, book3_cover | Buka dan tutup sampul atas |
| phone | hp di tengah, layar ke −Z, hp_volume | Tekan hp_power |
| jug | jug di alas, jug_cap | Angkat tutup |
| jar | jar di alas, jar_cap | Putar dan angkat tutup |
| plant | plant di dasar pot | Diam |
| studio | studio di bidang dasar | Diam |

- Gabungkan prefix dengan garis bawah dan ID lokal. Contohnya biru_fan_rotor. ID akar untuk attachment adalah biru_fan_base. Gunakan huruf kecil di awal ID lokasi dan adegan, kemudian huruf kecil, angka, tanda hubung atau garis bawah. Panjang maksimal 64 karakter.
- position memakai XYZ, yaw dalam derajat terhadap Y dan scale pengali seragam positif hingga 100. Ukuran dasar berbeda antarproduk. Cocokkan dengan tinggi karakter. Posisi dunia tidak dikalikan scale.
- Untuk cerita tambahkan "scene":"ruang1" pada tiap entri. Gunakan ID adegan. Benda muncul pada semua kunjungan ke lokasi adegan itu. Gerak dimulai sesuai waktu lokal adegan terpilih.
- Tanpa play, benda tetap diam. play berisi dua waktu dalam detik lokal [awal,akhir]. Semua kunci digeser dan direntangkan secara proporsional. Pose terakhir ditahan. Periksa kecepatan setelah pemendekan, terutama jarum jam. Untuk gerak manual hilangkan play dan tulis tracks sendiri.
- Aktifkan grounded hanya untuk benda yang selalu bertumpu pada bidang datar. Tidak berlaku untuk phone atau studio. Matikan untuk benda yang diangkat atau dibawa. Ini bayangan kontak, bukan pendeteksi lantai.
- Untuk mengubah bentuk sumber, gunakan asset_builder.py, sesuaikan geometri, periksa ulang referensi dan pakai alur manual. Jangan gunakan assets.json untuk salinan yang sama. Jika juga memakai --bake, gunakan repositori lengkap dengan npm ci. Katalog dirakit dahulu.
