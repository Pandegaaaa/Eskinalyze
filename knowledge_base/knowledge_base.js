/**
 * Basis Pengetahuan Eskinalyze: rekomendasi rutinitas perawatan wajah.
 *
 * Seluruh fakta, aturan, dan bobot disimpan di sini sebagai data. Mesin inferensi
 * (engine/inference_engine.js) tidak berisi pengetahuan domain apa pun, sehingga
 * topik dapat diganti hanya dengan mengubah file ini.
 *
 * Skema:
 *   categories        kategori untuk penyaring gejala di antarmuka
 *   symptoms          gejala (fakta masukan)             { id, text, category }
 *   derivedFacts      fakta turunan (hasil penalaran)    { id, text }
 *   conditions        kondisi kulit (hipotesis akhir)    { id, name, description, careSteps, risk }
 *   rules             aturan IF-THEN                     { id, premises, conclusion, mb, md }
 *   mutualExclusions  pasangan gejala yang tidak mungkin muncul bersamaan
 *   confidenceLevels  pilihan keyakinan pengguna (CF User)
 *   testScenarios     skenario uji instan di antarmuka
 *
 * Catatan: field `risk` berarti tingkat perhatian (Rendah / Sedang / Tinggi), yaitu
 * seberapa perlu pengguna berhati-hati atau mencari bantuan dokter kulit.
 *
 * Aturan: IF semua premis terpenuhi THEN kesimpulan, dengan
 *   CF pakar = MB - MD   (MB: measure of belief, MD: measure of disbelief)
 * Premis boleh berupa gejala (G..) atau fakta turunan (D..); kesimpulan berupa
 * fakta turunan (D..) atau kondisi kulit (K..).
 *
 * DISCLAIMER: basis pengetahuan ini bersifat edukatif dan hanya memberi rekomendasi
 * rutinitas awal. Bukan diagnosis medis dan bukan pengganti dokter kulit.
 */
