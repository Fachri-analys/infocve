# Product Marketing Context — InfoCVE

Document version: 1.1  
Last updated: 2026-12-04  

---

## 1. Product Overview

- **One-line description:** Basis pengetahuan kerentanan siber (CVE) dan pemindai dependency npm berbahasa Indonesia dengan triase risiko berbasis NVD, CISA KEV, EPSS, dan GitHub Advisories.
- **What it does:** InfoCVE mengagregasi data kerentanan CVE dari NVD (NIST) dan memperkayanya dengan status eksploitasi aktif (CISA KEV), probabilitas eksploitasi (FIRST EPSS), PoC/eksploit publik, serta advisori GitHub (GHSA). Pengguna dapat mencari CVE dengan filter terstruktur, membaca penjelasan dan ringkasan aksi dalam Bahasa Indonesia, memindai `package.json` dan `package-lock.json` terhadap OSV.dev + GHSA, serta memantau pembaruan melalui feed RSS atau webhook.
- **Product category:** Cybersecurity Vulnerability Intelligence & Dependency Risk Triage (Bahasa Indonesia).
- **Product type:** Web application & CLI tooling (open-access knowledge base + static dependency scanner).
- **Business model & pricing:** Saat ini gratis / open-access tanpa autentikasi (`unauthenticated mode`); model monetisasi atau paket berbayar belum ditentukan.

---

## 2. Target Audience

- **Primary users:**
  - Developer & Tech Lead (terutama ekosistem JavaScript/Node.js & web di Indonesia) yang perlu mengecek apakah dependency mereka rentan dan versi mana yang aman.
  - Sysadmin, DevOps, & Tim Keamanan/IT Operations di perusahaan, kampus, atau instansi Indonesia yang memantau CVE terbaru pada stack mereka.
  - Mahasiswa, peneliti, atau pemula keamanan siber yang membutuhkan penjelasan CVSS, CWE, dan istilah kerentanan dalam Bahasa Indonesia yang jelas.
- **Jobs to be done:**
  1. Memahami seberapa mendesak sebuah CVE (apakah dieksploitasi aktif, bisa diserang dari internet tanpa login, dan apa langkah perbaikannya) tanpa harus menafsirkan vektor CVSS mentah.
  2. Memindai `package.json` + `package-lock.json` sebelum rilis atau di CI/CD untuk menemukan paket rentan dan versi perbaikan minimumnya.
  3. Memantau CVE terbaru untuk vendor/produk tertentu lewat filter pencarian, RSS feed, atau webhook alert.

---

## 3. Problems & Pain Points

- **Bahasa & konteks teknis:** Sebagian besar advisori CVE (NVD, OSV, GHSA) hanya tersedia dalam Bahasa Inggris dengan istilah padat, sehingga tim operasional non-spesialis keamanan lambat mengambil keputusan.
- **Informasi tersebar:** Untuk menilai urgensi satu CVE, pengguna biasanya harus membuka NVD (CVSS), CISA KEV (eksploit aktif), FIRST EPSS (probabilitas), dan GitHub Advisory secara terpisah.
- **Kebanjiran alert tanpa triase:** Skor CVSS tinggi belum tentu sedang dieksploitasi di lapangan; tanpa konteks KEV/EPSS dan syarat serangan (akses jaringan vs lokal, butuh login vs tidak), tim sulit menentukan prioritas patching.

---

## 4. Competitive Landscape

- **Direct / Secondary alternatives:** NVD (nvd.nist.gov), CVE.org, OSV.dev, Snyk Vulnerability DB, GitHub Advisory Database.
- **Where they fall short for InfoCVE's audience:** Semuanya berbahasa Inggris, dan sebagian besar tidak menggabungkan CVSS + EPSS + CISA KEV + ringkasan aksi dalam satu halaman berbahasa Indonesia atau mewajibkan akun/integrasi berbayar untuk pemindaian cepat.

---

## 5. Differentiation

- **Bahasa Indonesia yang natural & istilah terstruktur:** Penjelasan CVE, glosarium istilah keamanan, label metrik CVSS (termasuk CVSS v4.0), dan ringkasan kondisi serangan disajikan dalam Bahasa Indonesia.
- **Triase multi-sumber dalam satu tampilan:** Menggabungkan NVD, CISA KEV, FIRST EPSS, PoC detection, dan GHSA menjadi prioritas remediasi (`P1`–`P4`) yang transparan beserta alasan penentuannya.
- **Pemindai dependency tanpa menyimpan file mentah:** Memeriksa `package.json` + `package-lock.json` terhadap OSV.dev dan GHSA dengan laporan JSON/PDF serta CLI CI/CD (`npm run scan`) tanpa meminta login.

---

## 6. Objections & Anti-Personas

- **Common objections:**
  - *"Apakah data CVE-nya akurat dan terbaru?"* -> InfoCVE mencantumkan atribusi sumber dan timestamp observasi di setiap halaman CVE serta halaman `/sources` untuk transparansi metodologi.
  - *"Apakah aman mengunggah `package.json` dan `package-lock.json`?"* -> File diparsing secara statis sebagai JSON (kode tidak dijalankan) dan file mentah tidak disimpan di server.
- **Anti-personas:** Tim enterprise besar yang mencari platform SIEM/SOAR penuh atau manajemen tiket kepatuhan SOC2/ISO lengkap dengan RBAC multi-tenant.

---

## 7. Customer Language

- **Phrases they use:** "celah keamanan", "CVE terbaru", "skor CVSS", "ada PoC-nya nggak", "kena dampak atau aman", "versi berapa yang harus di-upgrade", "pindai package.json".
- **Terms to use:** kerentanan, celah keamanan, prioritas remediasi, eksploitasi aktif, versi perbaikan, dependency langsung & transitif.
- **Terms to avoid:** klaim berlebihan ("100% aman", "anti-hack", "perlindungan otomatis"), jargon pemasaran AI generik.

---

## 8. Brand Voice

- **Attributes:**
  1. **Jelas & lugas** — menjelaskan risiko teknis tanpa bertele-tele. *(Contoh: "Kenali celahnya. Pahami risikonya.")*
  2. **Transparan & berbasis bukti** — selalu menyebut sumber data dan keterbatasan hasil scan. *(Contoh: "Hasil ini bukan bukti bahwa aplikasi sepenuhnya aman.")*
  3. **Praktis & fokus aksi** — membantu pengguna tahu langkah berikutnya, bukan sekadar menakut-nakuti.
- **Tone:** Informatif, tenang, editorial-teknis (Bahasa Indonesia baku namun mudah dipahami developer).

---

## 9. Proof Points

- Integrasi 5 sumber intelijen kerentanan publik: NVD NIST v2.0, CISA KEV, FIRST EPSS, OSV.dev, dan GitHub Security Advisories (GHSA).
- Mendukung CVSS v2.0, v3.0, v3.1, dan v4.0.
- Mendukung ekspor laporan pemindaian dependency dalam format JSON dan PDF serta integrasi CI/CD (`npm run scan`).

---

## Changelog

- **v1.1 (2026-12-04):** Penajaman subheadline beranda dan copy konversi + trust micro-copy di `/dependency-scanner` berdasarkan prinsip copywriting & CRO.
- **v1.0 (2026-12-04):** Draft awal dibuat otomatis dari analisis codebase InfoCVE (`app/`, `components/`, `lib/`, `.env.example`).
