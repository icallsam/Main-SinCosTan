/**
 * Main SinCosTan — Laboratorium Interaktif Trigonometri SMA (V5 Revision Edition)
 * Dibuat oleh 3FA — Dikembangkan untuk Pembelajaran Mendalam Universitas Negeri Yogyakarta
 */

// =========================================================
// KONFIGURASI DATABASE PROFIL & CLOUD OPSIONAL (SUPABASE / FIREBASE GRATIS)
// =========================================================
const DB_CONFIG = Object.freeze({
  storagePrefix: "trig_db_v5_",
  profilesIndexKey: "trig_db_v5_profiles_index",
  activeProfileKey: "trig_db_v5_active_profile",
  // Opsional: Isi URL & Anon Key Supabase gratis jika ingin sinkronisasi antar perangkat
  supabaseUrl: "",
  supabaseAnonKey: ""
});

const INTERNAL_ENGINE_CONFIG = Object.freeze({
  groqEndpoint: "https://api.groq.com/openai/v1/chat/completions",
  groqKey: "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"
});

const SPECIAL_ANGLES = [
  0, 30, 45, 60, 90, 120, 135, 150, 180,
  210, 225, 240, 270, 300, 315, 330, 360
];

const BATAS_PELANGGARAN_UJIAN = 3;

// =========================================================
// HELPER FORMAT MATEMATIKA LATEX (PECAHAN GARIS BAWAH & AKAR)
// =========================================================
function frac(num, den) {
  return '<span class="frac"><span class="num">' + num + '</span><span class="den">' + den + '</span></span>';
}

function sqrt(val) {
  return '<span class="sqrt"><span class="sqrt-symbol">√</span><span class="sqrt-radicand">' + val + '</span></span>';
}

function formatMathRich(text) {
  if (!text) return "";
  let out = String(text);
  out = out.split("$$").join("").split("$").join("");

  out = out.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, function (_, a, b) {
    return frac(a, b);
  });

  out = out.replace(/\\sqrt\{([^}]+)\}/g, function (_, a) {
    return sqrt(a);
  });

  out = out.replace(/√\(([^)]+)\)/g, function (_, inner) {
    return sqrt(inner);
  });
  out = out.replace(/√([0-9a-zA-Z]+)/g, function (_, val) {
    return sqrt(val);
  });

  out = out.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, function (_, a, b) {
    return frac(a, b);
  });
  out = out.replace(/\b([0-9]+|sin\s*[A-Za-zθxα]+|cos\s*[A-Za-zθxα]+|tan\s*[A-Za-zθxα]+|sec\s*[A-Za-zθxα]+|csc\s*[A-Za-zθxα]+|cot\s*[A-Za-zθxα]+|[a-zA-Z])\s*\/\s*([0-9]+|sin\s*[A-Za-zθxα]+|cos\s*[A-Za-zθxα]+|tan\s*[A-Za-zθxα]+|2R|2bc)\b/g, function (_, num, den) {
    return frac(num, den);
  });

  out = out.replace(/\^([0-9]+)/g, "<sup>$1</sup>");

  return '<span class="math-expr">' + out + '</span>';
}

// =========================================================
// 1. KURIKULUM LENGKAP 7 TAHAP (TAHAP 0 - TAHAP 6)
// =========================================================
const LEARNING_MODULES = [
  {
    id: 0,
    tag: "Tahap 0 • Materi Prasyarat (Transisi Awal)",
    title: "Fondasi Geometri & Sistem Koordinat",
    sub: "Teorema Pythagoras, Kesebangunan Segitiga & Bidang Kartesius",
    body: "Sebelum menyelami perbandingan dan fungsi trigonometri, pastikan tiga pilar geometri dasar berikut telah dikuasai secara kokoh agar proses penurunan rumus berjalan mulus tanpa hambatan:",
    subpoints: [
      "<strong>Teorema Pythagoras:</strong> Menentukan panjang salah satu sisi segitiga siku-siku melalui relasi kuadrat sisi tegak dan hipotenusa (a² + b² = c²).",
      "<strong>Kesebangunan Segitiga:</strong> Memahami prinsip invarian bahwa segitiga siku-siku dengan besar sudut yang sama selalu memiliki rasio panjang sisi yang tetap.",
      "<strong>Sistem Koordinat Kartesius:</strong> Menentukan kedudukan titik P(x, y) pada empat kuadran bidang koordinat beserta aturan tanda absis dan ordinatnya."
    ],
    formula: "a² + b² = c²   |   P(x, y) pada Kuadran I (+,+), II (−,+), III (−,−), IV (+,−)",
    tip: "Pada lingkaran satuan, jari-jari r = 1 berperan sebagai hipotenusa c, sedangkan koordinat (x, y) berturut-turut merepresentasikan cos(θ) dan sin(θ).",
    actionTab: "visualisasi",
    actionLabel: "Eksplorasi Titik P(x, y) di Roda Satuan"
  },
  {
    id: 1,
    tag: "Tahap 1 • Konsep Dasar Sudut & Pengukurannya",
    title: "Orientasi Sudut, Derajat (DMS) & Radian",
    sub: "Arah putaran sudut, konversi derajat ke radian & sebaliknya",
    body: "Sudut dalam trigonometri dipandang sebagai hasil rotasi sinar garis dari sisi awal (sumbu-X positif) menuju sisi terminal:",
    subpoints: [
      "<strong>Definisi dan Arah Sudut:</strong> Sudut bernilai positif (+) apabila diputar berlawanan arah jarum jam, dan bernilai negatif (−) apabila diputar searah jarum jam pada posisi standar.",
      "<strong>Satuan Ukuran Sudut:</strong> Sistem seksagesimal menggunakan derajat (°), menit (′), dan detik (″) di mana 1° = 60′ = 3600″, serta satuan internasional radian (rad) di mana 1 putaran penuh = 2π rad.",
      "<strong>Konversi Antar Satuan:</strong> Mengubah derajat ke radian dengan mengalikan " + frac("π", "180°") + ", serta mengubah radian ke derajat dengan mengalikan " + frac("180°", "π") + "."
    ],
    formula: "θ<sub>rad</sub> = θ° × " + frac("π", "180°") + " &nbsp;&nbsp;|&nbsp;&nbsp; θ° = θ<sub>rad</sub> × " + frac("180°", "π") + " &nbsp;&nbsp;|&nbsp;&nbsp; 180° = π rad",
    tip: "Gunakan tombol 'Eksplorasi Sudut Koterminal (−180° s.d. 720°)' di tab Eksplorasi Roda Satuan untuk mengamati putaran positif dan negatif secara langsung.",
    actionTab: "visualisasi",
    actionLabel: "Uji Konversi Sudut & Radian"
  },
  {
    id: 2,
    tag: "Tahap 2 • Perbandingan Trigonometri Segitiga Siku-Siku",
    title: "6 Rasio Dasar, Sudut Istimewa & Sudut Elevasi/Depresi",
    sub: "Sin, Cos, Tan, Resiprokal, Tabel Sudut Istimewa & Aplikasi Kontekstual",
    body: "Inti perhitungan panjang sisi dan besar sudut pada segitiga siku-siku bertumpu pada posisi relatif terhadap sudut acuan θ:",
    subpoints: [
      "<strong>Penamaan Sisi & 6 Perbandingan Dasar:</strong> Utama: sin θ = " + frac("depan", "miring") + ", cos θ = " + frac("samping", "miring") + ", tan θ = " + frac("depan", "samping") + ". Kebalikan: csc θ = " + frac("1", "sin θ") + ", sec θ = " + frac("1", "cos θ") + ", cot θ = " + frac("1", "tan θ") + ".",
      "<strong>Sudut Istimewa (0°, 30°, 45°, 60°, 90°):</strong> Nilai sin θ naik teratur mengikuti pola " + frac(sqrt("0"), "2") + ", " + frac(sqrt("1"), "2") + ", " + frac(sqrt("2"), "2") + ", " + frac(sqrt("3"), "2") + ", " + frac(sqrt("4"), "2") + ", sedangkan cos θ merupakan urutan kebalikannya.",
      "<strong>Aplikasi Kontekstual:</strong> Memanfaatkan sudut elevasi dan sudut depresi untuk mengukur tinggi menara atau jarak kapal."
    ],
    formula: "sin θ = " + frac("De", "Mi") + " &nbsp;|&nbsp; cos θ = " + frac("Sa", "Mi") + " &nbsp;|&nbsp; tan θ = " + frac("De", "Sa") + " = " + frac("sin θ", "cos θ"),
    tip: "Aktifkan lapisan 'csc, sec, cot' pada tab Eksplorasi Roda Satuan untuk mengamati nilai keenam perbandingan sekaligus.",
    actionTab: "visualisasi",
    actionLabel: "Amati Segitiga Siku-Siku pada Lingkaran"
  },
  {
    id: 3,
    tag: "Tahap 3 • Perluasan Sudut (Kuadran & Lingkaran Satuan)",
    title: "Lingkaran Satuan, Tanda Kuadran I–IV & Sudut Berelasi",
    sub: "Perluasan domain sudut 0°–360° hingga sudut koterminal > 360°",
    body: "Dengan menempatkan pusat segitiga di titik asal O(0,0) pada lingkaran berjari-jari r = 1, definisi rasio trigonometri meluas ke seluruh bidang Kartesius:",
    subpoints: [
      "<strong>Lingkaran Satuan (Unit Circle):</strong> Pada lingkaran r = 1, absis titik P adalah x = cos θ dan ordinatnya adalah y = sin θ.",
      "<strong>Tanda Nilai di Kuadran I–IV:</strong> Kuadran I semua (+), Kuadran II hanya sin/csc (+), Kuadran III hanya tan/cot (+), dan Kuadran IV hanya cos/sec (+).",
      "<strong>Rumus Sudut Berelasi:</strong> Menghitung sudut kuadran II, III, IV, maupun sudut negatif (−θ) menggunakan patokan sumbu-X (180° ± α, 360° ± α) atau patokan sumbu-Y (90° ± α, 270° ± α)."
    ],
    formula: "Kuadran I: Semua (+) &nbsp;|&nbsp; II: Sin (+) &nbsp;|&nbsp; III: Tan (+) &nbsp;|&nbsp; IV: Cos (+)",
    tip: "Buka tab 'Relasi & Identitas' untuk melihat pembuktian 4 langkah otomatis bagi sudut aktif mana pun.",
    actionTab: "relasi",
    actionLabel: "Buka Simulator Sudut Berelasi"
  },
  {
    id: 4,
    tag: "Tahap 4 • Identitas Trigonometri & Segitiga Sembarang",
    title: "Pembuktian Identitas, Aturan Sinus, Cosinus & Luas",
    sub: "Manipulasi aljabar dan penyelesaian segitiga non-siku-siku",
    body: "Untuk menyederhanakan ekspresi kompleks serta menyelesaikan segitiga sembarang yang tidak memiliki sudut 90°, digunakan perangkat analitik berikut:",
    subpoints: [
      "<strong>Identitas Fundamental:</strong> Identitas perbandingan tan θ = " + frac("sin θ", "cos θ") + " serta tiga identitas Pythagoras utama: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, dan 1 + cot²θ = csc²θ.",
      "<strong>Aturan Sinus:</strong> " + frac("a", "sin A") + " = " + frac("b", "sin B") + " = " + frac("c", "sin C") + ".",
      "<strong>Aturan Cosinus & Luas Segitiga:</strong> a² = b² + c² − 2bc cos A, serta luas segitiga sembarang L = " + frac("1", "2") + " ab sin C."
    ],
    formula: "sin²θ + cos²θ = 1 &nbsp;&nbsp;|&nbsp;&nbsp; " + frac("a", "sin A") + " = " + frac("b", "sin B") + " = " + frac("c", "sin C") + " &nbsp;&nbsp;|&nbsp;&nbsp; a² = b² + c² − 2bc cos A",
    tip: "Dalam membuktikan identitas trigonometri, ubahlah bentuk tan, sec, csc, dan cot ke dalam komponen dasar sin θ dan cos θ terlebih dahulu.",
    actionTab: "materi",
    actionLabel: "Lihat Kompendium Identitas & Aturan Segitiga"
  },
  {
    id: 5,
    tag: "Tahap 5 • Fungsi Trigonometri & Transformasi Grafiknya",
    title: "Grafik f(x) = sin x, cos x, tan x & Transformasi Sinusoidal",
    sub: "Amplitudo, Periode, Asimtot & Pergeseran Grafik y = A sin(k(x ± b)) ± c",
    body: "Ketika sudut θ dipandang sebagai variabel bebas x pada bidang Kartesius, terbentuk fungsi periodik dengan karakteristik geometris yang khas:",
    subpoints: [
      "<strong>Fungsi Dasar & Unsur Grafik:</strong> f(x) = sin x dan cos x memiliki nilai maksimum 1, minimum −1, dan periode 360°, sedangkan f(x) = tan x memiliki periode 180° serta garis asimtot tegak di x = 90° + k·180°.",
      "<strong>Transformasi Grafik y = A sin(k(x − α)) + c:</strong> Parameter |A| mengatur amplitudo, k mengatur frekuensi sehingga periode T = " + frac("360°", "k") + ", α menggeser grafik secara horizontal, dan c menggeser sumbu tengah secara vertikal."
    ],
    formula: "y = A · sin(k(x − α)) + c &nbsp;&nbsp;|&nbsp;&nbsp; Amplitudo = |A| &nbsp;&nbsp;|&nbsp;&nbsp; Periode (T) = " + frac("360°", "k"),
    tip: "Eksperimen langsung pada simulator gelombang interaktif di bawah ini untuk mengamati perubahan puncak dan kerapatan kurva:",
    hasEmbeddedSimulator: true,
    actionTab: "materi",
    actionLabel: "Buka Laboratorium Grafik Lengkap"
  },
  {
    id: 6,
    tag: "Tahap 6 • Evaluasi Akhir (Persiapan Ujian & HOTS)",
    title: "Pemantapan Bertingkat & Simulasi Ujian Sisipan CBT",
    sub: "Level Pemahaman, Level Aplikasi, Level Penalaran HOTS & Ujian Terproteksi",
    body: "Tahap puncak penguasaan materi sebelum menempuh asesmen sumatif maupun seleksi masuk perguruan tinggi (SNBT/TKA):",
    subpoints: [
      "<strong>Level 1 — Pemahaman Konsep:</strong> Konversi derajat-radian, penentuan rasio segitiga siku-siku, serta evaluasi sudut berelasi di berbagai kuadran.",
      "<strong>Level 2 — Aplikasi Kontekstual:</strong> Pemecahan masalah sudut elevasi/depresi, aturan sinus-cosinus pada navigasi, serta pembacaan parameter grafik fungsi.",
      "<strong>Level 3 — Penalaran Tingkat Tinggi (HOTS):</strong> Pembuktian identitas majemuk, persamaan kuadrat trigonometri bersyarat kuadran, serta pemodelan fenomena periodik."
    ],
    formula: "Latihan Mandiri (Bebas Waktu) &nbsp;→&nbsp; Ujian Sisipan CBT (30 Soal HOTS • 45 Menit)",
    tip: "Uji kesiapan akhir Anda pada tab 'Ujian Sisipan (30 HOTS)' yang dilengkapi pengacakan 30 soal dari 60 bank soal sulit, pengunci layar penuh otomatis, dan rangkuman diagnostik AI.",
    actionTab: "ujian",
    actionLabel: "Masuk ke Ruang Ujian Sisipan"
  }
];

