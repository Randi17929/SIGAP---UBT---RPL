<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();

$method = pastikanMethodDiizinkan(['GET', 'POST']);

$kategoriValid = ['kelistrikan', 'elektronik', 'furnitur', 'sanitasi', 'jaringan'];
$urgensiValid = ['rendah', 'sedang', 'tinggi'];
$statusValid = ['Diajukan', 'Ditugaskan', 'Diproses', 'Selesai', 'Ditolak'];

function muatLogStatus(PDO $pdo, int $laporanId): array
{
    $stmt = $pdo->prepare(
        'SELECT
            sl.id,
            sl.status_lama,
            sl.status_baru,
            sl.catatan,
            sl.created_at,
            COALESCE(u.nama, "Pelapor (Publik)") AS diubah_oleh_nama,
            COALESCE(u.role, "pelapor") AS diubah_oleh_role
         FROM status_logs sl
         LEFT JOIN users u ON u.id = sl.diubah_oleh
         WHERE sl.laporan_id = :laporan_id
         ORDER BY sl.created_at ASC, sl.id ASC'
    );
    $stmt->execute(['laporan_id' => $laporanId]);
    return $stmt->fetchAll();
}

function buatKodeTiketUnik(PDO $pdo): string
{
    $tanggal = date('Ymd');
    $prefix = "SGP-{$tanggal}-";

    $stmt = $pdo->prepare('SELECT COUNT(*) FROM laporan_kerusakan WHERE kode_tiket LIKE :prefix');
    $stmt->execute(['prefix' => $prefix . '%']);
    $urutan = ((int)$stmt->fetchColumn()) + 1;

    for ($i = 0; $i < 20; $i++) {
        $kandidat = sprintf('%s%03d', $prefix, $urutan + $i);
        $cek = $pdo->prepare('SELECT id FROM laporan_kerusakan WHERE kode_tiket = :kode LIMIT 1');
        $cek->execute(['kode' => $kandidat]);
        if ($cek->fetch() === false) {
            return $kandidat;
        }
    }

    return sprintf('%s%s', $prefix, strtoupper(bin2hex(random_bytes(2))));
}

try {
    require_once dirname(__DIR__) . '/config/database.php';
    $pdo = db();
} catch (Throwable) {
    kirimJson(500, ['error' => 'Koneksi database gagal. Pastikan MySQL aktif dan database sigap_ubt sudah diimpor.']);
}

