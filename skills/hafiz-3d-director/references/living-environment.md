# Location design

Scale the work to the brief. Keep approved locations intact during unrelated edits. A close-up can use a tabletop and the visible background. A wide moving shot may need a floor plan, roof, adjoining spaces, plausible entrances and clear sightlines. Add inhabitants or ambient motion when they help the action. Empty or quiet spaces are valid.

## Suasana sehari-hari • Studio 5.3.68

Mulai dari kegiatan yang sedang berlangsung. Sisakan ruang di belakang wajah, barang yang dipegang, tulisan dan arah jalan. Utamakan sedikit kelompok benda yang punya hubungan langsung dengan tempat. Gunakan satu gerakan kecil di latar bila membantu. Hindari gerakan serempak. Periksa dari kamera akhir, termasuk saat orang lewat.

- Kampung pagi cocok dengan pot di tepi teras, jemuran bergerak pelan dan jalan yang lapang. Gang sepi setelah hujan bisa tetap kosong.
- Di warung, tempatkan penjaga di belakang meja, dengan rak dan barang dagangan di sisinya. Untuk transaksi, gunakan satu pembeli dan penjual terlebih dahulu. Tambah antrean bila cerita memerlukannya.
- Di halaman sekolah, pilih kegiatan sesuai jam. Seorang teman yang menyapa cukup untuk awal pagi. Saat istirahat, pisahkan kelompok kecil dan arah pandang mereka. Di kelas dan ruangan lain terapkan prinsip serupa dengan properti dan pemeran yang ditulis di proyek.

Atur di setiap shot, misalnya `"scenery":"warung","dressing":"balanced"`. Pilihan tersedia pada village, warung, market, street dan yard. Pertahankan pilihan yang sama saat berganti sudut pada lokasi yang sama.

