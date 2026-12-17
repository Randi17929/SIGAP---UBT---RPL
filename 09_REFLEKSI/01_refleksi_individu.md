# Lampiran I — Refleksi Individu

**Nama:** Muhammad Randi Febrian  
**NPM:** `2440304003`  
**Proyek:** SIGAP UBT — Sistem Informasi Gangguan & Perbaikan Fasilitas Kampus (Proyek 3)

1. **Kontribusi Pribadi**  
   Kontribusi saya pada proyek ini adalah merancang dan membangun seluruh sistem **SIGAP UBT** mulai dari analisis kebutuhan, perancangan ulang skema basis data MySQL (`sigap_ubt`), pengembangan REST API PHP berbasis PDO (`auth.php`, `laporan.php`, `petugas.php`, `alats.php`, `config.php`), hingga penyusunan antarmuka responsif untuk Pelapor, Petugas Sarpras, dan Administrator, disertai penyusunan dokumen rekayasa, pengujian, dan manajemen risiko.

2. **Bagian Tersulit dan Penyebabnya**  
   Bagian tersulit yang saya hadapi adalah mengintegrasikan alur *pop-up* Google reCAPTCHA v2 dan fitur kamera langsung (`getUserMedia`) agar berjalan mulus di desktop maupun perangkat mobile, karena elemen `<dialog>` bawaan browser menempati lapisan paling atas (*top layer*) sehingga sempat menutupi kotak tantangan gambar Google reCAPTCHA.

3. **Keputusan Teknis Paling Penting**  
   Keputusan teknis paling penting yang saya ambil adalah memisahkan alur pelapor publik (tanpa perlu login dengan sistem Kode Tiket unik `SGP-YYYYMMDD-XXX` dan verifikasi reCAPTCHA v2) dari portal internal Administrator dan Petugas Sarpras (`portal-staf-ubt-x9k4m2.html`) yang dilindungi sesi PHP dan kontrol akses berbasis peran (*Role-Based Access Control*). Keputusan ini memudahkan mahasiswa maupun dosen untuk langsung melapor saat terjadi kerusakan mendesak, namun tetap menjaga keamanan pengelolaan internal dan keabsahan data.

4. **Kesalahan / Perubahan Penting Selama Pengerjaan**  
   Kesalahan atau perubahan penting selama pengerjaan adalah pada rancangan awal yang masih menggunakan data contoh statis (*hardcoded*) dan tampilan tabel multi-kolom di layar ponsel yang terpotong. Saya memperbaikinya dengan menghubungkan seluruh fitur ke database MySQL, menghapus data fiktif, serta menerapkan *Change Request* (`CR-01`) berupa kartu ringkas mobile dengan tombol `Selengkapnya`, indikator garis warna status, pencarian Admin berbasis NPM/NIP, dan tombol kamera langsung.

5. **Hal Utama yang Dipelajari**  
   Hal utama yang saya pelajari adalah pentingnya menjaga keterlacakan dan konsistensi antara dokumen kebutuhan (`FR`/`NFR`), perancangan basis data dan diagram UML, implementasi aturan bisnis di *client* maupun *server*, serta pengujian berbasis skenario positif, negatif, dan *edge case* agar kualitas perangkat lunak dapat dibuktikan secara nyata.

6. **Rencana Perbaikan Jika Proyek Dilanjutkan**  
   Jika proyek dilanjutkan, saya akan memperbaiki dan menambahkan mekanisme notifikasi otomatis melalui email atau WhatsApp setiap kali status tiket berubah oleh Admin maupun Petugas Sarpras, serta menambahkan fitur ekspor rekapitulasi laporan langsung ke format spreadsheet (`.xlsx`).