if ($method === 'GET') {
    $kodeTiket = strtoupper(trim((string)($_GET['kode_tiket'] ?? '')));
    $identitasCari = trim((string)($_GET['identitas_nomor'] ?? ''));

    // 1. Endpoint Publik: Lacak berdasarkan Kode Tiket
    if ($kodeTiket !== '') {
        $stmt = $pdo->prepare(
            'SELECT
                l.id,
                l.kode_tiket,
                l.nama_pelapor,
                l.identitas_nomor,
                l.fakultas,
                l.prodi,
                l.kategori,
                l.jenis_keluhan,
                l.lokasi,
                l.jumlah_unit,
                l.tingkat_urgensi,
                l.prioritas,
                l.deskripsi,
                l.tanggal_ditemukan,
                l.foto_bukti_awal,
                l.foto_bukti_selesai,
                l.status,
                l.catatan_penanganan,
                l.alasan_penolakan,
                l.created_at,
                l.updated_at,
                p.nama AS nama_petugas,
                p.bidang_keahlian AS bidang_petugas
             FROM laporan_kerusakan l
             LEFT JOIN users p ON p.id = l.petugas_id
             WHERE UPPER(l.kode_tiket) = :kode_tiket
             LIMIT 1'
        );
        $stmt->execute(['kode_tiket' => $kodeTiket]);
        $laporan = $stmt->fetch();

        if (!is_array($laporan)) {
            kirimJson(404, ['error' => "Laporan dengan kode tiket {$kodeTiket} tidak ditemukan."]);
        }

        $laporan['status_logs'] = muatLogStatus($pdo, (int)$laporan['id']);
        kirimJson(200, ['data' => $laporan]);
    }

    // 2. Endpoint Publik: Cari daftar tiket berdasarkan NPM / NIP pelapor
    if ($identitasCari !== '') {
        $stmt = $pdo->prepare(
            'SELECT
                l.kode_tiket,
                l.nama_pelapor,
                l.identitas_nomor,
                l.kategori,
                l.jenis_keluhan,
                l.lokasi,
                l.tingkat_urgensi,
                l.prioritas,
                l.tanggal_ditemukan,
                l.status,
                l.created_at,
                p.nama AS nama_petugas
             FROM laporan_kerusakan l
             LEFT JOIN users p ON p.id = l.petugas_id
             WHERE l.identitas_nomor = :identitas
             ORDER BY l.created_at DESC, l.id DESC'
        );
        $stmt->execute(['identitas' => $identitasCari]);
        $daftar = $stmt->fetchAll();

        kirimJson(200, ['data' => $daftar]);
    }

    // 3. Endpoint Staf (Admin / Petugas Sarpras): Detail atau Daftar & Rekap Laporan
    $user = wajibLogin(['admin', 'sarpras']);
    $detailId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);

    if ($detailId !== false && $detailId !== null && $detailId > 0) {
        $stmt = $pdo->prepare(
            'SELECT
                l.*,
                p.nama AS nama_petugas,
                p.bidang_keahlian AS bidang_petugas
             FROM laporan_kerusakan l
             LEFT JOIN users p ON p.id = l.petugas_id
             WHERE l.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $detailId]);
        $laporan = $stmt->fetch();

        if (!is_array($laporan)) {
            kirimJson(404, ['error' => 'Data laporan tidak ditemukan.']);
        }

        if ($user['role'] === 'sarpras' && (int)($laporan['petugas_id'] ?? 0) !== (int)$user['id']) {
            kirimJson(403, ['error' => 'Akses ditolak. Laporan ini tidak ditugaskan kepada Anda.']);
        }

        $laporan['status_logs'] = muatLogStatus($pdo, (int)$laporan['id']);
        kirimJson(200, ['data' => $laporan]);
    }

    $conditions = [];
    $params = [];

    if ($user['role'] === 'sarpras') {
        $conditions[] = 'l.petugas_id = :petugas_login';
        $params['petugas_login'] = (int)$user['id'];
    }

    $filterStatus = trim((string)($_GET['status'] ?? ''));
    if ($filterStatus !== '' && in_array($filterStatus, $statusValid, true)) {
        $conditions[] = 'l.status = :status';
        $params['status'] = $filterStatus;
    }

    $filterKategori = strtolower(trim((string)($_GET['kategori'] ?? '')));
    if ($filterKategori !== '' && in_array($filterKategori, $kategoriValid, true)) {
        $conditions[] = 'LOWER(l.kategori) = :kategori';
        $params['kategori'] = $filterKategori;
    }

    $filterPrioritas = strtolower(trim((string)($_GET['prioritas'] ?? '')));
    if ($filterPrioritas !== '' && in_array($filterPrioritas, $urgensiValid, true)) {
        $conditions[] = 'l.prioritas = :prioritas';
        $params['prioritas'] = $filterPrioritas;
    }

    $tanggalMulai = trim((string)($_GET['tanggal_mulai'] ?? ''));
    if ($tanggalMulai !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggalMulai)) {
        $conditions[] = 'l.tanggal_ditemukan >= :tanggal_mulai';
        $params['tanggal_mulai'] = $tanggalMulai;
    }

    $tanggalAkhir = trim((string)($_GET['tanggal_akhir'] ?? ''));
    if ($tanggalAkhir !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggalAkhir)) {
        $conditions[] = 'l.tanggal_ditemukan <= :tanggal_akhir';
        $params['tanggal_akhir'] = $tanggalAkhir;
    }

    $keyword = trim((string)($_GET['q'] ?? ''));
    if ($keyword !== '') {
        $conditions[] = '(l.kode_tiket LIKE :kw1 OR l.nama_pelapor LIKE :kw2 OR l.identitas_nomor LIKE :kw3 OR l.lokasi LIKE :kw4 OR l.jenis_keluhan LIKE :kw5)';
        $likeVal = '%' . $keyword . '%';
        $params['kw1'] = $likeVal;
        $params['kw2'] = $likeVal;
        $params['kw3'] = $likeVal;
        $params['kw4'] = $likeVal;
        $params['kw5'] = $likeVal;
    }

    $whereSql = $conditions !== [] ? ('WHERE ' . implode(' AND ', $conditions)) : '';

    $sql = "SELECT
                l.*,
                p.nama AS nama_petugas,
                p.bidang_keahlian AS bidang_petugas
            FROM laporan_kerusakan l
            LEFT JOIN users p ON p.id = l.petugas_id
            {$whereSql}
            ORDER BY l.created_at DESC, l.id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    $summary = [
        'total' => count($rows),
        'diajukan' => 0,
        'ditugaskan' => 0,
        'diproses' => 0,
        'selesai' => 0,
        'ditolak' => 0,
    ];

    foreach ($rows as $row) {
        $key = strtolower((string)($row['status'] ?? ''));
        if (array_key_exists($key, $summary)) {
            $summary[$key]++;
        }
    }

    kirimJson(200, [
        'summary' => $summary,
        'data' => $rows,
    ]);
}

