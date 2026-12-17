# Use Case Diagram — SIGAP UBT

Diagram ini memodelkan interaksi antara tiga aktor utama (**Pelapor**, **Administrator**, dan **Petugas Sarpras**) terhadap seluruh *Functional Requirement* (`FR-01` s.d. `FR-06`).

```mermaid
flowchart LR
    Pelapor["Pelapor (Mahasiswa / Dosen)"]
    Admin["Administrator Sarpras"]
    Sarpras["Petugas Sarpras"]

    subgraph SIGAP["Sistem SIGAP UBT"]
        UC01["UC-01: Login & Manajemen Sesi Staf (FR-01)"]
        UC02["UC-02: Buat Laporan Kerusakan + Upload Foto & reCAPTCHA (FR-02)"]
        UC03["UC-03: Lacak Status Laporan via Kode Tiket / NPM (FR-04)"]
        UC04["UC-04: Lihat Katalog Inventaris Fasilitas"]
        UC05["UC-05: Verifikasi, Tetapkan Prioritas & Tugaskan Petugas (FR-03)"]
        UC06["UC-06: Tolak Laporan dengan Alasan (FR-03)"]
        UC07["UC-07: Perbarui Status & Unggah Foto Bukti Selesai (FR-05)"]
        UC08["UC-08: Lihat & Cetak Rekap Laporan (FR-06)"]
        UC09["UC-09: Tambah Data Inventaris Fasilitas"]
    end

    Pelapor --> UC02
    Pelapor --> UC03
    Pelapor --> UC04

    Admin --> UC01
    Admin --> UC05
    Admin --> UC06
    Admin --> UC08
    Admin --> UC09
    Admin --> UC03

    Sarpras --> UC01
    Sarpras --> UC07
    Sarpras --> UC03
```

## Ringkasan Aktor & Hak Akses
* **Pelapor (`ST-01`):** Mengakses fitur publik (`index.html`, `lacak.html`, `inventaris.html`) tanpa login.
* **Administrator (`ST-03`):** Wajib login via `portal-staf-ubt-x9k4m2.html`, mengelola laporan masuk, menugaskan petugas, menolak laporan, mencetak rekap, dan menambah inventaris.
* **Petugas Sarpras (`ST-02`):** Wajib login via `portal-staf-ubt-x9k4m2.html`, melihat daftar tugas miliknya, memperbarui status (`Diproses` / `Selesai`), dan wajib mengunggah foto bukti selesai.
