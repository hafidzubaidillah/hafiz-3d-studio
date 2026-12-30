# HAFIZ Studio 5.3.5 • Material dan tekstur

Ekstrak paket Studio dan buka render.html. Di tab Project, pilih Uji-Material.zip tanpa mengekstrak ZIP kecilnya. Geser waktu ke detik 1 untuk tampilan kelas, detik 4 untuk detail meja, dan detik 7 untuk lantai. Matikan dan nyalakan Material dan tekstur untuk membandingkan gambar pada waktu yang sama. Pilihan ini juga berlaku saat merender.

## Menentukan bahan dari ZIP

Di project.json, tambahkan surface pada objek primitif di objects atau children. Contoh papan meja berikut menggunakan satuan ukuran adegan.

```json
{
  "id": "papan_meja",
  "type": "box",
  "position": [0, 0.82, 1.8],
  "size": [3.9, 0.17, 1.44],
  "color": "#cb8146",
  "surface": "wood"
}
```

| Nilai surface | Hasil |
|---|---|
| wood | Serat kayu untuk meja atau kursi |
| planks | Lantai kayu dengan sambungan papan |
| plaster | Dinding berbutir halus |
| tile | Ubin dengan garis nat |
| fabric | Pola tenun halus |
| ceramic | Permukaan keramik mengilap |
| metal | Pantulan logam |
| glass | Kaca transparan dengan tepi berkilau |
| plain | Pertahankan tampilan lama untuk objek ini |

Jika surface kosong atau tidak dikenali, Studio memperkirakan bahan dari ukuran, posisi lokal dan warna balok. Koreksi hasil yang kurang sesuai dengan menulis surface secara eksplisit untuk setiap benda. Nilai pada grup tidak diwariskan. Warna dasar tetap mengikuti color.

## Batas versi ini

Tekstur dibuat secara lokal dan dipakai ulang antarbenda. Di luar mode sources, pantulan material dapat memakai gambar lingkungan studio sintetis yang tetap. Efek water memakai jalur pantulan terpisah. Objek bergerak di sekitar kaca atau logam tidak tercermin secara langsung. Kaca tidak membiaskan gambar dan tidak melempar bayangan pekat. Beberapa lapis kaca bisa tampak kurang akurat. Fitur ini berlaku untuk objek geometris dari ZIP. Karakter, GLB mandiri dan dekorasi otomatis terpisah tidak diubah. Jika perangkat terasa lambat, pilih kualitas Ringan atau nonaktifkan Material dan tekstur.
