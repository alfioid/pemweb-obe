-- Run only on an existing database after 001-003 and after backing up users.
-- Existing petugas accounts already had full admin permissions, so normalize them.
UPDATE users
SET role = 'admin'
WHERE role = 'petugas';

ALTER TABLE users
    MODIFY COLUMN role ENUM('admin', 'penghuni') NOT NULL DEFAULT 'penghuni';
