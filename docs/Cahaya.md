# Audit cahaya HAFIZ Studio 5.3.74

Untuk produksi, ikuti [panduan aktif Director](../skills/hafiz-3d-director/SKILL.md), [urutan pencahayaan](../skills/hafiz-3d-director/references/lighting.md) dan [air](../skills/hafiz-3d-director/references/effects.md). Panduan pengembangan ada di [AGENTS.md](../AGENTS.md). Catatan versi lama di README dan contoh JSON menjelaskan riwayat atau sintaks. Gunakan folder samples sebagai masukan lengkap untuk packer.

## Jalur sumber

| Kode | Penggunaan |
|---|---|
| studio.js, source-light.js | Pada shot karakter, sources menentukan matahari atau bulan, hingga empat lampu lokal dan api yang sedang menyala. Parameter shadowCenter memindahkan area bayangan tanpa memutar sumber. |
| daylight.js, visual.js, room-light.js | Kunci profil waktu, warna langit, proyeksi jendela dan kontak kaki. Mode langsung menonaktifkan lampu pengisi. skyPower nol juga menghentikan proyeksi jendela. |
| atmosphere.js | Redupkan cahaya siang saat kabut atau hujan sebelum memproses air dan kamera utama. |
| effects.js, water-reflection.js | Api aktif memasok cahaya lokal. Air memakai kamera cermin, kemiringan gelombang, pantulan Fresnel dan warna sumber. |
| bedroom.js, dance-stage.js, looks.js | Lampu kamar, bulan lokal lama, lampu panggung serta preset warna hanya untuk jalur lama. Centang mode langsung tanpa sources di kamar untuk memakai lampu kamar yang aktif bersama penerangan langit. |
| custom.js | Proyek GLB mandiri memakai visual.lights. Maksimal delapan lampu dan dua sumber bayangan. Gunakan look original agar keyframe tetap berlaku. |
| cpu-renderer.js | Perhitungan warna per titik dan kisi tambahan untuk lampu lokal pada kotak besar. Tanpa shadow map penuh. Jalur ini juga menangani gambar cermin. |
| orbit.js, sisipan studio.js | Pencahayaan penampil terpisah dan gambar sisipan. Tidak ikut menyinari panggung utama. |

## Cara menguji

Dari akar repositori jalankan perintah berikut.

```sh
npm ci
npm test
npm run test:motion
python3 tools/sync_director.py --check
python3 skills/hafiz-3d-director/scripts/pack_project.py skills/hafiz-3d-director/samples/water water.zip
```

Unggah water.zip ke Render Studio. Pilih waktu Otomatis dan bandingkan detik 1,4, 4,47, 6,17 dan 7,47. Ulangi dengan urutan mundur. Pada malam hari periksa perubahan cahaya dingin pada air dan api di tepi kolam. Uji lama yang memakai bake harus dikompilasi dengan --bake. Validasi struktur tidak menggantikan pemeriksaan sumber foto untuk pengemasan ulang.

## Batas

WebGL memakai bayangan arah dan satu sumber bayangan lokal pada shot dengan sources. Peta bayangan lampu titik memakai enam sisi. Daerah cahaya yang terhalang di permukaan air diperkirakan dari 32 kotak buram terbesar yang memenuhi syarat pada kisi 33 × 33. Kebocoran cahaya mungkin terlihat di tepi atau pada bentuk lain. Permukaan air menggunakan cermin datar terdistorsi. Belum ada pembiasan bawah air atau simulasi seluruh pantulan antarpermukaan. Lampu dekoratif perlu diberi sumber. Performa bergantung pada perangkat.

## Acuan

- [Three.js, Shadows](https://threejs.org/manual/pages/shadows.html)
- [Three.js, PointLight](https://threejs.org/docs/pages/PointLight.html)
- [Physically Based Rendering, Specular Reflection and Transmission](https://www.pbr-book.org/3ed-2018/Reflection_Models/Specular_Reflection_and_Transmission)
- [GPU Gems 2, Generic Refraction Simulation](https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation)
