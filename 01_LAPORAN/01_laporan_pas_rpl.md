# LAPORAN PENILAIAN AKHIR SEMESTER (PAS)
## REKAYASA PERANGKAT LUNAK (RPL)

**Judul Proyek:** Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus (**SIGAP UBT**)  
*(Pemetaan Proyek 3 — Sistem Pelaporan Kerusakan Fasilitas Kampus, Tema 1: Kampus dan Laboratorium)*

---

### Identitas Mahasiswa
* **Nama:** Muhammad Randi Febrian
* **NPM:** `2440304003` (Dua digit terakhir: `03` $\rightarrow$ Proyek 3)
* **Mata Kuliah:** Rekayasa Perangkat Lunak (`26TJ453025` / 3 SKS)
* **Program Studi:** Sarjana Teknik Komputer, Fakultas Teknik, Universitas Borneo Tarakan
* **Dosen Pengampu:** Kharis Hudaiby Hanif, S.Pd., M.Kom.
* **Tahun:** 2026

---

### Ringkasan Proyek
**SIGAP UBT** (*Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus*) adalah aplikasi berbasis web yang dikembangkan untuk mengatasi permasalahan pelaporan kerusakan fasilitas kampus di Universitas Borneo Tarakan yang sebelumnya masih dilakukan secara informal melalui pesan pribadi atau lisan. Sistem ini melibatkan tiga peran pengguna, yaitu Mahasiswa/Dosen sebagai Pelapor, Administrator Sarpras, dan Petugas Sarpras. Pelapor dapat langsung mengajukan laporan kerusakan tanpa login dengan melengkapi identitas (Nama, NPM/NIP, Nomor HP, Email, Fakultas dan Program Studi dinamis), memilih keluhan template atau mengisi keluhan *Lainnya*, melampirkan foto bukti kerusakan (termasuk melalui kamera perangkat), serta melewati verifikasi Google reCAPTCHA v2 untuk memperoleh Kode Tiket unik (`SGP-YYYYMMDD-XXX`). Administrator mengakses portal khusus staf untuk memverifikasi laporan, menentukan tingkat prioritas, menugaskan Petugas Sarpras sesuai bidang keahlian, menolak laporan yang tidak valid, serta melihat dan mencetak rekapitulasi laporan berdasarkan periode, kategori, dan status. Petugas Sarpras menerima daftar tugas, memperbarui status penanganan (`Ditugaskan` $\rightarrow$ `Diproses` $\rightarrow$ `Selesai`), dan wajib mengunggah foto bukti selesai sebelum laporan dapat dinyatakan tuntas. Seluruh alur kebutuhan, desain UML, basis data MySQL (`sigap_ubt`), pengujian 10 *test case*, manajemen risiko, serta *Change Request* (`CR-01`) telah didokumentasikan dan diimplementasikan secara konsisten.

---

### Daftar Isi
1. **BAB I — Pendahuluan** (Latar Belakang, Rumusan Masalah, Tujuan, Ruang Lingkup)
2. **BAB II — Analisis Kebutuhan** (Pemangku Kepentingan, FR, NFR, Prioritas & Kriteria Penerimaan)
3. **BAB III — Desain dan Arsitektur** (Use Case, Activity/Sequence, ERD, Architecture, Keputusan Desain)
4. **BAB IV — Implementasi / Produk** (Teknologi, Fungsi Inti, Penanganan Kondisi Gagal, Keterbatasan)
5. **BAB V — Pengujian dan Evaluasi** (Strategi, Test Case, Defect & Perbaikan, Traceability Matrix, Evaluasi)
6. **BAB VI — Bukti Proses Rekayasa** (Git & Konfigurasi, Manajemen Risiko, Change Request, Log Kontribusi)
7. **BAB VII — Penutup** (Kesimpulan, Saran / Pengembangan Berikutnya)
8. **Referensi & Lampiran (A–I)**

---

## BAB I — Pendahuluan

