<?php
declare(strict_types=1);

/**
 * Memuat variabel environment dari file .env jika tersedia.
 * Menggunakan vlucas/phpdotenv bila folder vendor sudah terinstal,
 * atau parser sederhana sebagai fallback lokal.
 */
function normalisasiKunciEnv(string $key): string
{
    return strtoupper(trim($key));
}

function ambilNilaiEnv(string $key): string
{
    $normalized = normalisasiKunciEnv($key);

    if (array_key_exists($normalized, $_ENV)) {
        return (string) $_ENV[$normalized];
    }

    foreach ($_ENV as $existingKey => $existingValue) {
        if (normalisasiKunciEnv((string) $existingKey) === $normalized) {
            return (string) $existingValue;
        }
    }

    $fromGetenv = getenv($normalized);
    if ($fromGetenv !== false) {
        return (string) $fromGetenv;
    }

    foreach ($_SERVER as $existingKey => $existingValue) {
        if (normalisasiKunciEnv((string) $existingKey) === $normalized) {
            return (string) $existingValue;
        }
    }

    return '';
}

function muatEnv(string $baseDir): void
{
    $autoloadPath = $baseDir . DIRECTORY_SEPARATOR . 'vendor' . DIRECTORY_SEPARATOR . 'autoload.php';
    if (is_file($autoloadPath)) {
        require_once $autoloadPath;
        if (class_exists(\Dotenv\Dotenv::class)) {
            $dotenv = \Dotenv\Dotenv::createImmutable($baseDir);
            $dotenv->safeLoad();
            return;
        }
    }

    $envFile = $baseDir . DIRECTORY_SEPARATOR . '.env';
    if (!is_file($envFile) || !is_readable($envFile)) {
        return;
    }

    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#') || !str_contains($trimmed, '=')) {
            continue;
        }
        [$key, $value] = explode('=', $trimmed, 2);
        $key = normalisasiKunciEnv($key);
        $value = trim($value, " \t\n\r\0\x0B\"'");
        if ($key !== '' && !array_key_exists($key, $_ENV)) {
            $_ENV[$key] = $value;
            putenv("{$key}={$value}");
        }
    }
}

/**
 * Menyiapkan header standar response JSON dan mencegah kebocoran stack trace.
 */
function siapkanHeaderJson(): void
{
    ini_set('display_errors', '0');
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
}

function kirimJson(int $statusCode, array $payload): never
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Memastikan request menggunakan Content-Type: application/json.
 */
function pastikanRequestJson(): void
{
    $contentType = strtolower(trim((string)($_SERVER['CONTENT_TYPE'] ?? $_SERVER['HTTP_CONTENT_TYPE'] ?? '')));
    if (
        $contentType !== '' &&
        !str_contains($contentType, 'application/json') &&
        !str_contains($contentType, 'text/plain')
    ) {
        kirimJson(400, ['error' => 'Header Content-Type harus application/json']);
    }
}

/**
 * Membaca dan memvalidasi JSON object dari body request.
 */
function bacaBodyJson(): array
{
    pastikanRequestJson();
    $rawBody = file_get_contents('php://input');
    try {
        $payload = json_decode(
            $rawBody !== false ? $rawBody : '',
            true,
            512,
            JSON_THROW_ON_ERROR
        );
    } catch (JsonException) {
        kirimJson(400, ['error' => 'Format JSON tidak valid']);
    }

    if (!is_array($payload) || array_is_list($payload)) {
        kirimJson(400, ['error' => 'Body JSON harus berupa object']);
    }

    return $payload;
}

/**
 * Memvalidasi HTTP method terhadap daftar method yang diizinkan pada endpoint.
 *
 * @param list<string> $allowedMethods
 */
function pastikanMethodDiizinkan(array $allowedMethods): string
{
    $method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
    if (!in_array($method, $allowedMethods, true)) {
        header('Allow: ' . implode(', ', $allowedMethods));
        kirimJson(405, ['error' => 'Method tidak diizinkan']);
    }

    return $method;
}

