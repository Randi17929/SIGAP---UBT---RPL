# Kerangka Slide Presentasi & Skenario Demo — SIGAP UBT

Susunan slide berikut mengikuti **6 urutan wajib** pada Buku Panduan PAS RPL 2026 (Bagian 6.1).

---

## Slide 1: Masalah
* **Judul:** Permasalahan Pelaporan Kerusakan Fasilitas Kampus UBT
* **Pengguna Terdampak:** Mahasiswa/Dosen (`ST-01`), Petugas Sarpras (`ST-02`), Administrator (`ST-03`).
* **Kondisi Sebelum Solusi:** Laporan kerusakan ruang kuliah dan laboratorium masih disampaikan secara informal (pesan pribadi/lisan), sehingga status penanganan sulit dipantau, penugasan teknisi tidak terdokumentasi, dan rekapitulasi laporan sulit disusun.

## Slide 2: Solusi & Ruang Lingkup
* **Solusi:** **SIGAP UBT** (*Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus*).
* **In-Scope:**
  * Pelaporan publik tanpa login (identitas lengkap, Fakultas/Prodi UBT dinamis, template keluhan + *Lainnya*, unggah foto/kamera maks 2 MB, verifikasi reCAPTCHA v2) $\rightarrow$ menghasilkan **Kode Tiket (`SGP-YYYYMMDD-XXX`)**.
  * Pelacakan status publik (`lacak.html`) & katalog fasilitas (`inventaris.html`).
  * Portal login khusus staf (`portal-staf-ubt-x9k4m2.html`) untuk Admin (prioritas, penugasan, tolak, rekapitulasi) dan Petugas Sarpras (update status + wajib foto bukti selesai).
* **Out-of-Scope:** Integrasi RAB keuangan/pengadaan suku cadang, gateway WhatsApp berbayar, SSO SIAKAD.

## Slide 3: Requirement Inti & Keputusan Desain
* **Requirement:** 6 Functional Requirement (`FR-01` s.d. `FR-06`) & 4 Non-Functional Requirement (`NFR-01` s.d. `NFR-04`).
* **Keputusan Desain:**
  1. Pelapor tanpa login + Kode Tiket & reCAPTCHA v2 untuk kemudahan akses sekaligus anti-spam.
  2. REST API PHP Native (PDO) + Session RBAC dengan portal login staf terpisah.
  3. Antarmuka responsif *mobile-first* (*floating pill*, kartu ringkas, kamera `getUserMedia`).
* **Tampilkan:** Diagram Use Case & ERD (`03_UML_ARSITEKTUR/`).

## Slide 4: Demonstrasi (*Happy Path* + Kondisi Gagal)
1. **Happy Path (Pelapor):** Buka `index.html`, pilih Fakultas Teknik $\rightarrow$ S1 Teknik Komputer, pilih keluhan, unggah foto `.jpg`, selesaikan reCAPTCHA $\rightarrow$ catat Kode Tiket.
2. **Kondisi Gagal 1 (`NFR-03`):** Coba unggah file non-gambar / $> 2$ MB $\rightarrow$ sistem menampilkan pesan error informatif tanpa *crash*.
3. **Happy Path (Admin):** Login di `portal-staf-ubt-x9k4m2.html` (`admin.sarpras@borneo.ac.id`), cari laporan via NPM, tetapkan prioritas & tugaskan ke Petugas Sarpras (`andi.sarpras@borneo.ac.id`).
4. **Kondisi Gagal 2 (Aturan Bisnis `FR-05`):** Login sebagai Petugas Sarpras (`andi.sarpras@borneo.ac.id`), coba ubah status langsung ke `Selesai` **tanpa** foto bukti $\rightarrow$ sistem menolak.
5. **Happy Path (Petugas & Lacak):** Unggah foto bukti selesai $\rightarrow$ status `Selesai` $\rightarrow$ cek di `lacak.html` dan buka tab **Rekapitulasi Laporan** di `admin.html`.

## Slide 5: Pengujian & Bukti Penting
* Ringkasan **10 Test Case** (`TC-01` s.d. `TC-10`), **Traceability Matrix**, serta **2 Defect** yang ditemukan dan berhasil diperbaiki (*pop-up reCAPTCHA tertimpa `<dialog>`* dan *celah putih footer*).
* Hasil eksekusi **Change Request `CR-01`** beserta uji regresi.

## Slide 6: Evaluasi & Pengembangan Berikutnya
* **Capaian:** Seluruh 6 FR, 4 NFR, aturan bisnis, dan *edge case* berjalan dengan baik dan siap didemonstrasikan.
* **Keterbatasan:** Notifikasi masih berupa pengecekan Kode Tiket mandiri di web (belum mengirim email/WhatsApp otomatis dari server).
* **Pengembangan Berikutnya:** Integrasi notifikasi email/WhatsApp otomatis saat status berubah dan ekspor rekap ke format Excel (`.xlsx`).
