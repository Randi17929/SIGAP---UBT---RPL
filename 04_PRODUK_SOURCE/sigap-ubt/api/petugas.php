<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();

pastikanMethodDiizinkan(['GET']);
wajibLogin(['admin']);

try {
    require_once dirname(__DIR__) . '/config/database.php';
    $pdo = db();

    $sql = "SELECT
                u.id,
                u.nama,
                u.identitas_nomor,
                u.email,
                u.bidang_keahlian,
                COUNT(CASE WHEN l.status IN ('Ditugaskan', 'Diproses') THEN 1 END) AS tugas_aktif
            FROM users u
            LEFT JOIN laporan_kerusakan l ON l.petugas_id = u.id
            WHERE u.role = 'sarpras'
            GROUP BY u.id, u.nama, u.identitas_nomor, u.email, u.bidang_keahlian
            ORDER BY u.nama ASC";

    $stmt = $pdo->query($sql);
    kirimJson(200, ['data' => $stmt->fetchAll()]);
} catch (Throwable) {
    kirimJson(500, ['error' => 'Gagal memuat daftar Petugas Sarpras dari database.']);
}