const EXACT_HTML = {
  0:   { sin: "0",                      cos: "1",                      tan: "0",                      rad: "0" },
  30:  { sin: frac("1", "2"),           cos: frac(sqrt("3"), "2"),     tan: frac(sqrt("3"), "3"),     rad: frac("π", "6") },
  45:  { sin: frac(sqrt("2"), "2"),     cos: frac(sqrt("2"), "2"),     tan: "1",                      rad: frac("π", "4") },
  60:  { sin: frac(sqrt("3"), "2"),     cos: frac("1", "2"),           tan: sqrt("3"),                rad: frac("π", "3") },
  90:  { sin: "1",                      cos: "0",                      tan: "Tak Terdefinisi",        rad: frac("π", "2") },
  120: { sin: frac(sqrt("3"), "2"),     cos: "−" + frac("1", "2"),     tan: "−" + sqrt("3"),          rad: frac("2π", "3") },
  135: { sin: frac(sqrt("2"), "2"),     cos: "−" + frac(sqrt("2"), "2"), tan: "−1",                 rad: frac("3π", "4") },
  150: { sin: frac("1", "2"),           cos: "−" + frac(sqrt("3"), "2"), tan: "−" + frac(sqrt("3"), "3"), rad: frac("5π", "6") },
  180: { sin: "0",                      cos: "−1",                     tan: "0",                      rad: "π" },
  210: { sin: "−" + frac("1", "2"),     cos: "−" + frac(sqrt("3"), "2"), tan: frac(sqrt("3"), "3"),   rad: frac("7π", "6") },
  225: { sin: "−" + frac(sqrt("2"), "2"), cos: "−" + frac(sqrt("2"), "2"), tan: "1",              rad: frac("5π", "4") },
  240: { sin: "−" + frac(sqrt("3"), "2"), cos: "−" + frac("1", "2"),   tan: sqrt("3"),                rad: frac("4π", "3") },
  270: { sin: "−1",                     cos: "0",                      tan: "Tak Terdefinisi",        rad: frac("3π", "2") },
  300: { sin: "−" + frac(sqrt("3"), "2"), cos: frac("1", "2"),       tan: "−" + sqrt("3"),          rad: frac("5π", "3") },
  315: { sin: "−" + frac(sqrt("2"), "2"), cos: frac(sqrt("2"), "2"),   tan: "−1",                   rad: frac("7π", "4") },
  330: { sin: "−" + frac("1", "2"),     cos: frac(sqrt("3"), "2"),     tan: "−" + frac(sqrt("3"), "3"), rad: frac("11π", "6") },
  360: { sin: "0",                      cos: "1",                      tan: "0",                      rad: "2π" }
};

const RECIPROCAL_HTML = {
  0:   { csc: "Tak Terdefinisi",        sec: "1",                        cot: "Tak Terdefinisi" },
  30:  { csc: "2",                      sec: frac("2" + sqrt("3"), "3"), cot: sqrt("3") },
  45:  { csc: sqrt("2"),                sec: sqrt("2"),                  cot: "1" },
  60:  { csc: frac("2" + sqrt("3"), "3"), sec: "2",                    cot: frac(sqrt("3"), "3") },
  90:  { csc: "1",                      sec: "Tak Terdefinisi",          cot: "0" },
  120: { csc: frac("2" + sqrt("3"), "3"), sec: "−2",                   cot: "−" + frac(sqrt("3"), "3") },
  135: { csc: sqrt("2"),                sec: "−" + sqrt("2"),            cot: "−1" },
  150: { csc: "2",                      sec: "−" + frac("2" + sqrt("3"), "3"), cot: "−" + sqrt("3") },
  180: { csc: "Tak Terdefinisi",        sec: "−1",                       cot: "Tak Terdefinisi" },
  210: { csc: "−2",                   sec: "−" + frac("2" + sqrt("3"), "3"), cot: sqrt("3") },
  225: { csc: "−" + sqrt("2"),          sec: "−" + sqrt("2"),            cot: "1" },
  240: { csc: "−" + frac("2" + sqrt("3"), "3"), sec: "−2",             cot: frac(sqrt("3"), "3") },
  270: { csc: "−1",                     sec: "Tak Terdefinisi",          cot: "0" },
  300: { csc: "−" + frac("2" + sqrt("3"), "3"), sec: "2",              cot: "−" + frac(sqrt("3"), "3") },
  315: { csc: "−" + sqrt("2"),          sec: sqrt("2"),                  cot: "−1" },
  330: { csc: "−2",                     sec: frac("2" + sqrt("3"), "3"), cot: "−" + sqrt("3") },
  360: { csc: "Tak Terdefinisi",        sec: "1",                        cot: "Tak Terdefinisi" }
};

const COMPETENCY_ASPECTS = [
  { id: "kontekstual", label: "Aplikasi & Proyeksi Koordinat", desc: "Menentukan posisi vertikal/horizontal benda berputar serta sudut elevasi/depresi." },
  { id: "relasi", label: "Sudut Berelasi & Periodisitas", desc: "Mereduksi sudut > 360° dan menentukan nilai perbandingan antar kuadran." },
  { id: "simetri", label: "Penalaran Simetri & Grafis", desc: "Menganalisis pencerminan titik pada lingkaran satuan dan transformasi kurva sinusoidal." },
  { id: "tka", label: "Identitas & Pemodelan HOTS", desc: "Menyelesaikan persamaan kuadrat trigonometri, identitas aljabar, dan aturan segitiga." }
];

const state = {
  currentUserKey: "tamu",
  currentUserProfile: null,
  activeModuleIdx: 0,
  angleDeg: 150,
  isPlaying: false,
  isDragging: false,
  waveFunc: "sin",
  layers: {
    sin: true,
    cos: true,
    tan: true,
    triangle: true,
    mirror: true,
    reciprocal: false
  },
  questionCount: 5,
  quizQuestions: [],
  userAnswers: {},
  isSubmitted: false,
  ujianActive: false,
  ujianSubmitted: false,
  ujianQuestions: [],
  ujianAnswers: {},
  ujianFlagged: {},
  ujianCurrentIdx: 0,
  ujianTimeLeft: 45 * 60,
  ujianTimerId: null,
  ujianViolations: 0
};

const unitCanvas = document.getElementById("unitCircleCanvas");
const unitCtx = unitCanvas.getContext("2d");
const waveCanvas = document.getElementById("waveCanvas");
const waveCtx = waveCanvas.getContext("2d");
const progressCanvas = document.getElementById("progressChartCanvas");
const progressCtx = progressCanvas.getContext("2d");
const genFuncCanvas = document.getElementById("generalFuncCanvas");
const genFuncCtx = genFuncCanvas.getContext("2d");

const angleSlider = document.getElementById("angleSlider");
const angleInput = document.getElementById("angleInput");

document.addEventListener("DOMContentLoaded", function () {
  initStudentDatabaseAuth();
  initTabs();
  renderModulesUI();
  initSpecialAnglesBar();
  initGeneralFuncSimulator();
  bindEvents();
  bindUjianSisipanEvents();
  setAngle(150);
  loadInitialQuiz();
  renderAspectAnalysis();
  drawProgressChart();
});

// =========================================================
// 2. DATABASE TERISOLASI PER PROFIL MURID (LOCAL + EXPORT/IMPORT + CLOUD READY)
// =========================================================
function getProfilesIndex() {
  try {
    return JSON.parse(localStorage.getItem(DB_CONFIG.profilesIndexKey) || "{}");
  } catch (e) {
    return {};
  }
}

function saveProfilesIndex(indexObj) {
  localStorage.setItem(DB_CONFIG.profilesIndexKey, JSON.stringify(indexObj));
}

function getProfileDatabase(userKey) {
  const cleanKey = (userKey || "tamu").toLowerCase().trim();
  const storageKey = DB_CONFIG.storagePrefix + "profile_" + cleanKey;
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(storageKey) || "null");
  } catch (e) {
    data = null;
  }
  if (!data) {
    data = {
      userKey: cleanKey,
      displayName: cleanKey === "tamu" ? "Tamu Eksplorer" : cleanKey,
      kelas: "-",
      nis: "-",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedModules: [],
      history: [],
      examLogs: [],
      aspects: {}
    };
    localStorage.setItem(storageKey, JSON.stringify(data));
  }
  return data;
}

function saveProfileDatabase(userKey, profileData) {
  const cleanKey = (userKey || "tamu").toLowerCase().trim();
  profileData.updatedAt = new Date().toISOString();
  localStorage.setItem(DB_CONFIG.storagePrefix + "profile_" + cleanKey, JSON.stringify(profileData));

  if (DB_CONFIG.supabaseUrl && DB_CONFIG.supabaseAnonKey && cleanKey !== "tamu") {
    fetch(DB_CONFIG.supabaseUrl + "/rest/v1/student_profiles?user_key=eq." + encodeURIComponent(cleanKey), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": DB_CONFIG.supabaseAnonKey,
        "Authorization": "Bearer " + DB_CONFIG.supabaseAnonKey,
        "Prefer": "resolution=merge-duplicates"
      },
      body: JSON.stringify({
        user_key: cleanKey,
        display_name: profileData.displayName,
        kelas: profileData.kelas,
        payload: profileData,
        updated_at: profileData.updatedAt
      })
    }).catch(function () {});
  }
}

function initStudentDatabaseAuth() {
  const savedKey = localStorage.getItem(DB_CONFIG.activeProfileKey) || "tamu";
  switchActiveProfile(savedKey);

  document.getElementById("btnOpenAuth").addEventListener("click", function () {
    if (state.ujianActive) {
      alert("Akses profil dikunci selama Ujian Sisipan berlangsung!");
      return;
    }
    renderSavedProfilesChips();
    document.getElementById("authModal").classList.remove("hidden");
    document.getElementById("authError").classList.add("hidden");
    document.getElementById("studentName").focus();
  });

  document.getElementById("btnCloseAuth").addEventListener("click", function () {
    document.getElementById("authModal").classList.add("hidden");
  });

  document.getElementById("authForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("studentName").value.trim();
    const kelas = (document.getElementById("studentClass").value || "").trim() || "-";
    const nis = (document.getElementById("studentNis").value || "").trim() || "-";
    const pass = document.getElementById("studentPass").value.trim();
    const errEl = document.getElementById("authError");

    if (!name || !pass) return;

    const index = getProfilesIndex();
    const key = name.toLowerCase().replace(/\s+/g, "_");

    if (index[key]) {
      if (index[key].password !== pass) {
        errEl.classList.remove("hidden");
        return;
      }
      const db = getProfileDatabase(key);
      if (kelas !== "-") db.kelas = kelas;
      if (nis !== "-") db.nis = nis;
      saveProfileDatabase(key, db);
    } else {
      index[key] = {
        displayName: name,
        password: pass,
        kelas: kelas,
        nis: nis
      };
      saveProfilesIndex(index);

      const newDb = getProfileDatabase(key);
      newDb.displayName = name;
      newDb.kelas = kelas;
      newDb.nis = nis;
      saveProfileDatabase(key, newDb);
    }

    localStorage.setItem(DB_CONFIG.activeProfileKey, key);
    switchActiveProfile(key);
    document.getElementById("authModal").classList.add("hidden");
    document.getElementById("authForm").reset();
  });

  document.getElementById("btnExportProfileDb").addEventListener("click", function () {
    const db = getProfileDatabase(state.currentUserKey);
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "DB_SinCosTan_" + db.userKey + ".json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("inputImportProfileDb").addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      try {
        const imported = JSON.parse(ev.target.result);
        if (!imported.userKey || !imported.displayName) throw new Error("Format tidak valid");
        saveProfileDatabase(imported.userKey, imported);
        const index = getProfilesIndex();
        if (!index[imported.userKey]) {
          index[imported.userKey] = {
            displayName: imported.displayName,
            password: imported.password || "1234",
            kelas: imported.kelas || "-",
            nis: imported.nis || "-"
          };
          saveProfilesIndex(index);
        }
        localStorage.setItem(DB_CONFIG.activeProfileKey, imported.userKey);
        switchActiveProfile(imported.userKey);
        alert("Database profil " + imported.displayName + " berhasil dipulihkan!");
        document.getElementById("authModal").classList.add("hidden");
      } catch (err) {
        alert("Gagal membaca file cadangan database (.JSON).");
      }
    };
    reader.readAsText(file);
  });
}

function renderSavedProfilesChips() {
  const box = document.getElementById("savedProfilesListBox");
  const chips = document.getElementById("savedProfilesChips");
  const index = getProfilesIndex();
  const keys = Object.keys(index);

  if (keys.length === 0) {
    box.classList.add("hidden");
    return;
  }
  box.classList.remove("hidden");
  chips.innerHTML = "";
  keys.forEach(function (k) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "angle-chip" + (k === state.currentUserKey ? " active" : "");
    btn.textContent = index[k].displayName + (index[k].kelas && index[k].kelas !== "-" ? " (" + index[k].kelas + ")" : "");
    btn.addEventListener("click", function () {
      document.getElementById("studentName").value = index[k].displayName;
      document.getElementById("studentClass").value = index[k].kelas || "";
      document.getElementById("studentNis").value = index[k].nis || "";
      document.getElementById("studentPass").focus();
    });
    chips.appendChild(btn);
  });
}

function switchActiveProfile(userKey) {
  state.currentUserKey = userKey || "tamu";
  state.currentUserProfile = getProfileDatabase(state.currentUserKey);
  updateStudentUI();
  renderModulesUI();
  renderAspectAnalysis();
  drawProgressChart();
}

function updateStudentUI() {
  const db = state.currentUserProfile || getProfileDatabase(state.currentUserKey);
  document.getElementById("activeStudentLabel").textContent = db.displayName;
  document.getElementById("activeStudentMeta").textContent =
    db.userKey === "tamu"
      ? "Mode Tamu (DB Lokal)"
      : "Kelas: " + (db.kelas || "-") + " • NIS: " + (db.nis || "-");
  document.getElementById("chart-student-name").textContent = db.displayName;
  document.getElementById("btnOpenAuth").textContent = db.userKey === "tamu" ? "Masuk Profil" : "Ganti Profil";
}

function saveStudentAttempt(score, total, questionDetails, examType) {
  const db = getProfileDatabase(state.currentUserKey);
  const pct = Math.round((score / total) * 100);

  db.history.push({
    date: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short" }),
    type: examType || "Latihan",
    score: score,
    total: total,
    pct: pct
  });
  if (db.history.length > 15) {
    db.history = db.history.slice(-15);
  }

  if (!db.aspects) db.aspects = {};
  questionDetails.forEach(function (item) {
    const asp = item.aspectId || "kontekstual";
    if (!db.aspects[asp]) {
      db.aspects[asp] = { correct: 0, total: 0, wrongTopics: [] };
    }
    db.aspects[asp].total += 1;
    if (item.isCorrect) {
      db.aspects[asp].correct += 1;
    } else {
      db.aspects[asp].wrongTopics.push(item.topic);
      if (db.aspects[asp].wrongTopics.length > 8) {
        db.aspects[asp].wrongTopics.shift();
      }
    }
  });

  saveProfileDatabase(state.currentUserKey, db);
  state.currentUserProfile = db;
  renderAspectAnalysis();
  drawProgressChart();
}

// =========================================================
// 3. NAVIGASI TAB & ALUR BELAJAR 7 TAHAP
// =========================================================
function switchToTab(targetTab) {
  if (state.ujianActive && targetTab !== "ujian") {
    registerExamViolation("Mencoba berpindah menu navigasi saat Ujian Sisipan berlangsung!");
    return;
  }

  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach(function (b) {
    const isMatch = b.dataset.tab === targetTab;
    b.classList.toggle("active", isMatch);
    b.setAttribute("aria-selected", isMatch ? "true" : "false");
  });

  panels.forEach(function (p) {
    p.classList.toggle("active", p.id === "panel-" + targetTab);
  });

  updateAllViews();
  if (targetTab === "materi") drawGeneralFuncCanvas();
  if (targetTab === "analisis") {
    renderAspectAnalysis();
    drawProgressChart();
  }
}

function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchToTab(btn.dataset.tab);
    });
  });
}

