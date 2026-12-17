<?php
declare(strict_types=1);

require_once __DIR__ . '/middleware.php';

muatEnv(dirname(__DIR__));
siapkanHeaderJson();
pastikanMethodDiizinkan(['GET']);

$siteKey = trim(ambilNilaiEnv('RECAPTCHA_SITE_KEY'));

kirimJson(200, [
    'recaptcha_enabled' => $siteKey !== '',
    'recaptcha_site_key' => $siteKey,
]);
