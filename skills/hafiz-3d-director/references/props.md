# Benda 3D dengan bagian bergerak

Sebelum membuat benda penting, gunakan foto pengguna bila ada. Cari foto produk nyata di internet jika akses tersedia. Utamakan halaman produsen, gambar depan dan samping, spesifikasi dimensi, serta petunjuk gerak. Catat URL sumber dan bedakan ukuran resmi dari perkiraan. Jika pencarian gagal, nyatakan keterbatasannya. Jangan mengaku sudah melihat foto. Hindari mengunduh model atau tekstur berlisensi tanpa izin. Buat geometri sendiri.

## Cara membangun

1. Cocokkan siluet, rasio tinggi, lebar dan kedalaman. Gunakan satu skala untuk seluruh bagian benda dan bandingkan dengan tinggi tokoh. Detail yang penting di kamera dekat termasuk tepi, celah, engsel dan kontrol.
2. Beri satu group induk per benda dan awalan ID unik per salinan. Letakkan bagian tetap di dalamnya. Buat group terpisah pada setiap engsel, poros atau rel. Posisikan geometri anak relatif terhadap pusat gerak. Jangan gabungkan bagian bergerak dengan badan ketika mengoptimalkan mesh.
3. Gunakan track rotation dalam radian untuk engsel dan poros. Gunakan position lokal untuk tombol dan rel. Key position harus memuat ketiga koordinat lokal, termasuk sumbu yang tetap. Pada group berputar gunakan titik awal dan akhir yang benar, bukan reset kembali ke nol setiap putaran. Satu track absolut per properti per target sepanjang proyek.
4. Gerakkan hanya bagian yang diperlukan cerita. Simpan bagian pasif sebagai group yang bisa digunakan lagi. Periksa awal, tengah, ekstrem, akhir dan seek mundur. Pastikan alas diam, tidak ada bagian melayang, tidak ada penetrasi yang tidak disengaja, dan tangan menyentuh kontrol sebelum benda merespons. Jaga batas total 2000 node dan kedalaman 12. Gunakan versi sederhana untuk latar jauh.

| Benda | Bagian tetap | Poros atau rel | Anak yang ikut bergerak |
|---|---|---|---|
| Pintu | Kusen | Engsel di tepi, Y | Daun dan gagang. Gagang punya poros sendiri |
| Lemari | Rangka | Rel laci, Z lokal | Laci, pegangan dan isi |
| Mobil | Bodi relatif terhadap akar mobil | Kemudi roda depan Y lalu poros roda X | Ban dan pelek, terpisah dari pintu |
| Laptop | Alas dan papan ketik | Engsel belakang, X | Layar, bingkai dan kamera |
| Kipas | Alas dan tiang bawah | Ayun Y, kemiringan X, rotor Z | Kisi mengikuti kepala saja, bilah mengikuti rotor |

## Contoh kipas meja

Referensi bentuk dan spesifikasi [Igenix DF1210BL](https://www.igenix.co.uk/products/12-inch-desk-fan-3-speed-black). Ukuran produk 47 × 34 × 23 cm (tinggi × lebar × kedalaman), tiga tingkat kecepatan, osilasi dan kemiringan. Model orisinal ini memakai proporsi mendekati produk. Kisi disederhanakan. Warna tombol, bentuk bilah, sudut gerak, kecepatan dan waktu tombol adalah pilihan animasi. Tidak ada simulasi motor atau kendali interaktif.

Jalankan dari folder skill menggunakan Python standar.

```python
from scripts.desk_fan import desk_fan
body, motion = desk_fan(prefix="meja1", origin=(1, 1.35, 0), units_per_metre=1.8)
project["objects"].append(body)
project.setdefault("tracks", []).extend(motion)
```

origin adalah pusat alas tepat di permukaan meja. Contoh gerak berlangsung lima detik, sesuaikan waktu key dengan durasi adegan. Untuk kipas mati pakai body saja. Untuk kipas yang berputar tanpa menoleh, pilih hanya track meja1_rotor. Untuk perubahan kecepatan ubah kemiringan kurva sudut terhadap waktu. Jangan sekaligus menggerakkan meja1_guard. Dalam format cerita, masukkan body ke objects lokasi dan motion ke tracks adegan. Contoh lengkap dalam examples/desk-fan.json memperbesar produk untuk kamera demonstrasi.

| ID relatif | Kontrol |
|---|---|
| base | Memindahkan seluruh benda |
| key0, key1, key2, key3 | Masing-masing dapat ditekan sepanjang Y lokal |
| swing | Kepala menoleh beserta seluruh komponen di atas tiang |
| tilt | Kepala menunduk atau mendongak, termasuk motor dan kisi |
| pin | Tombol osilasi di atas motor |
| rotor | Poros bersama untuk blade1, blade2, blade3 |
| guard | Pelindung yang tetap diam terhadap motor |
