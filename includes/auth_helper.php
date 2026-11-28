<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}

require_once __DIR__ . '/../config/database.php';

function loginUserSession(array $user): void {
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['nama'] = (string)$user['nama'];
    $_SESSION['email'] = (string)$user['email'];
    $_SESSION['role'] = (string)$user['role'];
    $_SESSION['kamar_id'] = !empty($user['kamar_id']) ? (int)$user['kamar_id'] : null;
    $_SESSION['status'] = (string)($user['status'] ?? 'Aktif');
}