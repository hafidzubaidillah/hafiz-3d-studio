## Permanent cast

Use the same identity value in every episode. Each supporting player has one stable lowercase alias for shots, performance, dialogue, attachments and animation targets. Include only participating cast members. Hafiz is implicit as hafiz. Never add him to cast.

| Alias | Identity | Role |
|---|---|---|
| hafiz | HAFIZ_001 | Lead, navy hoodie, H emblem, watch |
| mama | MAMA_002 | Mother, sage hijab |
| papa | PAPA_003 | Father, rectangular glasses |
| hana | HANA_004 | Younger sister, twin tails |
| atqo | ATQO_005 | Older brother, center part |
| raka | RAKA_006 | Best friend, curls and round glasses |
| naufal | NAUFAL_007 | Best friend, headphones |
| bu_ratna | BU_RATNA_008 | Teacher, berry hijab |
| pak_bayu | PAK_BAYU_009 | School guard, cap |
| bu_sari | BU_SARI_010 | Vendor, bun and apron |
| nisa | NISA_011 | Classmate, bob and star pin |
| bimo | BIMO_012 | Classmate, short spikes and stripes |

Use universe "hafiz-v1", character "HAFIZ_001" and motionRig "articulated". A supporting declaration uses id and either identity or npc, with optional outfit or wardrobe. Optional outfit values are default, school, sport, sleep. Set the lead's outfit on the project. Clothes are project-wide. Do not override hair, faces, proportions or individual joint scales to change identity. Keep locations and props flexible. No mandatory batik theme.

## wardrobe, NPCs and pose targets

Use the existing HAFIZ_001 actor, registered identities for recurring family and friends, and extra actors with unique aliases for other roles. Set universe "hafiz-v1" and motionRig "articulated". Never rebuild the lead from primitives. Example in examples/wardrobe-546.json.

- For Hafiz set project-level `"wardrobe":{"style":"blazer","top":"#163856","trim":"#326482","pants":"#223040","shoes":"#422E29"}`. Supporting actors use their own wardrobe field. Choose wardrobe OR legacy outfit. Styles: shirt, hoodie, blazer, apron. Colors optional, six-digit hex. Clothing persists across scenes. No cloth simulation.
- In cast, choose either a registered identity or a procedural NPC, e.g. `{"id":"seller","npc":{"cut":"hijab","scarf":"#216857","glasses":true},"wardrobe":{"style":"apron","trim":"#9A342C"}}`. Cuts: crop, part, curl, spike, bob, bun, hijab. Optional NPC skin and hijab scarf colors use hex, height scale .8–1.15, glasses boolean. Hair remains black. The 30 supporting actor limit includes registered characters. Use fewer simultaneous actors on low-memory devices. Each visible alias needs a shot.cast entry. Stagger reactions.
- In idle, talk or sit performance clips use `"pose":{"head":[0,-0.25,0.08],"rightArm":[-0.85,0,1.15],"rightElbow":[-1.2,0,0.12]}`. Sparse absolute local XYZ radians blend in/out over up to .25s. Per-axis limits: head .85, spine .42, left/right Arm, Elbow and Hand 2.4. No travel, pivot, leg or root pose targets. LookAt owns head and spine. Active attachments suppress targets. Joint tracks are applied last. Inspect hands and clothing in the renderer for intersections.

## Lapisan karakter dan aksesori

Studio 5.3.72 membaca `wearables` pada proyek versi 1 atau di setiap scene cerita. Waktu lokal dalam detik, mulai inklusif, akhir eksklusif. Di luar interval benda dikenakan. Maksimal 300 interval per proyek. Satu slot per karakter tidak boleh punya interval tumpang tindih. Kelas otomatis dan proyek GLB terpisah belum mendukungnya.

```json
"wearables": [
  {"actor":"mama","slot":"hijab","at":"stored","start":1,"end":4},
  {"actor":"hafiz","slot":"rightShoe","at":"rightHand","position":[0,-0.2,0.12],"start":2,"end":3},
  {"actor":"hafiz","slot":"rightShoe","at":"world","position":[1,0,0],"rotation":[0,0.4,0],"start":3,"end":5}
]
```

- Semua karakter termasuk NPC memiliki top, bottom, leftShoe, rightShoe, leftSock dan rightSock. Kaus dasar dan celana pendek tetap menutup tubuh. Kaus kaki terlihat saat sepatu dilepas, kecuali jika kaus kaki juga dilepas. Tidak ada slot untuk melepas lapisan dasar.
- Hafiz memiliki watch. Mama, Bu Ratna serta NPC cut hijab memiliki hijab dan brooch. Rambut hitam muncul saat hijab dilepas. Bros mengikuti hijab kecuali diarahkan sendiri.
- Papa, Raka dan NPC berkacamata memiliki glasses. Naufal memiliki headphones. Pak Bayu memiliki cap. Hana memiliki leftBow dan rightBow. Bimo atau NPC spike memiliki headband. Nisa atau NPC bob memiliki hairpin. Bu Sari atau NPC bun memiliki hairTie.
- Tie memakai nama tie untuk school atau blazer. Apron memakai apron untuk Bu Sari default atau wardrobe apron. Hana dan Nisa default memiliki bowTie. Aksesori seragam mengikuti visibilitas top saat dikenakan.
- stored berarti disimpan di luar layar. world memerlukan position XYZ dunia. leftHand dan rightHand memakai offset lokal position opsional. Titik acuan berada di tengah alas model lepas. rotation dalam radian XYZ. Gunakan to dan rotationEnd untuk interpolasi halus dalam satu interval. Jangan beri parameter transformasi pada stored.
- Perubahan status berlangsung tepat pada batas interval. Sesuaikan posisi tangan dengan pose dan periksa kontak dari dua sudut atau gunakan potongan kamera. Untuk gerak dua tangan, lipatan dan gravitasi pilih [mode cloth](fabric.md). Perpindahan antaraktor masih manual. Jangan membuat benda duplikat atau menggunakan tangan yang sedang memegang properti lain.

### Seluruh kostum sekaligus

Gunakan contoh [empat karakter dewasa](../examples/layers-571.json) untuk melihat hasil sebelum dan sesudah potongan kamera.

```json
{"actor":"mama","slot":"all","at":"stored","start":2,"end":6}
```

Masukkan baris itu dalam daftar wearables. Seluruh slot terdaftar disimpan di luar layar, termasuk kedua kaus kaki. Jangan tambahkan interval slot lain yang bertumpuk untuk aktor itu. Untuk memperlihatkan letak benda satu per satu, ganti all dengan baris terpisah. Profil olahraga khusus Mama, Bu Ratna dan Bu Sari memakai atasan olahraga pendek dan celana berpinggang tinggi. Pemeran lain dan NPC memakai kaus panjang hingga pinggang. Kostum dasar mengikuti identitas dan tidak dapat dilepas. Mode ini hanya berlaku pada komponen yang terdaftar di model. Atur objek proyek tambahan melalui attachments dan tracks.