// === METHOD POST ===
$action = strtolower(trim((string)($_GET['action'] ?? $_POST['action'] ?? '')));

// 1. Admin menetapkan prioritas & menugaskan Petugas Sarpras (FR-03)
if ($action === 'assign') {
    $admin = wajibLogin(['admin']);
    $payload = bacaBodyJson();

    $laporanId = filter_var($payload['laporan_id'] ?? null, FILTER_VALIDATE_INT);
    $prioritas = strtolower(trim((string)($payload['prioritas'] ?? '')));
    $petugasId = filter_var($payload['petugas_id'] ?? null, FILTER_VALIDATE_INT);
    $catatan = trim((string)($payload['catatan'] ?? ''));

    if (!$laporanId || $laporanId < 1) {
        kirimJson(422, ['error' => 'ID laporan tidak valid.']);
    }
    if (!in_array($prioritas, $urgensiValid, true)) {
        kirimJson(422, ['error' => 'Prioritas harus dipilih (rendah, sedang, atau tinggi).']);
    }
    if (!$petugasId || $petugasId < 1) {
        kirimJson(422, ['error' => 'Petugas Sarpras wajib dipilih.']);
    }

    $cekLaporan = $pdo->prepare('SELECT id, status FROM laporan_kerusakan WHERE id = :id LIMIT 1');
    $cekLaporan->execute(['id' => $laporanId]);
    $laporan = $cekLaporan->fetch();
    if (!is_array($laporan)) {
        kirimJson(404, ['error' => 'Laporan tidak ditemukan.']);
    }

    $cekPetugas = $pdo->prepare("SELECT id, nama FROM users WHERE id = :id AND role = 'sarpras' LIMIT 1");
    $cekPetugas->execute(['id' => $petugasId]);
    $petugas = $cekPetugas->fetch();
    if (!is_array($petugas)) {
        kirimJson(422, ['error' => 'Petugas Sarpras yang dipilih tidak valid.']);
    }

    $statusLama = (string)$laporan['status'];
    $catatanLog = $catatan !== ''
        ? $catatan
        : sprintf('Ditugaskan ke %s dengan prioritas %s.', $petugas['nama'], $prioritas);

    $pdo->beginTransaction();
    try {
        $upd = $pdo->prepare(
            "UPDATE laporan_kerusakan
             SET prioritas = :prioritas,
                 petugas_id = :petugas_id,
                 status = 'Ditugaskan',
                 alasan_penolakan = NULL
             WHERE id = :id"
        );
        $upd->execute([
            'prioritas' => $prioritas,
            'petugas_id' => $petugasId,
            'id' => $laporanId,
        ]);

        $insLog = $pdo->prepare(
            'INSERT INTO status_logs (laporan_id, status_lama, status_baru, diubah_oleh, catatan)
             VALUES (:laporan_id, :status_lama, :status_baru, :diubah_oleh, :catatan)'
        );
        $insLog->execute([
            'laporan_id' => $laporanId,
            'status_lama' => $statusLama,
            'status_baru' => 'Ditugaskan',
            'diubah_oleh' => (int)$admin['id'],
            'catatan' => $catatanLog,
        ]);
        $pdo->commit();
    } catch (Throwable) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        kirimJson(500, ['error' => 'Gagal menyimpan penugasan laporan.']);
    }

    kirimJson(200, ['message' => 'Laporan berhasil ditetapkan prioritasnya dan ditugaskan ke Petugas Sarpras.']);
}

