# HAFIZ Studio 5.3.3 • Fokus 3D

Ekstrak paket Studio. Buka render.html di Chrome, pilih Uji-Fokus.zip langsung dan atur Kualitas visual 3D ke Sinematik. Centang Efek fokus 3D. Bandingkan detik 1 (Hafiz), 4 (bola) dan 6 (kembali ke Hafiz). Kamera sengaja dikunci. Coba matikan Efek fokus 3D pada detik 4 untuk melihat selisihnya.

Di HP, mode Otomatis biasanya memilih Ringan. Efek fokus hanya berjalan dalam mode Sinematik yang memerlukan WebGL 2 dan dukungan buffer warna floating point. Jika pilihan itu nonaktif, gunakan perangkat lain yang mendukungnya. Jika pemutaran tersendat, pilih Ringan. Studio tidak memburamkan subtitle yang ditambahkan setelah pemrosesan 3D.

## Arahan untuk pembuat ZIP

Tambahkan properti berikut ke objek cinematic pada satu shot sepanjang 6 detik. Pertahankan properti kamera lain yang sudah ada.

```json
{
  "aperture": 1.6,
  "focusKeys": [
    {"time": 0, "subject": "hafiz"},
    {"time": 1.5, "subject": "hafiz"},
    {"time": 3, "subject": "object:ball"},
    {"time": 4.5, "subject": "object:ball"},
    {"time": 6, "subject": "hafiz"}
  ]
}
```

Gunakan detik relatif dari awal shot, selalu meningkat, maksimal 500 titik. Gunakan ID pemeran atau object: diikuti ID benda. Fokus mengikuti pusat kepala atau pusat batas objek 3D. Ulangi ID untuk menahan fokus. Gunakan dua ID berbeda untuk berpindah halus. Jika subjek hilang, Studio menggunakan sasaran kamera jika tersedia.

aperture mengatur kekuatan efek dari 0 (mati) sampai 2. Nilai bawaan 1. Pada ZIP tanpa focusKeys, Studio memakai cinematic.subject atau sasaran kamera yang tersedia. Tidak ada pergantian fokus otomatis berdasarkan narasi. Efek ini memakai peta kedalaman layar sehingga kaca dan objek transparan dapat terlihat kurang akurat. Mode GLB mandiri memakai jalur render terpisah.
