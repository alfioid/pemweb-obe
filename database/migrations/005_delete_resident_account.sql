-- Keep payment and report history when a resident account is deleted.
ALTER TABLE pembayaran_qris
    ADD COLUMN nama_penghuni VARCHAR(100) DEFAULT NULL AFTER user_id;

UPDATE pembayaran_qris q
JOIN users u ON u.id = q.user_id
SET q.nama_penghuni = u.nama
WHERE q.nama_penghuni IS NULL;

ALTER TABLE pembayaran_qris
    MODIFY COLUMN user_id INT NULL,
    ADD CONSTRAINT fk_pembayaran_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL;

ALTER TABLE pelaporan_masalah
    MODIFY COLUMN user_id INT NULL,
    ADD CONSTRAINT fk_laporan_user
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL;

ALTER TABLE keuangan_kost
    DROP FOREIGN KEY fk_keuangan_penghuni,
    ADD CONSTRAINT fk_keuangan_penghuni_set_null
        FOREIGN KEY (penghuni_id) REFERENCES penghuni (id)
        ON DELETE SET NULL ON UPDATE CASCADE;