// 2. Admin menolak laporan dengan alasan (FR-03 / FR-04)
if ($action === 'reject') {
    $admin = wajibLogin(['admin']);
    $payload = bacaBodyJson();

    $laporanId = filter_var($payload['laporan_id'] ?? null, FILTER_VALIDATE_INT);
    $alasan = trim((string)($payload['alasan_penolakan'] ?? ''));

    if (!$laporanId || $laporanId < 1) {
        kirimJson(422, ['error' => 'ID laporan tidak valid.']);
    }
    if ((function_exists('mb_strlen') ? mb_strlen($alasan, 'UTF-8') : strlen($alasan)) < 5) {
        kirimJson(422, ['error' => 'Alasan penolakan wajib diisi minimal 5 karakter.']);
    }

    $cekLaporan = $pdo->prepare('SELECT id, status FROM laporan_kerusakan WHERE id = :id LIMIT 1');
    $cekLaporan->execute(['id' => $laporanId]);
    $laporan = $cekLaporan->fetch();
    if (!is_array($laporan)) {
        kirimJson(404, ['error' => 'Laporan tidak ditemukan.']);
    }

    $statusLama = (string)$laporan['status'];

    $pdo->beginTransaction();
    try {
        $upd = $pdo->prepare(
            "UPDATE laporan_kerusakan
             SET status = 'Ditolak',
                 alasan_penolakan = :alasan
             WHERE id = :id"
        );
        $upd->execute([
            'alasan' => $alasan,
            'id' => $laporanId,
        ]);

        $insLog = $pdo->prepare(
            'INSERT INTO status_logs (laporan_id, status_lama, status_baru, diubah_oleh, catatan)
             VALUES (:laporan_id, :status_lama, :status_baru, :diubah_oleh, :catatan)'
        );
        $insLog->execute([
            'laporan_id' => $laporanId,
            'status_lama' => $statusLama,
            'status_baru' => 'Ditolak',
            'diubah_oleh' => (int)$admin['id'],
            'catatan' => 'Laporan ditolak: ' . $alasan,
        ]);
        $pdo->commit();
    } catch (Throwable) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        kirimJson(500, ['error' => 'Gagal menyimpan penolakan laporan.']);
    }

    kirimJson(200, ['message' => 'Status laporan berhasil diubah menjadi Ditolak.']);
}

