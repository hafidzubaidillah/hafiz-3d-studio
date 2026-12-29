# Persiapan proyek dengan pustaka eksternal

Studio 5.3.73 tetap menerima ZIP versi 1. Dalam chat tanpa Node dan repositori lengkap, gunakan [contoh yang sudah dihitung](../examples/integration-573.json) sebagai acuan. Gunakan track dan performance biasa untuk perubahan manual. Perubahan ukuran dan letak objek tidak menghitung ulang lintasan.

## Jika tersedia repositori lengkap

Dari akar proyek jalankan perintah berikut di mesin produksi. Penonton cukup membuka ZIP di Studio.

```sh
npm ci
python3 skills/hafiz-3d-director/scripts/pack_project.py examples/integration73 hasil.zip --bake
python3 skills/hafiz-3d-director/scripts/pack_project.py assets/furniture furnitur.zip
```

Gunakan [sumber proyek](https://github.com/hafidzubaidillah/hafiz-3d-studio/blob/main/examples/integration73/project.json) untuk membuat salinan baru. Bidang bake tersedia untuk versi 1. Packer menyimpan hasil ke ZIP tanpa mengubah input. Jangan beri track kedua pada properti yang sama. Semua waktu dalam detik dan vektor memakai XYZ.

- physics.dynamic dan physics.fixed memuat daftar ID objek tingkat atas berbentuk box atau sphere seragam tanpa rotasi awal. Cantumkan lantai dalam fixed. Beri posisi pusat dan ukuran positif. Velocities berupa objek dengan ID sebagai kunci dan vektor kecepatan awal sebagai nilai. restitution dan friction bernilai 0 sampai 1. Maksimal 40 benda dinamis dan 150 benda tetap. Durasi maksimal 30 detik. Rapier menghitung 60 langkah per detik dan menghasilkan 30 sampel per detik. Karakter tidak menjadi collider Rapier.
- navigation.floor menunjuk box datar tanpa rotasi berukuran 2 hingga 32 satuan pada X dan Z. Gunakan obstacles untuk ID box, sphere, cylinder atau cone statis, termasuk yang berotasi. Isi agents dengan actor, from dan to di tinggi permukaan lantai. Gunakan start, end dan speed hingga 4 satuan per detik. Maksimal 24 agen, 80 rintangan, 30 detik. Recast memakai kisi 0,2 dan radius 0,7. Periksa jalan sempit, benda tipis, sudut dan pertemuan kerumunan secara visual. Siapkan ruang untuk berhenti. Atur posisi dan arah yang konsisten di shot berikutnya.
- head adalah daftar isyarat actor, text dan start. Pilihan text adalah nod atau shake head. Hanya rotasi kepala yang diambil dari Three WS Motion. Hindari track absolut pada kepala di saat yang sama.
- reaches adalah daftar actor, side (left atau right), start, end dan target. Target merupakan offset lokal dari bahu dalam pose berdiri dengan panjang 0,12 sampai 0,615 satuan. Uji hasil genggaman setelah gerak badan. Satu jangkauan per lengan per proyek. Gunakan carry untuk benda yang harus mengikuti tangan.
- Gunakan proyek custom terpisah di assets/furniture untuk meja dan kursi GLB. Bentuk sudah dioptimalkan. Untuk GLB lokal tertanam lain gunakan `node tools/optimize-glb.mjs input.glb hasil.glb`. Periksa kembali animasi dan ukuran berkas hasil.
- Untuk tampilan pemeran bawaan pilih FXAA + Vignette di Kualitas visual 3D. Pilihan ini memerlukan WebGL2 dengan dukungan buffer float. Mode Ringan tetap tersedia. Proyek custom memiliki pengaturan visual tersendiri.
