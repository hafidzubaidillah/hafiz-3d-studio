# Integrasi 5.3.73

[Langkah produksi dan cakupan](../skills/hafiz-3d-director/references/integration.md). Versi npm dikunci di package-lock.json. Studio tetap berupa situs statis. ZIP hasil perhitungan memakai track dan performance yang bisa diperiksa di project.json.

| Proyek | Lisensi | Penggunaan |
|---|---|---|
| [Rapier JS](https://github.com/dimforge/rapier.js) 0.19.3 | Apache-2.0 | Fisika benda kaku di Node |
| [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) 0.8.3 | MIT | Raycast vertikal pada segitiga bentuk dasar untuk peta navigasi |
| [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) 0.39.0 | MIT | Navmesh dan Crowd di Node |
| [THREE.IK](https://github.com/jsantell/THREE.IK) 0.1.0 | MIT | IK dua ruas. Alias Math dan getInverse sementara pada Three CommonJS selama solveArm, dipulihkan setelah panggilan |
| [Three WS Motion](https://github.com/nirholas/three-ws-motion) 0.1.0 | Apache-2.0 | Isyarat kepala yang dipetakan ke rig Hafiz |
| [cloth_sim](https://github.com/g30613740/cloth_sim) | MIT | Referensi konsep empat sudut tetap. Implementasi PBD lokal tetap CPU, tanpa menyalin sumber atau shader WebGPU |
| [postprocessing](https://github.com/pmndrs/postprocessing) 6.35.4 | Zlib | Muat modul ESM saat FXAA dipilih. Gunakan mode ringan jika gagal |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) 4.5.1 dan [meshoptimizer](https://github.com/zeux/meshoptimizer) 0.22.0 | MIT | Dedup, prune dan pengurutan data untuk kinerja. Tanpa decoder tambahan atau jaminan pengurangan ukuran |

## Aset furnitur

Model chair.glb dan table.glb dari [Kenney Furniture Kit 2.0](https://kenney.nl/assets/furniture-kit), CC0. Sumber salinan [arsip GitHub](https://github.com/Arcane-WD/MajorProject/tree/c0733d8ec8bf5d4e4d2f2c31a62ababa87a1cb7f/assets/furniture/kenney_furniture-kit), [lisensi paket](https://github.com/Arcane-WD/MajorProject/blob/c0733d8ec8bf5d4e4d2f2c31a62ababa87a1cb7f/assets/furniture/kenney_furniture-kit/License.txt). SHA-256 berkas awal cocok dengan [inventaris openPlan3D](https://github.com/laanlabs/openPlan3D/blob/main/docs/furniture-provenance.json).

Material diberi UV proyeksi dan tekstur [Wood Table 001](https://polyhaven.com/a/wood_table_001) dari [Poly Haven, CC0](https://polyhaven.com/license). Tekstur diffuse JPG diturunkan ke 384 piksel. Model baru disimpan di assets/furniture/models. Untuk mengulang gunakan `node tools/optimize-glb.mjs chair.glb hasil.glb kayu.jpg`. Parameter ketiga mengganti material wood.

## Batas uji

Uji otomatis mencakup pantulan, lintasan dua agen, ketepatan IK, akhir interval, simpul kain, dan pembacaan ulang GLB. Bandingkan pratinjau CPU dan WebGL untuk setiap episode. Waktu ekspor tetap bergantung perangkat. Uji browser dengan WebGL perangkat lunak tidak mengukur performa GPU ponsel.