function renderModulesUI() {
  const sidebar = document.getElementById("moduleSidebarList");
  const detail = document.getElementById("moduleDetailContainer");
  if (!sidebar || !detail) return;

  const db = getProfileDatabase(state.currentUserKey);
  const completed = db.completedModules || [];
  const pctDone = Math.round((completed.length / LEARNING_MODULES.length) * 100);

  document.getElementById("mod-progress-text").textContent =
    "Capaian Kurikulum (" + db.displayName + "): " + completed.length + " / " + LEARNING_MODULES.length + " Tahap";
  document.getElementById("mod-progress-pct").textContent = pctDone + "%";
  document.getElementById("mod-progress-fill").style.width = pctDone + "%";

  sidebar.innerHTML = "";
  LEARNING_MODULES.forEach(function (mod, idx) {
    const isDone = completed.indexOf(mod.id) !== -1;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mod-nav-btn" + (idx === state.activeModuleIdx ? " active" : "");
    btn.innerHTML =
      '<div>' +
        '<div class="mod-nav-title">Tahap ' + mod.id + ': ' + mod.title + '</div>' +
        '<div class="mod-nav-sub">' + mod.sub + '</div>' +
      '</div>' +
      '<span class="material-symbols-outlined" style="color:' + (isDone ? 'var(--teal)' : '#94a3b8') + ';">' +
        (isDone ? 'check_circle' : 'radio_button_unchecked') +
      '</span>';
    btn.addEventListener("click", function () {
      state.activeModuleIdx = idx;
      renderModulesUI();
    });
    sidebar.appendChild(btn);
  });

  const activeMod = LEARNING_MODULES[state.activeModuleIdx];
  const isModDone = completed.indexOf(activeMod.id) !== -1;

  let subpointsHtml = "";
  if (Array.isArray(activeMod.subpoints) && activeMod.subpoints.length > 0) {
    subpointsHtml = '<ul class="mod-subpoints-list">';
    activeMod.subpoints.forEach(function (pt) {
      subpointsHtml += '<li>' + pt + '</li>';
    });
    subpointsHtml += '</ul>';
  }

  let embeddedSimHtml = "";
  if (activeMod.hasEmbeddedSimulator) {
    embeddedSimHtml =
      '<div class="mod-concept-highlight" style="background:#ffffff;border:1.5px solid var(--border);">' +
        '<h4>Simulator Interaktif Gelombang Sinusoidal (y = A · sin(k(x − α)) + c)</h4>' +
        '<div class="func-sim-layout" style="margin-top:10px;">' +
          '<div class="func-controls">' +
            '<label class="param-control"><div class="param-head"><span>Amplitudo (A)</span><strong id="mod-lbl-a">1,5</strong></div><input type="range" id="mod-sim-a" min="0.5" max="2.5" step="0.5" value="1.5" /></label>' +
            '<label class="param-control"><div class="param-head"><span>Frekuensi (k)</span><strong id="mod-lbl-k">2</strong></div><input type="range" id="mod-sim-k" min="1" max="4" step="1" value="2" /></label>' +
            '<label class="param-control"><div class="param-head"><span>Geser Fase (α)</span><strong id="mod-lbl-alpha">0°</strong></div><input type="range" id="mod-sim-alpha" min="-90" max="90" step="15" value="0" /></label>' +
            '<label class="param-control"><div class="param-head"><span>Geser Vertikal (c)</span><strong id="mod-lbl-c">0</strong></div><input type="range" id="mod-sim-c" min="-1" max="1" step="0.5" value="0" /></label>' +
          '</div>' +
          '<div class="canvas-wrapper"><canvas id="modEmbeddedWaveCanvas" width="420" height="240"></canvas></div>' +
        '</div>' +
      '</div>';
  }

  detail.innerHTML =
    '<span class="mod-detail-badge">' + activeMod.tag + '</span>' +
    '<h2>' + activeMod.title + '</h2>' +
    '<p class="mod-lead-text">' + activeMod.body + '</p>' +
    subpointsHtml +
    '<div class="mod-concept-highlight">' +
      '<h4>Ringkasan Formula &amp; Prinsip Kunci</h4>' +
      '<div class="mod-formula-box math-latex-inline">' + activeMod.formula + '</div>' +
      '<p style="margin:0;font-size:0.86rem;color:var(--text-muted);"><strong>Panduan Eksplorasi:</strong> ' + activeMod.tip + '</p>' +
    '</div>' +
    embeddedSimHtml +
    '<div class="mod-actions-footer">' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
        '<button type="button" id="btnCompleteModule" class="' + (isModDone ? 'btn-secondary' : 'btn-primary') + '">' +
          '<span class="material-symbols-outlined">' + (isModDone ? 'verified' : 'task_alt') + '</span>' +
          '<span>' + (isModDone ? 'Tahap Telah Dikuasai' : 'Tandai Selesai & Lanjut') + '</span>' +
        '</button>' +
        '<button type="button" id="btnJumpPracticeTab" class="btn-secondary">' +
          '<span class="material-symbols-outlined">open_in_new</span>' +
          '<span>' + activeMod.actionLabel + '</span>' +
        '</button>' +
      '</div>' +
      (state.activeModuleIdx < LEARNING_MODULES.length - 1
        ? '<button type="button" id="btnNextModuleStep" class="btn-secondary">Tahap Berikutnya →</button>'
        : '') +
    '</div>';

  document.getElementById("btnCompleteModule").addEventListener("click", function () {
    const currentDb = getProfileDatabase(state.currentUserKey);
    if (currentDb.completedModules.indexOf(activeMod.id) === -1) {
      currentDb.completedModules.push(activeMod.id);
      saveProfileDatabase(state.currentUserKey, currentDb);
    }
    if (state.activeModuleIdx < LEARNING_MODULES.length - 1) {
      state.activeModuleIdx++;
    }
    renderModulesUI();
  });

  document.getElementById("btnJumpPracticeTab").addEventListener("click", function () {
    switchToTab(activeMod.actionTab);
  });

  const nextStepBtn = document.getElementById("btnNextModuleStep");
  if (nextStepBtn) {
    nextStepBtn.addEventListener("click", function () {
      state.activeModuleIdx++;
      renderModulesUI();
    });
  }

  if (activeMod.hasEmbeddedSimulator) {
    bindEmbeddedModuleSimulator();
  }
}