// 3. Petugas Sarpras memperbarui status & mengunggah foto bukti selesai (FR-04, FR-05 & Aturan Bisnis)
if ($action === 'update_status') {
    $user = wajibLogin(['sarpras', 'admin']);

    $contentType = strtolower(trim((string)($_SERVER['CONTENT_TYPE'] ?? '')));
    if (str_contains($contentType, 'application/json')) {
        $input = bacaBodyJson();
    } else {
        $input = $_POST;
    }

    $laporanId = filter_var($input['laporan_id'] ?? null, FILTER_VALIDATE_INT);
    $statusBaru = trim((string)($input['status_baru'] ?? ''));
    $catatan = trim((string)($input['catatan_penanganan'] ?? ''));

    if (!$laporanId || $laporanId < 1) {
        kirimJson(422, ['error' => 'ID laporan tidak valid.']);
    }
    if (!in_array($statusBaru, ['Diproses', 'Selesai'], true)) {
        kirimJson(422, ['error' => 'Status penanganan hanya dapat diubah ke Diproses atau Selesai.']);
    }

    $cek = $pdo->prepare('SELECT id, petugas_id, status, foto_bukti_selesai FROM laporan_kerusakan WHERE id = :id LIMIT 1');
    $cek->execute(['id' => $laporanId]);
    $laporan = $cek->fetch();
    if (!is_array($laporan)) {
        kirimJson(404, ['error' => 'Laporan tidak ditemukan.']);
    }

    if ($user['role'] === 'sarpras' && (int)($laporan['petugas_id'] ?? 0) !== (int)$user['id']) {
        kirimJson(403, ['error' => 'Akses ditolak. Anda hanya dapat memperbarui laporan yang ditugaskan kepada Anda.']);
    }

    $fotoSelesaiPath = (string)($laporan['foto_bukti_selesai'] ?? '');
    if (isset($_FILES['foto_bukti_selesai']) && is_array($_FILES['foto_bukti_selesai'])) {
        $hasilUpload = simpanUnggahanFoto($_FILES['foto_bukti_selesai'], 'selesai');
        if (!$hasilUpload['ok']) {
            kirimJson(422, ['error' => $hasilUpload['error'] ?? 'Gagal mengunggah foto bukti selesai.']);
        }
        if (($hasilUpload['path'] ?? '') !== '') {
            $fotoSelesaiPath = (string)$hasilUpload['path'];
        }
    }

    // ATURAN BISNIS WAJIB: Tidak bisa ubah ke Selesai jika foto bukti selesai belum ada
    if ($statusBaru === 'Selesai' && $fotoSelesaiPath === '') {
        kirimJson(422, [
            'error' => 'Status tidak dapat diubah menjadi Selesai sebelum foto bukti selesai diunggah.',
        ]);
    }

    $statusLama = (string)$laporan['status'];
    $catatanFinal = $catatan !== ''
        ? $catatan
        : ($statusBaru === 'Selesai' ? 'Perbaikan fasilitas selesai dikerjakan beserta bukti foto.' : 'Petugas sedang menangani perbaikan di lokasi.');

    $pdo->beginTransaction();
    try {
        $upd = $pdo->prepare(
            'UPDATE laporan_kerusakan
             SET status = :status,
                 catatan_penanganan = :catatan,
                 foto_bukti_selesai = :foto_selesai
             WHERE id = :id'
        );
        $upd->execute([
            'status' => $statusBaru,
            'catatan' => $catatanFinal,
            'foto_selesai' => $fotoSelesaiPath !== '' ? $fotoSelesaiPath : null,
            'id' => $laporanId,
        ]);

        $insLog = $pdo->prepare(
            'INSERT INTO status_logs (laporan_id, status_lama, status_baru, diubah_oleh, catatan)
             VALUES (:laporan_id, :status_lama, :status_baru, :diubah_oleh, :catatan)'
        );
        $insLog->execute([
            'laporan_id' => $laporanId,
            'status_lama' => $statusLama,
            'status_baru' => $statusBaru,
            'diubah_oleh' => (int)$user['id'],
            'catatan' => $catatanFinal,
        ]);
        $pdo->commit();
    } catch (Throwable) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        kirimJson(500, ['error' => 'Gagal memperbarui status penanganan laporan.']);
    }

    kirimJson(200, [
        'message' => "Status laporan berhasil diperbarui menjadi {$statusBaru}.",
        'foto_bukti_selesai' => $fotoSelesaiPath !== '' ? $fotoSelesaiPath : null,
    ]);
}

