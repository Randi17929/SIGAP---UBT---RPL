<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();
pastikanMethodDiizinkan(['GET']);

kirimJson(200, [
    'service' => $_ENV['APP_NAME'] ?? 'SIGAP UBT REST API',
    'environment' => $_ENV['APP_ENV'] ?? 'local',
    'php_version' => PHP_VERSION,
    'endpoints' => [
        'health' => '/api/health.php',
        'auth' => '/api/auth.php',
        'laporan' => '/api/laporan.php',
        'petugas' => '/api/petugas.php',
        'alats' => '/api/alats.php',
    ],
]);
