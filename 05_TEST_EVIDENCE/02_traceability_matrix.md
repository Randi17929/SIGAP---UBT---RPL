# Lampiran D — Matriks Keterlacakan (*Traceability Matrix*)

Matriks ini menghubungkan setiap kebutuhan (`FR`/`NFR`) ke modul desain & implementasi, kasus uji (`TC`), dan bukti pengujian (`EV`).

| Kebutuhan | Desain / Modul Terkait | Kasus Uji | Bukti | Status |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | `UC-01` / `portal-staf-ubt-x9k4m2.html`, `js/login.js`, `api/auth.php`, `api/middleware.php` | TC-01, TC-02 | EV-01, EV-02 | PASS |
| **FR-02** | `UC-02` / `index.html`, `js/app.js`, `api/laporan.php`, `api/config.php` | TC-03, TC-04 | EV-03, EV-04 | PASS |
| **FR-03** | `UC-05`, `UC-06` / `admin.html`, `js/admin.js`, `api/laporan.php`, `api/petugas.php` | TC-05 | EV-05 | PASS |
| **FR-04** | `UC-03` / `lacak.html`, `js/lacak.js`, `api/laporan.php`, tabel `status_logs` | TC-08 | EV-08 | PASS |
| **FR-05** | `UC-07` / `sarpras.html`, `js/sarpras.js`, `api/laporan.php` | TC-06, TC-07 | EV-06, EV-07 | PASS |
| **FR-06** | `UC-08`, `UC-09` / `admin.html`, `js/admin.js`, `api/laporan.php`, `api/alats.php` | TC-09 | EV-09 | PASS |
| **NFR-01** | `ARCH-01` / `wajibLogin()` di `api/middleware.php` & guard sesi di `admin.js`, `sarpras.js` | TC-02 | EV-02 | PASS |
| **NFR-02** | `ARCH-01` / Indeks SQL (`idx_laporan_status`, `idx_laporan_kategori`, `idx_laporan_tanggal`) & `api/laporan.php` | TC-09 | EV-09 | PASS |
| **NFR-03** | `ARCH-01` / `simpanUnggahanFoto()` di `api/middleware.php` & validasi file di `app.js`, `sarpras.js` | TC-04 | EV-04 | PASS |
| **NFR-04** | `ARCH-01` / `styles.css` (Floating pill, kartu ringkas mobile, tema gelap/terang) | TC-10 | EV-10 | PASS |