// 4. Default POST: Pelapor (Publik Tanpa Login) membuat laporan kerusakan baru (FR-02 & NFR-03)
$recaptchaSecret = trim(ambilNilaiEnv('RECAPTCHA_SECRET_KEY'));
if ($recaptchaSecret !== '') {
    $recaptchaToken = trim((string)($_POST['g_recaptcha_response'] ?? ''));
    if ($recaptchaToken === '') {
        kirimJson(422, ['error' => 'Silakan selesaikan verifikasi reCAPTCHA terlebih dahulu.']);
    }

    $verifyBody = http_build_query([
        'secret' => $recaptchaSecret,
        'response' => $recaptchaToken,
        'remoteip' => (string)($_SERVER['REMOTE_ADDR'] ?? ''),
    ]);

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => $verifyBody,
            'timeout' => 8,
        ],
    ]);

    $verifyRaw = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $ctx);
    $verifyJson = is_string($verifyRaw) ? json_decode($verifyRaw, true) : null;

    if (!is_array($verifyJson) || empty($verifyJson['success'])) {
        kirimJson(422, ['error' => 'Verifikasi reCAPTCHA gagal atau kedaluwarsa. Silakan centang ulang.']);
    }
}

$namaPelapor = trim((string)($_POST['nama_pelapor'] ?? ''));
$identitasNomor = trim((string)($_POST['identitas_nomor'] ?? ''));
$noHp = trim((string)($_POST['no_hp'] ?? ''));
$emailPelapor = strtolower(trim((string)($_POST['email_pelapor'] ?? '')));
$fakultas = trim((string)($_POST['fakultas'] ?? ''));
$prodi = trim((string)($_POST['prodi'] ?? ''));
$templateKeluhan = trim((string)($_POST['template_keluhan'] ?? ''));
$keluhanLainnya = trim((string)($_POST['keluhan_lainnya'] ?? ''));
$kategori = strtolower(trim((string)($_POST['kategori_fasilitas'] ?? '')));
$urgensi = strtolower(trim((string)($_POST['tingkat_urgensi'] ?? '')));
$jumlahUnit = filter_var($_POST['jumlah_fasilitas'] ?? null, FILTER_VALIDATE_INT);
$lokasi = trim((string)($_POST['lokasi_gedung'] ?? ''));
$tanggal = trim((string)($_POST['tanggal_ditemukan'] ?? ''));
$deskripsi = trim((string)($_POST['deskripsi_laporan'] ?? ''));

$strlenFn = static fn(string $s): int => function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : strlen($s);

if ($strlenFn($namaPelapor) < 3 || $strlenFn($namaPelapor) > 100) {
    kirimJson(422, ['error' => 'Nama pelapor wajib diisi (3–100 karakter).']);
}
if ($identitasNomor === '') {
    kirimJson(422, ['error' => 'NPM atau NIP wajib diisi.']);
}
if (!preg_match('/^[0-9+\-\s]{9,20}$/', $noHp)) {
    kirimJson(422, ['error' => 'Format Nomor HP / WhatsApp tidak valid.']);
}
if (!filter_var($emailPelapor, FILTER_VALIDATE_EMAIL)) {
    kirimJson(422, ['error' => 'Format Email Sivitas tidak valid.']);
}
if ($fakultas === '') {
    kirimJson(422, ['error' => 'Fakultas / Unit Kerja wajib dipilih.']);
}
if ($prodi === '') {
    kirimJson(422, ['error' => 'Program Studi wajib diisi.']);
}
if ($templateKeluhan === '') {
    kirimJson(422, ['error' => 'Template keluhan wajib dipilih.']);
}

if (strtolower($templateKeluhan) === 'lainnya') {
    if ($strlenFn($keluhanLainnya) < 5) {
        kirimJson(422, ['error' => 'Keluhan lainnya wajib diisi minimal 5 karakter.']);
    }
    $jenisKeluhanFinal = 'Lainnya: ' . $keluhanLainnya;
} else {
    $jenisKeluhanFinal = $templateKeluhan;
}

