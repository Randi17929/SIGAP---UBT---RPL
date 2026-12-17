# Data Model / Entity-Relationship Diagram (ERD)

Struktur tabel di bawah ini sinkron dengan skema database pada `04_PRODUK_SOURCE/sigap-ubt/database/schema.sql` (`sigap_ubt`).

```mermaid
erDiagram
    USERS {
        bigint id PK
        varchar nama
        varchar identitas_nomor
        varchar email UK
        varchar password_hash
        enum role "pelapor, sarpras, admin"
        varchar bidang_keahlian
        timestamp created_at
    }

    ALAT {
        bigint id PK
        varchar nama
        varchar kategori
        int jumlah
        enum kondisi "Baik, Perlu Cek, Rusak"
        varchar lokasi
        timestamp created_at
        timestamp updated_at
    }

    LAPORAN_KERUSAKAN {
        bigint id PK
        varchar kode_tiket UK
        bigint user_id FK "nullable (pelapor publik)"
        varchar nama_pelapor
        varchar identitas_nomor
        varchar no_hp
        varchar email_pelapor
        varchar fakultas
        varchar prodi
        bigint alat_id FK "nullable"
        bigint petugas_id FK "nullable (users.id)"
        varchar kategori
        varchar jenis_keluhan
        varchar lokasi
        int jumlah_unit
        enum tingkat_urgensi "rendah, sedang, tinggi"
        enum prioritas "rendah, sedang, tinggi"
        text deskripsi
        date tanggal_ditemukan
        varchar foto_bukti_awal
        varchar foto_bukti_selesai
        enum status "Diajukan, Ditugaskan, Diproses, Selesai, Ditolak"
        text catatan_penanganan
        text alasan_penolakan
        timestamp created_at
        timestamp updated_at
    }

    STATUS_LOGS {
        bigint id PK
        bigint laporan_id FK
        varchar status_lama
        varchar status_baru
        bigint diubah_oleh FK "nullable (users.id)"
        text catatan
        timestamp created_at
    }

    USERS ||--o{ LAPORAN_KERUSAKAN : "ditugaskan sebagai petugas_id"
    USERS ||--o{ LAPORAN_KERUSAKAN : "opsional user_id"
    ALAT ||--o{ LAPORAN_KERUSAKAN : "terkait alat_id"
    LAPORAN_KERUSAKAN ||--|{ STATUS_LOGS : "memiliki riwayat status"
    USERS ||--o{ STATUS_LOGS : "mengubah status (diubah_oleh)"
```