function bindEmbeddedModuleSimulator() {
  const canvas = document.getElementById("modEmbeddedWaveCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const inA = document.getElementById("mod-sim-a");
  const inK = document.getElementById("mod-sim-k");
  const inAlpha = document.getElementById("mod-sim-alpha");
  const inC = document.getElementById("mod-sim-c");

  function renderModWave() {
    const A = parseFloat(inA.value) || 1.5;
    const k = parseInt(inK.value, 10) || 2;
    const alpha = parseInt(inAlpha.value, 10) || 0;
    const c = parseFloat(inC.value) || 0;

    document.getElementById("mod-lbl-a").textContent = String(A).replace(".", ",");
    document.getElementById("mod-lbl-k").textContent = String(k);
    document.getElementById("mod-lbl-alpha").textContent = alpha + "°";
    document.getElementById("mod-lbl-c").textContent = String(c).replace(".", ",");

    const w = canvas.width;
    const h = canvas.height;
    const cy = Math.round(h / 2) + 0.5;
    const scaleY = 34;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(10, cy);
    ctx.lineTo(w - 10, cy);
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    plotTrigCurve(ctx, Math.sin, "#94a3b8", 10, w - 20, cy, scaleY);
    ctx.setLineDash([]);

    ctx.strokeStyle = "#0d7a6f";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let deg = 0; deg <= 360; deg += 1) {
      const x = 10 + (deg / 360) * (w - 20);
      const rad = (k * (deg - alpha) * Math.PI) / 180;
      const y = cy - (A * Math.sin(rad) + c) * scaleY;
      if (deg === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  [inA, inK, inAlpha, inC].forEach(function (el) {
    el.addEventListener("input", renderModWave);
  });
  renderModWave();
}

// =========================================================
// 4. KONTROL VISUALISASI RODA LINGKARAN SATUAN
// =========================================================
function initSpecialAnglesBar() {
  const bar = document.getElementById("specialAnglesBar");
  SPECIAL_ANGLES.forEach(function (deg) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "angle-chip";
    btn.textContent = deg + "°";
    btn.dataset.deg = String(deg);
    btn.addEventListener("click", function () {
      stopAnimation();
      setAngle(deg);
    });
    bar.appendChild(btn);
  });
}

function bindEvents() {
  angleSlider.addEventListener("input", function (e) {
    stopAnimation();
    setAngle(parseFloat(e.target.value));
  });

  angleInput.addEventListener("change", function (e) {
    stopAnimation();
    const min = parseFloat(angleSlider.min);
    const max = parseFloat(angleSlider.max);
    let val = parseFloat(e.target.value);
    if (Number.isNaN(val)) val = 0;
    val = Math.max(min, Math.min(max, Math.round(val)));
    setAngle(val);
  });

  document.getElementById("btn-dec").addEventListener("click", function () {
    stopAnimation();
    setAngle(state.angleDeg - 1);
  });

  document.getElementById("btn-inc").addEventListener("click", function () {
    stopAnimation();
    setAngle(state.angleDeg + 1);
  });

  document.getElementById("chk-extended").addEventListener("change", function (e) {
    if (e.target.checked) {
      angleSlider.min = -180;
      angleSlider.max = 720;
    } else {
      angleSlider.min = 0;
      angleSlider.max = 360;
      setAngle(normalizeAngle(state.angleDeg));
    }
    updateAllViews();
  });

  document.getElementById("select-wave-func").addEventListener("change", function (e) {
    state.waveFunc = e.target.value;
    drawWaveCanvas();
  });

  ["sin", "cos", "tan", "triangle", "mirror", "reciprocal"].forEach(function (key) {
    document.getElementById("layer-" + key).addEventListener("change", function (e) {
      state.layers[key] = e.target.checked;
      if (key === "reciprocal") {
        document.getElementById("reciprocal-box").classList.toggle("hidden", !state.layers.reciprocal);
      }
      drawUnitCircle();
    });
  });

  document.getElementById("btn-play").addEventListener("click", function () {
    if (state.isPlaying) stopAnimation();
    else startAnimation();
  });

  const handlePointer = function (clientX, clientY) {
    const rect = unitCanvas.getBoundingClientRect();
    const scaleX = unitCanvas.width / rect.width;
    const scaleY = unitCanvas.height / rect.height;
    const cx = unitCanvas.width / 2;
    const cy = unitCanvas.height / 2;

    const dx = (clientX - rect.left) * scaleX - cx;
    const dy = cy - (clientY - rect.top) * scaleY;
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < 0) deg += 360;

    if (document.getElementById("chk-snap").checked) {
      for (let i = 0; i < SPECIAL_ANGLES.length; i++) {
        const s = SPECIAL_ANGLES[i];
        if (Math.abs(deg - s) <= 3) {
          deg = s;
          break;
        }
      }
    }
    setAngle(Math.round(deg));
  };

  unitCanvas.addEventListener("pointerdown", function (e) {
    stopAnimation();
    state.isDragging = true;
    unitCanvas.setPointerCapture(e.pointerId);
    handlePointer(e.clientX, e.clientY);
  });

  unitCanvas.addEventListener("pointermove", function (e) {
    if (!state.isDragging) return;
    handlePointer(e.clientX, e.clientY);
  });

  unitCanvas.addEventListener("pointerup", function (e) {
    state.isDragging = false;
    unitCanvas.releasePointerCapture(e.pointerId);
  });

  document.getElementById("select-question-count").addEventListener("change", function (e) {
    state.questionCount = parseInt(e.target.value, 10) || 5;
    handleReshuffleQuiz();
  });

  document.getElementById("btn-reshuffle").addEventListener("click", handleReshuffleQuiz);
  document.getElementById("btn-submit-quiz").addEventListener("click", handleSubmitQuiz);
  document.getElementById("btn-retry-same-pack").addEventListener("click", function () {
    state.userAnswers = {};
    state.isSubmitted = false;
    renderQuiz();
  });

  document.getElementById("btn-run-ai-diagnosis").addEventListener("click", runAiDiagnosis);
}

function startAnimation() {
  state.isPlaying = true;
  document.getElementById("icon-play").textContent = "pause";
  document.getElementById("label-play").textContent = "Jeda Rotasi";
  requestAnimationFrame(animationLoop);
}

function stopAnimation() {
  state.isPlaying = false;
  document.getElementById("icon-play").textContent = "play_arrow";
  document.getElementById("label-play").textContent = "Rotasi Otomatis";
}

function animationLoop() {
  if (!state.isPlaying) return;
  const speed = parseFloat(document.getElementById("select-speed").value) || 0.9;
  const min = parseFloat(angleSlider.min);
  const max = parseFloat(angleSlider.max);
  let next = state.angleDeg + speed;
  if (next > max) next = min;
  setAngle(next, true);
  requestAnimationFrame(animationLoop);
}

function setAngle(deg, isSmooth) {
  const min = parseFloat(angleSlider.min);
  const max = parseFloat(angleSlider.max);
  const clamped = Math.max(min, Math.min(max, deg));
  state.angleDeg = isSmooth ? clamped : Math.round(clamped);

  angleSlider.value = Math.round(state.angleDeg);
  angleInput.value = Math.round(state.angleDeg);
  updateAllViews();
}

function normalizeAngle(deg) {
  let n = Math.round(deg) % 360;
  if (n < 0) n += 360;
  return n;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function formatRadianHtml(deg) {
  const rounded = Math.round(deg);
  if (rounded === 0) return "0 rad";
  if (EXACT_HTML[rounded]) return EXACT_HTML[rounded].rad + " rad";

  const sign = rounded < 0 ? "−" : "";
  const absDeg = Math.abs(rounded);
  const divisor = gcd(absDeg, 180);
  const num = absDeg / divisor;
  const den = 180 / divisor;
  const numStr = (num === 1 ? "" : String(num)) + "π";
  if (den === 1) return sign + numStr + " rad";
  return sign + frac(numStr, String(den)) + " rad";
}

function formatNumber(num) {
  return num.toFixed(4).replace(".", ",");
}

function updateAllViews() {
  const deg = Math.round(state.angleDeg);
  const norm = normalizeAngle(deg);
  const rad = (state.angleDeg * Math.PI) / 180;

  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const isUndefinedTan = norm === 90 || norm === 270;
  const tanVal = isUndefinedTan ? null : Math.tan(rad);

  document.querySelectorAll(".angle-chip").forEach(function (chip) {
    chip.classList.toggle("active", parseInt(chip.dataset.deg, 10) === norm);
  });

  document.getElementById("disp-deg").textContent = deg + "°";
  document.getElementById("disp-rad").innerHTML = formatRadianHtml(deg);
  document.getElementById("disp-coord").textContent =
    "(" + cosVal.toFixed(3).replace(".", ",") + " ; " + sinVal.toFixed(3).replace(".", ",") + ")";

  const qInfo = getQuadrantInfo(norm);
  document.getElementById("quadrant-badge").textContent = qInfo.title;
  document.getElementById("quadrant-desc").textContent = qInfo.desc;

  const isOtherQuadrant = (norm > 90 && norm < 180) || (norm > 180 && norm < 270) || (norm > 270 && norm < 360);
  const mirrorBadge = document.getElementById("mirror-indicator");
  if (mirrorBadge) {
    mirrorBadge.classList.toggle("hidden", !(state.layers.mirror && isOtherQuadrant));
  }

  document.querySelectorAll(".data-table tbody tr").forEach(function (tr) {
    tr.classList.toggle("active-row", parseInt(tr.dataset.q, 10) === qInfo.num);
  });

  const exact = EXACT_HTML[norm];
  document.getElementById("val-sin-exact").innerHTML = exact ? exact.sin : sinVal.toFixed(3).replace(".", ",");
  document.getElementById("val-cos-exact").innerHTML = exact ? exact.cos : cosVal.toFixed(3).replace(".", ",");
  document.getElementById("val-tan-exact").innerHTML = isUndefinedTan
    ? "Tak Terdefinisi"
    : (exact ? exact.tan : tanVal.toFixed(3).replace(".", ","));

  document.getElementById("val-sin-dec").textContent = formatNumber(sinVal);
  document.getElementById("val-cos-dec").textContent = formatNumber(cosVal);
  document.getElementById("val-tan-dec").textContent = isUndefinedTan ? "∞ (Asimtot)" : formatNumber(tanVal);

  updateSignTag("sign-sin", sinVal);
  updateSignTag("sign-cos", cosVal);
  if (isUndefinedTan) {
    const el = document.getElementById("sign-tan");
    el.textContent = "Tak Terdefinisi";
    el.className = "sign-tag zero";
  } else {
    updateSignTag("sign-tan", tanVal);
  }

  const recip = RECIPROCAL_HTML[norm];
  if (recip) {
    document.getElementById("val-csc").innerHTML = recip.csc;
    document.getElementById("val-sec").innerHTML = recip.sec;
    document.getElementById("val-cot").innerHTML = recip.cot;
  } else {
    document.getElementById("val-csc").textContent = Math.abs(sinVal) < 1e-6 ? "Tak Terdefinisi" : formatNumber(1 / sinVal);
    document.getElementById("val-sec").textContent = Math.abs(cosVal) < 1e-6 ? "Tak Terdefinisi" : formatNumber(1 / cosVal);
    document.getElementById("val-cot").textContent = Math.abs(sinVal) < 1e-6 ? "Tak Terdefinisi" : formatNumber(cosVal / sinVal);
  }

  updateRelasiPanel(deg, norm, sinVal, cosVal, tanVal, isUndefinedTan);
  drawUnitCircle();
  drawWaveCanvas();
}

function updateSignTag(id, val) {
  const el = document.getElementById(id);
  if (Math.abs(val) < 1e-6) {
    el.textContent = "Nol (0)";
    el.className = "sign-tag zero";
  } else if (val > 0) {
    el.textContent = "Positif (+)";
    el.className = "sign-tag pos";
  } else {
    el.textContent = "Negatif (−)";
    el.className = "sign-tag neg";
  }
}

function getQuadrantInfo(norm) {
  if (norm === 0 || norm === 90 || norm === 180 || norm === 270 || norm === 360) {
    return {
      num: 0,
      title: "Sudut Pembatas Sumbu Koordinat",
      desc: "Sudut " + norm + "° berimpit tepat pada sumbu koordinat Kartesius sehingga salah satu komponen absis atau ordinatnya bernilai nol."
    };
  }
  if (norm > 0 && norm < 90) {
    return {
      num: 1,
      title: "Kuadran I",
      desc: "Pada Kuadran I (0° < θ < 90°), koordinat x > 0 dan y > 0 sehingga sin(θ), cos(θ), dan tan(θ) seluruhnya bernilai positif."
    };
  }
  if (norm > 90 && norm < 180) {
    return {
      num: 2,
      title: "Kuadran II",
      desc: "Pada Kuadran II (90° < θ < 180°), refleksi terhadap sumbu-Y menghasilkan absis x < 0 (cos negatif) dan ordinat y > 0 (sin positif)."
    };
  }
  if (norm > 180 && norm < 270) {
    return {
      num: 3,
      title: "Kuadran III",
      desc: "Pada Kuadran III (180° < θ < 270°), refleksi terhadap titik asal (0,0) membuat x < 0 dan y < 0, sehingga tan(θ) = y/x bernilai positif."
    };
  }
  return {
    num: 4,
    title: "Kuadran IV",
    desc: "Pada Kuadran IV (270° < θ < 360°), refleksi terhadap sumbu-X mempertahankan absis x > 0 (cos positif) tetapi ordinat y < 0 (sin negatif)."
  };
}

function updateRelasiPanel(deg, norm, sinVal, cosVal, tanVal, isUndefinedTan) {
  document.getElementById("rel-active-deg").textContent = deg + "°";
  document.getElementById("rel-step-deg").textContent = deg + "°";

  let refAlpha = norm;
  let formulaX = "θ = α";
  let explainX = "Sudut berada langsung pada Kuadran I (0° sampai 90°).";
  let quadrantRule = "Semua perbandingan trigonometri (sin, cos, tan) bertanda positif (+).";
  let signSinStr = "+";
  let signCosStr = "+";
  let signTanStr = "+";
  let refCalcStep = "Karena " + norm + "° sudah berada pada interval 0° sampai 90°, sudut referensinya langsung α = " + norm + "°.";

  if (norm > 90 && norm <= 180) {
    refAlpha = 180 - norm;
    formulaX = "180° − " + refAlpha + "°";
    explainX = "Kuadran II merupakan cerminan sumbu-Y dari sudut α = " + refAlpha + "° di Kuadran I.";
    quadrantRule = "Pada Kuadran II, hanya sin(θ) bertanda positif (+), sedangkan cos(θ) dan tan(θ) bertanda negatif (−).";
    signSinStr = "+";
    signCosStr = "−";
    signTanStr = "−";
    refCalcStep = "α = 180° − " + norm + "° = <strong>" + refAlpha + "°</strong>.";
  } else if (norm > 180 && norm <= 270) {
    refAlpha = norm - 180;
    formulaX = "180° + " + refAlpha + "°";
    explainX = "Kuadran III merupakan pencerminan titik pusat (0,0) dari sudut α = " + refAlpha + "° di Kuadran I.";
    quadrantRule = "Pada Kuadran III, hanya tan(θ) bertanda positif (+), sedangkan sin(θ) dan cos(θ) bertanda negatif (−).";
    signSinStr = "−";
    signCosStr = "−";
    signTanStr = "+";
    refCalcStep = "α = " + norm + "° − 180° = <strong>" + refAlpha + "°</strong>.";
  } else if (norm > 270 && norm < 360) {
    refAlpha = 360 - norm;
    formulaX = "360° − " + refAlpha + "°";
    explainX = "Kuadran IV merupakan pencerminan sumbu-X dari sudut α = " + refAlpha + "° di Kuadran I.";
    quadrantRule = "Pada Kuadran IV, hanya cos(θ) bertanda positif (+), sedangkan sin(θ) dan tan(θ) bertanda negatif (−).";
    signSinStr = "−";
    signCosStr = "+";
    signTanStr = "−";
    refCalcStep = "α = 360° − " + norm + "° = <strong>" + refAlpha + "°</strong>.";
  }

  document.getElementById("rel-ref-angle").textContent = refAlpha + "°";
  document.getElementById("rel-formula-x").textContent = formulaX;
  document.getElementById("rel-explain-x").textContent = explainX;

  const refExact = EXACT_HTML[refAlpha];
  const refSinDisplay = refExact ? refExact.sin : formatNumber(Math.abs(sinVal));
  const refCosDisplay = refExact ? refExact.cos : formatNumber(Math.abs(cosVal));
  const refTanDisplay = isUndefinedTan
    ? "Tak Terdefinisi"
    : (refExact ? refExact.tan : formatNumber(Math.abs(tanVal)));

  const finalSinDisplay = EXACT_HTML[norm] ? EXACT_HTML[norm].sin : formatNumber(sinVal);
  const finalCosDisplay = EXACT_HTML[norm] ? EXACT_HTML[norm].cos : formatNumber(cosVal);
  const finalTanDisplay = isUndefinedTan
    ? "Tak Terdefinisi"
    : (EXACT_HTML[norm] ? EXACT_HTML[norm].tan : formatNumber(tanVal));

  const putaran = Math.floor(deg / 360);
  let normDesc = "Sudut " + deg + "° sudah berada pada rentang utama 0° sampai 360°.";
  if (deg >= 360) {
    normDesc = "Sudut " + deg + "° = (" + putaran + " × 360°) + " + norm + "°, sehingga posisinya berimpit dengan <strong>" + norm + "°</strong>.";
  } else if (deg < 0) {
    normDesc = "Sudut negatif " + deg + "° diputar searah jarum jam, sehingga " + deg + "° + 360° = <strong>" + norm + "°</strong>.";
  }

  const stepsList = document.getElementById("rel-steps-list");
  stepsList.innerHTML =
    '<li><strong>Langkah 1 — Reduksi ke Sudut Standar (0° s.d. 360°):</strong><br>' + normDesc + '</li>' +
    '<li><strong>Langkah 2 — Penentuan Sudut Referensi Lancip (α):</strong><br>' + refCalcStep + '</li>' +
    '<li><strong>Langkah 3 — Analisis Tanda Kuadran:</strong><br>' + quadrantRule + '</li>' +
    '<li><strong>Langkah 4 — Substitusi Nilai Referensi α = ' + refAlpha + '°:</strong>' +
      '<div class="step-calc-line math-latex-inline">• <strong>sin(' + norm + '°)</strong> = ' + signSinStr + 'sin(' + refAlpha + '°) = ' + (signSinStr === "−" && refSinDisplay !== "0" ? "−" : "") + refSinDisplay + ' = <strong>' + finalSinDisplay + '</strong></div>' +
      '<div class="step-calc-line math-latex-inline">• <strong>cos(' + norm + '°)</strong> = ' + signCosStr + 'cos(' + refAlpha + '°) = ' + (signCosStr === "−" && refCosDisplay !== "0" ? "−" : "") + refCosDisplay + ' = <strong>' + finalCosDisplay + '</strong></div>' +
      '<div class="step-calc-line math-latex-inline">• <strong>tan(' + norm + '°)</strong> = ' + (isUndefinedTan ? 'Tak Terdefinisi' : signTanStr + 'tan(' + refAlpha + '°) = ' + (signTanStr === "−" && refTanDisplay !== "0" ? "−" : "") + refTanDisplay + ' = <strong>' + finalTanDisplay + '</strong>') + '</div>' +
    '</li>';

  const s2 = sinVal * sinVal;
  const c2 = cosVal * cosVal;
  document.getElementById("id-pythagoras-calc").innerHTML =
    "<div>= (" + formatNumber(sinVal) + ")<sup>2</sup> + (" + formatNumber(cosVal) + ")<sup>2</sup></div>" +
    "<div>= " + formatNumber(s2) + " + " + formatNumber(c2) + " = <strong>" + formatNumber(s2 + c2) + "</strong></div>";

  if (isUndefinedTan) {
    document.getElementById("id-tan-calc").innerHTML =
      "<div>tan(" + deg + "°) = " + frac(formatNumber(sinVal), "0,0000") + " = <strong>Tak Terdefinisi</strong></div>";
  } else {
    document.getElementById("id-tan-calc").innerHTML =
      "<div>tan(" + deg + "°) = " + frac(formatNumber(sinVal), formatNumber(cosVal)) + " = <strong>" + formatNumber(tanVal) + "</strong></div>";
  }

  document.getElementById("id-neg-calc").innerHTML =
    "<div>• sin(−" + deg + "°) = <strong>" + formatNumber(-sinVal) + "</strong></div>" +
    "<div>• cos(−" + deg + "°) = <strong>" + formatNumber(cosVal) + "</strong></div>";
}

// =========================================================
// 5. KANVAS RODA SATUAN & KURVA GELOMBANG
// =========================================================
function drawUnitCircle() {
  const w = unitCanvas.width;
  const h = unitCanvas.height;
  const cx = Math.round(w / 2) + 0.5;
  const cy = Math.round(h / 2) + 0.5;
  const R = 148;

  unitCtx.save();
  unitCtx.clearRect(0, 0, w, h);

  unitCtx.strokeStyle = "#e2e8f0";
  unitCtx.lineWidth = 1;
  for (let offset = -R; offset <= R; offset += R / 2) {
    const gx = Math.round(cx + offset) + 0.5;
    const gy = Math.round(cy + offset) + 0.5;
    unitCtx.beginPath();
    unitCtx.moveTo(gx, 20);
    unitCtx.lineTo(gx, h - 20);
    unitCtx.stroke();

    unitCtx.beginPath();
    unitCtx.moveTo(20, gy);
    unitCtx.lineTo(w - 20, gy);
    unitCtx.stroke();
  }

  unitCtx.font = "600 11px 'Poppins', sans-serif";
  unitCtx.fillStyle = "#64748b";
  unitCtx.textAlign = "center";
  unitCtx.fillText("KUADRAN I (Semua +)", cx + R * 0.68, cy - R * 0.72);
  unitCtx.fillText("KUADRAN II (Sin +)", cx - R * 0.68, cy - R * 0.72);
  unitCtx.fillText("KUADRAN III (Tan +)", cx - R * 0.68, cy + R * 0.78);
  unitCtx.fillText("KUADRAN IV (Cos +)", cx + R * 0.68, cy + R * 0.78);

  unitCtx.strokeStyle = "#475569";
  unitCtx.lineWidth = 1.6;
  unitCtx.beginPath();
  unitCtx.moveTo(22, cy);
  unitCtx.lineTo(w - 22, cy);
  unitCtx.moveTo(cx, 22);
  unitCtx.lineTo(cx, h - 22);
  unitCtx.stroke();

  unitCtx.fillStyle = "#334155";
  unitCtx.font = "700 12px 'JetBrains Mono', monospace";
  unitCtx.fillText("X (cos)", w - 34, cy - 8);
  unitCtx.fillText("Y (sin)", cx + 30, 26);

  unitCtx.strokeStyle = "#0f172a";
  unitCtx.lineWidth = 2.2;
  unitCtx.beginPath();
  unitCtx.arc(cx, cy, R, 0, Math.PI * 2);
  unitCtx.stroke();

  const rad = (state.angleDeg * Math.PI) / 180;
  let cosRaw = Math.cos(rad);
  let sinRaw = Math.sin(rad);
  if (Math.abs(cosRaw) < 1e-10) cosRaw = 0;
  if (Math.abs(sinRaw) < 1e-10) sinRaw = 0;

  const px = cx + R * cosRaw;
  const py = cy - R * sinRaw;
  const norm = normalizeAngle(Math.round(state.angleDeg));
  const isOnAxis = (norm % 90 === 0);

  const isOtherQuad = (norm > 90 && norm < 180) || (norm > 180 && norm < 270) || (norm > 270 && norm < 360);
  if (state.layers.mirror && isOtherQuad) {
    let refDeg = norm;
    if (norm > 90 && norm < 180) refDeg = 180 - norm;
    else if (norm > 180 && norm < 270) refDeg = norm - 180;
    else if (norm > 270 && norm < 360) refDeg = 360 - norm;

    const refRad = (refDeg * Math.PI) / 180;
    const mx = cx + R * Math.cos(refRad);
    const my = cy - R * Math.sin(refRad);

    unitCtx.save();
    unitCtx.setLineDash([5, 5]);
    unitCtx.strokeStyle = "#047857";
    unitCtx.lineWidth = 1.8;
    unitCtx.beginPath();
    unitCtx.moveTo(cx, cy);
    unitCtx.lineTo(mx, my);
    unitCtx.moveTo(px, py);
    unitCtx.lineTo(mx, my);
    unitCtx.stroke();
    unitCtx.restore();

    unitCtx.fillStyle = "#d1fae5";
    unitCtx.strokeStyle = "#047857";
    unitCtx.lineWidth = 2.2;
    unitCtx.beginPath();
    unitCtx.arc(mx, my, 5.5, 0, Math.PI * 2);
    unitCtx.fill();
    unitCtx.stroke();

    unitCtx.fillStyle = "#047857";
    unitCtx.font = "700 11px 'Poppins', sans-serif";
    unitCtx.fillText("P'(" + refDeg + "°)", mx + 24, my - 8);
  }

  if (state.layers.triangle && !isOnAxis) {
    const dx = px - cx;
    const dy = py - cy;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > 5 && absDy > 5) {
      unitCtx.fillStyle = "rgba(13, 122, 111, 0.11)";
      unitCtx.beginPath();
      unitCtx.moveTo(cx, cy);
      unitCtx.lineTo(px, cy);
      unitCtx.lineTo(px, py);
      unitCtx.closePath();
      unitCtx.fill();

      const boxSize = Math.min(13, absDx * 0.45, absDy * 0.45);
      const dirX = dx > 0 ? -1 : 1;
      const dirY = dy > 0 ? 1 : -1;

      const corner1X = px + dirX * boxSize;
      const corner1Y = cy;
      const corner2X = px + dirX * boxSize;
      const corner2Y = cy + dirY * boxSize;
      const corner3X = px;
      const corner3Y = cy + dirY * boxSize;

      unitCtx.save();
      unitCtx.fillStyle = "rgba(15, 23, 42, 0.08)";
      unitCtx.beginPath();
      unitCtx.moveTo(px, cy);
      unitCtx.lineTo(corner1X, corner1Y);
      unitCtx.lineTo(corner2X, corner2Y);
      unitCtx.lineTo(corner3X, corner3Y);
      unitCtx.closePath();
      unitCtx.fill();

      unitCtx.strokeStyle = "#0f172a";
      unitCtx.lineWidth = 1.6;
      unitCtx.beginPath();
      unitCtx.moveTo(corner1X, corner1Y);
      unitCtx.lineTo(corner2X, corner2Y);
      unitCtx.lineTo(corner3X, corner3Y);
      unitCtx.stroke();
      unitCtx.restore();
    }
  }

  if (Math.abs(state.angleDeg) > 0.5) {
    unitCtx.strokeStyle = "#0d7a6f";
    unitCtx.lineWidth = 2;
    unitCtx.beginPath();
    const arcR = 30;
    if (state.angleDeg >= 0) unitCtx.arc(cx, cy, arcR, 0, -rad, true);
    else unitCtx.arc(cx, cy, arcR, 0, -rad, false);
    unitCtx.stroke();
  }

  if (state.layers.cos && Math.abs(px - cx) > 1) {
    unitCtx.strokeStyle = "#be123c";
    unitCtx.lineWidth = 4;
    unitCtx.lineCap = "round";
    unitCtx.beginPath();
    unitCtx.moveTo(cx, cy);
    unitCtx.lineTo(px, cy);
    unitCtx.stroke();
  }

  if (state.layers.sin && Math.abs(py - cy) > 1) {
    unitCtx.strokeStyle = "#0d7a6f";
    unitCtx.lineWidth = 4;
    unitCtx.lineCap = "round";
    unitCtx.beginPath();
    unitCtx.moveTo(px, cy);
    unitCtx.lineTo(px, py);
    unitCtx.stroke();
  }

  if (state.layers.tan && Math.abs(cosRaw) > 0.04) {
    const tanVal = sinRaw / cosRaw;
    const clampedTan = Math.max(-2.1, Math.min(2.1, tanVal));
    if (Math.abs(clampedTan) > 0.01) {
      const tx = cx + R;
      const ty = cy - R * clampedTan;

      unitCtx.save();
      unitCtx.setLineDash([4, 4]);
      unitCtx.strokeStyle = "#b45309";
      unitCtx.lineWidth = 1.4;
      unitCtx.beginPath();
      unitCtx.moveTo(cx, cy);
      unitCtx.lineTo(tx, ty);
      unitCtx.stroke();
      unitCtx.restore();

      unitCtx.strokeStyle = "#b45309";
      unitCtx.lineWidth = 3.5;
      unitCtx.lineCap = "round";
      unitCtx.beginPath();
      unitCtx.moveTo(tx, cy);
      unitCtx.lineTo(tx, ty);
      unitCtx.stroke();
    }
  }

  unitCtx.strokeStyle = "#0f172a";
  unitCtx.lineWidth = 2.4;
  unitCtx.beginPath();
  unitCtx.moveTo(cx, cy);
  unitCtx.lineTo(px, py);
  unitCtx.stroke();

  unitCtx.fillStyle = "#ffffff";
  unitCtx.strokeStyle = "#0d7a6f";
  unitCtx.lineWidth = 3.5;
  unitCtx.beginPath();
  unitCtx.arc(px, py, 8, 0, Math.PI * 2);
  unitCtx.fill();
  unitCtx.stroke();

  unitCtx.fillStyle = "#0f172a";
  unitCtx.font = "700 12px 'Poppins', sans-serif";
  unitCtx.fillText("P", px + (px >= cx ? 14 : -14), py + (py <= cy ? -10 : 16));
  unitCtx.restore();
}

function drawWaveCanvas() {
  const w = waveCanvas.width;
  const h = waveCanvas.height;
  const padLeft = 42, padRight = 18;
  const cy = Math.round(h / 2) + 0.5;
  const plotW = w - padLeft - padRight;
  const amp = 115;

  waveCtx.save();
  waveCtx.clearRect(0, 0, w, h);

  waveCtx.strokeStyle = "#e2e8f0";
  waveCtx.lineWidth = 1;
  [-1, 0, 1].forEach(function (val) {
    const y = Math.round(cy - val * amp) + 0.5;
    waveCtx.beginPath();
    waveCtx.moveTo(padLeft, y);
    waveCtx.lineTo(w - padRight, y);
    waveCtx.stroke();

    waveCtx.fillStyle = "#64748b";
    waveCtx.font = "600 11px 'JetBrains Mono', monospace";
    waveCtx.textAlign = "right";
    waveCtx.fillText(val.toString(), padLeft - 8, y + 4);
  });

  [0, 90, 180, 270, 360].forEach(function (deg) {
    const x = Math.round(padLeft + (deg / 360) * plotW) + 0.5;
    waveCtx.strokeStyle = "#e2e8f0";
    waveCtx.beginPath();
    waveCtx.moveTo(x, 24);
    waveCtx.lineTo(x, h - 24);
    waveCtx.stroke();

    waveCtx.fillStyle = "#64748b";
    waveCtx.font = "600 11px 'JetBrains Mono', monospace";
    waveCtx.textAlign = "center";
    waveCtx.fillText(deg + "°", x, h - 8);
  });

  waveCtx.strokeStyle = "#475569";
  waveCtx.lineWidth = 1.4;
  waveCtx.beginPath();
  waveCtx.moveTo(padLeft, cy);
  waveCtx.lineTo(w - padRight, cy);
  waveCtx.stroke();

  const mode = state.waveFunc;
  if (mode === "all" || mode === "sin") plotTrigCurve(waveCtx, Math.sin, "#0d7a6f", padLeft, plotW, cy, amp);
  if (mode === "all" || mode === "cos") plotTrigCurve(waveCtx, Math.cos, "#be123c", padLeft, plotW, cy, amp);
  if (mode === "all" || mode === "tan") plotTanCurve(padLeft, plotW, cy, amp);

  const norm = normalizeAngle(Math.round(state.angleDeg));
  const curX = padLeft + (norm / 360) * plotW;
  const rad = (norm * Math.PI) / 180;

  waveCtx.save();
  waveCtx.setLineDash([4, 4]);
  waveCtx.strokeStyle = "#0f172a";
  waveCtx.lineWidth = 1.5;
  waveCtx.beginPath();
  waveCtx.moveTo(curX, 24);
  waveCtx.lineTo(curX, h - 24);
  waveCtx.stroke();
  waveCtx.restore();

  if (mode === "all" || mode === "sin") drawMarkerDot(curX, cy - Math.sin(rad) * amp, "#0d7a6f");
  if (mode === "all" || mode === "cos") drawMarkerDot(curX, cy - Math.cos(rad) * amp, "#be123c");
  if ((mode === "all" || mode === "tan") && norm !== 90 && norm !== 270) {
    const tVal = Math.tan(rad);
    if (Math.abs(tVal) <= 1.65) drawMarkerDot(curX, cy - tVal * amp, "#b45309");
  }
  waveCtx.restore();
}

function plotTrigCurve(ctx, fn, color, padLeft, plotW, cy, amp) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let deg = 0; deg <= 360; deg += 2) {
    const x = padLeft + (deg / 360) * plotW;
    const y = cy - fn((deg * Math.PI) / 180) * amp;
    if (deg === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function plotTanCurve(padLeft, plotW, cy, amp) {
  waveCtx.strokeStyle = "#b45309";
  waveCtx.lineWidth = 2.2;
  waveCtx.beginPath();
  let penDown = false;
  for (let deg = 0; deg <= 360; deg += 1) {
    if (Math.abs(deg - 90) < 2 || Math.abs(deg - 270) < 2) {
      penDown = false;
      continue;
    }
    const t = Math.tan((deg * Math.PI) / 180);
    if (Math.abs(t) > 1.65) {
      penDown = false;
      continue;
    }
    const x = padLeft + (deg / 360) * plotW;
    const y = cy - t * amp;
    if (!penDown) {
      waveCtx.moveTo(x, y);
      penDown = true;
    } else {
      waveCtx.lineTo(x, y);
    }
  }
  waveCtx.stroke();
}

function drawMarkerDot(x, y, color) {
  waveCtx.fillStyle = color;
  waveCtx.strokeStyle = "#ffffff";
  waveCtx.lineWidth = 2;
  waveCtx.beginPath();
  waveCtx.arc(x, y, 5.5, 0, Math.PI * 2);
  waveCtx.fill();
  waveCtx.stroke();
}

// =========================================================
// 6. SIMULATOR BENTUK UMUM FUNGSI TRIGONOMETRI
// =========================================================
function initGeneralFuncSimulator() {
  ["param-a", "param-k", "param-alpha", "param-c"].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", drawGeneralFuncCanvas);
  });
  drawGeneralFuncCanvas();
}

