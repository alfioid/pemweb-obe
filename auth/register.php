<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth_helper.php';

$pdo = db();
$error = '';
$success = '';

// Ambil daftar kamar dari database MySQL
$kamarStmt = $pdo->query("SELECT id, nomor_kamar, fasilitas, harga_per_bulan, status_kamar FROM kamar WHERE status_kamar = 'Tersedia' ORDER BY nomor_kamar ASC");
$kamarList = $kamarStmt->fetchAll();

// Handle Form Submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nama = trim((string)($_POST['nama'] ?? ''));
    $telepon = trim((string)($_POST['telepon'] ?? ''));
    $email = trim(strtolower((string)($_POST['email'] ?? '')));
    $password = (string)($_POST['password'] ?? '');
    $confirmPassword = (string)($_POST['confirm_password'] ?? '');
    $kamarId = (int)($_POST['kamar_id'] ?? 0);
    $alamat = trim((string)($_POST['alamat'] ?? ''));
    $catatan = trim((string)($_POST['catatan'] ?? ''));
    $tglMasuk = trim((string)($_POST['tgl_masuk'] ?? date('Y-m-d')));

    if ($nama === '' || $telepon === '' || $email === '' || $password === '' || $kamarId === 0) {
        $error = 'Semua field bertanda bintang (*) wajib diisi.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Format alamat email tidak valid.';
    } elseif (strlen($password) < 6) {
        $error = 'Kata sandi minimal 6 karakter.';
    } elseif ($password !== $confirmPassword) {
        $error = 'Kata sandi dan konfirmasi kata sandi tidak cocok.';
    } elseif (!DateTimeImmutable::createFromFormat('!Y-m-d', $tglMasuk) || DateTimeImmutable::createFromFormat('!Y-m-d', $tglMasuk)->format('Y-m-d') !== $tglMasuk) {
        $error = 'Tanggal mulai menempati tidak valid.';
    } else {
        try {
            $pdo->beginTransaction();
            $roomStmt = $pdo->prepare("SELECT id FROM kamar WHERE id = ? AND status_kamar = 'Tersedia' FOR UPDATE");
            $roomStmt->execute([$kamarId]);
            if (!$roomStmt->fetch()) {
                $pdo->rollBack();
                $error = 'Kamar yang dipilih sudah tidak tersedia. Silakan pilih kamar lain.';
            } else {
            // Cek apakah email sudah terdaftar
            $cek = $pdo->prepare('SELECT id FROM users WHERE email = ?');
            $cek->execute([$email]);
            if ($cek->fetch()) {
                $pdo->rollBack();
                $error = 'Email ini sudah terdaftar. Silakan login atau gunakan email lain.';
            } else {
                // Simpan ke database users dengan status Menunggu ACC
                $hash = password_hash($password, PASSWORD_DEFAULT);
                $ins = $pdo->prepare('INSERT INTO users (nama, email, nomor_telepon, password_hash, role, kamar_id, alamat, kontak_darurat, status, tanggal_masuk) VALUES (?, ?, ?, ?, "penghuni", ?, ?, ?, "Menunggu ACC", ?)');
                $ins->execute([$nama, $email, $telepon, $hash, $kamarId, $alamat, $catatan, $tglMasuk]);
                $newUserId = (int)$pdo->lastInsertId();
                $pdo->commit();

                header('Location: status.html?email=' . urlencode($email) . '&registered=1');
                exit;
            }
            }
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            error_log('Pendaftaran penghuni gagal: ' . $e->getMessage());
            $error = 'Pendaftaran belum dapat diproses. Silakan coba kembali atau hubungi pengelola.';
        }
    }
}
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $error !== '') {
    header('Location: ../index.html?register_error=' . rawurlencode($error) . '#register');
    exit;
}
?>