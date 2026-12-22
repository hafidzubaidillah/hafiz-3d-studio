# HAFIZ Studio 5.3.1

Ekstrak paket dan buka `render.html` di Chrome. Impor ZIP episode seperti biasa. Bandingkan pada detik yang sama dengan menonaktifkan dan mengaktifkan **Lingkungan hidup**. Pengaturan ini berlaku pada pratinjau dan render. Pilih **Ringan** untuk mengurangi detail tanaman dan bayangan.

## Panduan untuk penulis ZIP

Pada proyek `hafiz-story-v1` dan proyek karakter versi 1, Studio membaca nama lokasi dalam huruf kecil sampai tanda hubung atau garis bawah pertama. Contohnya, `kelas_pagi` memakai tema kelas. Penulis dapat memilih tema dengan menambahkan properti `scenery` pada masing-masing shot. Contoh potongan JSON yang bisa ditambahkan ke sebuah shot:

```json
"scenery": "classroom"
```

| Nilai scenery | Nama lokasi yang dikenali | Detail |
|---|---|---|
| classroom | kelas, classroom | Jam, rak buku, tanaman, jendela, tirai |
| yard | yard, schoolyard, halaman, lapangan | Bendera berkibar, pintu dan jendela sekolah, taman, awan dan burung |
| street | jalan, gerobak, street, village, desa, park, taman, garden | Pepohonan, bunga, langit dan burung. Kanopi dan trotoar tambahan hanya pada susunan rumah yang sesuai. |
| kitchen | rumah, home, kitchen, dapur | Jendela, pot, jam dan wadah dapur |
| cafe | cafe, kantin, canteen | Pot gantung, jendela dan hiasan dinding |
| bedroom | bed, kamar, bedroom | Rak, tanaman dan untaian lampu |
| off | — | Pertahankan latar asli untuk shot ini |

## Penempatan

- Tema menambahkan dekorasi pada set 3D yang sudah dibuat dalam ZIP. Pertahankan lantai di Y = 0 dan kamera menghadap ke arah Z negatif. Gunakan properti scenery yang sama pada shot berurutan di satu tempat untuk menjaga kesinambungan.
- Untuk ruang dalam, mesin mencari dinding belakang berbentuk kotak dengan lebar minimal 6, tinggi minimal 2, kedalaman maksimal 0,65 dan posisi Z di bawah −0,5. Letakkan dinding dalam grup ruangan bila dekorasi perlu mengikuti animasi grup.
- Tata letak halaman mengasumsikan gedung sekolah berpusat di Z = −6. Gunakan off bila latar memiliki skala berbeda atau dekorasi bertabrakan dengan properti.
- Lokasi khusus yang tidak dikenali, panggung sunset dan pemutar model GLB terpisah mempertahankan latar aslinya. Uji beberapa frame sebelum merender proyek panjang.
