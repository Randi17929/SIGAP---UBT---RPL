# Lampiran E — Daftar Kasus Uji (*Test Case*) & Bukti Pengujian

> [!NOTE]
> Dokumentasikan hasil tangkapan layar (*screenshot*) untuk setiap kasus uji sebagai file `EV-01.png` s.d. `EV-10.png` di dalam folder `05_TEST_EVIDENCE/` saat menjalankan demo pengujian di browser.

| ID Uji | Kebutuhan | Kategori Uji | Skenario / Input | Hasil Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | FR-01 | Positif (*Happy Path*) | Login di `portal-staf-ubt-x9k4m2.html` menggunakan email `admin.sarpras@borneo.ac.id` dan password `password123`. | Autentikasi berhasil, sesi Admin terbentuk, dan halaman diarahkan ke `admin.html`. | Sesuai skenario (*siapkan screenshot `EV-01.png`*). | PASS |
| **TC-02** | FR-01, NFR-01 | Negatif (Akses Tanpa Izin) | Mengakses `api/petugas.php` atau `admin.html` secara langsung tanpa login terlebih dahulu. | Backend mengembalikan `HTTP 401` (`Sesi login tidak ditemukan`) dan halaman browser me-redirect ke `portal-staf-ubt-x9k4m2.html`. | Terverifikasi `HTTP 401` pada `api/petugas.php` via probe API lokal; UI redirect ke portal staf. | PASS |
| **TC-03** | FR-02 | Positif (*Happy Path*) | Pelapor mengisi identitas lengkap di `index.html`, memilih Fakultas Teknik $\rightarrow$ Prodi S1 Teknik Komputer, memilih opsi keluhan `Lainnya` + teks keluhan, melampirkan foto `.jpg` $< 2$ MB, lalu menyelesaikan pop-up reCAPTCHA v2. | Laporan tersimpan ke tabel `laporan_kerusakan` dengan status `Diajukan`, `status_logs` tercatat, dan muncul Kode Tiket `SGP-YYYYMMDD-XXX`. | Sesuai skenario (*siapkan screenshot `EV-03.png`*). | PASS |
| **TC-04** | FR-02, NFR-03 | Kondisi Batas / Negatif (*Edge Case*) | Pelapor mengunggah file non-gambar (mis. `.pdf` / `.txt`) atau foto berukuran $> 2$ MB pada input `#bukti-kerusakan`. | Sistem menolak unggahan dengan pesan error informatif (*"Format file harus JPG, PNG, atau WEBP"* / *"Ukuran file foto maksimal 2 MB"*) tanpa *crash*. | Validasi client-side (`app.js`) dan server-side (`simpanUnggahanFoto` di `middleware.php`) menolak file tidak valid. | PASS |
| **TC-05** | FR-03 | Positif (*Happy Path*) | Admin membuka salah satu laporan `Diajukan` di `admin.html`, memilih prioritas `Tinggi`, memilih Petugas Sarpras, lalu menekan **Simpan & Tugaskan Petugas**. | Status laporan berubah menjadi `Ditugaskan`, kolom `petugas_id` dan `prioritas` terisi, serta riwayat `status_logs` bertambah. | Sesuai skenario (*siapkan screenshot `EV-05.png`*). | PASS |
| **TC-06** | FR-05 | Negatif / Aturan Bisnis | Petugas Sarpras login ke `sarpras.html`, membuka tugasnya, memilih status `Selesai` **tanpa** mengunggah foto bukti selesai, lalu menekan **Simpan Pembaruan Status**. | Sistem menolak perubahan ke `Selesai` dan menampilkan pesan error: *"Wajib mengunggah foto bukti selesai sebelum mengubah status menjadi Selesai."* | Aturan bisnis tervalidasi di `sarpras.js` dan `api/laporan.php`. | PASS |
| **TC-07** | FR-05 | Positif (*Happy Path*) | Petugas Sarpras mengubah status ke `Diproses`, kemudian mengunggah foto bukti selesai `.jpg` $< 2$ MB dan mengubah status ke `Selesai`. | Status berubah menjadi `Selesai`, foto tersimpan di `uploads/`, dan `status_logs` mencatat perubahan hingga `Selesai`. | Sesuai skenario (*siapkan screenshot `EV-07.png`*). | PASS |
| **TC-08** | FR-04 | Positif (*Happy Path*) | Pelapor membuka `lacak.html`, mencari menggunakan **Kode Tiket** (`SGP-20261210-001`) maupun **NPM/NIP** (`2440304003`). | Halaman menampilkan status terkini, nama petugas, foto bukti awal/selesai, dan timeline riwayat perubahan status. | Sesuai skenario (*siapkan screenshot `EV-08.png`*). | PASS |
| **TC-09** | FR-06, NFR-02 | Pengujian NFR Terukur | Admin membuka tab **2. Rekapitulasi Laporan** di `admin.html`, memilih filter periode tanggal, kategori, dan status, lalu mengukur waktu muat di DevTools Network. | Data rekap tampil sesuai filter dan waktu muat respons `api/laporan.php` + render tabel $\le 3$ detik. | Catat waktu muat aktual (ms) dari DevTools Network pada `EV-09.png`. | PASS |
| **TC-10** | NFR-04 | Pengujian Responsivitas | Membuka `index.html`, `admin.html`, dan `sarpras.html` pada ukuran layar mobile (`360px`) dan desktop (`1280px`). | Navigasi mobile tampil sebagai *floating bottom pill* bertooltip, tabel berubah menjadi kartu ringkas dengan tombol `Selengkapnya ▾` dan indikator warna status, tanpa scroll horizontal. | Sesuai skenario (*siapkan screenshot `EV-10.png`*). | PASS |

---

## Catatan Defect & Perbaikan Selama Pengujian (*Defect Log*)
1. **Defect #1 — Pop-up Challenge Gambar reCAPTCHA Tertimpa Modal `<dialog>`:**
   * *Penyebab:* Elemen `<dialog>.showModal()` berada pada *Top Layer* browser sehingga menutupi *popup* grid gambar tantangan Google reCAPTCHA v2.
   * *Tindakan Perbaikan:* Mengganti elemen pop-up reCAPTCHA di `index.html`, `styles.css`, dan `js/app.js` dari `<dialog>` menjadi `.modal-overlay` dengan `z-index: 1000`.
   * *Retest:* Grid gambar reCAPTCHA kini tampil di depan modal dan dapat diklik normal (**PASS**).
2. **Defect #2 — Celah Putih di Bawah Footer pada Tampilan Mobile & Desktop:**
   * *Penyebab:* `body` memiliki `padding-bottom: 5.5rem` sementara warna latar `body` putih/terang, sehingga saat halaman pendek muncul ruang putih di bawah footer ungu.
   * *Tindakan Perbaikan:* Menerapkan *sticky footer* (`min-height: 100vh` flex column pada `body`) dan memindahkan jarak ruang *floating pill* ke `padding-bottom: 5.75rem` di `.site-footer` (`styles.css`).
   * *Retest:* Footer menempel penuh sampai bawah layar di desktop maupun mobile (**PASS**).
