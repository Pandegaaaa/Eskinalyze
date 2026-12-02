# Eskinalyze

**Sistem pakar berbasis web untuk merekomendasikan rutinitas perawatan wajah** sesuai jenis dan keluhan kulit (kulit berminyak, kering, berjerawat, sensitif, berflek gelap, tanda penuaan, dan kulit kusam). Pengguna memilih gejala beserta tingkat keyakinannya; aplikasi menyimpulkan kondisi kulit yang paling mungkin, menampilkan aturan yang aktif, merinci perhitungan nilai kepastiannya, dan memberi langkah perawatan.

Metode: **Forward Chaining** (penalaran maju berbasis aturan) dan **Certainty Factor** (nilai kepastian).

| Keterangan | Isi |
|---|---|
| **Nama** | Pandega Setiawan |
| **NIM** | 241011400467 |
| **Mata kuliah** | Kecerdasan Buatan |
| **Domain** | Rekomendasi rutinitas skincare dan perawatan wajah |
| **Demo online** | [eskinalyze.netlify.app](https://eskinalyze.netlify.app) |

> **Disclaimer.** Eskinalyze bersifat edukatif dan hanya membantu memberi rekomendasi rutinitas awal. Hasilnya **bukan diagnosis medis** dan **bukan pengganti dokter kulit (dermatologis)**. Bila muncul bengkak, lepuh, nyeri hebat, nanah, atau kemerahan yang menyebar, hentikan produk yang dipakai dan segera konsultasikan ke dokter. Untuk flek atau tahi lalat yang berubah bentuk, warna, atau ukuran, periksakan ke dokter kulit.

---

## 1. Teknologi dan Cara Menjalankan

**Teknologi:** HTML, CSS, dan JavaScript murni (tanpa framework, tanpa dependensi, tanpa proses build). Tema antarmuka: Neumorphism gelap.

**Prasyarat**
- Browser modern (Chrome, Edge, Firefox, atau Safari).
- Opsional: [Node.js](https://nodejs.org) 18 atau lebih baru, hanya untuk menjalankan pengujian otomatis.
- Font Inter dan JetBrains Mono dimuat dari Google Fonts; tanpa internet tampilan memakai font sistem.

**Menjalankan aplikasi**
1. Ekstrak berkas ZIP proyek.
2. Buka `index.html` dengan klik ganda (atau seret ke browser). Tidak perlu server atau instalasi.
3. Pada tab **Konsultasi Kulit**, centang gejala, pilih tingkat keyakinan, lalu tekan **Jalankan Analisis**. Tombol skenario uji di bar atas mengisi gejala dan menjalankan analisis sekaligus.

Bila ingin memakai server lokal: `python3 -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.

**Menjalankan pengujian otomatis**
```bash
node tests/run_tests.js              # hasil per kasus uji, kode keluar 1 bila ada yang gagal
node tests/run_tests.js --markdown   # tabel Markdown (dipakai pada bagian 6 README ini)
```

### Struktur proyek

```
eskinalyze/
├── README.md                          Dokumentasi utama
├── index.html                         Halaman aplikasi (3 tab + "Semua Tampilan")
├── css/
│   └── style.css                      Tema Neumorphism gelap
├── knowledge_base/
│   └── knowledge_base.js              Gejala, kondisi kulit, aturan + bobot, pasangan konflik, skenario
├── engine/
│   └── inference_engine.js            Mesin inferensi: forward chaining + certainty factor
├── app/
│   ├── state.js                       State aplikasi dan inisialisasi engine
│   ├── formatters.js                  Fungsi pemformat teks/HTML
│   ├── views.js                       Fungsi render tampilan
│   └── main.js                        Aksi pengguna dan event handler
└── tests/
    ├── test_cases.json                Data uji (input dan hasil yang diharapkan)
    └── run_tests.js                   Pengujian otomatis (Node.js)
```

Pemisahan tanggung jawab: **basis pengetahuan** hanya berisi data, **mesin inferensi** tidak berisi pengetahuan domain (menerima basis pengetahuan sebagai parameter), dan **antarmuka** hanya menampilkan hasil dari engine. Karena itu topik dapat diganti hanya dengan mengubah `knowledge_base/knowledge_base.js`.

---

## 2. Basis Pengetahuan (Knowledge Base)

### 2.1 Gejala (fakta masukan)

| ID | Gejala | Kategori |
|----|--------|----------|
| G01 | Wajah mengilap beberapa jam setelah cuci muka | Minyak & Pori |
| G02 | Pori-pori terlihat besar dan mudah tersumbat | Minyak & Pori |
| G03 | Muncul komedo atau jerawat meradang | Jerawat |
| G04 | Kulit terasa kencang atau tertarik setelah dicuci | Kelembapan |
| G05 | Kulit mengelupas atau terasa kasar | Kelembapan |
| G06 | Perih atau panas saat memakai produk baru | Sensitivitas |
| G07 | Kemerahan atau gatal tanpa sebab jelas | Sensitivitas |
| G08 | Flek gelap bertambah setelah terkena matahari | Pigmen |
| G09 | Warna kulit tidak merata, ada area lebih gelap | Pigmen |
| G10 | Bekas jerawat meninggalkan noda gelap | Pigmen |
| G11 | Garis halus atau kerutan mulai terlihat di sekitar mata dan dahi | Penuaan |
| G12 | Kulit tampak kendur atau kehilangan elastisitas | Penuaan |
| G13 | Kulit tampak kusam dan tidak bercahaya | Kusam |
| G14 | Tekstur kulit terasa kasar meski sudah dibersihkan | Kusam |

### 2.2 Kondisi kulit (hipotesis akhir)

| ID | Kondisi kulit | Tingkat perhatian | Deskripsi |
|----|---------------|-------------------|-----------|
| K01 | Kulit Berminyak | Rendah | Kelenjar sebum memproduksi minyak berlebih sehingga kulit tampak mengilap dan pori mudah tersumbat. |
| K02 | Kulit Kering | Rendah | Lapisan lipid kulit berkurang sehingga air mudah menguap dan kulit terasa tertarik atau bersisik. |
| K03 | Jerawat (Acne) | Sedang | Folikel tersumbat minyak dan sel kulit mati, lalu meradang sehingga muncul komedo atau jerawat. |
| K04 | Kulit Sensitif / Iritasi | Sedang | Skin barrier melemah sehingga kulit mudah bereaksi terhadap produk atau faktor lingkungan. |
| K05 | Hiperpigmentasi (Flek Gelap) | Rendah | Produksi melanin berlebih akibat paparan matahari atau peradangan sehingga muncul area yang lebih gelap. |
| K06 | Tanda Penuaan | Rendah | Produksi kolagen dan elastin menurun serta paparan UV yang lama membuat garis halus dan kulit tampak kendur. |
| K07 | Kulit Kusam | Rendah | Sel kulit mati menumpuk karena pergantian sel yang melambat sehingga kulit tampak kusam dan teksturnya kasar. |

Tingkat perhatian menunjukkan seberapa perlu pengguna berhati-hati atau mencari bantuan dokter kulit. Nilai ini bukan tingkat keparahan medis.

Setiap kondisi memiliki empat langkah perawatan yang disimpan di `knowledge_base.js`, misalnya untuk K01: pembersih berbasis gel, pelembap ringan non-komedogenik, serum niacinamide atau BHA, dan tabir surya ringan setiap pagi.

### 2.3 Fakta turunan (hasil penalaran antara)

Fakta turunan tidak dipilih pengguna; ia disimpulkan oleh aturan lalu dipakai aturan lain. Inilah yang membuat forward chaining berjalan berantai (gejala → fakta turunan → kondisi kulit).

| ID | Fakta turunan |
|----|---------------|
| D01 | Produksi sebum berlebih |
| D02 | Skin barrier terganggu |
| D03 | Peradangan aktif pada folikel |
| D04 | Pergantian sel kulit melambat |

### 2.4 Aturan IF-THEN dan bobot

Tiap aturan berbentuk **IF** semua premis terpenuhi **THEN** kesimpulan. Bobot: **MB** (measure of belief), **MD** (measure of disbelief), dan **CF pakar = MB − MD**. Aturan dengan dua premis memodelkan sinergi gejala (misalnya wajah mengilap dan pori besar sekaligus lebih kuat menunjuk kulit berminyak).

| ID | IF (premis) | THEN (kesimpulan) | MB | MD | CF pakar |
|----|-------------|-------------------|----|----|----------|
| R01 | G01 (Wajah mengilap beberapa jam setelah cuci muka) | D01 (Produksi sebum berlebih) | 0.85 | 0.10 | **0.75** |
| R02 | G02 (Pori-pori terlihat besar dan mudah tersumbat) | D01 (Produksi sebum berlebih) | 0.75 | 0.10 | **0.65** |
| R03 | D01 (Produksi sebum berlebih) | K01 (Kulit Berminyak) | 0.90 | 0.05 | **0.85** |
| R04 | G01 (Wajah mengilap beberapa jam setelah cuci muka) **AND** G02 (Pori-pori terlihat besar dan mudah tersumbat) | K01 (Kulit Berminyak) | 0.95 | 0.05 | **0.90** |
| R05 | G01 (Wajah mengilap beberapa jam setelah cuci muka) | K01 (Kulit Berminyak) | 0.70 | 0.10 | **0.60** |
| R06 | G04 (Kulit terasa kencang atau tertarik setelah dicuci) | D02 (Skin barrier terganggu) | 0.85 | 0.10 | **0.75** |
| R07 | G05 (Kulit mengelupas atau terasa kasar) | D02 (Skin barrier terganggu) | 0.90 | 0.05 | **0.85** |
| R08 | D02 (Skin barrier terganggu) | K02 (Kulit Kering) | 0.90 | 0.05 | **0.85** |
| R09 | G04 (Kulit terasa kencang atau tertarik setelah dicuci) **AND** G05 (Kulit mengelupas atau terasa kasar) | K02 (Kulit Kering) | 0.95 | 0.05 | **0.90** |
| R10 | G03 (Muncul komedo atau jerawat meradang) | D03 (Peradangan aktif pada folikel) | 0.90 | 0.05 | **0.85** |
| R11 | G03 (Muncul komedo atau jerawat meradang) | K03 (Jerawat (Acne)) | 0.95 | 0.05 | **0.90** |
| R12 | D03 (Peradangan aktif pada folikel) | K03 (Jerawat (Acne)) | 0.85 | 0.05 | **0.80** |
| R13 | D01 (Produksi sebum berlebih) **AND** D03 (Peradangan aktif pada folikel) | K03 (Jerawat (Acne)) | 0.95 | 0.05 | **0.90** |
| R14 | G06 (Perih atau panas saat memakai produk baru) | D02 (Skin barrier terganggu) | 0.80 | 0.10 | **0.70** |
| R15 | G07 (Kemerahan atau gatal tanpa sebab jelas) | K04 (Kulit Sensitif / Iritasi) | 0.90 | 0.05 | **0.85** |
| R16 | G06 (Perih atau panas saat memakai produk baru) **AND** G07 (Kemerahan atau gatal tanpa sebab jelas) | K04 (Kulit Sensitif / Iritasi) | 0.95 | 0.05 | **0.90** |
| R17 | D02 (Skin barrier terganggu) | K04 (Kulit Sensitif / Iritasi) | 0.75 | 0.10 | **0.65** |
| R18 | G08 (Flek gelap bertambah setelah terkena matahari) | K05 (Hiperpigmentasi (Flek Gelap)) | 0.95 | 0.05 | **0.90** |
| R19 | G09 (Warna kulit tidak merata, ada area lebih gelap) | K05 (Hiperpigmentasi (Flek Gelap)) | 0.85 | 0.05 | **0.80** |
| R20 | G08 (Flek gelap bertambah setelah terkena matahari) **AND** G09 (Warna kulit tidak merata, ada area lebih gelap) | K05 (Hiperpigmentasi (Flek Gelap)) | 0.98 | 0.02 | **0.96** |
| R21 | G10 (Bekas jerawat meninggalkan noda gelap) | K05 (Hiperpigmentasi (Flek Gelap)) | 0.80 | 0.10 | **0.70** |
| R22 | G11 (Garis halus atau kerutan mulai terlihat di sekitar mata dan dahi) | K06 (Tanda Penuaan) | 0.85 | 0.05 | **0.80** |
| R23 | G12 (Kulit tampak kendur atau kehilangan elastisitas) | K06 (Tanda Penuaan) | 0.80 | 0.05 | **0.75** |
| R24 | G11 (Garis halus atau kerutan mulai terlihat di sekitar mata dan dahi) **AND** G12 (Kulit tampak kendur atau kehilangan elastisitas) | K06 (Tanda Penuaan) | 0.95 | 0.05 | **0.90** |
| R25 | G13 (Kulit tampak kusam dan tidak bercahaya) | D04 (Pergantian sel kulit melambat) | 0.85 | 0.10 | **0.75** |
| R26 | G14 (Tekstur kulit terasa kasar meski sudah dibersihkan) | D04 (Pergantian sel kulit melambat) | 0.80 | 0.10 | **0.70** |
| R27 | D04 (Pergantian sel kulit melambat) | K07 (Kulit Kusam) | 0.90 | 0.05 | **0.85** |
| R28 | G13 (Kulit tampak kusam dan tidak bercahaya) **AND** G14 (Tekstur kulit terasa kasar meski sudah dibersihkan) | K07 (Kulit Kusam) | 0.95 | 0.05 | **0.90** |

Total **28 aturan**: 7 aturan dengan lebih dari satu premis, dan 14 aturan yang memakai atau menghasilkan fakta turunan.

### 2.5 Pasangan gejala yang saling meniadakan (mutual exclusion)

| Pasangan | Alasan |
|----------|--------|
| G01 dan G04 | Kulit yang mengilap dan berminyak bertentangan dengan kulit yang terasa kencang dan tertarik. |

Pasangan ini tidak mungkin dipilih bersamaan. Antarmuka menampilkan banner konflik dan **menolak menjalankan analisis** sampai konflik diselesaikan (tombol *Ganti*).

### 2.6 Skala keyakinan pengguna (CF User)

| Pilihan | Nilai CF User |
|---------|---------------|
| Pasti | 1.0 |
| Yakin | 0.8 |
| Cukup yakin | 0.6 |
| Kurang yakin | 0.4 |
| Tidak tahu | 0.0 |

### 2.7 Sumber rujukan

- Metode Certainty Factor: Shortliffe, E. H., & Buchanan, B. G. (1975). *A model of inexact reasoning in medicine*. Mathematical Biosciences, 23(3–4), 351–379.
- Forward chaining dan struktur sistem pakar berbasis aturan: Giarratano, J. C., & Riley, G. D. (2005). *Expert Systems: Principles and Programming* (4th ed.). Course Technology.
- Ciri kulit, jenis kulit, dan kandungan perawatan: Baumann, L. (2009). *Cosmetic Dermatology: Principles and Practice* (2nd ed.). McGraw-Hill.
- Rekomendasi umum tabir surya (SPF 30 atau lebih dengan spektrum luas), perawatan jerawat, dan kulit sensitif: panduan publik American Academy of Dermatology (AAD).
- **Catatan bobot:** nilai MB dan MD adalah estimasi penulis berdasarkan literatur dan praktik perawatan kulit yang umum. Nilai ini belum divalidasi oleh dokter kulit dan dapat diubah langsung di `knowledge_base.js`.

---

## 3. Metode Inferensi dan Contoh Perhitungan

### 3.1 Forward Chaining

Penalaran maju bersifat *data-driven*: dimulai dari fakta yang diketahui, lalu aturan dipicu sampai tidak ada kesimpulan baru. Implementasi ada pada fungsi `infer()` di `engine/inference_engine.js`.

1. **Working memory** diisi gejala pilihan pengguna beserta CF User. Gejala/CF yang tidak valid diabaikan dan dicatat sebagai peringatan.
2. **Agenda:** kumpulkan aturan yang belum terpicu dan **semua premisnya** bernilai CF > 0 (gejala atau fakta turunan).
3. **Picu** aturan pada *level* terendah terlebih dahulu. Level aturan dihitung dari basis pengetahuan (gejala = level 0; fakta turunan = 1 + level aturan yang menyimpulkannya). Urutan ini memastikan fakta turunan sudah final, yaitu semua buktinya sudah digabung, sebelum dipakai aturan berikutnya.
4. **Ulangi** langkah 2–3 sampai agenda kosong.
5. Urutkan kondisi kulit dari CF tertinggi. Bila tidak ada aturan terpicu, aplikasi menyatakan "belum ada kesimpulan" tanpa error.

Basis pengetahuan divalidasi saat dimuat: premis atau kesimpulan tidak dikenal, nilai MB/MD tidak wajar, ID aturan ganda, dan siklus aturan ditolak dengan pesan yang jelas.

### 3.2 Certainty Factor

| Langkah | Rumus |
|---------|-------|
| CF premis (konjungsi AND) | `CF premis = min(CF semua premis)` |
| CF satu aturan | `CF(H,E) = CF premis × CF pakar` |
| Menggabungkan bukti kedua dan seterusnya untuk hipotesis yang sama | `CF_combine = CF_lama + CF(H,E) × (1 − CF_lama)` |

Hasil tiap langkah dibulatkan ke 4 desimal.

### 3.3 Contoh penelusuran: kulit berminyak

Input: **G01 = 1,0** (wajah mengilap), **G02 = 0,8** (pori besar dan mudah tersumbat).
Aturan yang terpicu: 5 dari 21 (R01, R02, R03, R04, R05).

**Tahap 1: aturan level 0 (premis berupa gejala)**

Fakta turunan **D01 (Produksi sebum berlebih)**:
- **R01** (IF G01 THEN D01): CF premis = G01 = 1,00 → 1,00; CF(H,E) = 1,00 × 0,75 = **0,7500**
  - CF_combine = CF(H,E) = **0,7500**
- **R02** (IF G02 THEN D01): CF premis = G02 = 0,80 → 0,80; CF(H,E) = 0,80 × 0,65 = **0,5200**
  - CF_combine = 0,7500 + 0,5200 × (1 − 0,7500) = **0,8800**
  - **CF akhir D01 = 0,8800**

Kondisi **K01 (Kulit Berminyak)** dari gejala langsung:
- **R04** (IF G01 AND G02 THEN K01): CF premis = min(1,00; 0,80) = 0,80; CF(H,E) = 0,80 × 0,90 = **0,7200**
  - CF_combine = **0,7200**
- **R05** (IF G01 THEN K01): CF premis = 1,00; CF(H,E) = 1,00 × 0,60 = **0,6000**
  - CF_combine = 0,7200 + 0,6000 × (1 − 0,7200) = **0,8880**

**Tahap 2: aturan yang memakai fakta turunan** (D01 kini bernilai 0,8800)

- **R03** (IF D01 THEN K01): CF premis = D01 = 0,8800 → 0,8800; CF(H,E) = 0,8800 × 0,85 = **0,7480**
  - CF_combine = 0,8880 + 0,7480 × (1 − 0,8880) = **0,9718**

**Hasil akhir K01 (Kulit Berminyak) = 0,9718 (97,2%)**

Hasil ini sama persis dengan yang ditampilkan tab *Jejak Inferensi* dan diverifikasi oleh kasus uji T01. Pada kasus yang sama tidak ada kondisi lain yang terpicu, sehingga K02–K07 bernilai 0.

---

## 4. Fitur Penjelasan (Explanation Facility)

Aplikasi tidak hanya memberi rekomendasi, tetapi juga alasannya:

| Lokasi di aplikasi | Penjelasan yang ditampilkan |
|--------------------|-----------------------------|
| **Hasil Mesin Inferensi** | Kondisi kulit teratas, persentase CF, tingkat perhatian, deskripsi, **fakta pemicu** (gejala dan fakta turunan beserta nilainya), dan langkah perawatan. Tombol *Salin Hasil Analisis* menyalin laporan teks. |
| **Peringkat Hipotesis** | Semua kondisi kulit beserta CF combine. Klik satu baris untuk melihat aturan yang mendukungnya dalam bentuk `CF pakar × CF premis = CF(H,E)`. |
| **Jejak Inferensi → Working Memory & Status Kaidah** | Seluruh fakta di working memory (gejala dan fakta turunan), lalu daftar semua aturan dengan status **FIRED** atau **TIDAK TERPENUHI**. |
| **Jejak Inferensi → Rincian Kalkulasi CF** | Perhitungan langkah demi langkah per fakta turunan dan per kondisi kulit: CF premis, CF(H,E), dan CF_combine sampai CF akhir. |
| **Basis Pengetahuan** | Tabel kondisi kulit, pasangan konflik, dan seluruh aturan IF-THEN dengan MB, MD, CF pakar, serta penyaring menurut kesimpulan. |
| **Banner konflik** | Memberi tahu pasangan gejala yang bertentangan beserta alasannya, dan menawarkan penyelesaian satu klik. |

Hasil yang sudah usang (gejala diubah setelah analisis) diberi penanda *Input berubah* agar pengguna menjalankan ulang analisis.

---

## 5. Penanganan Input dan Error

| Situasi | Perilaku |
|---------|----------|
| Menekan *Jalankan Analisis* tanpa gejala | Pemberitahuan "Pilih minimal satu gejala dulu"; tidak crash. |
| Gejala bertentangan dipilih bersamaan | Banner konflik; analisis ditolak sampai diselesaikan. |
| Semua gejala berkeyakinan 0,0 atau tidak ada aturan yang cocok | Pesan "Belum ada kesimpulan", bukan error. |
| ID gejala tidak dikenal atau CF di luar 0–1 (pemanggilan langsung `infer()`) | Diabaikan dan dilaporkan di `result.warnings`. |
| Basis pengetahuan rusak (premis tak dikenal, siklus, MB < MD) | Pesan galat yang menjelaskan masalahnya saat halaman dimuat. |
| Browser tanpa Clipboard API | Penyalinan memakai metode cadangan; bila gagal, pengguna diberi tahu. |

---

## 6. Skenario Pengujian

Pengujian otomatis (`node tests/run_tests.js`) menjalankan 12 kasus uji dari `tests/test_cases.json`, ditambah 3 pemeriksaan basis pengetahuan. Nilai CF yang diharapkan pada T01–T06 dan T11–T12 dihitung dengan rumus pada bagian 3.2, lalu dibandingkan dengan keluaran aplikasi (toleransi 0,0005). Kolom *Hasil keluaran aplikasi* di bawah dihasilkan langsung oleh program.

| ID | Skenario | Input (gejala dan CF User) | Hasil yang diharapkan | Hasil keluaran aplikasi | Status |
|----|----------|----------------------------|-----------------------|-------------------------|--------|
| T01 | Gejala khas kulit berminyak: wajah mengilap dan pori besar | G01(1), G02(0.8) | K01 teratas, CF 0,9718; 5 aturan terpicu | K01 teratas, CF 0,9718; 5 aturan terpicu | Sesuai |
| T02 | Gejala khas kulit kering: kulit tertarik dan mengelupas | G04(1), G05(0.8) | K02 teratas, CF 0,9390; 5 aturan terpicu | K02 teratas, CF 0,9390; 5 aturan terpicu | Sesuai |
| T03 | Gejala khas jerawat: komedo meradang bersama wajah mengilap | G03(1), G01(0.6) | K03 teratas, CF 0,9810; 7 aturan terpicu | K03 teratas, CF 0,9810; 7 aturan terpicu | Sesuai |
| T04 | Gejala khas kulit sensitif: perih saat produk baru dan kemerahan | G06(1), G07(0.8) | K04 teratas, CF 0,9512; 5 aturan terpicu | K04 teratas, CF 0,9512; 5 aturan terpicu | Sesuai |
| T05 | Gejala khas flek gelap: bertambah setelah matahari dan warna tidak merata | G08(1), G09(0.8) | K05 teratas, CF 0,9916; 3 aturan terpicu | K05 teratas, CF 0,9916; 3 aturan terpicu | Sesuai |
| T06 | Gejala ambigu: hanya kulit mengelupas (mengarah ke K02, K04 kedua) | G05(1) | K02 teratas, CF 0,7225; K04 peringkat 2 | K02 teratas, CF 0,7225; K04 peringkat 2; 3 aturan terpicu | Sesuai |
| T07 | Tanpa gejala sama sekali (masukan kosong) | (kosong) | tidak ada kesimpulan; 0 aturan terpicu | tidak ada kesimpulan; 0 aturan terpicu | Sesuai |
| T08 | Gejala dipilih dengan keyakinan 0.0 (Tidak tahu) | G01(0), G10(0) | tidak ada kesimpulan; 0 aturan terpicu | tidak ada kesimpulan; 0 aturan terpicu | Sesuai |
| T09 | Masukan tidak valid (gejala tidak dikenal, CF di luar rentang) bersama satu gejala valid | G99(1), G05(5), G10(1) | K05 teratas, CF 0,7000; 2 peringatan | K05 teratas, CF 0,7000; 1 aturan terpicu; 2 peringatan | Sesuai |
| T10 | Gejala bertentangan: wajah mengilap (G01) bersama kulit kencang dan tertarik (G04) | G01(1), G04(1) | 1 konflik terdeteksi | K01 teratas, CF 0,8550; 6 aturan terpicu; 1 konflik terdeteksi | Sesuai |
| T11 | Gejala khas tanda penuaan: garis halus dan kulit kendur | G11(1), G12(0.8) | K06 teratas, CF 0,9776; 3 aturan terpicu | K06 teratas, CF 0,9776; 3 aturan terpicu | Sesuai |
| T12 | Gejala khas kulit kusam: tidak bercahaya dan tekstur kasar | G13(1), G14(0.8) | K07 teratas, CF 0,9318; 4 aturan terpicu | K07 teratas, CF 0,9318; 4 aturan terpicu | Sesuai |

---

## 7. Mengganti Topik Sistem Pakar

Ubah hanya `knowledge_base/knowledge_base.js` (mesin inferensi dan antarmuka tidak perlu disentuh):

- `symptoms`: gejala `{ id, text, category }`
- `derivedFacts`: fakta turunan `{ id, text }`
- `conditions`: kesimpulan akhir `{ id, name, description, careSteps, risk }`
- `rules`: `{ id, premises: [...], conclusion, mb, md }` (CF pakar = MB − MD dihitung otomatis)
- `mutualExclusions`, `confidenceLevels`, `testScenarios`

Setelah mengubah, jalankan `node tests/run_tests.js` dan perbarui `tests/test_cases.json`.

## 8. Batasan

- Eskinalyze hanya mencakup tujuh kondisi kulit umum. Kondisi lain, seperti dermatitis atopik, rosacea, eksim, kanker kulit, atau infeksi, tidak dicakup dan harus diperiksa dokter.
- CF pakar adalah estimasi, bukan hasil kalibrasi data nyata atau validasi dokter kulit.
- Rekomendasi belum mempertimbangkan iklim, usia, kehamilan, obat yang sedang dikonsumsi, maupun riwayat alergi. Pengguna perlu berkonsultasi sebelum memakai bahan aktif tertentu saat hamil atau menyusui.
- Penggabungan CF mengasumsikan bukti dari aturan berbeda bersifat independen. Aturan gabungan (dua premis) dan aturan tunggal untuk gejala yang sama dapat menggandakan bobot bukti yang berkaitan.
- Hanya CF positif yang didukung (tanpa bukti yang menyangkal hipotesis).
- Produk tertentu tidak direkomendasikan; saran hanya berupa jenis bahan aktif, sehingga pengguna tetap perlu membaca daftar bahan dan melakukan uji tempel.
