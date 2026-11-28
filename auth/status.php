<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth_helper.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    header('Allow: GET');
    echo json_encode(['status' => 'error', 'message' => 'Metode tidak diizinkan.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$email = strtolower(trim((string) ($_GET['email'] ?? ($_SESSION['email'] ?? ''))));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Alamat email pendaftaran tidak valid.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = db()->prepare(
        'SELECT u.nama, u.email, u.status, u.created_at, k.nomor_kamar
         FROM users u
         LEFT JOIN kamar k ON k.id = u.kamar_id
         WHERE u.email = ? AND u.role = \'penghuni\'
         LIMIT 1'
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    if (!$user) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Data pendaftaran tidak ditemukan.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    echo json_encode([
        'status' => 'sukses',
        'data' => [
            'nama' => $user['nama'],
            'email' => $user['email'],
            'status' => $user['status'],
            'created_at' => $user['created_at'],
            'nomor_kamar' => $user['nomor_kamar'],
        ],
    ], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
} catch (Throwable $error) {
    error_log('Status pendaftaran gagal dimuat: ' . $error->getMessage());
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Status pendaftaran belum dapat dimuat.'], JSON_UNESCAPED_UNICODE);
}