### 1.1 Latar Belakang
Pemeliharaan sarana dan prasarana perkuliahan maupun laboratorium di lingkungan Universitas Borneo Tarakan membutuhkan pencatatan gangguan yang cepat dan terstruktur. Selama ini, sivitas akademika (mahasiswa dan dosen) sering melaporkan kerusakan fasilitas seperti pendingin ruangan (AC), proyektor LCD, panel listrik, jaringan Wi-Fi, atau sanitasi secara informal melalui pesan singkat atau laporan lisan. Akibat proses yang tidak terpusat tersebut, pelapor kesulitan mengetahui apakah laporannya sudah ditindaklanjuti atau belum, Administrator kesulitan menentukan prioritas dan meneruskan tugas ke teknisi yang tepat, serta unit Sarana-Prasarana (Sarpras) tidak memiliki dokumentasi bukti penyelesaian dan rekapitulasi kerusakan per periode. Oleh karena itu, diperlukan sistem berbasis web (**SIGAP UBT**) yang memudahkan pelaporan tanpa hambatan login bagi pelapor, namun tetap terkendali dan akuntabel pada sisi pengelolaan internal.

### 1.2 Rumusan Masalah
1. Bagaimana menyediakan sarana pelaporan kerusakan fasilitas kampus yang mudah diakses sivitas akademika tanpa login, namun tetap memiliki identitas pelapor yang valid dan terlindungi dari spam?
2. Bagaimana mengelola alur verifikasi, penetapan prioritas, penugasan Petugas Sarpras, serta pembaruan status penanganan beserta bukti foto selesai secara terstruktur?
3. Bagaimana memfasilitasi pelacakan status laporan oleh pelapor dan penyusunan rekapitulasi laporan berdasarkan periode, kategori, dan status bagi Administrator?

### 1.3 Tujuan
1. Membangun aplikasi web **SIGAP UBT** dengan tiga peran pengguna (Pelapor publik, Petugas Sarpras, dan Administrator).
2. Mengimplementasikan sistem tiket (`SGP-YYYYMMDD-XXX`) dan riwayat status (`status_logs`) agar progres perbaikan dapat dipantau secara transparan.
3. Menerapkan validasi aturan bisnis (wajib foto bukti selesai untuk status `Selesai`), validasi file unggahan (`NFR-03`), serta rekapitulasi laporan terfilter.

### 1.4 Ruang Lingkup
* **In-Scope:** Pelaporan kerusakan publik (identitas NPM/NIP, HP, Email, Fakultas/Prodi dinamis UBT, template keluhan + opsi *Lainnya*, unggah foto/kamera maks 2 MB, reCAPTCHA v2), pelacakan status via Kode Tiket atau NPM/NIP, katalog inventaris fasilitas, portal login khusus staf, manajemen penugasan & penolakan oleh Admin, pembaruan status & foto bukti selesai oleh Petugas Sarpras, serta rekapitulasi laporan.
* **Out-of-Scope:** Sistem pengadaan/pembelian suku cadang dan anggaran (RAB), notifikasi WhatsApp gateway berbayar, serta integrasi SSO SIAKAD UBT.

---

## BAB II — Analisis Kebutuhan

### 2.1 Pemangku Kepentingan (*Stakeholder*)
Merujuk pada **Lampiran B** (`02_REQUIREMENT/02_stakeholder.md`), terdapat 3 pemangku kepentingan utama:
* `ST-01`: **Mahasiswa / Dosen (Pelapor)** — melaporkan kerusakan tanpa login dan memantau status tiket.
* `ST-02`: **Petugas Sarana-Prasarana (Sarpras)** — menangani perbaikan sesuai bidang keahlian, memperbarui status, dan mengunggah foto bukti selesai.
* `ST-03`: **Administrator Sarpras** — memverifikasi laporan, menetapkan prioritas, menugaskan petugas, menolak laporan tidak valid, dan memantau rekapitulasi.

