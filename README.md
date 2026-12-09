# Alfian Kost (`pemweb-obe`) — Sistem Manajemen & Promosi Kos

![Status Rilis](https://img.shields.io/badge/release-v1.0.0--rc1-blue)
![PHP Version](https://img.shields.io/badge/PHP-8.4-777BB4)
![Environment](https://img.shields.io/badge/Server-Laragon%205%20%7C%20MySQL-orange)

## 1. Nama & Tujuan Aplikasi
**Alfian Kost (`pemweb-obe`)** adalah aplikasi web *full-stack* untuk promosi unit kamar kos sekaligus pengelolaan operasional penghuni, status sewa kamar, verifikasi pembayaran (termasuk QRIS), dan pelaporan kendala fasilitas secara terpusat.

## 2. Masalah & Pengguna Sasaran
* **Permasalahan:** Pencatatan data penghuni, ketersediaan kamar, bukti pembayaran bulanan, dan keluhan perawatan yang masih manual rawan tercecer, sulit dipantau riwayatnya, serta menyulitkan calon penghuni mengecek ketersediaan kamar.
* **Pengguna Sasaran:**
  1. **Pengelola / Admin Kos:** Mengelola data kamar, memverifikasi pendaftaran dan pembayaran penghuni, memperbarui status hunian, serta menindaklanjuti laporan kendala.
  2. **Penghuni Kos:** Melihat informasi kamar dan tagihan, mengunggah bukti pembayaran QRIS, serta mengirimkan laporan kendala fasilitas.
  3. **Calon Penghuni (Publik):** Melihat daftar kamar yang tersedia, fasilitas, harga sewa, dan informasi kontak kos.

## 3. Fitur Utama
* **Katalog & Informasi Kamar Publik:** Menampilkan daftar kamar, status ketersediaan, spesifikasi fasilitas, dan informasi lokasi kos secara responsif.
* **Autentikasi & Otorisasi Berbasis Peran (*Role*):** Pemisahan sesi dan hak akses antara halaman pengelola/admin dan halaman penghuni (`user/`).
* **Manajemen Data Penghuni & Kamar (CRUD):** Penambahan, pembaruan status sewa, pengelolaan unit kamar, dan penonaktifan akun/kamar dengan konfirmasi.
* **Alur Pembayaran & Verifikasi QRIS:** Pengajuan konfirmasi pembayaran oleh penghuni (`user/pembayaran.php`) yang dilindungi token CSRF dan diverifikasi oleh admin.
* **Pelaporan Kendala Fasilitas:** Pencatatan keluhan/perbaikan kamar oleh penghuni beserta pemantauan status penyelesaiannya.

## 4. Arsitektur & Teknologi
* **Frontend:** HTML5, CSS3 (`public/css/styles.css`), Vanilla JavaScript (`defer` pada `dashboard.js`).
* **Backend:** PHP 8.4 native/modular dengan helper sesi, validasi input server, dan proteksi CSRF.
* **Database:** MySQL / MariaDB (via PDO / MySQLi).
* **Web Server, CI & Konfigurasi:** Apache (Laragon 5) dengan perlindungan `.htaccess`, `.gitignore`, dan alur pengecekan `.github/workflows/`.

### Struktur Direktori Aktual Proyek
```text
pemweb-obe/
├── .github/
│   └── workflows/          # Alur pengecekan CI otomatis repositori
├── public/                 # Aset publik, CSS (styles.css), JS (dashboard.js), & HTML (header.php)
├── user/                   # Halaman & aksi khusus penghuni (termasuk pembayaran.php)
├── admin/                  # Halaman & pengelolaan data oleh admin/pengelola kos
├── includes/               # Koneksi database, helper sesi/role, & validasi CSRF
├── database/               # Skema SQL & export database development aman
├── .htaccess               # Aturan routing & pemblokiran akses langsung (.env, .git)
├── .gitignore              # Pengecualian berkas lokal sensitif (.env, .venv/)
├── .env.example            # Template variabel konfigurasi environment (76 bytes)
├── README.md               # Dokumentasi utama proyek
├── API_DOCS.md             # Dokumentasi endpoint & pemrosesan form aktual
└── AI_USAGE_LOG.md         # Catatan transparansi penggunaan AI
```
> *Catatan: Proyek menggunakan PHP 8.4 native tanpa Composer (`vendor/` dan `composer.lock` tidak digunakan). Berkas `.env` dan lingkungan Python lokal `.venv/` dikecualikan dari repositori serta arsip rilis bersih.*

## 5. Instalasi pada Laragon 5 + PHP 8.4
1. Pastikan **Laragon 5** terpasang dengan versi **PHP 8.4** dan layanan **MySQL/MariaDB** aktif.
2. Salin atau *clone* proyek ke direktori web root Laragon:
   ```bash
   cd C:\laragon\www
   git clone https://github.com/alfioid/pemweb-obe.git
   cd pemweb-obe
   ```
3. Pastikan *checkout* pada tag *release candidate* `v1.0.0-rc1`:
   ```bash
   git checkout v1.0.0-rc1
   ```
4. Buat database baru melalui HeidiSQL/phpMyAdmin (misalnya `db_alfian_kost`) lalu *import* berkas skema/data uji aman dari folder `database/`.
5. Jalankan Laragon (*Start All*) dan buka aplikasi melalui browser di:
   `http://localhost/pemweb-obe/`

## 6. Konfigurasi Lingkungan Aplikasi
1. Salin berkas `.env.example` menjadi `.env`:
   ```bash
   copy .env.example .env
   ```
2. Sesuaikan nilai konfigurasi lokal pada `.env`:
   ```env
   APP_ENV=local
   APP_DEBUG=false
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=db_alfian_kost
   DB_USER=root
   DB_PASS=
   ```
> **Catatan Keamanan:** Berkas `.env` dan direktori `.venv/` tidak disertakan dalam repositori publik maupun paket rilis bersih, serta akses HTTP langsung ke `.env` diblokir oleh `.htaccess`.

## 7. Skema & Relasi Basis Data
Struktur basis data utama **Alfian Kost** terdiri dari entitas yang saling berelasi:
* **`users`**: Menyimpan data akun pengguna (`id_user` PK, `nama`, `email`, `password_hash`, `role` [`admin`/`penghuni`], `status_aktif`).
* **`kamar`**: Menyimpan daftar unit kos (`id_kamar` PK, `nomor_kamar`, `tipe`, `harga_bulanan`, `status_kamar` [`tersedia`/`terisi`/`perbaikan`]).
* **`penghuni` / `sewa`**: Menghubungkan akun penghuni dengan unit kamar (`id_sewa` PK, `id_user` FK, `id_kamar` FK, `tanggal_masuk`, `status_sewa`).
* **`pembayaran`**: Mencatat transaksi tagihan dan bukti bayar QRIS (`id_pembayaran` PK, `id_sewa` FK, `bulan_tagihan`, `nominal`, `bukti_bayar`, `status_verifikasi`, `created_at`).
* **`keluhan`**: Mencatat laporan kerusakan/kendala penghuni (`id_keluhan` PK, `id_user` FK, `id_kamar` FK, `deskripsi`, `status_keluhan`).

## 8. Dokumentasi API & Pemrosesan Form
Dokumentasi lengkap mengenai daftar *endpoint*, metode HTTP, hak akses peran, parameter permintaan (*request*), dan contoh respons aktual tersedia pada berkas **[API_DOCS.md](./API_DOCS.md)**.

## 9. Akun Demo & Hak Akses
Gunakan akun uji berikut untuk keperluan evaluasi lokal (bukan kredensial asli):

| Peran (*Role*) | Email / Username Demo | Password Demo | Hak Akses Utama |
| :--- | :--- | :--- | :--- |
| **Admin / Pengelola** | `admin@alfiankost.local` | `AdminDemo123!` | Kelola kamar, kelola penghuni, verifikasi pembayaran, kelola keluhan. |
| **Penghuni Kos** | `sasa@alfiankost.local` | `PenghuniDemo123!` | Lihat status kamar/tagihan, kirim bukti pembayaran QRIS, ajukan keluhan. |

## 10. Pengujian, Keamanan, Publikasi & Panduan Pengguna
### Panduan Singkat Pengguna (*User Guide*)
1. **Masuk (*Login*):** Buka halaman utama $\rightarrow$ pilih menu *Login* $\rightarrow$ masukkan kredensial sesuai *role* (Admin atau Penghuni).
2. **Alur Penghuni:** Cek detail kamar & tagihan $\rightarrow$ buka menu **Pembayaran** (`user/pembayaran.php`) $\rightarrow$ unggah bukti pembayaran QRIS $\rightarrow$ pantau status verifikasi.
3. **Alur Admin:** Masuk ke dashboard admin $\rightarrow$ periksa daftar pembayaran masuk $\rightarrow$ lakukan verifikasi/penolakan $\rightarrow$ kelola ketersediaan kamar dan laporan kendala.
4. **Keluar (*Logout*):** Klik tombol *Logout* untuk mengakhiri sesi dengan aman.
5. **Solusi Kendala Umum:** Jika sesi berakhir otomatis, muat ulang halaman dan *login* ulang; jika unggahan gagal, pastikan ukuran dan format gambar sesuai ketentuan form.

### Ringkasan Bukti Keamanan & Pengujian
* **Proteksi CSRF:** Form pembayaran pada `user/pembayaran.php` memverifikasi kecocokan `$_SESSION['csrf_token']`.
* **Aksesibilitas & Performa UI:** Rasio kontras tombol submit ditingkatkan menjadi `4.5:1` (`#ffffff` / `#2563eb` di `public/css/styles.css`), atribut `alt=""` ditambahkan di `public/html/header.php`, gambar QR Code menggunakan `loading="lazy"`, dan `dashboard.js` dimuat dengan `defer`.
* **Keamanan Server & Kebersihan Rilis:** `display_errors=Off` pada simulasi *production*, `.htaccess` memblokir akses `.env`/`.git`, serta `.env` dan `.venv/` dikecualikan dari rilis.

### Publikasi & Langkah Fallback Lokal
* **URL Lokal / Fallback:** `http://localhost/pemweb-obe/` (Laragon 5, PHP 8.4).
* Apabila koneksi internet atau layanan eksternal terganggu saat demonstrasi, jalankan Apache & MySQL di Laragon 5 dan pastikan database lokal telah di-*import* dari berkas `.sql` *development* yang aman.

## 11. Kontributor (Individual)
* **Muhammad Nur Alfian** (NPM: `2440304025`) — Pengembang *Full-Stack* & Dokumentasi Proyek (Program Studi Teknik Komputer, Universitas Borneo Tarakan).

## 12. Catatan Penggunaan AI
Penggunaan alat bantu *Artificial Intelligence* (AI) selama proses pengembangan dan dokumentasi dicatat secara transparan beserta proses verifikasinya pada berkas **[AI_USAGE_LOG.md](./AI_USAGE_LOG.md)**.

## 13. Lisensi & Sumber Aset
* Kode sumber proyek ini disusun untuk pemenuhan tugas mata kuliah Pemrograman Web (OBE) Program Studi Teknik Komputer, Universitas Borneo Tarakan (2026).
* Aset ikon, ilustrasi QRIS simulasi, dan gaya tampilan menggunakan aset lokal bebas royalti serta CSS internal (`public/css/styles.css`).