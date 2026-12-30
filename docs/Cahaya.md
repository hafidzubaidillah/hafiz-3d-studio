# HAFIZ Studio 5.3.4 • Cahaya lingkungan

Ekstrak paket Studio, buka render.html, lalu di tab Project masukkan Uji-Cahaya.zip tanpa mengekstraknya. Pilih Otomatis di Cahaya lingkungan dan Sinematik di Kualitas visual 3D. Geser waktu ke detik 1, 4, 7 dan 10 untuk melihat pagi, siang, sore dan malam. Untuk pembanding pada waktu yang sama, pilih Asli · V5.3.3. Kembalikan ke Otomatis setelah selesai.

## Pengaturan ZIP

Tambahkan "timeOfDay": "morning" pada tingkat utama project.json atau satu elemen shots. Gunakan morning, noon, sunset atau night. Nilai adegan mengalahkan nilai proyek. Contoh satu shot untuk proyek yang telah mendefinisikan lokasi kelas.

```json
{
  "start": 0, "end": 3, "environment": "custom", "location": "kelas",
  "timeOfDay": "sunset", "motion": "idle", "camera": "wide",
  "eye": [0, 2.12, 5.85], "target": [0, 1.42, 0]
}
```

Pilihan waktu manual berlaku untuk semua adegan biasa selama pengaturan itu dipilih. Pilihan tersebut tidak menulis ulang ZIP. Pengaturan cinematic.lighting, look khusus, lampu mati dan panggung tari khusus mempertahankan pencahayaan bawaan. Tanpa timeOfDay, Otomatis memilih siang untuk adegan biasa dan mempertahankan suasana kamar tidur bawaan. GLB mandiri memakai renderer terpisah.

## Performa dan batas efek

Mode Ringan menerapkan warna dan arah cahaya. Mode Sinematik juga menghaluskan bayangan dan memproyeksikan pola cahaya dari jendela bawaan kelas, dapur dan kantin jika Lingkungan hidup aktif. Proyeksi menggunakan kedalaman titik yang terlihat di layar. Pantulan memakai cahaya pengisi. Keduanya merupakan pendekatan waktu nyata dan tidak menghitung seluruh jalur pantulan atau penghalang. Jendela buatan pengguna di ZIP belum dikenali otomatis.