### 2.2 Kebutuhan Fungsional (*Functional Requirement*)
Terdapat 6 kebutuhan fungsional utama (`FR-01` s.d. `FR-06`) yang dirinci pada **Lampiran C** (`02_REQUIREMENT/03_kebutuhan_fr_nfr.md`), mencakup autentikasi sesi staf & akses publik (`FR-01`), pembuatan laporan kerusakan + foto + reCAPTCHA (`FR-02`), penetapan prioritas & penugasan/penolakan oleh Admin (`FR-03`), pelacakan status laporan (`FR-04`), pembaruan status & wajib foto bukti selesai oleh Petugas (`FR-05`), serta rekapitulasi laporan & tambah inventaris (`FR-06`).

### 2.3 Kebutuhan Nonfungsional (*Non-Functional Requirement*)
Terdapat 4 kebutuhan nonfungsional terukur (`NFR-01` s.d. `NFR-04`):
* `NFR-01`: Kontrol akses berbasis role (RBAC) — request tidak berwenang ditolak (`401`/`403`) dan di-redirect.
* `NFR-02`: Waktu muat halaman daftar laporan dan rekapitulasi $\le 3$ detik.
* `NFR-03`: Validasi unggah foto hanya format `.jpg`/`.jpeg`/`.png`/`.webp` dan ukuran $\le 2$ MB.
* `NFR-04`: Antarmuka responsif dan aksesibel pada desktop maupun mobile.

### 2.4 Prioritas dan Kriteria Penerimaan
Seluruh `FR-01` s.d. `FR-06` dan `NFR-01` s.d. `NFR-04` berstatus prioritas **Tinggi (Wajib)**. Proyek dinyatakan diterima apabila seluruh fitur inti dapat dijalankan, minimal 1 aturan bisnis (`Selesai` wajib foto bukti) dan 1 *edge case* (penolakan file tidak valid) teruji, serta seluruh 10 kasus uji berstatus **PASS**.

---

## BAB III — Desain dan Arsitektur

Seluruh diagram desain tersimpan lengkap pada folder `03_UML_ARSITEKTUR/`:
* **3.1 Use Case Diagram:** `03_UML_ARSITEKTUR/01_use_case_diagram.md` (`UC-01` s.d. `UC-09` untuk 3 aktor).
* **3.2 Activity & Sequence Diagram:** `03_UML_ARSITEKTUR/02_activity_sequence_diagram.md` (alur pelaporan $\rightarrow$ reCAPTCHA $\rightarrow$ penugasan $\rightarrow$ penanganan $\rightarrow$ bukti selesai $\rightarrow$ pelacakan).
* **3.3 Data Model / ERD:** `03_UML_ARSITEKTUR/03_class_erd_diagram.md` (4 tabel: `users`, `alat`, `laporan_kerusakan`, `status_logs` yang sinkron dengan `database/schema.sql`).
* **3.4 Diagram Arsitektur & 3.5 Keputusan Desain:** `03_UML_ARSITEKTUR/04_architecture_dan_keputusan_desain.md` (pola Multi-Page HTML5 + ES Modules $\leftrightarrow$ REST API PHP PDO $\leftrightarrow$ MySQL & `uploads/` + Google reCAPTCHA v2).

---

## BAB IV — Implementasi / Produk

### 4.1 Teknologi yang Digunakan
* **Frontend:** HTML5 Semantik, CSS3 (Responsif, Mode Terang/Gelap, Floating Bottom Pill, Kartu Ringkas Mobile), JavaScript ES Modules (`js/*.js`).
* **Backend:** PHP 8+ Native dengan PDO (`ATTR_EMULATE_PREPARES => false`), PHP Session (`HttpOnly`, `SameSite=Lax`), `finfo` MIME validation.
* **Database:** MySQL / MariaDB (`sigap_ubt`).
* **Layanan Tambahan:** Google reCAPTCHA v2 (`siteverify`) dan Web MediaDevices API (`getUserMedia`) untuk kamera langsung.

