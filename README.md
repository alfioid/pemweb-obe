# Praktikum Pemrograman Web

## Identitas Mata Kuliah

- **Nama:** Muhammad Nur Alfian
- **Program Studi:** Teknik Komputer
- **Institusi:** Universitas Borneo Tarakan
- **Mata kuliah:** Pemrograman Web

## Deskripsi Proyek

**Alfian Kost** adalah aplikasi pengelolaan kost yang menyediakan katalog kamar publik, pendaftaran penghuni, portal penghuni, dan panel admin. Frontend dibuat dengan HTML, CSS, dan JavaScript modules; backend menggunakan PHP dan MySQL/MariaDB.

## Teknologi

- HTML, CSS, dan JavaScript modules
- PHP 8.1+
- MySQL 5.7+ atau MariaDB 10.3+
- Apache 2.4 melalui Laragon

## Menjalankan Program

1. Letakkan repository di document root Apache, misalnya `C:\laragon\www\pemweb-obe`.
2. Jalankan Apache dan MySQL melalui Laragon.
3. Siapkan database dan kredensial lokal dengan menyalin `.env.example` menjadi `.env`, lalu sesuaikan nilainya.
4. Untuk database baru, impor `database/schema.sql`. Untuk database lama, buat backup dan jalankan migrasi sesuai urutan pada [database/README.md](database/README.md). Jangan menjalankan migrasi setelah mengimpor skema baru.
5. Buat akun admin awal mengikuti panduan di [database/README.md](database/README.md).
6. Buka `http://localhost/pemweb-obe/`. Jangan membuka halaman melalui `file://`.

Backend membaca `.env` menggunakan fungsi bawaan PHP dan tidak memerlukan Composer atau direktori `vendor/`. Panduan konfigurasi, kredensial database, migrasi, dan deployment tersedia di [database/README.md](database/README.md).

## Modul 2: Struktur HTML dan Navigasi

Halaman menggunakan struktur HTML seperti `head` dan `body`. Bagian `body` memiliki header dan navigasi untuk menuju bagian halaman, serta konten utama yang disusun dengan elemen semantik dan heading.

## Catatan Desain

1. **Grid dan Flexbox:** CSS Grid digunakan untuk tata letak bagian seperti hero dan daftar kartu; Flexbox merapikan navigasi dan isi komponen. Tata letak menyesuaikan ukuran layar.
2. **Variabel CSS:** token warna, tipografi, radius, dan bayangan disimpan di `:root` pada `css/public.css` agar tema lebih mudah dirawat.
3. **Komponen berulang:** kelas CSS digunakan kembali untuk tombol, kartu, formulir, dan elemen antarmuka lain.
4. **Fokus keyboard:** gaya `:focus-visible` membantu pengguna melihat elemen yang sedang dipilih dengan keyboard.
5. **Gambar responsif:** foto menggunakan ukuran dan pemotongan yang sesuai komponen; aturan responsif membantu mencegah tampilan meluber pada layar kecil.

## Aksesibilitas Dasar

Penerapan yang tersedia di halaman-halaman aplikasi meliputi:

| Aspek | Implementasi |
| --- | --- |
| Bahasa dokumen | Halaman HTML utama menggunakan `<html lang="id">`. |
| Gambar | Foto konten memiliki teks alternatif; ikon dekoratif disembunyikan dari teknologi bantu. |
| Label form | Kontrol form diberi konteks melalui elemen `<label>` yang membungkus atau terkait dengan input. |
| Tautan dan navigasi | Tautan menggunakan tujuan yang bermakna, misalnya menuju bagian kamar, pendaftaran, atau login. |
| Keyboard | Beberapa elemen interaktif memiliki indikator `:focus-visible`. |
| Status dinamis | Informasi ketersediaan kamar dan notifikasi portal menggunakan `aria-live="polite"` atau `role="status"`. |

Form menggunakan semantik HTML seperti `required`, tipe input yang sesuai, dan label yang dapat dibaca teknologi bantu. Penerapan ARIA disesuaikan dengan kebutuhan komponen; `aria-required`, `aria-describedby`, dan pola tab ARIA tidak digunakan secara menyeluruh. Skip link dan kepatuhan WCAG belum diklaim sebagai hasil audit formal.

