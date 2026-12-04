import type { GlossaryTerm } from "@/types";

export const glossaryTerms: GlossaryTerm[] = [
  {
    slug: "cve",
    term: "CVE",
    abbreviation: "Common Vulnerabilities and Exposures",
    definitionId:
      "Daftar standar untuk kerentanan keamanan yang sudah diketahui publik. Setiap kerentanan mendapat ID unik dengan format CVE-TAHUN-NOMOR, misalnya CVE-2021-44228, agar semua orang — peneliti, vendor, pengguna — bisa membicarakan kerentanan yang sama tanpa salah paham.",
  },
  {
    slug: "cwe",
    term: "CWE",
    abbreviation: "Common Weakness Enumeration",
    definitionId:
      "Klasifikasi jenis kelemahan perangkat lunak berdasarkan akar penyebabnya, seperti \"validasi input yang kurang\" atau \"pembacaan di luar batas memori\". Bedanya dengan CVE: CWE menjelaskan jenis/kategori kelemahannya, sedangkan CVE adalah satu kejadian kerentanan yang spesifik.",
  },
  {
    slug: "cvss",
    term: "CVSS",
    abbreviation: "Common Vulnerability Scoring System",
    definitionId:
      "Sistem penilaian standar dari skala 0 sampai 10 untuk mengukur seberapa parah suatu kerentanan, berdasarkan faktor seperti seberapa mudah dieksploitasi dan seberapa besar dampaknya terhadap kerahasiaan, integritas, dan ketersediaan data.",
  },
  {
    slug: "rce",
    term: "RCE",
    abbreviation: "Remote Code Execution",
    definitionId:
      "Kondisi ketika penyerang bisa menjalankan kode atau perintah apa pun dari jarak jauh di perangkat korban, tanpa perlu akses fisik. Ini biasanya dianggap salah satu jenis kerentanan paling berbahaya karena bisa memberi kendali penuh atas sistem.",
  },
  {
    slug: "xss",
    term: "XSS",
    abbreviation: "Cross-Site Scripting",
    definitionId:
      "Penyerang menyisipkan skrip berbahaya (biasanya JavaScript) ke sebuah halaman web, yang kemudian ikut berjalan di browser pengguna lain yang membuka halaman tersebut — bisa dipakai untuk mencuri sesi login atau data pengguna.",
  },
  {
    slug: "sql-injection",
    term: "SQL Injection",
    definitionId:
      "Penyerang menyisipkan perintah SQL berbahaya lewat kolom input aplikasi (misalnya kolom login) untuk membaca, mengubah, atau menghapus data di basis data secara tidak sah.",
  },
  {
    slug: "ssrf",
    term: "SSRF",
    abbreviation: "Server-Side Request Forgery",
    definitionId:
      "Penyerang membuat server korban mengirim permintaan ke alamat yang seharusnya tidak bisa dijangkau dari luar, misalnya layanan internal perusahaan yang tidak terekspos ke internet.",
  },
  {
    slug: "csrf",
    term: "CSRF",
    abbreviation: "Cross-Site Request Forgery",
    definitionId:
      "Penyerang mengelabui pengguna yang sedang login di suatu situs agar, tanpa sadar, mengirim permintaan/aksi (misalnya mengganti email akun) lewat halaman lain yang dikendalikan penyerang.",
  },
  {
    slug: "lfi",
    term: "LFI",
    abbreviation: "Local File Inclusion",
    definitionId:
      "Aplikasi bisa dipaksa memuat isi berkas yang ada di server itu sendiri padahal seharusnya tidak boleh diakses, misalnya berkas konfigurasi yang berisi kredensial.",
  },
  {
    slug: "rfi",
    term: "RFI",
    abbreviation: "Remote File Inclusion",
    definitionId:
      "Mirip dengan LFI, tetapi berkas yang dimuat aplikasi berasal dari server atau lokasi lain di internet, bukan dari server itu sendiri — sering dipakai untuk menyisipkan kode berbahaya.",
  },
  {
    slug: "idor",
    term: "IDOR",
    abbreviation: "Insecure Direct Object Reference",
    definitionId:
      "Aplikasi tidak memeriksa dengan benar apakah pengguna berhak mengakses suatu data. Akibatnya, data milik orang lain bisa dilihat hanya dengan menebak atau mengubah ID pada URL, misalnya dari /invoice/101 menjadi /invoice/102.",
  },
  {
    slug: "broken-access-control",
    term: "Broken Access Control",
    definitionId:
      "Kegagalan sistem dalam membatasi apa yang boleh dilihat atau dilakukan oleh pengguna sesuai peran dan hak aksesnya, sehingga pengguna biasa bisa melakukan hal yang seharusnya hanya boleh dilakukan admin.",
  },
  {
    slug: "file-upload",
    term: "File Upload Vulnerability",
    definitionId:
      "Celah pada fitur unggah berkas yang membiarkan penyerang mengunggah berkas berbahaya (misalnya skrip) ke server, yang kemudian bisa dijalankan untuk mengambil alih sistem.",
  },
  {
    slug: "command-injection",
    term: "Command Injection",
    definitionId:
      "Penyerang menyisipkan perintah sistem operasi lewat input aplikasi, sehingga perintah tersebut ikut dijalankan oleh server — mirip SQL Injection, tetapi targetnya adalah sistem operasi, bukan basis data.",
  },
  {
    slug: "race-condition",
    term: "Race Condition",
    definitionId:
      "Celah yang muncul karena urutan atau waktu eksekusi beberapa proses tidak disinkronkan dengan benar, sehingga penyerang bisa memanfaatkan jeda waktu tersebut untuk memicu perilaku yang tidak seharusnya terjadi.",
  },
  {
    slug: "authentication",
    term: "Authentication",
    definitionId:
      'Proses memverifikasi identitas pengguna — memastikan "Anda benar-benar orang yang Anda klaim", biasanya lewat kata sandi, OTP, atau biometrik.',
  },
  {
    slug: "authorization",
    term: "Authorization",
    definitionId:
      "Proses menentukan apa yang boleh dilakukan atau dilihat oleh pengguna setelah identitasnya berhasil diverifikasi lewat autentikasi.",
  },
  {
    slug: "business-logic",
    term: "Business Logic Vulnerability",
    definitionId:
      "Celah yang muncul dari kesalahan pada alur atau aturan bisnis aplikasi itu sendiri (misalnya kupon diskon bisa dipakai berkali-kali), bukan dari bug teknis seperti buffer overflow.",
  },
  {
    slug: "directory-listing",
    term: "Directory Listing",
    definitionId:
      "Server secara tidak sengaja menampilkan daftar isi sebuah folder yang seharusnya tersembunyi, sehingga siapa pun bisa melihat nama-nama berkas di dalamnya.",
  },
  {
    slug: "path-traversal",
    term: "Path Traversal",
    definitionId:
      'Penyerang memanipulasi alamat/path berkas — sering memakai pola "../" — untuk mengakses berkas di luar folder yang seharusnya diizinkan oleh aplikasi.',
  },
  {
    slug: "cisa-kev",
    term: "CISA KEV",
    abbreviation: "Known Exploited Vulnerabilities",
    definitionId:
      "Katalog resmi dari badan keamanan siber AS (CISA) yang berisi daftar CVE yang sudah terbukti sedang dieksploitasi secara aktif di dunia nyata. Jika sebuah CVE masuk daftar ini, penanganannya biasanya jauh lebih mendesak.",
  },
  {
    slug: "epss",
    term: "EPSS",
    abbreviation: "Exploit Prediction Scoring System",
    definitionId:
      "Skor probabilitas (0%–100%) yang memperkirakan seberapa besar kemungkinan sebuah CVE akan dieksploitasi dalam 30 hari ke depan. Berbeda dengan CVSS yang mengukur tingkat keparahan teknis, EPSS membantu memperkirakan peluang serangan nyata.",
  },
  {
    slug: "poc",
    term: "PoC",
    abbreviation: "Proof of Concept",
    definitionId:
      "Kode contoh atau langkah teknis yang membuktikan bahwa suatu kerentanan benar-benar bisa dimanfaatkan. Keberadaan PoC publik biasanya mempercepat munculnya serangan otomatis di internet.",
  },
  {
    slug: "zero-day",
    term: "Zero-Day",
    definitionId:
      "Kerentanan yang baru ditemukan atau sudah dimanfaatkan penyerang sebelum vendor sempat merilis pembaruan perbaikan resmi. Disebut zero-day karena pengembang punya waktu nol hari untuk menambalnya sebelum celah diketahui.",
  },
  {
    slug: "supply-chain-attack",
    term: "Supply Chain Attack",
    definitionId:
      "Serangan yang menargetkan pihak ketiga atau komponen pendukung (seperti pustaka open-source, build pipeline, atau vendor software) untuk menyusup ke aplikasi utama yang memakai komponen tersebut.",
  },
  {
    slug: "transitive-dependency",
    term: "Transitive Dependency",
    definitionId:
      "Paket atau pustaka yang tidak dipasang langsung oleh developer di proyek, tetapi ikut terpasang karena dibutuhkan oleh paket lain. Celah di paket transitif tetap dapat memengaruhi aplikasi utama.",
  },
  {
    slug: "sbom",
    term: "SBOM",
    abbreviation: "Software Bill of Materials",
    definitionId:
      "Daftar lengkap seluruh komponen, pustaka, dan versi perangkat lunak yang menyusun sebuah aplikasi — mirip daftar komposisi bahan pada kemasan makanan, berguna untuk melacak dampak CVE dengan cepat.",
  },
  {
    slug: "privilege-escalation",
    term: "Privilege Escalation",
    definitionId:
      "Kondisi ketika penyerang atau pengguna dengan hak akses terbatas berhasil meningkatkan izinnya menjadi lebih tinggi, misalnya dari akun pengguna biasa menjadi administrator atau root.",
  },
  {
    slug: "dos",
    term: "DoS / DDoS",
    abbreviation: "Denial of Service",
    definitionId:
      "Serangan atau celah yang membuat sistem, layanan, atau jaringan menjadi sangat lambat atau lumpuh sehingga tidak bisa diakses pengguna yang sah — baik lewat satu pemicu bug (DoS) maupun membanjiri trafik dari banyak sumber (DDoS).",
  },
  {
    slug: "buffer-overflow",
    term: "Buffer Overflow",
    definitionId:
      "Kesalahan pengelolaan memori ketika program menulis data melebihi kapasitas ruang penyimpanan (buffer) yang disediakan, sehingga data di sebelahnya tertimpa dan bisa memicu crash atau eksekusi kode berbahaya.",
  },
  {
    slug: "insecure-deserialization",
    term: "Insecure Deserialization",
    definitionId:
      "Celah yang terjadi saat aplikasi menerima data terstruktur dari luar lalu mengubahnya kembali menjadi objek program tanpa pemeriksaan ketat, sehingga penyerang bisa menyisipkan objek berbahaya untuk menjalankan perintah di server.",
  },
  {
    slug: "xxe",
    term: "XXE",
    abbreviation: "XML External Entity",
    definitionId:
      "Kerentanan pada pemrosesan dokumen XML yang membiarkan penyerang menyisipkan referensi eksternal untuk membaca berkas internal server atau memicu permintaan jaringan keluar (SSRF).",
  },
  {
    slug: "ssti",
    term: "SSTI",
    abbreviation: "Server-Side Template Injection",
    definitionId:
      "Celah ketika input pengguna langsung digabungkan ke dalam template mesin render di server tanpa sanitasi, memungkinkan penyerang menyisipkan ekspresi template hingga mengeksekusi kode di server.",
  },
  {
    slug: "prototype-pollution",
    term: "Prototype Pollution",
    definitionId:
      "Kerentanan khas JavaScript/Node.js ketika penyerang dapat memodifikasi properti bawaan objek dasar (Object.prototype), yang dapat mengubah perilaku aplikasi, melewati validasi, atau memicu eksekusi kode.",
  },
  {
    slug: "patch-and-mitigation",
    term: "Patch & Mitigasi",
    definitionId:
      "Patch adalah pembaruan resmi dari vendor untuk memperbaiki akar celah keamanan, sedangkan mitigasi adalah langkah sementara (seperti mematikan fitur tertentu atau membatasi akses jaringan) untuk menekan risiko sebelum patch terpasang.",
  },
];
