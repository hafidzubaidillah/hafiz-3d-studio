# HAFIZ Studio 5.3.6 • Atmosfer

Ekstrak paket Studio, buka render.html, lalu di tab Project masukkan Uji-Atmosfer.zip tanpa mengekstrak ZIP kecilnya. Pilih Atmosfer → Otomatis dan Kualitas visual 3D → Sinematik. Biarkan Lingkungan hidup aktif. Untuk membandingkan pada detik yang sama, pilih Atmosfer → Mati.

| Detik uji | Nilai atmosphere | Efek |
|---|---|---|
| 1 | dust | Debu dan berkas cahaya di kelas |
| 4 | fog | Kabut yang semakin pekat di kejauhan |
| 7 | rain | Hujan miring dan langit mendung |
| 10 | leaves | Daun berputar dan jatuh tertiup angin |

## Untuk pembuat ZIP

Dalam project.json, tulis properti atmosphere di tingkat proyek atau pada tiap elemen shots. Nilai per adegan lebih diutamakan. Contoh untuk lokasi yard yang sudah terdaftar di proyek.

```json
{
  "start": 0, "end": 3, "environment": "custom",
  "location": "yard", "motion": "idle", "camera": "wide",
  "atmosphere": "rain", "timeOfDay": "noon",
  "eye": [0, 2.2, 6.25], "target": [0, 1.5, 0]
}
```

Pilih satu efek per adegan. Gunakan off untuk mematikan efek. Pada mode Otomatis, adegan tanpa arahan memakai debu dan sinar lembut jika ada jendela bawaan dengan pencahayaan pagi, siang, atau sore. Adegan lain tetap seperti sebelumnya. Pilihan manual di web berlaku lintas adegan dan tidak menulis ulang ZIP.

## Batas efek

- Dalam mode Ringan jumlah partikel berkurang. Berkas cahaya memerlukan mode Sinematik, jendela bawaan di kelas, kantin atau dapur dan cahaya siang hari. Lampu khusus atau cahaya malam tidak menghasilkan berkas tersebut.
- Pada preset siang hari, hujan juga meredupkan cahaya dan mengubah warna langit. Pengaturan lampu khusus tetap diutamakan.
- Gunakan hujan dan daun pada adegan luar ruangan. Partikel mengikuti waktu proyek dan memakai ketinggian tanah standar. Efek belum mendeteksi atap, benturan, genangan atau permukaan yang basah.
- Pengaturan ini berlaku pada jalur render Studio, di luar mode GLB mandiri. Jika pemutaran lambat, gunakan mode Ringan atau matikan Atmosfer.
