CREATE DATABASE IF NOT EXISTS sigap_ubt CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sigap_ubt;

CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    identitas_nomor VARCHAR(30) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('pelapor', 'sarpras', 'admin') NOT NULL DEFAULT 'pelapor',
    bidang_keahlian VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE alat (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(120) NOT NULL,
    kategori VARCHAR(80) NOT NULL,
    jumlah INT UNSIGNED NOT NULL DEFAULT 0,
    kondisi ENUM('Baik', 'Perlu Cek', 'Rusak') NOT NULL DEFAULT 'Baik',
    lokasi VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_alat_kategori (kategori)
);

CREATE TABLE laporan_kerusakan (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kode_tiket VARCHAR(30) NOT NULL UNIQUE,
    user_id BIGINT UNSIGNED NULL,
    nama_pelapor VARCHAR(100) NOT NULL,
    identitas_nomor VARCHAR(30) NOT NULL,
    no_hp VARCHAR(25) NOT NULL,
    email_pelapor VARCHAR(190) NOT NULL,
    fakultas VARCHAR(100) NOT NULL,
    prodi VARCHAR(100) NOT NULL,
    alat_id BIGINT UNSIGNED NULL,
    petugas_id BIGINT UNSIGNED NULL,
    kategori VARCHAR(80) NOT NULL,
    jenis_keluhan VARCHAR(150) NOT NULL,
    lokasi VARCHAR(150) NOT NULL,
    jumlah_unit INT UNSIGNED NOT NULL DEFAULT 1,
    tingkat_urgensi ENUM('rendah', 'sedang', 'tinggi') NOT NULL,
    prioritas ENUM('rendah', 'sedang', 'tinggi') NULL DEFAULT NULL,
    deskripsi TEXT NOT NULL,
    tanggal_ditemukan DATE NOT NULL,
    foto_bukti_awal VARCHAR(255) NULL,
    foto_bukti_selesai VARCHAR(255) NULL,
    status ENUM('Diajukan', 'Ditugaskan', 'Diproses', 'Selesai', 'Ditolak') NOT NULL DEFAULT 'Diajukan',
    catatan_penanganan TEXT NULL,
    alasan_penolakan TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_laporan_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_laporan_alat FOREIGN KEY (alat_id) REFERENCES alat(id) ON DELETE SET NULL,
    CONSTRAINT fk_laporan_petugas FOREIGN KEY (petugas_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_laporan_status (status),
    INDEX idx_laporan_kategori (kategori),
    INDEX idx_laporan_tanggal (tanggal_ditemukan)
);

CREATE TABLE status_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    laporan_id BIGINT UNSIGNED NOT NULL,
    status_lama VARCHAR(30) NULL,
    status_baru VARCHAR(30) NOT NULL,
    diubah_oleh BIGINT UNSIGNED NULL,
    catatan TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_log_laporan FOREIGN KEY (laporan_id) REFERENCES laporan_kerusakan(id) ON DELETE CASCADE,
    CONSTRAINT fk_log_user FOREIGN KEY (diubah_oleh) REFERENCES users(id) ON DELETE SET NULL
);

-- Akun Staf & Admin Demo (password: password123)
INSERT INTO users (id, nama, identitas_nomor, email, password_hash, role, bidang_keahlian) VALUES
(1, 'Andi Wijaya', '198804122015041001', 'andi.sarpras@borneo.ac.id', '$2y$12$Q/JQN2m7d3EdFUrBdxrbPeLRfcK07vpHj0w.WAM.lN8DT6x/KYQ2.', 'sarpras', 'Kelistrikan & Elektronik'),
(2, 'Budi Hartono', '199007152018031002', 'budi.jaringan@borneo.ac.id', '$2y$12$Q/JQN2m7d3EdFUrBdxrbPeLRfcK07vpHj0w.WAM.lN8DT6x/KYQ2.', 'sarpras', 'Jaringan & Komputer'),
(3, 'Admin Sarpras UBT', '198501012010121002', 'admin.sarpras@borneo.ac.id', '$2y$12$Q/JQN2m7d3EdFUrBdxrbPeLRfcK07vpHj0w.WAM.lN8DT6x/KYQ2.', 'admin', 'Manajemen Sarpras');

