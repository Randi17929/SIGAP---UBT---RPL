# Lampiran C — Tabel Kebutuhan Perangkat Lunak (FR & NFR)

## 1. Kebutuhan Fungsional (*Functional Requirement*)

| ID | Jenis | Kebutuhan | Sumber / Pemangku Kepentingan | Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Fungsional | Sistem menyediakan autentikasi berbasis sesi dan pembatasan hak akses untuk Administrator dan Petugas Sarpras melalui portal login terpisah (`portal-staf-ubt-x9k4m2.html`), sementara Pelapor dapat mengakses formulir pelaporan dan pelacakan secara publik tanpa login. | ST-01, ST-02, ST-03 | Login dengan kredensial valid mengarahkan ke dashboard sesuai role (`admin.html` / `sarpras.html`); kredensial salah ditolak (`HTTP 401`); akses API staf tanpa sesi ditolak (`HTTP 401`). |
| **FR-02** | Fungsional | Pelapor dapat membuat laporan kerusakan fasilitas dengan mengisi identitas lengkap (Nama, NPM/NIP, No HP, Email, Fakultas & Prodi dinamis), memilih template keluhan atau mengisi opsi *Lainnya*, lokasi, urgensi, tanggal, mengunggah foto bukti awal, serta menyelesaikan verifikasi reCAPTCHA v2. | ST-01 | Data tersimpan ke tabel `laporan_kerusakan` dan `status_logs` dengan status awal `Diajukan`, serta sistem mengembalikan Kode Tiket unik (`SGP-YYYYMMDD-XXX`). |
| **FR-03** | Fungsional | Administrator dapat memverifikasi laporan masuk, menentukan tingkat prioritas (`rendah`/`sedang`/`tinggi`), meneruskan/menugaskan laporan ke Petugas Sarpras tertentu (`Ditugaskan`), atau menolak laporan disertai alasan (`Ditolak`). | ST-03 | Status laporan berubah di database, `petugas_id` dan `prioritas` tersimpan, serta riwayat tercatat di `status_logs`. |
| **FR-04** | Fungsional | Pelapor dan staf dapat melacak status terkini serta riwayat perubahan status laporan (`Diajukan` $\rightarrow$ `Ditugaskan` $\rightarrow$ `Diproses` $\rightarrow$ `Selesai` / `Ditolak`) melalui halaman `lacak.html` menggunakan Kode Tiket atau NPM/NIP. | ST-01, ST-03 | Pencarian dengan Kode Tiket atau NPM/NIP menampilkan status terbaru, petugas yang menangani, foto bukti, dan timeline `status_logs`. |
| **FR-05** | Fungsional | Petugas Sarpras dapat melihat daftar tugas yang ditugaskan kepadanya, memperbarui status penanganan (`Diproses` / `Selesai`), mencatat tindakan teknis, dan mengunggah foto bukti selesai. | ST-02 | Status laporan tidak dapat diubah menjadi `Selesai` apabila foto bukti selesai belum diunggah (aturan bisnis wajib). |
| **FR-06** | Fungsional | Administrator dapat melihat halaman Rekapitulasi Laporan dengan filter berdasarkan periode tanggal, kategori fasilitas, dan status, serta mencetak/menyimpan rekap sebagai PDF, dan menambah data inventaris fasilitas. | ST-03 | Tabel rekap dan ringkasan statistik tampil sesuai kombinasi filter periode, kategori, dan status yang dipilih. |

---

## 2. Kebutuhan Nonfungsional (*Non-Functional Requirement*)

| ID | Jenis | Kebutuhan | Sumber / Pemangku Kepentingan | Kriteria Penerimaan |
| :--- | :--- | :--- | :--- | :--- |
| **NFR-01** | Nonfungsional | Kontrol akses berbasis role (*Role-Based Access Control*): endpoint dan halaman internal Admin serta Petugas Sarpras hanya dapat diakses oleh role yang berwenang. | ST-02, ST-03 | Request tanpa login mengembalikan `HTTP 401`, akses silang role mengembalikan `HTTP 403` dan halaman otomatis redirect ke dashboard masing-masing atau halaman login. |
| **NFR-02** | Nonfungsional | Waktu muat halaman daftar laporan dan rekapitulasi $\le 3$ detik pada lingkungan server lokal dengan data uji standar. | ST-02, ST-03 | Pengujian menggunakan DevTools Network/Performance menunjukkan waktu respons `api/laporan.php` dan render tabel/kartu $\le 3$ detik. |
| **NFR-03** | Nonfungsional | Validasi unggah file foto bukti kerusakan dan bukti selesai hanya menerima format `.jpg`, `.jpeg`, `.png`, atau `.webp` dengan ukuran maksimal 2 MB di client maupun server. | ST-01, ST-02 | Unggahan file non-gambar (mis. `.pdf`/`.exe`) atau ukuran $> 2$ MB ditolak dengan pesan error informatif tanpa *crash*. |
| **NFR-04** | Nonfungsional | Antarmuka responsif dan aksesibel (HTML5 semantik, label form, mode terang/gelap) untuk tampilan desktop maupun perangkat mobile. | ST-01, ST-02, ST-03 | Seluruh halaman (`index.html`, `lacak.html`, `inventaris.html`, `admin.html`, `sarpras.html`) tampil rapi tanpa overflow horizontal pada lebar layar 360px (mobile) dan 1280px (desktop). |