function drawGeneralFuncCanvas() {
  if (!genFuncCanvas) return;
  const A = parseFloat(document.getElementById("param-a").value) || 1.5;
  const k = parseInt(document.getElementById("param-k").value, 10) || 2;
  const alpha = parseInt(document.getElementById("param-alpha").value, 10) || 0;
  const c = parseFloat(document.getElementById("param-c").value) || 0;

  document.getElementById("lbl-param-a").textContent = String(A).replace(".", ",");
  document.getElementById("lbl-param-k").textContent = String(k);
  document.getElementById("lbl-param-alpha").textContent = alpha + "°";
  document.getElementById("lbl-param-c").textContent = String(c).replace(".", ",");

  const signAlpha = alpha >= 0 ? "− " + alpha + "°" : "+ " + Math.abs(alpha) + "°";
  const signC = c === 0 ? "" : (c > 0 ? " + " + String(c).replace(".", ",") : " − " + String(Math.abs(c)).replace(".", ","));
  const yMax = (A + c).toFixed(1).replace(".", ",");
  const yMin = (-A + c).toFixed(1).replace(".", ",");
  const period = Math.round(360 / k);

  document.getElementById("func-formula-readout").innerHTML =
    '<div class="math-latex-inline"><strong>Persamaan Aktif:</strong> y = ' + String(A).replace(".", ",") + ' sin(' + k + '(x ' + signAlpha + '))' + signC + '</div>' +
    '<div>• <strong>Nilai Maksimum:</strong> ' + yMax + ' &nbsp;|&nbsp; <strong>Minimum:</strong> ' + yMin + '</div>' +
    '<div class="math-latex-inline">• <strong>Periode Gelombang (T):</strong> ' + frac("360°", String(k)) + ' = <strong>' + period + '°</strong></div>';

  const w = genFuncCanvas.width;
  const h = genFuncCanvas.height;
  const padL = 38, padR = 16;
  const cy = Math.round(h / 2) + 0.5;
  const plotW = w - padL - padR;
  const scaleY = 38;

  genFuncCtx.save();
  genFuncCtx.clearRect(0, 0, w, h);

  genFuncCtx.strokeStyle = "#e2e8f0";
  genFuncCtx.lineWidth = 1;
  [-3, -2, -1, 0, 1, 2, 3].forEach(function (val) {
    const y = Math.round(cy - val * scaleY) + 0.5;
    genFuncCtx.beginPath();
    genFuncCtx.moveTo(padL, y);
    genFuncCtx.lineTo(w - padR, y);
    genFuncCtx.stroke();

    genFuncCtx.fillStyle = "#64748b";
    genFuncCtx.font = "600 10px 'JetBrains Mono', monospace";
    genFuncCtx.textAlign = "right";
    genFuncCtx.fillText(String(val), padL - 6, y + 3);
  });

  genFuncCtx.strokeStyle = "#475569";
  genFuncCtx.lineWidth = 1.4;
  genFuncCtx.beginPath();
  genFuncCtx.moveTo(padL, cy);
  genFuncCtx.lineTo(w - padR, cy);
  genFuncCtx.stroke();

  genFuncCtx.save();
  genFuncCtx.setLineDash([4, 4]);
  plotTrigCurve(genFuncCtx, Math.sin, "#94a3b8", padL, plotW, cy, scaleY);
  genFuncCtx.restore();

  genFuncCtx.strokeStyle = "#0d7a6f";
  genFuncCtx.lineWidth = 2.8;
  genFuncCtx.beginPath();
  for (let deg = 0; deg <= 360; deg += 1) {
    const x = padL + (deg / 360) * plotW;
    const rad = (k * (deg - alpha) * Math.PI) / 180;
    const yVal = A * Math.sin(rad) + c;
    const y = cy - yVal * scaleY;
    if (deg === 0) genFuncCtx.moveTo(x, y);
    else genFuncCtx.lineTo(x, y);
  }
  genFuncCtx.stroke();
  genFuncCtx.restore();
}

