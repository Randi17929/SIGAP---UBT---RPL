<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();
mulaiSesiAman();

$method = pastikanMethodDiizinkan(['GET', 'POST', 'DELETE']);
$action = strtolower(trim((string)($_GET['action'] ?? '')));

if ($method === 'GET') {
    $user = ambilPenggunaSesi();
    kirimJson(200, [
        'authenticated' => $user !== null,
        'user' => $user,
    ]);
}

if ($method === 'DELETE' || ($method === 'POST' && $action === 'logout')) {
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            (bool)$params['secure'],
            (bool)$params['httponly']
        );
    }
    session_destroy();
    kirimJson(200, ['message' => 'Berhasil keluar dari sesi.']);
}

$payload = bacaBodyJson();
$email = strtolower(trim((string)($payload['email'] ?? '')));
$password = (string)($payload['password'] ?? '');

if ($email === '' || $password === '') {
    kirimJson(422, ['error' => 'Email dan kata sandi wajib diisi.']);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    kirimJson(422, ['error' => 'Format email tidak valid.']);
}

try {
    require_once dirname(__DIR__) . '/config/database.php';
    $pdo = db();

    $stmt = $pdo->prepare(
        'SELECT id, nama, identitas_nomor, email, password_hash, role, bidang_keahlian
         FROM users
         WHERE LOWER(email) = :email
         LIMIT 1'
    );
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();
} catch (Throwable $e) {
    kirimJson(500, ['error' => 'Koneksi database gagal. Pastikan MySQL aktif dan database sigap_ubt sudah diimpor.']);
}

if (!is_array($user) || !password_verify($password, (string)$user['password_hash'])) {
    kirimJson(401, ['error' => 'Email atau kata sandi salah.']);
}

if (!in_array((string)$user['role'], ['admin', 'sarpras'], true)) {
    kirimJson(403, ['error' => 'Login hanya diperuntukkan bagi Admin dan Petugas Sarpras. Pelapor tidak perlu login.']);
}

session_regenerate_id(true);
$sessionUser = [
    'id' => (int)$user['id'],
    'nama' => (string)$user['nama'],
    'identitas_nomor' => (string)$user['identitas_nomor'],
    'email' => (string)$user['email'],
    'role' => (string)$user['role'],
    'bidang_keahlian' => (string)($user['bidang_keahlian'] ?? ''),
];
$_SESSION['user'] = $sessionUser;

kirimJson(200, [
    'message' => 'Login berhasil.',
    'user' => $sessionUser,
    'redirect' => $sessionUser['role'] === 'admin' ? 'admin.html' : 'sarpras.html',
]);
