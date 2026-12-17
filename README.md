# PAS Rekayasa Perangkat Lunak (RPL) 2026 — SIGAP UBT

* **Nama Mahasiswa:** Muhammad Randi Febrian
* **NPM:** `2440304003` (Dua digit terakhir: `03` $\rightarrow$ **Proyek 3**)
* **Tema:** Tema 1 — Kampus dan Laboratorium
* **Judul Proyek:** Sistem Pelaporan Kerusakan Fasilitas Kampus (**SIGAP UBT** — *Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus*)
* **Program Studi:** Sarjana Teknik Komputer, Fakultas Teknik, Universitas Borneo Tarakan

---

## Struktur Folder Pengumpulan

```text
PAS_RPL_2440304003_Muhammad_Randi_Febrian/
├── 01_LAPORAN/            # Laporan Akhir PAS RPL (BAB I–VII & Lampiran)
├── 02_REQUIREMENT/        # Project Charter, Tabel Stakeholder, FR & NFR
├── 03_UML_ARSITEKTUR/     # Use Case, Activity/Sequence, Class/ERD, Architecture Diagram
├── 04_PRODUK_SOURCE/      # Source code aplikasi web SIGAP UBT (sigap-ubt/)
├── 05_TEST_EVIDENCE/      # 8+ Test Case, bukti pengujian (EV), dan Traceability Matrix
├── 06_RISK_MAINTENANCE/   # Risk Register (min. 3 risiko) & Change Request (CR-01)
├── 07_GIT_EVIDENCE/       # Bukti riwayat commit Git & Log Kontribusi
├── 08_PRESENTASI/         # Slide presentasi & bukti cadangan demo
├── 09_REFLEKSI/           # Refleksi Individu (300–500 kata)
└── README.md
```

---

## Cara Menjalankan Aplikasi (`04_PRODUK_SOURCE/sigap-ubt/`)

1. Pastikan layanan **MySQL/MariaDB** aktif (misalnya melalui Laragon).
2. Impor skema database `04_PRODUK_SOURCE/sigap-ubt/database/schema.sql` ke MySQL (membentuk database `sigap_ubt` beserta data contoh).
3. Salin `.env.example` menjadi `.env` di dalam `04_PRODUK_SOURCE/sigap-ubt/` dan sesuaikan kredensial database (`DB_HOST`, `DB_NAME=sigap_ubt`, `DB_USER`, `DB_PASS`) serta key reCAPTCHA jika digunakan.
4. Jalankan server PHP dari direktori `04_PRODUK_SOURCE/sigap-ubt/`:
   ```powershell
   php -S localhost:8000
   ```
5. Buka `http://localhost:8000/` di browser.

### Akses Halaman & Akun Demo
* **Pelapor (Mahasiswa/Dosen — Tanpa Login):**
  * Halaman utama: `http://localhost:8000/`
  * Lacak status tiket: `http://localhost:8000/lacak.html` (contoh kode tiket: `SGP-20261210-001`, `SGP-20261212-002`, `SGP-20261208-003`)
  * Katalog fasilitas: `http://localhost:8000/inventaris.html`
* **Portal Login Staf (Admin & Petugas Sarpras):** `http://localhost:8000/portal-staf-ubt-x9k4m2.html`
  * **Administrator:** `admin.sarpras@borneo.ac.id` / `password123`
  * **Petugas Sarpras (Kelistrikan & Elektronik):** `andi.sarpras@borneo.ac.id` / `password123`
  * **Petugas Sarpras (Jaringan & Komputer):** `budi.jaringan@borneo.ac.id` / `password123`

---

## Diagram Desain & Arsitektur (`03_UML_ARSITEKTUR/`)

### 1. Use Case Diagram
![Use Case Diagram SIGAP UBT](03_UML_ARSITEKTUR/01_use_case_diagram.png)

### 2. Sequence Diagram (Alur Pelaporan hingga Selesai)
![Sequence Diagram SIGAP UBT](03_UML_ARSITEKTUR/02_sequence_diagram.png)

### 3. Activity Diagram (Siklus Status Laporan)
![Activity Diagram SIGAP UBT](03_UML_ARSITEKTUR/02_activity_diagram.png)

### 4. Entity-Relationship Diagram (ERD)
![ERD SIGAP UBT](03_UML_ARSITEKTUR/03_erd_diagram.png)

### 5. Architecture Diagram
![Architecture Diagram SIGAP UBT](03_UML_ARSITEKTUR/04_architecture_diagram.png)