/**
 * Memulai sesi PHP dengan pengaturan cookie yang aman.
 */
function mulaiSesiAman(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

/**
 * Mengambil data pengguna dari sesi aktif jika ada.
 */
function ambilPenggunaSesi(): ?array
{
    mulaiSesiAman();
    $user = $_SESSION['user'] ?? null;
    return is_array($user) ? $user : null;
}

/**
 * Middleware otorisasi berbasis role (FR-01 & NFR-01).
 *
 * @param list<string> $allowedRoles
 */
function wajibLogin(array $allowedRoles = []): array
{
    $user = ambilPenggunaSesi();
    if ($user === null) {
        kirimJson(401, ['error' => 'Sesi login tidak ditemukan. Silakan login terlebih dahulu.']);
    }

    $role = (string)($user['role'] ?? '');
    if ($allowedRoles !== [] && !in_array($role, $allowedRoles, true)) {
        kirimJson(403, ['error' => 'Akses ditolak. Peran Anda tidak memiliki izin untuk fitur ini.']);
    }

    return $user;
}

/**
 * Memvalidasi dan menyimpan file unggahan foto (NFR-03: JPG/PNG/WEBP, maks 2 MB).
 *
 * @return array{ok: bool, path?: string, error?: string}
 */
function simpanUnggahanFoto(array $file, string $prefix = 'bukti'): array
{
    $errCode = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
    if ($errCode === UPLOAD_ERR_NO_FILE) {
        return ['ok' => true, 'path' => ''];
    }

    if ($errCode === UPLOAD_ERR_INI_SIZE || $errCode === UPLOAD_ERR_FORM_SIZE) {
        return ['ok' => false, 'error' => 'Ukuran file foto melebihi batas maksimal 2 MB.'];
    }

    if ($errCode !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'Terjadi kegagalan saat mengunggah file foto.'];
    }

    $size = (int)($file['size'] ?? 0);
    $maxBytes = 2 * 1024 * 1024;
    if ($size <= 0) {
        return ['ok' => false, 'error' => 'File foto kosong atau tidak terbaca.'];
    }
    if ($size > $maxBytes) {
        return ['ok' => false, 'error' => 'Ukuran file foto maksimal 2 MB.'];
    }

    $tmpName = (string)($file['tmp_name'] ?? '');
    if ($tmpName === '' || !is_file($tmpName)) {
        return ['ok' => false, 'error' => 'File unggahan sementara tidak ditemukan.'];
    }

    $mimeMap = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    $detectedMime = '';
    if (class_exists('finfo')) {
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $detectedMime = (string)$finfo->file($tmpName);
    } elseif (function_exists('mime_content_type')) {
        $detectedMime = (string)mime_content_type($tmpName);
    }

    if (!isset($mimeMap[$detectedMime])) {
        return ['ok' => false, 'error' => 'Format file tidak didukung. Gunakan foto berformat JPG, PNG, atau WEBP.'];
    }

    $ext = $mimeMap[$detectedMime];
    $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
    if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
        return ['ok' => false, 'error' => 'Server gagal menyiapkan direktori penyimpanan foto.'];
    }

    $safePrefix = preg_replace('/[^a-z0-9_-]/i', '', $prefix) ?: 'foto';
    $filename = sprintf('%s_%s_%s.%s', $safePrefix, date('Ymd_His'), bin2hex(random_bytes(4)), $ext);
    $targetPath = $uploadDir . DIRECTORY_SEPARATOR . $filename;

    if (!move_uploaded_file($tmpName, $targetPath)) {
        if (!copy($tmpName, $targetPath)) {
            return ['ok' => false, 'error' => 'Gagal menyimpan file foto ke server.'];
        }
    }

    return ['ok' => true, 'path' => 'uploads/' . $filename];
}
