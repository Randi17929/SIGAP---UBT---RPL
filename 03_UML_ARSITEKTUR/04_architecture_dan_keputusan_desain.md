# Architecture Diagram & Keputusan Desain

## 1. Architecture Diagram (`ARCH-01`)

```mermaid
flowchart LR
    subgraph Client["Client / Browser (Desktop & Mobile)"]
        Publik["Halaman Publik (index.html, lacak.html, inventaris.html)"]
        Staf["Halaman Staf (portal-staf-ubt-x9k4m2.html, admin.html, sarpras.html)"]
        JS["ES Modules (app.js, lacak.js, inventaris.js, login.js, admin.js, sarpras.js, utils.js)"]
    end

    subgraph Backend["Web Server & PHP REST API"]
        MW["middleware.php (Env, JSON Header, Session RBAC, Upload Validator)"]
        Auth["auth.php (Login / Logout / Cek Sesi)"]
        Lap["laporan.php (CRUD Laporan, Tiket, Assign, Reject, Update Status, Rekap)"]
        Pet["petugas.php (Daftar Petugas Sarpras)"]
        Alat["alats.php (Katalog & Tambah Alat)"]
        Cfg["config.php (Site Key reCAPTCHA)"]
    end

    subgraph Storage["Data & Penyimpanan"]
        DB[("MySQL / MariaDB: sigap_ubt")]
        Uploads["Direktori uploads/ (Foto Bukti Awal & Selesai)"]
    end

    Ext["Google reCAPTCHA v2 API"]

    Publik --> JS
    Staf --> JS
    JS -- "Fetch API (JSON / FormData)" --> MW
    MW --> Auth
    MW --> Lap
    MW --> Pet
    MW --> Alat
    MW --> Cfg

    Auth --> DB
    Lap --> DB
    Lap --> Uploads
    Lap -- "siteverify" --> Ext
    Pet --> DB
    Alat --> DB
```

---

## 2. Catatan Keputusan Desain (*Design Decisions*)

1. **Arsitektur Multi-Halaman Statis + REST API PHP Native (PDO):**
   * *Keputusan:* Memisahkan antarmuka HTML5/CSS/JS ES Modules dengan backend REST API PHP Native (`api/*.php`) dan PDO prepared statements.
   * *Alasan:* Melanjutkan sekaligus merapikan arsitektur kerangka awal agar ringan dijalankan di Laragon/PHP built-in server tanpa ketergantungan framework berat, serta aman dari *SQL Injection*.
2. **Pelapor Tanpa Login dengan Sistem Kode Tiket (`SGP-YYYYMMDD-XXX`) & reCAPTCHA v2:**
   * *Keputusan:* Pelapor (Mahasiswa/Dosen) tidak diwajibkan membuat akun, cukup melengkapi identitas (NPM/NIP, HP, Email, Fakultas/Prodi) dan menyelesaikan Google reCAPTCHA v2.
   * *Alasan:* Menurunkan hambatan pelaporan saat terjadi kerusakan mendesak di kelas/lab, sambil mencegah spam melalui reCAPTCHA v2 dan memudahkan pelacakan via Kode Tiket atau NPM/NIP.
3. **Pemisahan Portal Login Staf (`portal-staf-ubt-x9k4m2.html`) dengan PHP Session RBAC:**
   * *Keputusan:* Menyembunyikan tautan login staf dari navigasi publik dan memusatkan login Admin & Petugas Sarpras dalam satu portal ber-URL khusus.
   * *Alasan:* Menjaga antarmuka publik tetap fokus untuk pelapor dan mengurangi risiko tebakan halaman login internal oleh pihak tidak berwenang.
4. **Penyesuaian Antarmuka Mobile-First (Floating Pill & Kartu Ringkas):**
   * *Keputusan:* Mengubah navigasi mobile menjadi *floating bottom pill* berikon tooltip, dan mengubah tabel laporan di mobile menjadi kartu ringkas dengan tombol `Selengkapnya ▾` serta garis warna indikator status.
   * *Alasan:* Tabel multi-kolom sulit dibaca di layar smartphone; kartu ringkas membuat daftar laporan tetap mudah dipindai dan ditindaklanjuti di lapangan.
