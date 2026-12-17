# SIGAP UBT — Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus

**Proyek PAS Rekayasa Perangkat Lunak (RPL) 2026**  
* **Nama:** Muhammad Randi Febrian  
* **NPM:** `2440304003` (Proyek 3 — Tema 1: Kampus dan Laboratorium)  
* **Peran Pengguna:** Mahasiswa/Dosen (Pelapor tanpa login), Petugas Sarpras (Login), Administrator (Login)

## Deskripsi Singkat
SIGAP UBT adalah aplikasi web untuk pelaporan gangguan dan perbaikan fasilitas kampus (ruang kuliah, laboratorium, dan utilitas gedung), verifikasi dan penetapan prioritas oleh Admin, penugasan dan pembaruan bukti selesai oleh Petugas Sarpras, pelacakan status laporan melalui Kode Tiket tanpa login, serta rekapitulasi laporan.

## Atribusi Sumber Awal
Antarmuka dasar, standar aksesibilitas HTML5 (WCAG 2.1), dan kerangka awal API PHP pada proyek ini diadaptasi dari proyek praktikum awal **SIPERKA UBT**, kemudian dikembangkan lebih lanjut (skema database penuh, sistem tiket publik, autentikasi sesi berbasis role, alur penugasan, validasi unggah bukti selesai, dan halaman rekapitulasi) untuk memenuhi kebutuhan PAS RPL 2026.

## Halaman Utama & Endpoint API
* **Publik (Mahasiswa/Dosen — Tanpa Login):**
  * `index.html` — Beranda & Formulir Pelaporan Kerusakan (template keluhan + opsi *Lainnya*, unggah foto maks 2 MB, menghasilkan **Kode Tiket**).
  * `lacak.html` — Pelacakan Status Laporan & Riwayat (`status_logs`) berdasarkan Kode Tiket atau NPM/NIP.
  * `inventaris.html` — Katalog Fasilitas Kampus yang terhubung ke database (`api/alats.php`).
* **Internal Staf (Wajib Login — Akses via URL Khusus):**
  * `portal-staf-ubt-x9k4m2.html` — Halaman Login khusus Administrator dan Petugas Sarpras (tidak ditampilkan di menu publik).
  * `admin.html` — Dashboard Admin (Verifikasi, Prioritas & Penugasan Petugas, Penolakan Laporan, **Rekapitulasi Laporan** per periode/kategori/status, dan Tambah Inventaris).
  * `sarpras.html` — Dashboard Petugas Sarpras (Daftar Tugas, Ubah Status `Diproses` / `Selesai`, dan Wajib Unggah Foto Bukti Selesai).
* **REST API PHP (`api/`):**
  * `api/auth.php`, `api/laporan.php`, `api/petugas.php`, `api/alats.php`, `api/health.php`.

## Struktur Direktori
```text
├── api/                 # REST API PHP (auth, laporan, petugas, alats, config, health)
├── assets/
│   ├── css/             # Stylesheet utama (styles.css)
│   └── img/             # Aset gambar kampus & logo UBT
├── config/              # Konfigurasi koneksi PDO MySQL (database.php)
├── database/            # Skema & data seed SQL (schema.sql)
├── docs/                # Catatan penggunaan AI & dokumentasi pendukung
├── js/                  # Modul JavaScript ES Modules
├── uploads/             # Direktori penyimpanan foto bukti (terabaikan di Git)
├── index.html           # Beranda & Form Pelaporan Kerusakan
├── lacak.html           # Pelacakan Status Laporan Publik
├── inventaris.html      # Katalog Fasilitas Kampus
├── portal-staf-ubt-x9k4m2.html # Portal Login Staf (Admin & Petugas)
├── admin.html           # Dashboard Administrator & Rekapitulasi
└── sarpras.html         # Dashboard Petugas Sarpras
```

## Cara Menjalankan
1. Pastikan file `.env` sudah tersedia (disalin dari `.env.example`) dan sesuaikan `DB_HOST`, `DB_NAME=sigap_ubt`, `DB_USER`, `DB_PASS`.
2. Aktifkan MySQL/MariaDB (misalnya via Laragon), lalu impor file `database/schema.sql`.
3. Jalankan web server lokal di folder proyek (via Apache/Laragon atau `php -S localhost:8000`).
4. Akses `http://localhost:8000/` di browser.

## Akun Demo Staf (`database/schema.sql`)
Seluruh akun staf demo menggunakan kata sandi: `password123`

| Peran | Email | Bidang / Keterangan |
| :--- | :--- | :--- |
| **Administrator** | `admin.sarpras@borneo.ac.id` | Verifikasi, prioritas, penugasan petugas, & rekap laporan |
| **Petugas Sarpras** | `andi.sarpras@borneo.ac.id` | Kelistrikan & Elektronik |
| **Petugas Sarpras** | `budi.jaringan@borneo.ac.id` | Jaringan & Komputer |

*(Pelapor tidak memerlukan akun login. Contoh Kode Tiket untuk uji lacak: `SGP-20261210-001`, `SGP-20261212-002`, `SGP-20261208-003`, atau cari dengan NPM `2440304003`.)*