## Form dan Fungsi Aplikasi

- **Pendaftaran sewa kamar:** calon penghuni membuat akun, memilih kamar yang tersedia, dan mengisi tanggal mulai menempati.
- **Laporan kendala:** penghuni aktif dapat mengirim laporan mengenai masalah kost, memilih kategori dan urgensi, serta melampirkan foto.
- **Portal penghuni dan admin:** menyediakan fungsi pengelolaan profil, pembayaran, kamar, penghuni, fasilitas, laporan, dan data terkait lainnya sesuai peran akun.

## Integrasi Data dan REST API

Aplikasi memakai API PHP dan database MySQL/MariaDB. Katalog kamar tidak mengambil data dari `data/vendor.json` atau JSONPlaceholder; data kamar berasal dari database melalui endpoint lokal.

| Endpoint | Method | Respons utama | Deskripsi |
| --- | :---: | --- | --- |
| `/api/health.php` | `GET` | `200 OK`, `application/json` | Memeriksa bahwa endpoint backend dapat dijangkau. |
| `/api/public-kamar.php` | `GET` | `200 OK`, `application/json` | Mengambil ringkasan serta kamar tersedia untuk katalog publik. Method selain `GET` menghasilkan `405 Method Not Allowed`; kegagalan database menghasilkan `500 Internal Server Error`. |
| `/api/portal.php` | Sesuai aksi portal | JSON atau data gambar | API portal untuk operasi penghuni/admin dan penyajian gambar. Operasi memerlukan sesi serta otorisasi yang sesuai; beberapa perubahan juga memerlukan token CSRF. |

Gunakan base URL sesuai lokasi instalasi, misalnya `http://localhost/pemweb-obe/api`. Endpoint `/api/alats.php` dan fitur rekomendasi mitra berbasis `vendor.json` tidak tersedia pada versi repository ini.

## Struktur Aplikasi

- `index.html`, `auth/`, `admin/`, `user/`: halaman publik, autentikasi, serta shell dan tab portal.
- `api/`: endpoint PHP; `public-kamar.php` menyediakan katalog publik, sedangkan `portal.php` menangani operasi portal.
- `config/database.php` dan `includes/`: bootstrap koneksi PDO dari `.env` menggunakan fungsi bawaan PHP serta helper backend bersama.
- `database/schema.sql` dan `database/migrations/`: skema untuk instalasi baru dan perubahan bertahap pada database lama.
- `css/`, `js/`, `gambar/`: aset antarmuka yang dipakai halaman publik dan portal.
- `storage/`: direktori runtime untuk unggahan; subdirektori yang dipakai aplikasi harus tersedia dan dapat ditulis PHP.
- `.env`: konfigurasi runtime yang dibuat secara lokal/server dan tidak dimasukkan ke Git.
- `admin/portal.html` dan `user/portal.html` adalah shell portal; konten tab dimuat dari `admin/tabs/` atau `user/tabs/` oleh modul di `js/admin-portal/tabs/` atau `js/user-portal/tabs/`.

Untuk menjalankan aplikasi, pertahankan file sumber, file `.env` lokal, database yang telah disiapkan, dan direktori unggahan. PHP memerlukan hak tulis hanya pada subdirektori unggahan di `storage/`. Terapkan pembatasan akses dan langkah deployment pada [database/README.md](database/README.md). Sebelum aplikasi dipublikasikan, pastikan informasi kamar, alamat, kontak pengelola, dan konfigurasi lokal sudah sesuai.

# Definition of Done (DoD) - Proyek Web

- [✓] Fitur utama berfungsi penuh (frontend, API, database, autentikasi/otorisasi) dan responsif
- [✓] Sudah melalui code review/peer review dan isu prioritas sudah diperbaiki
- [✓] Validasi input, penanganan error, dan kontrol keamanan dasar (seperti otorisasi & isolasi secret) sudah diterapkan
- [✓] Memiliki bukti testing/regression check yang terdokumentasi
- [✓] Dokumentasi relevan (README, API docs, user guide, konfigurasi environment) sudah diperbarui
- [✓] Dapat dijalankan pada environment target (staging/production) serta fallback lokal Laragon 5 (PHP 8.4)