### 4.2 Implementasi Fungsi Inti
1. **Pelaporan Publik (`index.html`, `js/app.js`, `api/laporan.php`):** Form identitas pelapor dengan dropdown Fakultas & Program Studi resmi UBT yang terisi otomatis, template keluhan beserta opsi *Lainnya*, unggah foto/kamera, pop-up reCAPTCHA v2, dan pembuatan Kode Tiket unik `SGP-YYYYMMDD-XXX`.
2. **Pelacakan Tiket & Katalog (`lacak.html`, `inventaris.html`):** Pelapor memantau status terkini, foto bukti, dan timeline `status_logs` menggunakan Kode Tiket atau NPM/NIP tanpa login.
3. **Portal & Dashboard Staf (`portal-staf-ubt-x9k4m2.html`, `admin.html`, `sarpras.html`):** Halaman login terpisah dari menu publik; Admin dapat memfilter/mencari (termasuk berdasarkan NPM/NIP), menetapkan prioritas, menugaskan Petugas Sarpras, menolak laporan, mencetak rekapitulasi, dan menambah alat; Petugas Sarpras memperbarui status dan mengunggah bukti selesai.

### 4.3 Penanganan Kondisi Gagal (*Edge Case*)
* **Unggahan File Tidak Valid (`NFR-03`):** Apabila pengguna memilih file non-gambar (mis. `.pdf`) atau ukuran $> 2$ MB, validasi di `app.js` maupun `simpanUnggahanFoto()` pada `api/middleware.php` langsung menolak dan menampilkan pesan error informatif tanpa menyebabkan *crash*.
* **Aturan Bisnis Status Selesai (`FR-05`):** Jika Petugas Sarpras mencoba mengubah status ke `Selesai` sebelum mengunggah foto bukti selesai, sistem menolak permintaan di frontend dan backend (`HTTP 422`).
* **Akses Tanpa Sesi (`NFR-01`):** Akses ke `api/petugas.php` atau `api/laporan.php` mode staf tanpa sesi login ditolak (`HTTP 401`/`403`) dan UI langsung mengarahkan ke portal login.

### 4.4 Keterbatasan
1. Sistem belum mengirimkan notifikasi email atau WhatsApp otomatis dari server ketika status laporan berubah; pelapor memantau status secara mandiri melalui `lacak.html` menggunakan Kode Tiket atau NPM/NIP.
2. Fitur ekspor rekapitulasi saat ini mendukung cetak/simpan PDF melalui dialog cetak browser (`window.print()`), belum menghasilkan file `.xlsx` secara langsung.

---

## BAB V — Pengujian dan Evaluasi

### 5.1 Strategi Pengujian
Pengujian dilakukan secara *black-box* fungsional dan nonfungsional terhadap seluruh alur utama (*happy path*), skenario negatif (akses tanpa izin, kredensial salah, aturan bisnis status `Selesai`), kondisi batas (*edge case* format & ukuran file), pengujian waktu muat NFR ($\le 3$ detik), serta responsivitas mobile dan desktop.

### 5.2 Test Case & Hasil serta 5.3 Defect & Perbaikan
Seluruh **10 Kasus Uji** (`TC-01` s.d. `TC-10`) dan catatan **2 Defect** yang ditemukan selama pengujian (*pop-up reCAPTCHA tertimpa `<dialog>`* dan *celah putih di bawah footer*) beserta langkah perbaikan dan *retest*-nya didokumentasikan lengkap pada `05_TEST_EVIDENCE/01_test_cases.md`.

### 5.4 Matriks Keterlacakan (*Traceability Matrix*)
Keterlacakan penuh dari `FR-01`–`FR-06` dan `NFR-01`–`NFR-04` ke modul desain, kasus uji, dan bukti (`EV-01` s.d. `EV-10`) terdokumentasi pada `05_TEST_EVIDENCE/02_traceability_matrix.md`.

### 5.5 Evaluasi
Seluruh tujuan proyek dan kebutuhan minimum PAS RPL 2026 (6 FR, 4 NFR, 4 jenis diagram UML/arsitektur, 3 peran pengguna, alur status, aturan bisnis, rekap laporan, dan penanganan *edge case*) telah tercapai. Keterbatasan notifikasi otomatis dan ekspor Excel dicatat sebagai saran pengembangan berikutnya.

