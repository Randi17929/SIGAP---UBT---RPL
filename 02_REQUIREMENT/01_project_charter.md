# Lampiran A — Project Charter

| Elemen | Isi |
| :--- | :--- |
| **Judul Proyek** | Sistem Pelaporan Kerusakan Fasilitas Kampus (**SIGAP UBT** — *Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus*) |
| **Masalah Utama** | Kerusakan fasilitas ruang kuliah, laboratorium, dan utilitas gedung di Universitas Borneo Tarakan masih sering dilaporkan secara informal (pesan pribadi/lisan) sehingga sulit dipantau status penanganannya, tidak memiliki bukti penyelesaian terpusat, dan menyulitkan rekapitulasi. |
| **Pemangku Kepentingan Utama** | 1. Mahasiswa / Dosen (Pelapor — `ST-01`)<br>2. Petugas Sarana-Prasarana / Teknisi (`ST-02`)<br>3. Administrator Sarpras (`ST-03`) |
| **Tujuan** | Membangun aplikasi web terpusat agar sivitas akademika dapat melaporkan kerusakan fasilitas secara mudah tanpa login menggunakan Kode Tiket, Admin dapat memverifikasi dan menugaskan Petugas Sarpras, Petugas dapat memperbarui status beserta foto bukti selesai, serta tersedia rekapitulasi laporan. |
| **Ruang Lingkup yang Termasuk (In-Scope)** | - Formulir pelaporan kerusakan publik (tanpa login) dengan validasi identitas (NPM/NIP, HP, Email, Fakultas & Prodi dinamis), template keluhan + opsi *Lainnya*, unggah foto (maks 2 MB), dan verifikasi Google reCAPTCHA v2.<br>- Pelacakan status laporan (`Diajukan` $\rightarrow$ `Ditugaskan` $\rightarrow$ `Diproses` $\rightarrow$ `Selesai` / `Ditolak`) via Kode Tiket (`SGP-YYYYMMDD-XXX`) atau NPM/NIP.<br>- Portal login internal khusus Administrator dan Petugas Sarpras.<br>- Penetapan prioritas, penugasan petugas, penolakan laporan, pembaruan status + wajib foto bukti selesai, serta rekapitulasi laporan & katalog fasilitas. |
| **Ruang Lingkup yang Tidak Termasuk (Out-of-Scope)** | - Integrasi sistem keuangan/pengadaan suku cadang (RAB/pembelian).<br>- Notifikasi otomatis melalui gateway WhatsApp berbayar atau aplikasi mobile native (Android/iOS).<br>- Single Sign-On (SSO) SIAKAD UBT. |
| **Kriteria Keberhasilan** | - Seluruh 6 Functional Requirement (`FR-01` s.d. `FR-06`) dan 4 Non-Functional Requirement (`NFR-01` s.d. `NFR-04`) terpenuhi.<br>- Aturan bisnis (status `Selesai` wajib disertai foto bukti) dan penanganan error (format/ukuran file & akses tidak sah) berjalan.<br>- Minimal 8 Test Case terdokumentasi dan aplikasi siap didemonstrasikan. |
| **Risiko Utama** | 1. Laporan spam atau duplikat dari formulir publik tanpa login.<br>2. Kegagalan unggah foto berformat tidak valid atau ukuran berlebih.<br>3. Ketidaksinkronan status penanganan jika petugas lupa mengunggah bukti selesai. |
| **NPM** | `2440304003` (Muhammad Randi Febrian) |
| **Dua Digit Terakhir NPM** | `03` |
| **Nomor Proyek Hasil Pemetaan** | Proyek **3** — Tema 1 (Kampus dan Laboratorium) |
