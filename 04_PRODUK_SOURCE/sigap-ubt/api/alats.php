<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();

$method = pastikanMethodDiizinkan(['GET', 'POST']);

try {
    require_once dirname(__DIR__) . '/config/database.php';
    $pdo = db();
} catch (Throwable) {
    kirimJson(500, ['error' => 'Koneksi database gagal. Pastikan MySQL aktif dan database sigap_ubt sudah diimpor.']);
}

if ($method === 'GET') {
    $kategori = trim((string)($_GET['kategori'] ?? ''));

    if ($kategori !== '') {
        $stmt = $pdo->prepare('SELECT * FROM alat WHERE LOWER(kategori) = LOWER(:kategori) ORDER BY id DESC');
        $stmt->execute(['kategori' => $kategori]);
    } else {
        $stmt = $pdo->query('SELECT * FROM alat ORDER BY id DESC');
    }

    kirimJson(200, ['data' => $stmt->fetchAll()]);
}

wajibLogin(['admin']);
$payload = bacaBodyJson();

$nama = trim((string)($payload['nama'] ?? ''));
$kategori = strtolower(trim((string)($payload['kategori'] ?? '')));
$jumlah = filter_var($payload['jumlah'] ?? null, FILTER_VALIDATE_INT);
$kondisi = trim((string)($payload['kondisi'] ?? 'Baik'));
$lokasi = trim((string)($payload['lokasi'] ?? ''));

$panjangNama = function_exists('mb_strlen') ? mb_strlen($nama, 'UTF-8') : strlen($nama);
$kondisiValid = ['Baik', 'Perlu Cek', 'Rusak'];

if ($nama === '' || $panjangNama > 120) {
    kirimJson(422, ['error' => 'Nama fasilitas wajib diisi (maksimal 120 karakter).']);
}
if ($kategori === '') {
    kirimJson(422, ['error' => 'Kategori fasilitas wajib diisi.']);
}
if ($jumlah === false || $jumlah === null || $jumlah < 0) {
    kirimJson(422, ['error' => 'Jumlah unit harus berupa bilangan bulat minimal 0.']);
}
if (!in_array($kondisi, $kondisiValid, true)) {
    kirimJson(422, ['error' => 'Kondisi fasilitas harus Baik, Perlu Cek, atau Rusak.']);
}
if ($lokasi === '') {
    kirimJson(422, ['error' => 'Lokasi gedung / laboratorium wajib diisi.']);
}

$ins = $pdo->prepare(
    'INSERT INTO alat (nama, kategori, jumlah, kondisi, lokasi)
     VALUES (:nama, :kategori, :jumlah, :kondisi, :lokasi)'
);
$ins->execute([
    'nama' => $nama,
    'kategori' => $kategori,
    'jumlah' => $jumlah,
    'kondisi' => $kondisi,
    'lokasi' => $lokasi,
]);

$newId = (int)$pdo->lastInsertId();

kirimJson(201, [
    'message' => 'Data fasilitas berhasil ditambahkan ke inventaris.',
    'data' => [
        'id' => $newId,
        'nama' => $nama,
        'kategori' => $kategori,
        'jumlah' => $jumlah,
        'kondisi' => $kondisi,
        'lokasi' => $lokasi,
    ],
]);
