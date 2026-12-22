# HAFIZ Studio 5.3.2 • Kamera sinematik

Ekstrak paket Studio, buka render.html di Chrome, lalu pilih Uji-Kamera.zip tanpa mengekstrak ZIP kecil itu. Geser waktu ke detik 1, 4, 8 dan 10. Matikan dan nyalakan Kamera sinematik untuk melihat perbedaan pada tiang, wajah, gerak berjalan, lalu bola. Opsi kualitas visual Sinematik terpisah dari pengaturan kamera.

## Menulis arahan dalam project.json

Contoh satu elemen shots untuk lokasi kelas yang sudah terdaftar di proyek.

```json
{
  "start": 0, "end": 3, "environment": "custom", "location": "kelas",
  "motion": "idle", "position": [0,0,0], "camera": "wide",
  "cinematic": {
    "camera": [{"time": 0, "eye": [0,2.4,7], "target": [0,1.6,0], "fov": 38}],
    "subject": "hafiz", "size": "medium", "move": "arc"
  }
}
```

- Gunakan ID aktor atau object:ball untuk benda ber-ID ball. Arah awal mengikuti eye dan target. Pastikan subjek terlihat sepanjang adegan. Pisahkan adegan saat benda muncul atau menghilang.
- size menerima close, medium atau full. Untuk benda kecil, gunakan close. Untuk menampilkan kaki, pilih full.
- move menerima push (mendekat), pull (menjauh), arc (melengkung) atau hold (tanpa gerak tambahan). hold tetap mengikuti subjek.
- Gunakan "avoid": false di dalam cinematic untuk mempertahankan sisi kamera. Gunakan "locked": true agar kamera asli dipakai persis.
- Pada ZIP lama, Studio mencoba mengenali wajah di dekat sasaran kamera. Untuk memastikan detail benda tetap persis sesuai rencana, kunci sudutnya. Arahkan subject secara eksplisit jika ada beberapa orang berhimpitan.

## Batas pengujian

Studio mencoba hingga sepuluh sudut pada 7–19 titik waktu dan memakai satu koreksi arah per adegan. Benda transparan dan penghalang yang melintas sangat cepat bisa luput. Jika semua sisi tertutup, ubah posisi awal kamera. Pemeriksaan pertama bisa menambah waktu saat membuka adegan. Mode GLB mandiri, kelas massal dan panggung gerak khusus memakai kamera masing-masing. Paket ini untuk uji lokal dan tidak mengubah web publik.