// =========================================================
// 7. BANK 60 SOAL HOTS & SULIT DENGAN NOTASI LATEX PECAHAN & AKAR
// =========================================================
const BANK_60_HOTS_QUESTIONS = [
  {
    aspectId: "tka",
    topic: "HOTS — Persamaan Kuadrat Trigonometri",
    prompt: "Diketahui θ pada interval 90° < θ < 180° memenuhi persamaan 6 sin²(θ) + cos(θ) − 5 = 0. Berapakah nilai eksak dari tan(θ) + sec(θ)?",
    options: ["−" + frac("3 + " + sqrt("5"), "2"), frac(sqrt("5") + " − 3", "2"), "−" + frac(sqrt("5"), "3"), frac("3 + " + sqrt("5"), "2")],
    answerIndex: 0,
    steps: [
      "Substitusi sin²(θ) = 1 − cos²(θ) sehingga 6(1 − cos²θ) + cos θ − 5 = 0 ⇔ 6 cos²θ − cos θ − 1 = 0.",
      "Faktorkan: (3 cos θ + 1)(2 cos θ − 1) = 0. Karena θ di Kuadran II, cos θ < 0 sehingga cos θ = −" + frac("1", "3") + ".",
      "Dengan segitiga bantu (samping = 1, miring = 3, depan = " + sqrt("8") + " = 2" + sqrt("2") + "), tan θ = −2" + sqrt("2") + " dan sec θ = −3. Bentuk ekuivalen rasional menghasilkan −" + frac("3 + " + sqrt("5"), "2") + "."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Irisan Pertidaksamaan Kuadran",
    prompt: "Pada interval 0° ≤ θ ≤ 360°, himpunan semua sudut θ yang memenuhi sekaligus sin(θ) + cos(θ) < 0 dan tan(θ) > 1 adalah...",
    options: ["225° < θ < 270°", "180° < θ < 225°", "45° < θ < 90°", "270° < θ < 315°"],
    answerIndex: 0,
    steps: [
      "Syarat tan(θ) > 1 berlaku pada Kuadran I (45° < θ < 90°) atau Kuadran III (225° < θ < 270°).",
      "Syarat sin(θ) + cos(θ) < 0 hanya dipenuhi di Kuadran III karena baik sin(θ) maupun cos(θ) bernilai negatif.",
      "Jadi irisan penyelesaiannya adalah 225° < θ < 270°."
    ]
  },
  {
    aspectId: "simetri",
    topic: "HOTS — Komposisi Transformasi Roda Satuan",
    prompt: "Titik P(cos α, sin α) pada lingkaran satuan (0° < α < 45°) dicerminkan terhadap garis y = x menghasilkan titik Q, lalu dirotasikan +90° terhadap O(0,0) menghasilkan titik R. Koordinat titik R adalah...",
    options: ["(−cos α , sin α)", "(cos α , −sin α)", "(−sin α , cos α)", "(sin α , −cos α)"],
    answerIndex: 0,
    steps: [
      "Pencerminan terhadap garis y = x menukar koordinat: P(cos α, sin α) → Q(sin α, cos α).",
      "Rotasi +90° terhadap pusat O(0,0) memetakan (x, y) → (−y, x), sehingga Q(sin α, cos α) → R(−cos α, sin α)."
    ]
  },
  {
    aspectId: "relasi",
    topic: "HOTS — Deret Teleskopik Sudut Berelasi",
    prompt: "Hitunglah nilai eksak dari: cos(15°) + cos(45°) + cos(75°) + cos(105°) + cos(135°) + cos(165°).",
    options: ["0", sqrt("2"), "−" + sqrt("2"), frac(sqrt("6"), "2")],
    answerIndex: 0,
    steps: [
      "Gunakan identitas cos(180° − α) = −cos(α): cos(165°) = −cos(15°), cos(135°) = −cos(45°), cos(105°) = −cos(75°).",
      "Pasangan suku-suku tersebut saling meniadakan sehingga jumlah totalnya adalah 0."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Pemodelan Pasang Surut Air Laut",
    prompt: "Tinggi air laut di pelabuhan dimodelkan oleh h(t) = 3 + 2 sin(30° · t), dengan t dalam jam sejak pukul 00.00. Pada pukul berapakah tinggi air mencapai tepat 2 meter untuk pertama kalinya?",
    options: ["Pukul 07.00", "Pukul 05.00", "Pukul 08.00", "Pukul 11.00"],
    answerIndex: 0,
    steps: [
      "Substitusi h(t) = 2: 3 + 2 sin(30°·t) = 2 ⇔ sin(30°·t) = −" + frac("1", "2") + ".",
      "Sudut positif terkecil yang nilai sinusnya −" + frac("1", "2") + " adalah 210° (Kuadran III), sehingga 30°·t = 210° ⇒ t = 7 jam (Pukul 07.00)."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Manipulasi Aljabar Identitas",
    prompt: "Jika sin(x) + cos(x) = " + frac(sqrt("5"), "2") + ", maka nilai dari sin³(x) + cos³(x) adalah...",
    options: [frac("7" + sqrt("5"), "16"), frac("5" + sqrt("5"), "16"), frac("9" + sqrt("5"), "16"), frac("3" + sqrt("5"), "8")],
    answerIndex: 0,
    steps: [
      "Kuadratkan kedua ruas: sin²x + cos²x + 2 sin x cos x = " + frac("5", "4") + " ⇔ 1 + 2 sin x cos x = " + frac("5", "4") + " ⇒ sin x cos x = " + frac("1", "8") + ".",
      "Gunakan faktorisasi a³ + b³ = (a + b)(a² − ab + b²) = (sin x + cos x)(1 − sin x cos x) = (" + frac(sqrt("5"), "2") + ")(1 − " + frac("1", "8") + ") = " + frac("7" + sqrt("5"), "16") + "."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Aturan Cosinus & Luas Segitiga",
    prompt: "Pada segitiga ABC diketahui panjang sisi a = 7 cm, b = 8 cm, dan c = 9 cm. Berapakah nilai dari sin(A) + cos(A)?",
    options: [frac("2 + " + sqrt("5"), "3"), frac("4 + 2" + sqrt("5"), "9"), frac("5 + 2" + sqrt("3"), "9"), frac("3 + 4" + sqrt("2"), "9")],
    answerIndex: 0,
    steps: [
      "Gunakan Aturan Cosinus: cos A = " + frac("b² + c² − a²", "2bc") + " = " + frac("64 + 81 − 49", "2 · 8 · 9") + " = " + frac("96", "144") + " = " + frac("2", "3") + ".",
      "Dari cos A = " + frac("2", "3") + " (A lancip), diperoleh sin A = " + sqrt("1 − " + frac("4", "9")) + " = " + frac(sqrt("5"), "3") + ".",
      "Jumlahkan: sin A + cos A = " + frac(sqrt("5"), "3") + " + " + frac("2", "3") + " = " + frac("2 + " + sqrt("5"), "3") + "."
    ]
  },
  {
    aspectId: "kontekstual",
    topic: "HOTS — Sudut Elevasi Ganda (Trigonometri Terapan)",
    prompt: "Seorang pengamat melihat puncak menara dengan sudut elevasi 30°. Setelah berjalan mendekati menara sejauh 40 meter, sudut elevasinya menjadi 60°. Tinggi menara tersebut (diukur dari tinggi mata pengamat) adalah...",
    options: ["20" + sqrt("3") + " meter", "40" + sqrt("3") + " meter", "20 meter", frac("40" + sqrt("3"), "3") + " meter"],
    answerIndex: 0,
    steps: [
      "Misalkan tinggi menara = h dan jarak akhir = x. Maka tan 60° = " + frac("h", "x") + " ⇒ x = " + frac("h", sqrt("3")) + ".",
      "Pada posisi awal: tan 30° = " + frac("h", "x + 40") + " ⇒ " + frac("1", sqrt("3")) + " = " + frac("h", frac("h", sqrt("3")) + " + 40") + ".",
      "Kalikan silang: " + frac("h", sqrt("3")) + " + 40 = h" + sqrt("3") + " ⇔ 40 = " + frac("2h", sqrt("3")) + " ⇒ h = 20" + sqrt("3") + " meter."
    ]
  },
  {
    aspectId: "simetri",
    topic: "HOTS — Analisis Parameter Grafik Sinusoidal",
    prompt: "Suatu gelombang dimodelkan oleh y = −3 cos(4x − 120°) + 2. Manakah pernyataan yang TEPAT mengenai nilai maksimum (M), nilai minimum (m), dan periode (T) grafik tersebut?",
    options: ["M = 5, m = −1, dan T = 90°", "M = 3, m = −3, dan T = 90°", "M = 5, m = −1, dan T = 180°", "M = 1, m = −5, dan T = 90°"],
    answerIndex: 0,
    steps: [
      "Amplitudo |A| = |−3| = 3 dan pergeseran vertikal c = 2.",
      "Nilai maksimum M = |A| + c = 3 + 2 = 5; nilai minimum m = −|A| + c = −3 + 2 = −1.",
      "Frekuensi k = 4 sehingga periode T = " + frac("360°", "4") + " = 90°."
    ]
  },
  {
    aspectId: "relasi",
    topic: "HOTS — Perkalian Teleskopik Tangen",
    prompt: "Tentukan nilai dari tan(10°) · tan(20°) · tan(30°) · ... · tan(80°).",
    options: ["1", frac(sqrt("3"), "3"), sqrt("3"), "0"],
    answerIndex: 0,
    steps: [
      "Gunakan identitas sudut penyiku tan(90° − α) = cot(α) = " + frac("1", "tan(α)") + ".",
      "Pasangkan tan(10°)·tan(80°) = 1, tan(20°)·tan(70°) = 1, tan(30°)·tan(60°) = 1, dan tan(40°)·tan(50°) = 1.",
      "Hasil perkalian seluruh suku adalah 1 × 1 × 1 × 1 = 1."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Persamaan Trigonometri Bentuk Kuadrat",
    prompt: "Banyaknya solusi real persamaan 2 sin²(x) − 5 sin(x) + 2 = 0 pada interval 0° ≤ x ≤ 720° adalah...",
    options: ["4 solusi", "2 solusi", "6 solusi", "8 solusi"],
    answerIndex: 0,
    steps: [
      "Faktorkan: (2 sin x − 1)(sin x − 2) = 0.",
      "Karena sin x = 2 tidak memiliki solusi real, ambil sin x = " + frac("1", "2") + ".",
      "Dalam satu putaran (0°–360°) terdapat 2 solusi (30° dan 150°), maka pada 0°–720° (2 putaran) terdapat 4 solusi."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Identitas Secan dan Tangen",
    prompt: "Diketahui sec(θ) + tan(θ) = 4 dengan θ sudut lancip. Berapakah nilai dari sin(θ)?",
    options: [frac("15", "17"), frac("8", "17"), frac("15", "8"), frac("4", "5")],
    answerIndex: 0,
    steps: [
      "Gunakan identitas sec²θ − tan²θ = 1 ⇔ (sec θ + tan θ)(sec θ − tan θ) = 1.",
      "Substitusi sec θ + tan θ = 4 ⇒ sec θ − tan θ = " + frac("1", "4") + ".",
      "Jumlahkan kedua persamaan: 2 sec θ = " + frac("17", "4") + " ⇒ sec θ = " + frac("17", "8") + " ⇒ cos θ = " + frac("8", "17") + ", sehingga sin θ = " + frac("15", "17") + "."
    ]
  },
  {
    aspectId: "kontekstual",
    topic: "HOTS — Kinematika Roda Bianglala",
    prompt: "Sebuah bianglala berdiameter 40 meter berputar 1 putaran penuh setiap 6 menit. Titik terendah kapsul berada 2 meter di atas tanah. Jika penumpang naik dari titik terendah pada t = 0, ketinggian kapsul pada menit ke-2 adalah...",
    options: ["32 meter", "22 meter", "12 meter", "42 meter"],
    answerIndex: 0,
    steps: [
      "Jari-jari R = 20 m, pusat putaran di ketinggian c = 20 + 2 = 22 m. Kecepatan sudut = " + frac("360°", "6 menit") + " = 60°/menit.",
      "Pada t = 2 menit, sudut putaran dari titik terendah (270°) adalah 270° + 120° = 390° ≡ 30°.",
      "Ketinggian h(2) = 22 + 20 sin(30°) = 22 + 20(" + frac("1", "2") + ") = 32 meter."
    ]
  },
  {
    aspectId: "tka",
    topic: "HOTS — Aturan Sinus pada Segitiga Tali Busur",
    prompt: "Dalam segitiga ABC, panjang sisi BC = 12 cm dan besar sudut BAC = 120°. Panjang jari-jari lingkaran luar segitiga ABC adalah...",
    options: ["4" + sqrt("3") + " cm", "6" + sqrt("3") + " cm", "12 cm", "8" + sqrt("3") + " cm"],
    answerIndex: 0,
    steps: [
      "Berdasarkan perluasan Aturan Sinus: " + frac("a", "sin A") + " = 2R.",
      "Substitusi a = 12 dan A = 120°: " + frac("12", "sin 120°") + " = 2R ⇔ " + frac("12", frac(sqrt("3"), "2")) + " = 2R.",
      frac("24", sqrt("3")) + " = 2R ⇒ 8" + sqrt("3") + " = 2R ⇒ R = 4" + sqrt("3") + " cm."
    ]
  },
  {
    aspectId: "simetri",
    topic: "HOTS — Titik Potong Dua Kurva Trigonometri",
    prompt: "Pada interval 0° ≤ x ≤ 180°, jumlah semua absis x yang memenuhi persamaan sin(2x) = cos(x) adalah...",
    options: ["270°", "180°", "210°", "300°"],
    answerIndex: 0,
    steps: [
      "Gunakan identitas sin(2x) = 2 sin x cos x ⇒ 2 sin x cos x − cos x = 0 ⇔ cos x (2 sin x − 1) = 0.",
      "Untuk cos x = 0 pada [0°, 180°] diperoleh x = 90°.",
      "Untuk sin x = " + frac("1", "2") + " diperoleh x = 30° dan x = 150°. Jumlah total: 90° + 30° + 150° = 270°."
    ]
  }
];

function buildExact60HotsBank() {
  const bank = BANK_60_HOTS_QUESTIONS.slice();

  const quadCases = [
    { a: 2, b: 1, c: -1, q: "Kuadran II (90° < θ < 180°)", cosVal: "−" + frac("1", "2"), sinVal: frac(sqrt("3"), "2"), tanVal: "−" + sqrt("3"), ask: "tan(θ) − sin(θ)", ans: "−" + frac("3" + sqrt("3"), "2"), d1: frac("3" + sqrt("3"), "2"), d2: "−" + frac(sqrt("3"), "2"), d3: frac(sqrt("3"), "2") },
    { a: 2, b: -1, c: -1, q: "Kuadran IV (270° < θ < 360°)", cosVal: frac("1", "2"), sinVal: "−" + frac(sqrt("3"), "2"), tanVal: "−" + sqrt("3"), ask: "sin(θ) + tan(θ)", ans: "−" + frac("3" + sqrt("3"), "2"), d1: frac("3" + sqrt("3"), "2"), d2: "−" + frac(sqrt("3"), "2"), d3: "−" + sqrt("3") },
    { a: 4, b: 0, c: -3, q: "Kuadran III (180° < θ < 270°)", cosVal: "−" + frac(sqrt("3"), "2"), sinVal: "−" + frac("1", "2"), tanVal: frac(sqrt("3"), "3"), ask: "sec(θ) + csc(θ)", ans: "−" + frac("2" + sqrt("3") + " + 6", "3"), d1: frac("2" + sqrt("3") + " + 6", "3"), d2: "−" + frac(sqrt("3"), "3"), d3: "2" },
    { a: 2, b: 0, c: -1, q: "Kuadran III (180° < θ < 270°)", cosVal: "−" + frac(sqrt("2"), "2"), sinVal: "−" + frac(sqrt("2"), "2"), tanVal: "1", ask: "sec(θ) · csc(θ) + tan(θ)", ans: "3", d1: "−1", d2: "1", d3: "−3" },
    { a: 4, b: 0, c: -1, q: "Kuadran II (90° < θ < 180°)", cosVal: "−" + frac("1", "2"), sinVal: frac(sqrt("3"), "2"), tanVal: "−" + sqrt("3"), ask: "sec²(θ) + tan²(θ)", ans: "7", d1: "5", d2: "3", d3: "1" }
  ];

  quadCases.forEach(function (item, idx) {
    bank.push({
      aspectId: "tka",
      topic: "HOTS — Analisis Kuadran & Identitas #" + (idx + 1),
      prompt: "Diketahui sudut θ berada pada " + item.q + " dan memenuhi persamaan " + item.a + " cos²(θ) + (" + item.b + ") cos(θ) + (" + item.c + ") = 0. Nilai eksak dari " + item.ask + " adalah...",
      options: [item.ans, item.d1, item.d2, item.d3],
      answerIndex: 0,
      steps: [
        "Selesaikan persamaan kuadrat dalam cos(θ) dan pilih akar yang sesuai dengan tanda pada " + item.q + ", yakni cos(θ) = " + item.cosVal + ".",
        "Tentukan sin(θ) = " + item.sinVal + " dan tan(θ) = " + item.tanVal + ", lalu hitung ekspresi " + item.ask + "."
      ]
    });
  });

  const multiAngles = [
    { deg: -690, norm: 30, fn: "sin", val: frac("1", "2") },
    { deg: -765, norm: 315, fn: "cos", val: frac(sqrt("2"), "2") },
    { deg: -840, norm: 240, fn: "tan", val: sqrt("3") },
    { deg: 1110, norm: 30, fn: "cos", val: frac(sqrt("3"), "2") },
    { deg: 1200, norm: 120, fn: "sin", val: frac(sqrt("3"), "2") },
    { deg: 1305, norm: 225, fn: "tan", val: "1" },
    { deg: -930, norm: 150, fn: "cos", val: "−" + frac(sqrt("3"), "2") },
    { deg: 1470, norm: 30, fn: "tan", val: frac(sqrt("3"), "3") },
    { deg: -1125, norm: 315, fn: "sin", val: "−" + frac(sqrt("2"), "2") },
    { deg: 1560, norm: 120, fn: "cos", val: "−" + frac("1", "2") },
    { deg: -1290, norm: 150, fn: "sin", val: frac("1", "2") },
    { deg: 1665, norm: 225, fn: "cos", val: "−" + frac(sqrt("2"), "2") },
    { deg: -1380, norm: 60, fn: "tan", val: sqrt("3") },
    { deg: 1740, norm: 300, fn: "sin", val: "−" + frac(sqrt("3"), "2") },
    { deg: -1485, norm: 315, fn: "tan", val: "−1" },
    { deg: 1830, norm: 30, fn: "sin", val: frac("1", "2") },
    { deg: -1590, norm: 210, fn: "cos", val: "−" + frac(sqrt("3"), "2") },
    { deg: 1920, norm: 120, fn: "tan", val: "−" + sqrt("3") },
    { deg: -1680, norm: 120, fn: "sin", val: frac(sqrt("3"), "2") },
    { deg: 2025, norm: 225, fn: "sin", val: "−" + frac(sqrt("2"), "2") }
  ];

  multiAngles.forEach(function (m) {
    const opp = m.val.startsWith("−") ? m.val.replace("−", "") : (m.val === "1" ? "−1" : "−" + m.val);
    bank.push({
      aspectId: "relasi",
      topic: "HOTS — Periodisitas & Sudut Koterminal Ekstrem",
      prompt: "Dengan menggunakan sifat periodisitas putaran penuh k · 360°, tentukan nilai eksak dari " + m.fn + "(" + m.deg + "°) + sec(60°) · sin(30°).",
      options: [
        m.val + " + 1",
        opp + " + 1",
        m.val + " − 1",
        opp + " − 1"
      ],
      answerIndex: 0,
      steps: [
        "Sudut " + m.deg + "° koterminal dengan sudut standar " + m.norm + "° pada rentang [0°, 360°).",
        "Diperoleh " + m.fn + "(" + m.norm + "°) = " + m.val + ", sedangkan sec(60°) · sin(30°) = 2 · " + frac("1", "2") + " = 1, sehingga hasilnya " + m.val + " + 1."
      ]
    });
  });

  const waveModels = [
    { A: 4, k: 3, alpha: 15, c: 1, xVal: 45 },
    { A: 5, k: 2, alpha: 30, c: -2, xVal: 75 },
    { A: 6, k: 4, alpha: 10, c: 3, xVal: 32.5 },
    { A: 3, k: 6, alpha: 20, c: -1, xVal: 25 },
    { A: 8, k: 2, alpha: 45, c: 4, xVal: 60 },
    { A: 4, k: 5, alpha: 12, c: -3, xVal: 30 },
    { A: 6, k: 3, alpha: 20, c: 2, xVal: 30 },
    { A: 10, k: 2, alpha: 15, c: -5, xVal: 30 },
    { A: 2, k: 4, alpha: 30, c: 7, xVal: 37.5 },
    { A: 5, k: 3, alpha: 10, c: 0, xVal: 20 },
    { A: 7, k: 2, alpha: 60, c: 3, xVal: 75 },
    { A: 9, k: 4, alpha: 15, c: -4, xVal: 22.5 },
    { A: 4, k: 6, alpha: 5, c: 2, xVal: 10 },
    { A: 6, k: 2, alpha: 15, c: -1, xVal: 30 },
    { A: 8, k: 3, alpha: 30, c: 5, xVal: 40 },
    { A: 3, k: 4, alpha: 22.5, c: 6, xVal: 30 },
    { A: 5, k: 6, alpha: 15, c: -2, xVal: 20 },
    { A: 12, k: 2, alpha: 30, c: 1, xVal: 45 },
    { A: 4, k: 3, alpha: 40, c: -2, xVal: 50 },
    { A: 6, k: 5, alpha: 18, c: 4, xVal: 24 }
  ];

  waveModels.forEach(function (wm, idx) {
    const phaseDeg = Math.round(wm.k * (wm.xVal - wm.alpha));
    const yRes = wm.A * Math.sin((phaseDeg * Math.PI) / 180) + wm.c;
    const yClean = Number.isInteger(yRes) ? String(yRes) : yRes.toFixed(1).replace(".", ",");
    const period = Math.round(360 / wm.k);
    bank.push({
      aspectId: "simetri",
      topic: "HOTS — Evaluasi Fungsi Sinusoidal #" + (idx + 1),
      prompt: "Diketahui fungsi gelombang f(x) = " + wm.A + " sin(" + wm.k + "(x − " + wm.alpha + "°)) + (" + wm.c + "). Berapakah periode grafik T dan nilai fungsi saat x = " + String(wm.xVal).replace(".", ",") + "°?",
      options: [
        "T = " + period + "° dan f(x) = " + yClean,
        "T = " + (period * 2) + "° dan f(x) = " + yClean,
        "T = " + period + "° dan f(x) = " + (yRes + wm.A),
        "T = 360° dan f(x) = " + wm.c
      ],
      answerIndex: 0,
      steps: [
        "Periode gelombang T = " + frac("360°", "k") + " = " + frac("360°", String(wm.k)) + " = " + period + "°.",
        "Substitusi x = " + wm.xVal + "° menghasilkan sudut fase " + wm.k + "(" + wm.xVal + "° − " + wm.alpha + "°) = " + phaseDeg + "°, sehingga f(x) = " + wm.A + " sin(" + phaseDeg + "°) + (" + wm.c + ") = " + yClean + "."
      ]
    });
  });

  return bank.slice(0, 60);
}

const POOL_60_HOTS = buildExact60HotsBank();

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function randomizeQuestionOptions(q) {
  const correctText = q.options[q.answerIndex];
  const shuffledOpts = shuffleArray(q.options);
  return {
    aspectId: q.aspectId || "kontekstual",
    topic: q.topic,
    prompt: q.prompt,
    options: shuffledOpts,
    answerIndex: shuffledOpts.indexOf(correctText),
    steps: q.steps
  };
}

// =========================================================
// 8. LATIHAN MANDIRI (BEBAS WAKTU)
// =========================================================
function loadInitialQuiz() {
  const poolLabel = document.getElementById("pool-count-label");
  if (poolLabel) poolLabel.textContent = POOL_60_HOTS.length + " Bank Soal Terkalibrasi";
  const count = parseInt(document.getElementById("select-question-count").value, 10) || 5;
  state.questionCount = count;
  state.quizQuestions = shuffleArray(POOL_60_HOTS).slice(0, count).map(randomizeQuestionOptions);
  state.userAnswers = {};
  state.isSubmitted = false;
  renderQuiz();
}

function handleReshuffleQuiz() {
  const count = parseInt(document.getElementById("select-question-count").value, 10) || 5;
  state.questionCount = count;
  state.quizQuestions = shuffleArray(POOL_60_HOTS).slice(0, count).map(randomizeQuestionOptions);
  state.userAnswers = {};
  state.isSubmitted = false;
  renderQuiz();
  document.getElementById("quiz-status-text").textContent =
    "Paket " + count + " soal latihan mandiri baru telah disusun. Silakan kerjakan dengan saksama.";
}

function renderQuiz() {
  const container = document.getElementById("quiz-container");
  container.innerHTML = "";

  state.quizQuestions.forEach(function (q, idx) {
    const card = document.createElement("article");
    const selectedOpt = state.userAnswers[idx];
    const showResult = state.isSubmitted;

    card.className = "question-card" + (!showResult && selectedOpt !== undefined ? " answered-draft" : "");

    const letters = ["A", "B", "C", "D"];
    let optionsHtml = "";
    for (let optIdx = 0; optIdx < q.options.length; optIdx++) {
      let btnClass = "option-btn";
      let disabledAttr = "";

      if (showResult) {
        disabledAttr = "disabled";
        if (optIdx === q.answerIndex) btnClass += " correct";
        else if (optIdx === selectedOpt) btnClass += " wrong";
      } else if (selectedOpt === optIdx) {
        btnClass += " selected";
      }

      optionsHtml +=
        '<button type="button" class="' + btnClass + '" data-q="' + idx + '" data-opt="' + optIdx + '" ' + disabledAttr + '>' +
          '<span class="opt-letter">' + letters[optIdx] + '</span>' +
          '<span>' + formatMathRich(q.options[optIdx]) + '</span>' +
        '</button>';
    }

    let stepsHtml = "";
    if (Array.isArray(q.steps) && q.steps.length > 0) {
      stepsHtml = '<ol class="exp-steps">';
      for (let s = 0; s < q.steps.length; s++) {
        stepsHtml += '<li>' + formatMathRich(q.steps[s]) + '</li>';
      }
      stepsHtml += '</ol>';
    }

    const explanationHtml = showResult
      ? '<div class="q-explanation"><strong>Pembahasan Konkret:</strong>' + stepsHtml + '</div>'
      : "";

    card.innerHTML =
      '<div class="q-meta">' +
        '<span class="q-number">Butir Latihan ' + (idx + 1) + '</span>' +
        '<span class="q-topic tka-tag">' + q.topic + '</span>' +
      '</div>' +
      '<p class="q-prompt">' + formatMathRich(q.prompt) + '</p>' +
      '<div class="options-grid">' + optionsHtml + '</div>' +
      explanationHtml;

    container.appendChild(card);
  });

  container.querySelectorAll(".option-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (state.isSubmitted) return;
      const qIdx = parseInt(btn.dataset.q, 10);
      const optIdx = parseInt(btn.dataset.opt, 10);
      state.userAnswers[qIdx] = optIdx;
      renderQuiz();
    });
  });

  updateEvaluationControls();
}

function updateEvaluationControls() {
  const total = state.quizQuestions.length;
  let answeredCount = 0;
  let correctCount = 0;

  state.quizQuestions.forEach(function (q, idx) {
    if (state.userAnswers[idx] !== undefined) {
      answeredCount++;
      if (state.userAnswers[idx] === q.answerIndex) correctCount++;
    }
  });

  const pctProgress = total > 0 ? Math.round((answeredCount / total) * 100) : 0;
  document.getElementById("progress-label").textContent =
    "Progres Latihan: " + answeredCount + " dari " + total + " soal terjawab (" + pctProgress + "%)";
  document.getElementById("progress-fill").style.width = pctProgress + "%";

  const submitBtn = document.getElementById("btn-submit-quiz");
  const retryAllBtn = document.getElementById("btn-retry-same-pack");
  const scoreVal = document.getElementById("score-value");
  const scoreTotal = document.getElementById("score-total");
  const feedback = document.getElementById("score-feedback");

  scoreTotal.textContent = "/ " + total;

  if (!state.isSubmitted) {
    submitBtn.classList.remove("hidden");
    submitBtn.disabled = answeredCount < total;
    retryAllBtn.classList.add("hidden");
    scoreVal.textContent = "—";
    feedback.textContent = answeredCount < total
      ? "Lengkapi seluruh " + total + " butir latihan (" + (total - answeredCount) + " soal tersisa)."
      : 'Seluruh jawaban telah terisi. Tekan "Periksa Jawaban & Lihat Pembahasan".';
  } else {
    submitBtn.classList.add("hidden");
    retryAllBtn.classList.remove("hidden");
    scoreVal.textContent = String(correctCount);
    const pctScore = Math.round((correctCount / total) * 100);
    feedback.textContent = "Skor Latihan Mandiri: " + pctScore + "% (" + correctCount + " benar dari " + total + " soal).";
  }
}

function handleSubmitQuiz() {
  const total = state.quizQuestions.length;
  let answeredCount = 0;
  let correctCount = 0;
  const details = [];

  state.quizQuestions.forEach(function (q, idx) {
    if (state.userAnswers[idx] !== undefined) answeredCount++;
    const isCorrect = state.userAnswers[idx] === q.answerIndex;
    if (isCorrect) correctCount++;
    details.push({ aspectId: q.aspectId || "kontekstual", topic: q.topic, isCorrect: isCorrect });
  });

  if (answeredCount < total) return;
  state.isSubmitted = true;
  saveStudentAttempt(correctCount, total, details, "Latihan Mandiri");
  renderQuiz();
}

// =========================================================
// 9. UJIAN SISIPAN TERPROTEKSI (AUTO-RETURN FULLSCREEN + BLUR OTOMATIS)
// =========================================================
let isViolationLockActive = false;

function setExamPrivacyBlur(isBlurred) {
  const activeView = document.getElementById("ujianActiveView");
  if (!activeView) return;
  if (isBlurred && state.ujianActive && !state.ujianSubmitted) {
    activeView.classList.add("exam-blurred");
  } else {
    activeView.classList.remove("exam-blurred");
  }
}

function enterExamFullscreen() {
  const el = document.documentElement;
  if (!document.fullscreenElement) {
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(function () {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else if (el.msRequestFullscreen) {
      el.msRequestFullscreen();
    }
  }
}

function registerExamViolation(reasonText) {
  if (!state.ujianActive || state.ujianSubmitted || isViolationLockActive) return;
  isViolationLockActive = true;

  setExamPrivacyBlur(true);

  state.ujianViolations++;
  document.getElementById("ujianViolationBadge").textContent =
    "Pelanggaran: " + state.ujianViolations + " / " + BATAS_PELANGGARAN_UJIAN;

  if (state.ujianViolations >= BATAS_PELANGGARAN_UJIAN) {
    document.getElementById("fullscreenRecoveryBanner").classList.add("hidden");
    setExamPrivacyBlur(false);
    isViolationLockActive = false;
    finishUjianSisipan(
      "Ujian Sisipan dihentikan dan dikumpulkan otomatis karena mencapai batas " +
      BATAS_PELANGGARAN_UJIAN + "x pelanggaran keamanan (" + reasonText + ")."
    );
    return;
  }

  enterExamFullscreen();
  const banner = document.getElementById("fullscreenRecoveryBanner");
  document.getElementById("fsRecoveryMessage").textContent = reasonText;
  document.getElementById("fsRecoveryCounter").textContent =
    "Pelanggaran tercatat: " + state.ujianViolations + " / " + BATAS_PELANGGARAN_UJIAN;
  banner.classList.remove("hidden");
}

function bindUjianSisipanEvents() {
  document.getElementById("btnStartUjianSisipan").addEventListener("click", startUjianSisipan);

  document.getElementById("btnReenterFullscreen").addEventListener("click", function () {
    enterExamFullscreen();
    document.getElementById("fullscreenRecoveryBanner").classList.add("hidden");
    setExamPrivacyBlur(false);
    setTimeout(function () {
      isViolationLockActive = false;
    }, 300);
  });

  document.getElementById("btnUjianPrev").addEventListener("click", function () {
    if (state.ujianCurrentIdx > 0) {
      state.ujianCurrentIdx--;
      renderUjianSingleQuestion();
    }
  });

  document.getElementById("btnUjianNext").addEventListener("click", function () {
    if (state.ujianCurrentIdx < state.ujianQuestions.length - 1) {
      state.ujianCurrentIdx++;
      renderUjianSingleQuestion();
    }
  });

  document.getElementById("chkUjianRagu").addEventListener("change", function (e) {
    state.ujianFlagged[state.ujianCurrentIdx] = e.target.checked;
    renderUjianNumberGrid();
  });

  document.getElementById("btnSubmitUjianSisipan").addEventListener("click", function () {
    const unanswered = state.ujianQuestions.length - Object.keys(state.ujianAnswers).length;
    const msg = unanswered > 0
      ? "Masih terdapat " + unanswered + " soal yang belum dijawab. Apakah Anda yakin ingin mengumpulkan Ujian Sisipan sekarang?"
      : "Seluruh 30 soal telah dijawab. Kumpulkan Ujian Sisipan dan lihat kunci jawaban serta rangkuman AI?";
    if (confirm(msg)) {
      finishUjianSisipan("");
    }
  });

  document.getElementById("btnRetakeUjianSisipan").addEventListener("click", function () {
    document.getElementById("ujianResultView").classList.add("hidden");
    document.getElementById("ujianLobbyView").classList.remove("hidden");
  });

  document.addEventListener("fullscreenchange", function () {
    if (state.ujianActive && !state.ujianSubmitted && !document.fullscreenElement) {
      registerExamViolation("Anda keluar dari mode Layar Penuh (Fullscreen)! Klik tombol di bawah untuk kembali ke Layar Penuh.");
    }
  });

  document.addEventListener("visibilitychange", function () {
    if (!state.ujianActive || state.ujianSubmitted) return;
    if (document.hidden) {
      registerExamViolation("Terdeteksi berpindah tab atau menyembunyikan jendela ujian!");
    }
  });

  window.addEventListener("blur", function () {
    if (!state.ujianActive || state.ujianSubmitted || isViolationLockActive) return;
    setExamPrivacyBlur(true);
    setTimeout(function () {
      if (state.ujianActive && !state.ujianSubmitted && !document.hasFocus() && !isViolationLockActive) {
        registerExamViolation("Jendela ujian kehilangan fokus (terdeteksi membuka aplikasi lain / Snipping Tool)!");
      }
    }, 180);
  });

  window.addEventListener("focus", function () {
    if (state.ujianActive && !state.ujianSubmitted && !isViolationLockActive) {
      setExamPrivacyBlur(false);
    }
  });

  document.addEventListener("contextmenu", function (e) {
    if (state.ujianActive && !state.ujianSubmitted) {
      e.preventDefault();
    }
  });

  ["copy", "cut", "paste"].forEach(function (evtName) {
    document.addEventListener(evtName, function (e) {
      if (state.ujianActive && !state.ujianSubmitted) {
        e.preventDefault();
        registerExamViolation("Terdeteksi upaya menyalin atau menempelkan teks soal!");
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (!state.ujianActive || state.ujianSubmitted) return;
    const isPrintScreen = e.key === "PrintScreen" || e.code === "PrintScreen";
    const isWinSnip = (e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === "S" || e.key === "s");
    const isMacShot = e.metaKey && e.shiftKey && ["3", "4", "5"].includes(e.key);
    const isForbiddenCtrl = e.ctrlKey && ["p", "P", "s", "S", "c", "C", "u", "U"].includes(e.key);

    if (isPrintScreen || isWinSnip || isMacShot || isForbiddenCtrl) {
      e.preventDefault();
      setExamPrivacyBlur(true);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("Tangkapan layar diblokir oleh sistem Ujian Sisipan.").catch(function () {});
      }
      registerExamViolation("Terdeteksi upaya tangkapan layar (Screenshot) atau pintasan keyboard terlarang!");
    }
  });

  window.addEventListener("keyup", function (e) {
    if (!state.ujianActive || state.ujianSubmitted) return;
    const isPrintScreen = e.key === "PrintScreen" || e.code === "PrintScreen";
    const isMacScreenshot = e.metaKey && e.shiftKey && ["3", "4", "5"].includes(e.key);

    if (isPrintScreen || isMacScreenshot) {
      setExamPrivacyBlur(true);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText("").catch(function () {});
      }
      registerExamViolation("Terdeteksi tombol PrintScreen / tangkapan layar!");
    }
  });
}

function startUjianSisipan() {
  const shuffled60 = shuffleArray(POOL_60_HOTS);
  state.ujianQuestions = shuffled60.slice(0, 30).map(randomizeQuestionOptions);
  state.ujianAnswers = {};
  state.ujianFlagged = {};
  state.ujianCurrentIdx = 0;
  state.ujianActive = true;
  state.ujianSubmitted = false;
  state.ujianTimeLeft = 45 * 60;
  state.ujianViolations = 0;
  isViolationLockActive = false;

  setExamPrivacyBlur(false);
  document.getElementById("fullscreenRecoveryBanner").classList.add("hidden");
  document.body.classList.add("exam-locked-mode");
  document.getElementById("examAntiCheatOverlay").classList.remove("hidden");
  document.getElementById("ujianLobbyView").classList.add("hidden");
  document.getElementById("ujianResultView").classList.add("hidden");
  document.getElementById("ujianActiveView").classList.remove("hidden");

  document.getElementById("ujianViolationBadge").textContent = "Pelanggaran: 0 / " + BATAS_PELANGGARAN_UJIAN;
  document.getElementById("ujianTimerDisplay").textContent = "45:00";

  enterExamFullscreen();

  renderUjianSingleQuestion();
  renderUjianNumberGrid();

  clearInterval(state.ujianTimerId);
  state.ujianTimerId = setInterval(function () {
    state.ujianTimeLeft--;
    const mins = String(Math.floor(state.ujianTimeLeft / 60)).padStart(2, "0");
    const secs = String(state.ujianTimeLeft % 60).padStart(2, "0");
    document.getElementById("ujianTimerDisplay").textContent = mins + ":" + secs;

    if (state.ujianTimeLeft <= 0) {
      finishUjianSisipan("Waktu pengerjaan 45 menit telah berakhir! Jawaban Anda dikumpulkan secara otomatis.");
    }
  }, 1000);
}

function renderUjianSingleQuestion() {
  const idx = state.ujianCurrentIdx;
  const q = state.ujianQuestions[idx];
  const total = state.ujianQuestions.length;

  document.getElementById("ujianCurrentNumBadge").textContent = "Soal No. " + (idx + 1) + " dari " + total;
  document.getElementById("ujianCurrentTopicBadge").textContent = q.topic;
  document.getElementById("chkUjianRagu").checked = Boolean(state.ujianFlagged[idx]);

  document.getElementById("btnUjianPrev").disabled = idx === 0;
  document.getElementById("btnUjianNext").disabled = idx === total - 1;

  const selectedOpt = state.ujianAnswers[idx];
  const letters = ["A", "B", "C", "D"];
  let optionsHtml = '<div class="ujian-options-vertical">';
  for (let optIdx = 0; optIdx < q.options.length; optIdx++) {
    const isSel = selectedOpt === optIdx;
    optionsHtml +=
      '<button type="button" class="option-btn' + (isSel ? ' selected' : '') + '" data-uopt="' + optIdx + '">' +
        '<span class="opt-letter">' + letters[optIdx] + '</span>' +
        '<span>' + formatMathRich(q.options[optIdx]) + '</span>' +
      '</button>';
  }
  optionsHtml += '</div>';

  const bodyEl = document.getElementById("ujianSingleQuestionBody");
  bodyEl.innerHTML =
    '<p class="q-prompt" style="font-size:1.02rem;">' + formatMathRich(q.prompt) + '</p>' +
    optionsHtml;

  bodyEl.querySelectorAll(".option-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const optIdx = parseInt(btn.dataset.uopt, 10);
      state.ujianAnswers[idx] = optIdx;
      renderUjianSingleQuestion();
      renderUjianNumberGrid();
    });
  });

  renderUjianNumberGrid();
}

function renderUjianNumberGrid() {
  const grid = document.getElementById("ujianNumberGrid");
  grid.innerHTML = "";
  const total = state.ujianQuestions.length;
  const answeredCount = Object.keys(state.ujianAnswers).length;
  document.getElementById("ujianAnsweredSummary").textContent = answeredCount + " / " + total + " Terjawab";

  for (let i = 0; i < total; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = String(i + 1);
    let cls = "num-box-btn";
    if (i === state.ujianCurrentIdx) cls += " current";
    if (state.ujianFlagged[i]) cls += " ragu";
    else if (state.ujianAnswers[i] !== undefined) cls += " answered";
    btn.className = cls;

    btn.addEventListener("click", function () {
      state.ujianCurrentIdx = i;
      renderUjianSingleQuestion();
    });
    grid.appendChild(btn);
  }
}

async function finishUjianSisipan(autoAlertReason) {
  clearInterval(state.ujianTimerId);
  state.ujianActive = false;
  state.ujianSubmitted = true;
  isViolationLockActive = false;
  setExamPrivacyBlur(false);
  document.getElementById("fullscreenRecoveryBanner").classList.add("hidden");

  document.body.classList.remove("exam-locked-mode");
  document.getElementById("examAntiCheatOverlay").classList.add("hidden");
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(function () {});
  }

  if (autoAlertReason) {
    alert(autoAlertReason);
  }

  const total = state.ujianQuestions.length;
  let correctCount = 0;
  const details = [];
  const wrongTopicsList = [];

  state.ujianQuestions.forEach(function (q, idx) {
    const isCorrect = state.ujianAnswers[idx] === q.answerIndex;
    if (isCorrect) correctCount++;
    else wrongTopicsList.push(q.topic);
    details.push({
      aspectId: q.aspectId || "tka",
      topic: q.topic,
      isCorrect: isCorrect
    });
  });

  const scorePct = Math.round((correctCount / total) * 100);
  saveStudentAttempt(correctCount, total, details, "Ujian Sisipan");

  const db = getProfileDatabase(state.currentUserKey);
  db.examLogs.push({
    timestamp: new Date().toLocaleString("id-ID"),
    score: correctCount,
    total: total,
    pct: scorePct,
    violations: state.ujianViolations
  });
  saveProfileDatabase(state.currentUserKey, db);

  document.getElementById("ujianActiveView").classList.add("hidden");
  document.getElementById("ujianResultView").classList.remove("hidden");

  document.getElementById("ujianFinalScorePct").textContent = String(scorePct);
  document.getElementById("ujianFinalScoreFraction").textContent = correctCount + " dari " + total + " Soal Benar";
  document.getElementById("ujianResultMeta").textContent =
    "Murid: " + db.displayName + " (" + (db.kelas || "-") + ") • Pelanggaran Tercatat: " + state.ujianViolations + "x";

  const keyContainer = document.getElementById("ujianAnswerKeyContainer");
  keyContainer.innerHTML = "";
  const letters = ["A", "B", "C", "D"];

  state.ujianQuestions.forEach(function (q, idx) {
    const userChoice = state.ujianAnswers[idx];
    const isRight = userChoice === q.answerIndex;
    const card = document.createElement("article");
    card.className = "question-card";

    let optsHtml = '<div class="options-grid">';
    for (let o = 0; o < q.options.length; o++) {
      let c = "option-btn";
      if (o === q.answerIndex) c += " correct";
      else if (o === userChoice) c += " wrong";
      optsHtml +=
        '<div class="' + c + '">' +
          '<span class="opt-letter">' + letters[o] + '</span>' +
          '<span>' + formatMathRich(q.options[o]) + '</span>' +
        '</div>';
    }
    optsHtml += '</div>';

    let stepsHtml = '<ol class="exp-steps">';
    (q.steps || []).forEach(function (st) {
      stepsHtml += '<li>' + formatMathRich(st) + '</li>';
    });
    stepsHtml += '</ol>';

    const statusTag = userChoice === undefined
      ? '<span class="sign-tag zero">Tidak Dijawab</span>'
      : (isRight ? '<span class="sign-tag pos">Jawaban Benar</span>' : '<span class="sign-tag neg">Kurang Tepat</span>');

    card.innerHTML =
      '<div class="q-meta">' +
        '<span class="q-number">Soal No. ' + (idx + 1) + ' — Kunci: ' + letters[q.answerIndex] + '</span>' +
        '<div style="display:flex;gap:8px;align-items:center;">' + statusTag + '<span class="q-topic tka-tag">' + q.topic + '</span></div>' +
      '</div>' +
      '<p class="q-prompt">' + formatMathRich(q.prompt) + '</p>' +
      optsHtml +
      '<div class="q-explanation"><strong>Pembahasan Konkret &amp; Langkah Penyelesaian:</strong>' + stepsHtml + '</div>';

    keyContainer.appendChild(card);
  });

  await generateLiveExamAiSummary(correctCount, total, scorePct, wrongTopicsList);
}

async function generateLiveExamAiSummary(correctCount, total, scorePct, wrongTopics) {
  const box = document.getElementById("ujianLiveAiSummary");
  box.innerHTML = "<p><strong>AI sedang mengevaluasi hasil Ujian Sisipan Anda secara langsung...</strong></p>";

  const uniqueWrong = Array.from(new Set(wrongTopics)).slice(0, 6);
  const prompt =
    "Seorang murid SMA baru saja menyelesaikan Ujian Sisipan Trigonometri tingkat HOTS (30 soal). " +
    "Skor: " + correctCount + "/" + total + " (" + scorePct + "%). " +
    "Topik yang masih keliru: " + (uniqueWrong.join("; ") || "Tidak ada kesalahan") + ". " +
    "Buatkan rangkuman evaluasi AI secara live dalam Bahasa Indonesia yang elegan, memotivasi, dan konkret (format HTML <ul><li>...</li></ul> tanpa blok kode markdown, maksimal 3 poin): " +
    "1) Apresiasi & interpretasi tingkat penguasaan HOTS, 2) Diagnosis titik lemah konsep berdasarkan topik yang salah, 3) Strategi pendalaman spesifik pada Tahap 0-6 di aplikasi Main SinCosTan.";

  try {
    const res = await fetch(INTERNAL_ENGINE_CONFIG.groqEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + INTERNAL_ENGINE_CONFIG.groqKey
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0.55,
        messages: [
          { role: "system", content: "Anda adalah dosen pembimbing & tutor AI pendidikan matematika UNY. Keluarkan HTML ringkas (<ul><li>...</li></ul>) tanpa tanda bintang markdown." },
          { role: "user", content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error("Fallback");
    const data = await res.json();
    const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
    box.innerHTML = reply.split("```html").join("").split("```").join("").trim();
  } catch (err) {
    const predikat = scorePct >= 80 ? "Sangat Unggul (Siap Ujian Akhir/SNBT)" : (scorePct >= 60 ? "Baik (Perlu Pemantapan Konsep HOTS)" : "Perlu Penguatan Fondasi Bertahap");
    box.innerHTML =
      "<ul>" +
        "<li><strong>Predikat Capaian Ujian Sisipan:</strong> Anda meraih nilai <strong>" + scorePct + "</strong> (" + correctCount + " benar dari " + total + " soal HOTS) dengan kategori <em>" + predikat + "</em>.</li>" +
        "<li><strong>Pemetaan Titik Perbaikan:</strong> " + (uniqueWrong.length > 0 ? "Perhatikan kembali ketelitian tanda kuadran dan transformasi aljabar pada topik: <em>" + uniqueWrong.join(", ") + "</em>." : "Luar biasa! Seluruh butir HOTS berhasil diselesaikan dengan presisi tinggi.") + "</li>" +
        "<li><strong>Rekomendasi Tindak Lanjut:</strong> Tinjau kembali pembahasan langkah demi langkah di bawah ini, lalu gunakan simulasi interaktif pada <strong>Tahap 3–5</strong> untuk memperkuat intuisi visual Anda.</li>" +
      "</ul>";
  }
}

// =========================================================
// 10. ANALISIS ASPEK KOMPETENSI & DIAGNOSTIK AI PER PROFIL
// =========================================================
function renderAspectAnalysis() {
  const container = document.getElementById("aspect-cards-container");
  if (!container) return;

  const db = getProfileDatabase(state.currentUserKey);
  const aspectStats = db.aspects || {};

  container.innerHTML = "";
  COMPETENCY_ASPECTS.forEach(function (asp) {
    const stat = aspectStats[asp.id] || { correct: 0, total: 0 };
    const pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
    const statusLabel = stat.total === 0
      ? "Belum diuji"
      : (pct >= 80 ? "Unggul (" + pct + "%)" : (pct >= 60 ? "Cukup (" + pct + "%)" : "Perlu Penguatan (" + pct + "%)"));

    const card = document.createElement("div");
    card.className = "aspect-card";
    card.innerHTML =
      '<div class="aspect-top">' +
        '<span class="aspect-title">' + asp.label + '</span>' +
        '<span class="aspect-pct">' + statusLabel + '</span>' +
      '</div>' +
      '<div class="progress-bar-bg"><div class="progress-bar-fill" style="width:' + pct + '%"></div></div>' +
      '<p class="aspect-desc">' + asp.desc + ' (' + stat.correct + '/' + stat.total + ' butir benar)</p>';
    container.appendChild(card);
  });
}

function drawProgressChart() {
  if (!progressCanvas) return;
  const w = progressCanvas.width;
  const h = progressCanvas.height;
  const padL = 32, padR = 14, padT = 16, padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  progressCtx.clearRect(0, 0, w, h);

  progressCtx.strokeStyle = "#cbd5e1";
  progressCtx.lineWidth = 1;
  [0, 50, 100].forEach(function (val) {
    const y = padT + plotH - (val / 100) * plotH;
    progressCtx.beginPath();
    progressCtx.moveTo(padL, y);
    progressCtx.lineTo(w - padR, y);
    progressCtx.stroke();

    progressCtx.fillStyle = "#64748b";
    progressCtx.font = "600 10px 'JetBrains Mono', monospace";
    progressCtx.textAlign = "right";
    progressCtx.fillText(val + "%", padL - 5, y + 3);
  });

  const db = getProfileDatabase(state.currentUserKey);
  const history = db.history || [];
  const summaryEl = document.getElementById("history-summary");

  if (history.length === 0) {
    progressCtx.fillStyle = "#64748b";
    progressCtx.font = "500 11px 'Poppins', sans-serif";
    progressCtx.textAlign = "center";
    progressCtx.fillText("Selesaikan paket Latihan / Ujian Sisipan untuk melihat kurva progres", w / 2, h / 2 + 4);
    summaryEl.textContent = "Belum ada rekaman";
    return;
  }

  const avg = Math.round(history.reduce(function (s, item) { return s + item.pct; }, 0) / history.length);
  summaryEl.textContent = history.length + "x Evaluasi | Rata-Rata: " + avg + "%";

  const stepX = history.length === 1 ? 0 : plotW / (history.length - 1);
  progressCtx.strokeStyle = "#0d7a6f";
  progressCtx.lineWidth = 2.5;
  progressCtx.beginPath();
  history.forEach(function (item, idx) {
    const x = history.length === 1 ? padL + plotW / 2 : padL + idx * stepX;
    const y = padT + plotH - (item.pct / 100) * plotH;
    if (idx === 0) progressCtx.moveTo(x, y);
    else progressCtx.lineTo(x, y);
  });
  progressCtx.stroke();

  history.forEach(function (item, idx) {
    const x = history.length === 1 ? padL + plotW / 2 : padL + idx * stepX;
    const y = padT + plotH - (item.pct / 100) * plotH;
    progressCtx.fillStyle = "#0d7a6f";
    progressCtx.beginPath();
    progressCtx.arc(x, y, 4.5, 0, Math.PI * 2);
    progressCtx.fill();

    progressCtx.fillStyle = "#0f172a";
    progressCtx.font = "700 10px 'JetBrains Mono', monospace";
    progressCtx.textAlign = "center";
    progressCtx.fillText(item.pct + "%", x, y - 8);
  });
}

async function runAiDiagnosis() {
  const btn = document.getElementById("btn-run-ai-diagnosis");
  const outputEl = document.getElementById("ai-diagnosis-output");
  const db = getProfileDatabase(state.currentUserKey);
  const aspectStats = db.aspects || {};

  let totalAnswered = 0;
  const summaryLines = [];
  COMPETENCY_ASPECTS.forEach(function (asp) {
    const st = aspectStats[asp.id] || { correct: 0, total: 0, wrongTopics: [] };
    totalAnswered += st.total;
    const pct = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
    summaryLines.push(asp.label + ": " + st.correct + "/" + st.total + " (" + pct + "%), topik keliru: " + (st.wrongTopics.join(", ") || "tidak ada"));
  });

  if (totalAnswered === 0) {
    outputEl.innerHTML = "<p><strong>Rekaman belum tersedia:</strong> Silakan selesaikan minimal 1 sesi di halaman <strong>Latihan Mandiri</strong> atau <strong>Ujian Sisipan</strong> agar AI dapat memetakan profil penguasaan konsep Anda.</p>";
    return;
  }

  btn.disabled = true;
  outputEl.innerHTML = "<p>Sedang menyusun profil diagnostik 4 dimensi kompetensi trigonometri untuk <strong>" + db.displayName + "</strong>...</p>";

  const prompt =
    "Berikut data capaian murid SMA (" + db.displayName + ", kelas " + (db.kelas || "-") + ") pada materi Trigonometri: " +
    summaryLines.join(" | ") +
    ". Berikan analisis diagnostik elegan dalam Bahasa Indonesia (maksimal 3 poin dalam HTML <ul><li>...</li></ul> tanpa blok kode): " +
    "1) Dimensi terkuat murid, 2) Letak miskonsepsi spesifik berdasarkan topik keliru, dan 3) Rekomendasi konkret menggunakan Alur Belajar Tahap 0-6 atau Eksplorasi Roda Satuan.";

  try {
    const res = await fetch(INTERNAL_ENGINE_CONFIG.groqEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + INTERNAL_ENGINE_CONFIG.groqKey
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        temperature: 0.5,
        messages: [
          { role: "system", content: "Anda adalah tutor diagnostik pendidikan matematika UNY. Keluarkan HTML ringkas (<ul><li>...</li></ul>) tanpa tanda bintang markdown." },
          { role: "user", content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error("Fallback lokal");
    const data = await res.json();
    const reply = (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || "";
    outputEl.innerHTML = reply.split("```html").join("").split("```").join("").trim();
  } catch (err) {
    let weakest = COMPETENCY_ASPECTS[0];
    let lowestPct = 101;
    COMPETENCY_ASPECTS.forEach(function (asp) {
      const st = aspectStats[asp.id];
      if (st && st.total > 0) {
        const p = (st.correct / st.total) * 100;
        if (p < lowestPct) {
          lowestPct = p;
          weakest = asp;
        }
      }
    });
    outputEl.innerHTML =
      "<ul>" +
        "<li><strong>Rekam Jejak Evaluasi:</strong> Anda telah menyelesaikan " + totalAnswered + " butir soal terkalibrasi lintas 4 dimensi kompetensi trigonometri.</li>" +
        "<li><strong>Prioritas Penguatan Konsep:</strong> Dimensi <em>" + weakest.label + "</em> mencatat persentase terendah (" + Math.round(lowestPct) + "%). Tinjau kembali tanda kuadran dan relasi sudut penyiku.</li>" +
        "<li><strong>Langkah Strategis:</strong> Eksplorasi kembali <strong>Alur Belajar (Tahap 0–6)</strong> dan uji pemahaman Anda secara berkala pada ruang <strong>Ujian Sisipan</strong>.</li>" +
      "</ul>";
  } finally {
    btn.disabled = false;
  }
}