const KNOWLEDGE_BASE = {
  categories: [
    { id: "all", label: "Semua" },
    { id: "minyak", label: "Minyak & Pori" },
    { id: "jerawat", label: "Jerawat" },
    { id: "kelembapan", label: "Kelembapan" },
    { id: "sensitif", label: "Sensitivitas" },
    { id: "pigmen", label: "Pigmen" },
    { id: "penuaan", label: "Penuaan" },
    { id: "kusam", label: "Kusam" },
  ],

  symptoms: [
    { id: "G01", text: "Wajah mengilap beberapa jam setelah cuci muka", category: "minyak" },
    { id: "G02", text: "Pori-pori terlihat besar dan mudah tersumbat", category: "minyak" },
    { id: "G03", text: "Muncul komedo atau jerawat meradang", category: "jerawat" },
    { id: "G04", text: "Kulit terasa kencang atau tertarik setelah dicuci", category: "kelembapan" },
    { id: "G05", text: "Kulit mengelupas atau terasa kasar", category: "kelembapan" },
    { id: "G06", text: "Perih atau panas saat memakai produk baru", category: "sensitif" },
    { id: "G07", text: "Kemerahan atau gatal tanpa sebab jelas", category: "sensitif" },
    { id: "G08", text: "Flek gelap bertambah setelah terkena matahari", category: "pigmen" },
    { id: "G09", text: "Warna kulit tidak merata, ada area lebih gelap", category: "pigmen" },
    { id: "G10", text: "Bekas jerawat meninggalkan noda gelap", category: "pigmen" },
    { id: "G11", text: "Garis halus atau kerutan mulai terlihat di sekitar mata dan dahi", category: "penuaan" },
    { id: "G12", text: "Kulit tampak kendur atau kehilangan elastisitas", category: "penuaan" },
    { id: "G13", text: "Kulit tampak kusam dan tidak bercahaya", category: "kusam" },
    { id: "G14", text: "Tekstur kulit terasa kasar meski sudah dibersihkan", category: "kusam" },
  ],

  derivedFacts: [
    { id: "D01", text: "Produksi sebum berlebih" },
    { id: "D02", text: "Skin barrier terganggu" },
    { id: "D03", text: "Peradangan aktif pada folikel" },
    { id: "D04", text: "Pergantian sel kulit melambat" },
  ],

  conditions: [
    {
      id: "K01", name: "Kulit Berminyak", risk: "Rendah",
      description: "Kelenjar sebum memproduksi minyak berlebih sehingga kulit tampak mengilap dan pori mudah tersumbat.",
      careSteps: [
        "Cuci wajah dua kali sehari dengan pembersih berbasis gel yang lembut.",
        "Pakai pelembap ringan berbahan gel atau oil-free; kulit berminyak tetap butuh kelembapan.",
        "Gunakan serum berbahan niacinamide atau asam salisilat (BHA) untuk membantu mengatur minyak dan pori.",
        "Pilih tabir surya ringan yang non-komedogenik setiap pagi.",
      ],
    },
    {
      id: "K02", name: "Kulit Kering", risk: "Rendah",
      description: "Lapisan lipid kulit berkurang sehingga air mudah menguap dan kulit terasa tertarik atau bersisik.",
      careSteps: [
        "Gunakan pembersih yang lembut dan tidak membuat kulit terasa kencang.",
        "Pakai pelembap berbahan ceramide, gliserin, atau asam hialuronat.",
        "Kunci kelembapan dengan emolien, terutama di malam hari.",
        "Batasi cuci muka dengan air sangat panas karena dapat memperparah kekeringan.",
      ],
    },
    {
      id: "K03", name: "Jerawat (Acne)", risk: "Sedang",
      description: "Folikel tersumbat minyak dan sel kulit mati, lalu meradang sehingga muncul komedo atau jerawat.",
      careSteps: [
        "Bersihkan wajah dua kali sehari dan hindari menyentuh atau memencet jerawat.",
        "Mulai dengan konsentrasi rendah produk asam salisilat (BHA) atau benzoil peroksida, lalu naikkan perlahan.",
        "Gunakan pelembap non-komedogenik agar kulit tetap seimbang saat memakai produk jerawat.",
        "Bila jerawat meradang berat, meninggalkan bekas, atau tidak membaik dalam beberapa bulan, konsultasikan ke dokter kulit.",
      ],
    },
    {
      id: "K04", name: "Kulit Sensitif / Iritasi", risk: "Sedang",
      description: "Skin barrier melemah sehingga kulit mudah bereaksi terhadap produk atau faktor lingkungan.",
      careSteps: [
        "Hentikan sementara produk baru atau produk yang diduga menyebabkan iritasi.",
        "Pilih produk dengan daftar bahan sederhana dan bebas pewangi serta alkohol tinggi.",
        "Lakukan uji tempel (patch test) di area kecil, misalnya belakang telinga, sebelum memakai produk baru di seluruh wajah.",
        "Jika kemerahan, gatal, atau bengkak tidak membaik dalam beberapa hari, konsultasikan ke dokter kulit.",
      ],
    },
    {
      id: "K05", name: "Hiperpigmentasi (Flek Gelap)", risk: "Rendah",
      description: "Produksi melanin berlebih akibat paparan matahari atau peradangan sehingga muncul area yang lebih gelap.",
      careSteps: [
        "Gunakan tabir surya spektrum luas SPF 30 atau lebih setiap hari, termasuk saat mendung.",
        "Pertimbangkan bahan seperti niacinamide, vitamin C, atau azelaic acid, dan naikkan pemakaiannya secara bertahap.",
        "Hindari memencet jerawat karena dapat memperparah noda gelap.",
        "Flek yang tidak memudar setelah beberapa bulan, membesar, atau berubah bentuk dan warna sebaiknya diperiksa dokter kulit.",
      ],
    },
    {
      id: "K06", name: "Tanda Penuaan", risk: "Rendah",
      description: "Produksi kolagen dan elastin menurun serta paparan UV yang lama membuat garis halus dan kulit tampak kendur.",
      careSteps: [
        "Gunakan tabir surya spektrum luas setiap hari, karena paparan UV adalah penyebab utama penuaan kulit.",
        "Pertimbangkan retinoid (misalnya retinol) dosis rendah pada malam hari, lalu naikkan perlahan; konsultasikan dulu bila sedang hamil atau menyusui.",
        "Pilih serum berbahan vitamin C atau peptida untuk mendukung kesehatan kolagen.",
        "Untuk kerutan yang dalam atau kulit yang sangat kendur, konsultasikan ke dokter kulit tentang pilihan perawatan lanjutan.",
      ],
    },
    {
      id: "K07", name: "Kulit Kusam", risk: "Rendah",
      description: "Sel kulit mati menumpuk karena pergantian sel yang melambat sehingga kulit tampak kusam dan teksturnya kasar.",
      careSteps: [
        "Eksfoliasi ringan dengan AHA (misalnya asam glikolat atau laktat) secara berkala untuk mengangkat sel kulit mati.",
        "Gunakan vitamin C atau niacinamide di pagi hari untuk membantu kulit tampak lebih cerah.",
        "Jangan mengeksfoliasi berlebihan karena dapat membuat kulit iritasi dan justru terlihat kusam.",
        "Bila kulit tetap kusam atau kasar setelah beberapa minggu, konsultasikan ke dokter kulit.",
      ],
    },
  ],

  rules: [
    // --- Kulit Berminyak (K01), memakai fakta turunan D01 ---
    { id: "R01", premises: ["G01"],        conclusion: "D01", mb: 0.85, md: 0.10 },
    { id: "R02", premises: ["G02"],        conclusion: "D01", mb: 0.75, md: 0.10 },
    { id: "R03", premises: ["D01"],        conclusion: "K01", mb: 0.90, md: 0.05 },
    { id: "R04", premises: ["G01", "G02"], conclusion: "K01", mb: 0.95, md: 0.05 },
    { id: "R05", premises: ["G01"],        conclusion: "K01", mb: 0.70, md: 0.10 },
    // --- Kulit Kering (K02), memakai fakta turunan D02 ---
    { id: "R06", premises: ["G04"],        conclusion: "D02", mb: 0.85, md: 0.10 },
    { id: "R07", premises: ["G05"],        conclusion: "D02", mb: 0.90, md: 0.05 },
    { id: "R08", premises: ["D02"],        conclusion: "K02", mb: 0.90, md: 0.05 },
    { id: "R09", premises: ["G04", "G05"], conclusion: "K02", mb: 0.95, md: 0.05 },
    // --- Jerawat (K03), memakai fakta turunan D01 dan D03 ---
    { id: "R10", premises: ["G03"],        conclusion: "D03", mb: 0.90, md: 0.05 },
    { id: "R11", premises: ["G03"],        conclusion: "K03", mb: 0.95, md: 0.05 },
    { id: "R12", premises: ["D03"],        conclusion: "K03", mb: 0.85, md: 0.05 },
    { id: "R13", premises: ["D01", "D03"], conclusion: "K03", mb: 0.95, md: 0.05 },
    // --- Kulit Sensitif (K04), memakai fakta turunan D02 ---
    { id: "R14", premises: ["G06"],        conclusion: "D02", mb: 0.80, md: 0.10 },
    { id: "R15", premises: ["G07"],        conclusion: "K04", mb: 0.90, md: 0.05 },
    { id: "R16", premises: ["G06", "G07"], conclusion: "K04", mb: 0.95, md: 0.05 },
    { id: "R17", premises: ["D02"],        conclusion: "K04", mb: 0.75, md: 0.10 },
    // --- Hiperpigmentasi (K05) ---
    { id: "R18", premises: ["G08"],        conclusion: "K05", mb: 0.95, md: 0.05 },
    { id: "R19", premises: ["G09"],        conclusion: "K05", mb: 0.85, md: 0.05 },
    { id: "R20", premises: ["G08", "G09"], conclusion: "K05", mb: 0.98, md: 0.02 },
    { id: "R21", premises: ["G10"],        conclusion: "K05", mb: 0.80, md: 0.10 },
    // --- Tanda Penuaan (K06) ---
    { id: "R22", premises: ["G11"],        conclusion: "K06", mb: 0.85, md: 0.05 },
    { id: "R23", premises: ["G12"],        conclusion: "K06", mb: 0.80, md: 0.05 },
    { id: "R24", premises: ["G11", "G12"], conclusion: "K06", mb: 0.95, md: 0.05 },
    // --- Kulit Kusam (K07), memakai fakta turunan D04 ---
    { id: "R25", premises: ["G13"],        conclusion: "D04", mb: 0.85, md: 0.10 },
    { id: "R26", premises: ["G14"],        conclusion: "D04", mb: 0.80, md: 0.10 },
    { id: "R27", premises: ["D04"],        conclusion: "K07", mb: 0.90, md: 0.05 },
    { id: "R28", premises: ["G13", "G14"], conclusion: "K07", mb: 0.95, md: 0.05 },
  ],

  mutualExclusions: [
    { pair: ["G01", "G04"], reason: "Kulit yang mengilap dan berminyak bertentangan dengan kulit yang terasa kencang dan tertarik." },
  ],

  // Pilihan keyakinan pengguna (CF User)
  confidenceLevels: [
    { label: "Pasti", value: 1.0 },
    { label: "Yakin", value: 0.8 },
    { label: "Cukup yakin", value: 0.6 },
    { label: "Kurang yakin", value: 0.4 },
    { label: "Tidak tahu", value: 0 },
  ],

  // Skenario uji instan: id gejala -> CF User
  testScenarios: [
    { id: "oily",   label: "Uji Berminyak", facts: { G01: 1.0, G02: 0.8 } },
    { id: "dry",    label: "Uji Kering",    facts: { G04: 1.0, G05: 0.8 } },
    { id: "acne",   label: "Uji Jerawat",   facts: { G03: 1.0, G01: 0.6 } },
    { id: "sensi",  label: "Uji Sensitif",  facts: { G06: 1.0, G07: 0.8 } },
    { id: "pigmen", label: "Uji Flek",      facts: { G08: 1.0, G09: 0.8 } },
    { id: "aging",  label: "Uji Penuaan",   facts: { G11: 1.0, G12: 0.8 } },
    { id: "dull",   label: "Uji Kusam",     facts: { G13: 1.0, G14: 0.8 } },
  ],
};

if (typeof module !== "undefined") module.exports = { KNOWLEDGE_BASE };
