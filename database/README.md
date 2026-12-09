# Penyiapan database dan deployment

## Persyaratan

- PHP 8.1 atau lebih baru dengan ekstensi `pdo_mysql`, `fileinfo`, dan `mbstring`.
- MySQL 5.7+ atau MariaDB 10.3+ dengan InnoDB dan dukungan prosedur tersimpan.
- Apache 2.4 dengan PHP aktif, `mod_rewrite`, dan `AllowOverride All` pada document root aplikasi.
- Composer 2.

## Instalasi database baru

1. Import seluruh file `schema.sql` melalui phpMyAdmin atau klien MySQL. File tersebut membuat database `pemweb_obe`, semua tabel dan indeks yang dipakai aplikasi, serta data awal daftar fasilitas.

   Jika hosting tidak mengizinkan pembuatan database dari SQL, buat database dengan karakter `utf8mb4` di panel hosting, lalu hapus/perbarui perintah `CREATE DATABASE` dan `USE pemweb_obe` agar sesuai sebelum mengimpor.
2. Salin `.env.example` menjadi `.env`, lalu isi host, nama database, pengguna, dan kata sandi database. Gunakan akun database khusus aplikasi, bukan `root`, pada server publik.
3. Buat akun admin awal dengan kata sandi pilihan sendiri. Buat hash melalui PHP CLI:

   ```powershell
   php -r "echo password_hash('GANTI_DENGAN_KATA_SANDI_KUAT', PASSWORD_DEFAULT), PHP_EOL;"
   ```

   Masukkan hash yang dihasilkan (bukan kata sandi) ke perintah SQL berikut melalui phpMyAdmin atau klien MySQL:

   ```sql
   INSERT INTO users (nama, email, password_hash, role, status)
   VALUES ('Nama Admin', 'admin@domain-anda', '<HASH_HASIL_PHP>', 'admin', 'Aktif');
   ```

Kata sandi admin dan penghuni disimpan pada `users.password_hash`; fitur ganti kata sandi admin menggunakan kolom yang sama dan tidak memerlukan tabel tambahan. Peran akun aplikasi hanya `admin` dan `penghuni`.

Jangan gunakan hash contoh atau kata sandi bawaan. Aplikasi tidak membuat akun demo dan tidak boleh dapat diakses publik melalui berkas setup.

File di `migrations/` hanya untuk database lama yang sudah memiliki skema dasar. Setelah backup, jalankan `001_public_catalog.sql`, `002_shared_portal.sql`, `003_qris_settings.sql`, `004_admin_penghuni_roles.sql`, dan `005_delete_resident_account.sql` secara berurutan. Migrasi 004 mengubah akun `petugas` menjadi `admin` (keduanya sebelumnya memiliki hak pengelolaan yang sama) dan mengunci role menjadi `admin`/`penghuni`. Migrasi 005 memungkinkan akun penghuni dihapus tanpa menghapus riwayat pembayaran/laporan. Sebelum migrasi 004, periksa `SELECT role, COUNT(*) FROM users GROUP BY role;`; jika masih ada role selain `admin`, `petugas`, atau `penghuni`, tentukan role yang sesuai secara manual dahulu. Jangan jalankan migrasi tersebut setelah mengimpor `schema.sql` ke database baru: kolom dan tabel migrasi sudah tercakup di dalamnya.

## Deployment

1. Arahkan document root Apache ke direktori aplikasi dan pasang dependensi dengan `composer install --no-dev --optimize-autoloader`. Buat file `.env` di server secara terpisah dari repository; isi `DB_HOST`, `DB_NAME`, `DB_USER`, dan `DB_PASS` dari panel hosting. Pada hosting, `DB_HOST` tidak selalu `127.0.0.1`.
2. Untuk database baru, impor hanya `database/schema.sql`. Untuk database lama, backup data terlebih dahulu lalu gunakan migrasi yang sesuai; migrasi 001 tidak aman dijalankan ulang karena menambahkan kolom tanpa pemeriksaan duplikasi.
3. Atur `display_errors=Off`, `log_errors=On`, `upload_max_filesize=6M`, dan `post_max_size=8M` pada konfigurasi PHP server. Gunakan HTTPS.
4. Berikan PHP hak tulis hanya ke `storage/payment-proofs`, `storage/qris`, `storage/report-images`, dan `storage/room-images`.
5. Pertahankan `.htaccess` aplikasi dan subdirektori `storage`; aturan ini menonaktifkan daftar folder serta akses langsung ke konfigurasi, kode vendor, database, dan file unggahan.
6. Uji halaman utama, registrasi, login, katalog kamar, unggahan, dan portal admin/penghuni setelah deployment.

Semua URL halaman dan API bersifat relatif sehingga aplikasi dapat dipasang pada document root maupun subfolder. Jangan mengunggah `.env`, cadangan database, atau file unggahan pengguna ke repositori.

## Pemeriksaan jika katalog kamar menghasilkan 500

1. Buka `/api/health.php`. Jika endpoint ini tidak merespons `{"status":"ok"}`, periksa Apache, PHP, dan URL aplikasi.
2. Jika health check berhasil, pastikan file `.env` ada di root aplikasi pada server dan nilai koneksi database berasal dari panel hosting. File ini sengaja tidak disimpan di Git.
3. Pastikan `vendor/autoload.php` tersedia, ekstensi `pdo_mysql` aktif, database dapat diakses dari hosting, dan `database/schema.sql` atau migrasi yang sesuai sudah diterapkan pada database yang dikonfigurasi.
4. Periksa Apache/PHP error log untuk detail kegagalan. Respons publik hanya menyebut langkah pemeriksaan umum; kredensial dan detail exception tidak dikirim ke browser.

## Perilaku aplikasi

- Katalog publik memakai `GET /api/public-kamar.php`.
- Login dan pendaftaran diproses oleh `auth/`; portal menggunakan sesi PHP dan API bersama di `api/portal.php`.
- Bukti pembayaran, QRIS, foto laporan, dan foto kamar disimpan di `storage/`. Gambar privat disajikan oleh endpoint dengan pemeriksaan sesi.
- Pembayaran QRIS pada aplikasi hanya berupa konfirmasi yang diverifikasi pengelola; aplikasi tidak memproses atau menerima dana.
