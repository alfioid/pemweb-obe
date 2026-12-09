<?php

$envFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env';
if (!is_file($envFile) || !is_readable($envFile)) {
    throw new RuntimeException('File konfigurasi .env tidak tersedia atau tidak dapat dibaca.');
}

$environment = parse_ini_file($envFile, false, INI_SCANNER_RAW);
if ($environment === false) {
    throw new RuntimeException('File konfigurasi .env tidak dapat diproses.');
}

foreach ($environment as $key => $value) {
    if (!array_key_exists($key, $_ENV) && !array_key_exists($key, $_SERVER)) {
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;
    }
}

function envRequired(string $key): string {
    $value = $_ENV[$key] ?? '';
    if ($value === '') {
        throw new RuntimeException("Konfigurasi {$key} belum diisi pada .env");
    }
    return $value;
}

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;

    $host = envRequired('DB_HOST');
    $name = envRequired('DB_NAME');
    $user = envRequired('DB_USER');

    // DB_PASS boleh kosong pada instalasi Laragon lokal tertentu, tetapi harus didefinisikan di .env
    if (!array_key_exists('DB_PASS', $_ENV)) {
        throw new RuntimeException('Konfigurasi DB_PASS belum didefinisikan pada .env');
    }
    $pass = (string) $_ENV['DB_PASS'];

    $dsn = "mysql:host={$host};dbname={$name};charset=utf8mb4";

    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);

    return $pdo;
}