---

## BAB VI — Bukti Proses Rekayasa

* **6.1 Git & Konfigurasi:** Panduan inisialisasi repositori mandiri, penandaan versi `v1.0.0`, dan daftar file konfigurasi (`.env.example`, `.gitignore`, `README.md`) tercantum pada `07_GIT_EVIDENCE/01_log_kontribusi_dan_git.md`.
* **6.2 Manajemen Risiko:** Terdapat 4 risiko utama (`R-01` s.d. `R-04`) beserta mitigasi dan status penanganannya pada `06_RISK_MAINTENANCE/01_risk_register.md`.
* **6.3 Pemeliharaan / Change Request (`CR-01`):** Eksekusi `CR-01` (pencarian NPM/NIP Admin, indikator warna status pada kartu mobile, dan kamera langsung `getUserMedia`) beserta analisis dampak dan pengujian regresi terdokumentasi pada `06_RISK_MAINTENANCE/02_change_request_CR01.md`.
* **6.4 Log Proses / Kontribusi:** Log aktivitas pengerjaan individu Muhammad Randi Febrian (`2440304003`) terdokumentasi pada `07_GIT_EVIDENCE/01_log_kontribusi_dan_git.md`.

---

## BAB VII — Penutup

### 7.1 Kesimpulan
Aplikasi web **SIGAP UBT** (*Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus*) berhasil dibangun sesuai penetapan Proyek 3 untuk NPM `2440304003`. Sistem mampu memfasilitasi pelaporan kerusakan oleh sivitas akademika tanpa login dengan Kode Tiket dan reCAPTCHA v2, pengelolaan prioritas dan penugasan oleh Administrator, pembaruan status beserta bukti foto selesai oleh Petugas Sarpras, pelacakan status publik, serta rekapitulasi laporan terfilter.

### 7.2 Saran / Pengembangan Berikutnya
1. Mengintegrasikan notifikasi otomatis berbasis email (SMTP) atau WhatsApp API setiap kali status laporan diperbarui.
2. Menambahkan fitur ekspor rekapitulasi laporan ke format Excel (`.xlsx`) dan grafik statistik kerusakan per gedung.

---

## Referensi
1. Hanif, K. H. (2026). *Buku Panduan Penilaian Akhir Semester (PAS) Rekayasa Perangkat Lunak (26TJ453025)*. Program Studi Sarjana Teknik Komputer, Fakultas Teknik, Universitas Borneo Tarakan.
2. Dokumentasi Resmi PHP PDO & Fileinfo: https://www.php.net/manual/en/book.pdo.php
3. Dokumentasi Google reCAPTCHA v2: https://developers.google.com/recaptcha/docs/display
4. Web Accessibility Initiative (WAI) — WCAG 2.1 Guidelines: https://www.w3.org/WAI/standards-guidelines/wcag/

---

## Daftar Lampiran
* **Lampiran A:** Project Charter (`02_REQUIREMENT/01_project_charter.md`)
* **Lampiran B:** Tabel Pemangku Kepentingan (`02_REQUIREMENT/02_stakeholder.md`)
* **Lampiran C:** Tabel Kebutuhan FR & NFR (`02_REQUIREMENT/03_kebutuhan_fr_nfr.md`)
* **Lampiran D:** Matriks Keterlacakan (`05_TEST_EVIDENCE/02_traceability_matrix.md`)
* **Lampiran E:** Kasus Uji / Test Case (`05_TEST_EVIDENCE/01_test_cases.md`)
* **Lampiran F:** Daftar Risiko / Risk Register (`06_RISK_MAINTENANCE/01_risk_register.md`)
* **Lampiran G:** Permintaan Perubahan `CR-01` (`06_RISK_MAINTENANCE/02_change_request_CR01.md`)
* **Lampiran H:** Log Kontribusi & Git (`07_GIT_EVIDENCE/01_log_kontribusi_dan_git.md`)
* **Lampiran I:** Refleksi Individu (`09_REFLEKSI/01_refleksi_individu.md`)