- Tanpa dressing, lokasi custom yang kosong atau hanya berisi lantai datar memakai balanced. Jika ada empat pemeran terlihat atau lebih dalam salah satu shot lokasi itu, latarnya menggunakan quiet sepanjang lokasi. Pemeran dihitung dari shot.cast yang terlihat dan Hafiz bila ditampilkan. Lokasi dengan properti khusus mempertahankan tampilan lama. Pilih classic bila ingin mengunci tampilan lama.
- balanced menambahkan rincian sesuai tempat. quiet mengurangi detail kecil dan gerak latar. scenery off mematikan semua dekorasi bawaan. Aktifkan Lingkungan hidup di Studio untuk melihat dekorasi.
- Tambahkan pemeran melalui cast dan performance. Sistem tidak membuat orang secara otomatis. Untuk shot.cast pakai ekspresi neutral atau surprised. Untuk happy dan ekspresi lain gunakan performance.
- Dekorasi bawaan bersifat visual. Rencanakan jalur dan kontak secara manual. Untuk warung dan pasar, pusat kios berada di X −4.2, 0 dan 4.2. Tempatkan penjual dekat pusat kios pada Z −2.78 dan pembeli di Z 0 atau lebih. Jaga jalur utama pada Z 0 sampai 3.3. Untuk benda yang akan dipegang, buat properti bernama di proyek.
- Lihat examples/morning-568.json. Sesuaikan pencahayaan dan jumlah orang dengan waktu, lokasi dan cerita. Referensi foto untuk contoh warung tersedia di [Daya](https://www.daya.id/kisah-sukses/usaha/tak-gentar-hadapi-minimarket).

## Layout and continuity

Use [the shared geometry catalog](engine-reference.md) and [real-object research](props.md) before modeling. Keep one consistent scale. Model what can be seen through doorways, reflections and camera movement. Use actual openings where actors pass. Keep aisles, door swings, seated elbows and camera paths clear. Check the frame edges and background at both ends of each move. Use built-in scenery when it fits the project.

## Detail yang terlihat kamera

Utamakan detail yang menjelaskan tempat meskipun ruangan sepi. Cek bingkai terdekat, terlebar, awal, tengah, akhir dan area yang terungkap saat kamera berputar. Sisakan ruang tenang di belakang wajah, tangan, roda dan tulisan.

- Bedakan [bahan](materials.md) menurut arah serat, ukuran pola dan kilap. Terapkan pada bagian yang terlihat. Untuk aspal, plaster abu gelap bisa mendekati butiran halus.
- Perlihatkan sambungan, ketebalan, penyangga dan celah yang masuk akal. Letakkan bekas pakai di titik sentuh. Jaga jarak antarmuka bidang agar tidak berkedip.
- Sejajarkan ban, kaki dan furnitur dengan penopangnya. Periksa arah bayangan terhadap [sumber cahaya](lighting.md). Jaga kontras terkuat pada aksi, sederhanakan latar jauh dan tutup ujung set.
- Untuk jalan, pilih sambungan trotoar, saluran air dan bilah pagar. Untuk kamar, utamakan pertemuan lantai dan dinding, lipatan kain serta bayangan kaki ranjang. Untuk kelas, perhatikan rangka meja dan keterbacaan papan.
- Gunakan kembali bahan. Kurangi geometri tersembunyi yang tidak memengaruhi bayangan atau pantulan. Saat diputar, perlebar garis yang bergetar atau kurangi kontrasnya. Hindari blur dan noise berlebih.

## Activity and detail

For groups, stagger arrivals, gestures, reactions and gaze. Track each actor's destination and prop ownership. Attach small details to their parent objects. Use readable text for visible signs and controls. A shelf label in a wide shot may need only a color block. Prefer detail close to the camera. Rank objects by story relevance and screen size when reducing cost.

Use shot-local camera keys for optical zoom or camera travel. Use a continuous target through the move. For a story, key props in scene-local seconds and preserve their state across cuts. Keep absolute target/property tracks unique. Use supported additive accents only for eligible actor joints.

## Review

Check footing, contact, scale, clipping, labels, important expressions and continuity at the start, end and extremes of motion. Report what was actually checked. A school courtyard, a particular shot duration or a target object count is not a delivery requirement.

## Penyutradaraan setiap episode

Sebelum membuat timeline, petakan setiap perubahan cerita ke waktu audio, hal yang perlu dilihat, sudut yang menjelaskannya, posisi tangan dan barang, serta akibat yang terlihat. Gunakan peta ini di semua AI. Sesuaikan jumlah potongan dengan aksi.

- Masuk saat kegiatan sudah berjalan. Sisakan ruang untuk judul di gambar pertama. Perlihatkan arah tujuan dan hubungan tokoh dengan tempat. Jika ada kejutan di belakang tokoh, bingkai lewat pintu atau jendela dan jaga siluetnya.
- Ketika berjalan, ikut dari belakang sedikit lebih tinggi bila jalan penting. Arahkan pandangan lebih dulu ke tujuan, belok mengikuti lintasan, lalu perlambat kamera saat langkah terakhir. Pakai sudut tiga perempat untuk reaksi. Pertahankan arah layar antarbidikan.
- Saat tangan bekerja, lihat dari serong atas agar tangan, benda dan bidang tumpu terbaca bersama. Untuk benda kecil, dekatkan kamera. Gunakan POV bila penonton perlu membaca apa yang dilihat tokoh. Sambung potongan saat gerakan berlanjut. Tahan cukup lama untuk membaca akibatnya.
- Contoh orisinal di kios. Hafiz mendekati meja. Dari atas bahu terlihat roti dan tempat kembalian. Tatapan turun, berat badan bergeser, tangan masuk saku, uang keluar mengikuti tangan, menyentuh baki lalu dilepas. Potong ke wajah saat ia melihat baki kosong di sisi penjual. Jaga posisi roti dan uang pada potongan berikutnya.
- Tempatkan detail sesuai fungsi. Misalnya sisi baki yang sering tersentuh lebih kusam, rak terisi sebagian, pintu menyediakan jalur masuk. Jaga kontras latar di bawah subjek. Tentukan arah cahaya dari matahari, bulan atau lampu, lalu periksa bayangan kaki, bawah benda dan pantulan. Jangan tambahkan lampu tanpa alasan untuk mengatasi wajah gelap. Ubah posisi subjek atau eksposur dahulu.
- Tinjau awal, titik sentuh, lepas dan akhir tiap aksi dari kamera final. Putar juga lintas potongan pada kecepatan normal. Cek selip kaki, tangan menembus, benda melayang, garis pandang, tulisan tertutup dan perubahan ukuran. Gunakan pose yang sesuai tujuan. Tidak perlu menggerakkan kamera bila komposisi diam lebih jelas.

Catatan studi dari sampel video pengguna 111,7 detik, waktu dibulatkan. Pada 0,0 dtk jendela membingkai tokoh kedua. Pada 26,7 dtk satu benda memenuhi gambar. Pada 40,0 dtk sudut tinggi menunjukkan pekerjaan tangan. Pada 80,0 dtk tampak atas memperjelas hubungan empat catatan. Pada 93,3 dtk pintu memberi kedalaman. Ambil fungsi tiap sudut, buat komposisi dan karakter sendiri.