INSERT INTO alat (id, nama, kategori, jumlah, kondisi, lokasi) VALUES
(1, 'AC Split Daikin 2 PK', 'elektronik', 6, 'Baik', 'Gedung Kuliah Bersama'),
(2, 'Router Wi-Fi MikroTik', 'jaringan', 5, 'Baik', 'Gedung UPT TIK'),
(3, 'Proyektor LCD Epson', 'elektronik', 4, 'Perlu Cek', 'Gedung SBSN'),
(4, 'Panel Listrik Lab', 'kelistrikan', 2, 'Perlu Cek', 'Gedung Fakultas Teknik'),
(5, 'Wastafel Keramik', 'sanitasi', 8, 'Baik', 'Gedung Dekanat FT');

INSERT INTO laporan_kerusakan (id, kode_tiket, user_id, nama_pelapor, identitas_nomor, no_hp, email_pelapor, fakultas, prodi, alat_id, petugas_id, kategori, jenis_keluhan, lokasi, jumlah_unit, tingkat_urgensi, prioritas, deskripsi, tanggal_ditemukan, status, catatan_penanganan) VALUES
(1, 'SGP-20261210-001', NULL, 'Muhammad Randi Febrian', '2440304003', '081234567890', 'randi.2440304003@borneo.ac.id', 'Fakultas Teknik', 'S1 Teknik Komputer', 3, 1, 'elektronik', 'Proyektor tidak tampil / buram', 'Gedung SBSN, Ruang Kuliah 201', 1, 'sedang', 'sedang', 'Proyektor LCD berkedip dan warna tampilan redup saat perkuliahan berlangsung.', '2026-12-10', 'Diproses', 'Sedang pengecekan kabel HDMI dan lampu proyektor.'),
(2, 'SGP-20261212-002', NULL, 'Siti Aminah', '2440304015', '082198765432', 'siti.2440304015@borneo.ac.id', 'Fakultas Teknik', 'S1 Teknik Elektro', 4, NULL, 'kelistrikan', 'Lainnya: Stopkontak mengeluarkan percikan listrik', 'Gedung Fakultas Teknik, Lab Komputer 1', 1, 'tinggi', NULL, 'Stopkontak di baris meja praktikum mengeluarkan percikan kecil saat dinyalakan.', '2026-12-12', 'Diajukan', NULL),
(3, 'SGP-20261208-003', NULL, 'Ahmad Fauzi', '2440302015', '085211223344', 'fauzi.2440302015@borneo.ac.id', 'Fakultas Ekonomi dan Bisnis', 'S1 Manajemen', 2, 2, 'jaringan', 'Jaringan Wi-Fi / LAN terputus', 'Gedung UPT TIK, Lantai 2', 1, 'sedang', 'tinggi', 'Akses Wi-Fi ruang baca terputus-putus sejak pagi.', '2026-12-08', 'Selesai', 'Router telah di-reset dan konfigurasi ulang.');

INSERT INTO status_logs (laporan_id, status_lama, status_baru, diubah_oleh, catatan) VALUES
(1, NULL, 'Diajukan', NULL, 'Laporan kerusakan dibuat oleh pelapor (SGP-20261210-001).'),
(1, 'Diajukan', 'Ditugaskan', 3, 'Diteruskan ke Petugas Sarpras (Andi Wijaya) dengan prioritas sedang.'),
(1, 'Ditugaskan', 'Diproses', 1, 'Petugas mulai melakukan pemeriksaan di lokasi.'),
(2, NULL, 'Diajukan', NULL, 'Laporan kerusakan dibuat oleh pelapor (SGP-20261212-002).'),
(3, NULL, 'Diajukan', NULL, 'Laporan kerusakan dibuat oleh pelapor (SGP-20261208-003).'),
(3, 'Diajukan', 'Ditugaskan', 3, 'Diteruskan ke Petugas Sarpras (Budi Hartono) dengan prioritas tinggi.'),
(3, 'Ditugaskan', 'Diproses', 2, 'Pengecekan perangkat router.'),
(3, 'Diproses', 'Selesai', 2, 'Perbaikan selesai dilakukan.');