if (!in_array($kategori, $kategoriValid, true)) {
    kirimJson(422, ['error' => 'Kategori kerusakan tidak valid.']);
}
if (!in_array($urgensi, $urgensiValid, true)) {
    kirimJson(422, ['error' => 'Tingkat urgensi tidak valid.']);
}
if ($jumlahUnit === false || $jumlahUnit === null || $jumlahUnit < 1) {
    kirimJson(422, ['error' => 'Jumlah unit rusak minimal 1.']);
}
if ($lokasi === '') {
    kirimJson(422, ['error' => 'Lokasi gedung dan ruangan wajib diisi.']);
}
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal) || $tanggal > date('Y-m-d')) {
    kirimJson(422, ['error' => 'Tanggal ditemukan tidak valid atau melebihi hari ini.']);
}
if ($strlenFn($deskripsi) < 10) {
    kirimJson(422, ['error' => 'Uraian masalah wajib diisi minimal 10 karakter.']);
}

$fotoAwalPath = '';
if (isset($_FILES['bukti_kerusakan']) && is_array($_FILES['bukti_kerusakan'])) {
    $hasilUpload = simpanUnggahanFoto($_FILES['bukti_kerusakan'], 'awal');
    if (!$hasilUpload['ok']) {
        kirimJson(422, ['error' => $hasilUpload['error'] ?? 'File foto bukti kerusakan tidak valid.']);
    }
    $fotoAwalPath = (string)($hasilUpload['path'] ?? '');
}

$pdo->beginTransaction();
try {
    $kodeTiketBaru = buatKodeTiketUnik($pdo);

    $ins = $pdo->prepare(
        "INSERT INTO laporan_kerusakan (
            kode_tiket, user_id, nama_pelapor, identitas_nomor, no_hp, email_pelapor,
            fakultas, prodi, kategori, jenis_keluhan, lokasi, jumlah_unit,
            tingkat_urgensi, deskripsi, tanggal_ditemukan, foto_bukti_awal, status
        ) VALUES (
            :kode_tiket, NULL, :nama_pelapor, :identitas_nomor, :no_hp, :email_pelapor,
            :fakultas, :prodi, :kategori, :jenis_keluhan, :lokasi, :jumlah_unit,
            :tingkat_urgensi, :deskripsi, :tanggal_ditemukan, :foto_bukti_awal, 'Diajukan'
        )"
    );
    $ins->execute([
        'kode_tiket' => $kodeTiketBaru,
        'nama_pelapor' => $namaPelapor,
        'identitas_nomor' => $identitasNomor,
        'no_hp' => $noHp,
        'email_pelapor' => $emailPelapor,
        'fakultas' => $fakultas,
        'prodi' => $prodi,
        'kategori' => $kategori,
        'jenis_keluhan' => $jenisKeluhanFinal,
        'lokasi' => $lokasi,
        'jumlah_unit' => $jumlahUnit,
        'tingkat_urgensi' => $urgensi,
        'deskripsi' => $deskripsi,
        'tanggal_ditemukan' => $tanggal,
        'foto_bukti_awal' => $fotoAwalPath !== '' ? $fotoAwalPath : null,
    ]);

    $laporanBaruId = (int)$pdo->lastInsertId();

    $insLog = $pdo->prepare(
        "INSERT INTO status_logs (laporan_id, status_lama, status_baru, diubah_oleh, catatan)
         VALUES (:laporan_id, NULL, 'Diajukan', NULL, :catatan)"
    );
    $insLog->execute([
        'laporan_id' => $laporanBaruId,
        'catatan' => "Laporan kerusakan diajukan oleh {$namaPelapor} ({$kodeTiketBaru}).",
    ]);

    $pdo->commit();
} catch (Throwable) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    kirimJson(500, ['error' => 'Gagal menyimpan laporan kerusakan ke database.']);
}

kirimJson(201, [
    'message' => 'Laporan kerusakan berhasil dikirim.',
    'data' => [
        'id' => $laporanBaruId,
        'kode_tiket' => $kodeTiketBaru,
        'nama_pelapor' => $namaPelapor,
        'kategori' => $kategori,
        'jenis_keluhan' => $jenisKeluhanFinal,
        'lokasi' => $lokasi,
        'status' => 'Diajukan',
        'foto_bukti_awal' => $fotoAwalPath !== '' ? $fotoAwalPath : null,
    ],
]);
