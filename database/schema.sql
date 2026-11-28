CREATE DATABASE IF NOT EXISTS pemweb_obe
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pemweb_obe;
SET NAMES utf8mb4;

CREATE TABLE kamar (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nomor_kamar VARCHAR(12) NOT NULL,
    tipe_kamar VARCHAR(80) NOT NULL,
    jenis_penghuni ENUM('Putra', 'Putri') DEFAULT NULL,
    fasilitas TEXT NOT NULL,
    harga_per_bulan DECIMAL(12, 2) NOT NULL,
    ukuran_kamar VARCHAR(30) DEFAULT NULL,
    foto_url VARCHAR(500) DEFAULT NULL,
    tampilkan_publik TINYINT(1) NOT NULL DEFAULT 1,
    status_kamar ENUM('Tersedia', 'Terisi', 'Perbaikan') NOT NULL DEFAULT 'Tersedia',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_kamar_nomor (nomor_kamar),
    KEY idx_kamar_public_status (tampilkan_publik, status_kamar, nomor_kamar),
    KEY idx_kamar_status_nomor (status_kamar, nomor_kamar)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'penghuni') NOT NULL DEFAULT 'penghuni',
    nomor_telepon VARCHAR(25) DEFAULT NULL,
    kamar_id BIGINT UNSIGNED DEFAULT NULL,
    alamat TEXT NULL,
    kontak_darurat VARCHAR(255) DEFAULT NULL,
    status ENUM('Menunggu ACC', 'Aktif', 'Ditolak', 'Keluar') NOT NULL DEFAULT 'Menunggu ACC',
    tanggal_masuk DATE DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role_status (role, status),
    KEY idx_users_room_role_status (kamar_id, role, status),
    CONSTRAINT fk_users_kamar FOREIGN KEY (kamar_id) REFERENCES kamar (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE penghuni (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED DEFAULT NULL,
    nama_lengkap VARCHAR(100) NOT NULL,
    email VARCHAR(190) DEFAULT NULL,
    nomor_telepon VARCHAR(25) DEFAULT NULL,
    kamar_id BIGINT UNSIGNED DEFAULT NULL,
    tanggal_masuk DATE DEFAULT NULL,
    tanggal_bayar DATE DEFAULT NULL,
    tanggal_habis DATE DEFAULT NULL,
    status_hunian VARCHAR(30) NOT NULL DEFAULT 'Aktif',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_penghuni_user (user_id),
    KEY idx_penghuni_email (email),
    KEY idx_penghuni_kamar (kamar_id),
    CONSTRAINT fk_penghuni_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_penghuni_kamar FOREIGN KEY (kamar_id) REFERENCES kamar (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE keuangan_kost (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    penghuni_id BIGINT UNSIGNED DEFAULT NULL,
    jenis_transaksi ENUM('Masuk', 'Keluar') NOT NULL,
    kategori VARCHAR(100) NOT NULL,
    jumlah_uang DECIMAL(12, 2) NOT NULL,
    tanggal_transaksi DATE NOT NULL,
    keterangan VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_keuangan_tanggal (tanggal_transaksi),
    KEY idx_keuangan_penghuni (penghuni_id),
    CONSTRAINT fk_keuangan_penghuni FOREIGN KEY (penghuni_id) REFERENCES penghuni (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pelaporan_masalah (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED DEFAULT NULL,
    nama_penghuni VARCHAR(100) NOT NULL,
    kamar_id BIGINT UNSIGNED DEFAULT NULL,
    kategori VARCHAR(100) NOT NULL,
    urgensi ENUM('Normal', 'Mendesak') NOT NULL DEFAULT 'Normal',
    judul VARCHAR(160) NOT NULL,
    deskripsi TEXT NOT NULL,
    foto_url VARCHAR(500) DEFAULT NULL,
    status ENUM('Menunggu', 'Sedang Dikerjakan', 'Selesai') NOT NULL DEFAULT 'Menunggu',
    tanggapan_admin TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_laporan_user (user_id),
    KEY idx_laporan_kamar (kamar_id),
    CONSTRAINT fk_laporan_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_laporan_kamar FOREIGN KEY (kamar_id) REFERENCES kamar (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pembayaran_qris (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED DEFAULT NULL,
    nama_penghuni VARCHAR(100) DEFAULT NULL,
    kamar_id BIGINT UNSIGNED DEFAULT NULL,
    invoice_no VARCHAR(50) NOT NULL,
    periode VARCHAR(50) NOT NULL,
    nominal DECIMAL(12, 2) NOT NULL,
    metode VARCHAR(50) NOT NULL DEFAULT 'QRIS',
    tanggal_bayar DATE NOT NULL,
    status ENUM('Lunas', 'Menunggu Verifikasi') NOT NULL DEFAULT 'Menunggu Verifikasi',
    catatan TEXT NULL,
    bukti_transfer VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_pembayaran_user_period_status (user_id, periode, status),
    KEY idx_pembayaran_kamar (kamar_id),
    CONSTRAINT fk_pembayaran_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_pembayaran_kamar FOREIGN KEY (kamar_id) REFERENCES kamar (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE fasilitas_master (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nama VARCHAR(80) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_fasilitas_nama (nama)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO fasilitas_master (nama) VALUES
    ('AC'),
    ('Wi-Fi'),
    ('Kasur'),
    ('Lemari'),
    ('Meja'),
    ('Kamar mandi dalam'),
    ('Water heater'),
    ('Kipas angin');

CREATE TABLE portal_settings (
    setting_key VARCHAR(64) NOT NULL,
    setting_value VARCHAR(500) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
