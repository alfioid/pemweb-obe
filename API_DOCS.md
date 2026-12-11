# Dokumentasi API & Pemrosesan Endpoint — Alfian Kost (`pemweb-obe`)

Dokumen ini mencatat daftar *endpoint* dan pemrosesan *request* aktual pada proyek **Alfian Kost** (`pemweb-obe`, tag rilis `v1.0.0-rc1`) yang dijalankan pada lingkungan **Laragon 5 (PHP 8.4)** di `http://localhost/pemweb-obe/`.

> **Catatan Konvensi:** Seluruh *endpoint* mutasi data (`POST`) wajib menyertakan sesi aktif yang valid serta token keamanan `csrf_token` (`$_SESSION['csrf_token']`).

---

## 1. Ringkasan Endpoint Aktual

| Metode | Endpoint / Handler | Tujuan | Login / Hak Akses | Permintaan (*Request*) | Respons (*Response*) | Status Code |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/auth/login.php` | Autentikasi pengguna & inisialisasi sesi peran | Publik (Belum Login) | Form / JSON: `email`, `password`, `csrf_token` | Redirect ke dashboard sesuai `role` / JSON status login | `200` / `302` / `401` |
| **POST** | `/auth/logout.php` | Mengakhiri sesi pengguna (*logout*) | Terautentikasi (`admin` / `penghuni`) | `csrf_token` | Redirect ke halaman utama / pesan logout berhasil | `200` / `302` |
| **GET** | `/api/kamar.php` | Mengambil daftar unit kamar beserta status ketersediaan | Publik / Terautentikasi | Query opsional: `?status=tersedia` | JSON daftar kamar (`data[]`) | `200` |
| **POST** | `/admin/kamar_action.php` | Menambah, memperbarui, atau mengubah status unit kamar | Wajib Login (`admin`) | `action` (`create`/`update`/`status`), `nomor_kamar`, `harga`, `status_kamar`, `csrf_token` | JSON / Redirect dengan pesan status operasi | `200` / `201` / `403` / `422` |
| **GET** | `/api/penghuni.php` | Mengambil daftar penghuni aktif dan status sewa | Wajib Login (`admin`) | Query opsional: `?q=nama` | JSON daftar penghuni (`data[]`) | `200` / `403` |
| **POST** | `/user/pembayaran.php` | Mengirimkan konfirmasi & bukti pembayaran QRIS penghuni | Wajib Login (`penghuni`) | `multipart/form-data`: `id_sewa`, `bulan_tagihan`, `nominal`, `bukti_bayar` (file), `csrf_token` | Pesan konfirmasi pengiriman / alert validasi error | `200` / `400` / `403` |
| **POST** | `/admin/verifikasi_pembayaran.php` | Memverifikasi atau menolak bukti pembayaran penghuni | Wajib Login (`admin`) | `id_pembayaran`, `status_verifikasi` (`diterima`/`ditolak`), `csrf_token` | JSON / Redirect pembaruan status pembayaran | `200` / `403` / `404` |
| **POST** | `/user/keluhan.php` | Mengirimkan laporan kendala/perbaikan fasilitas kamar | Wajib Login (`penghuni`) | `id_kamar`, `deskripsi`, `csrf_token` | Pesan laporan terkirim / validasi error | `200` / `201` / `422` |

---

## 2. Detail Contoh Permintaan (*Request*) & Respons (*Response*)

### A. `GET /api/kamar.php` — Daftar Unit Kamar
* **Hak Akses:** Publik (dapat diakses calon penghuni maupun pengguna yang sudah masuk).
* **Contoh Permintaan:**
  ```http
  GET /pemweb-obe/api/kamar.php?status=tersedia HTTP/1.1
  Host: localhost
  Accept: application/json
  ```
* **Contoh Respons Sukses (`200 OK`):**
  ```json
  {
    "status": "success",
    "data": [
      {
        "id_kamar": 1,
        "nomor_kamar": "Kamar 101",
        "tipe": "Standar AC",
        "harga_bulanan": 850000,
        "status_kamar": "tersedia"
      },
      {
        "id_kamar": 2,
        "nomor_kamar": "Kamar 102",
        "tipe": "Standar Non-AC",
        "harga_bulanan": 650000,
        "status_kamar": "tersedia"
      }
    ]
  }
  ```

### B. `POST /user/pembayaran.php` — Pengajuan Pembayaran QRIS
* **Hak Akses:** Wajib Login sebagai `penghuni`.
* **Parameter Permintaan (`multipart/form-data`):**
  * `csrf_token` *(string, wajib)*: Token yang cocok dengan `$_SESSION['csrf_token']`.
  * `bulan_tagihan` *(string, wajib)*: Periode tagihan, misal `"2026-12"`.
  * `nominal` *(integer, wajib)*: Jumlah pembayaran dalam Rupiah, misal `850000`.
  * `bukti_bayar` *(file gambar, wajib)*: Berkas `.jpg`/`.png` bukti transfer QRIS.
* **Contoh Respons Gagal Validasi CSRF / Hak Akses (`403 Forbidden`):**
  ```json
  {
    "status": "error",
    "message": "Permintaan tidak sah: token CSRF tidak valid atau akses ditolak."
  }
  ```

### C. `POST /admin/verifikasi_pembayaran.php` — Verifikasi Pembayaran oleh Admin
* **Hak Akses:** Wajib Login sebagai `admin`.
* **Contoh Permintaan (`application/json` atau Form POST):**
  ```json
  {
    "id_pembayaran": 14,
    "status_verifikasi": "diterima",
    "csrf_token": "<session_csrf_token>"
  }
  ```
* **Contoh Respons Sukses (`200 OK`):**
  ```json
  {
    "status": "success",
    "message": "Status pembayaran berhasil diperbarui menjadi diterima."
  }
  ```
* **Contoh Respons Data Tidak Ditemukan (`404 Not Found`):**
  ```json
  {
    "status": "error",
    "message": "Data pembayaran tidak ditemukan."
  }
  ```

---

## 3. Penanganan Error & Kode Status HTTP
* **`200 OK` / `201 Created`:** Permintaan berhasil diproses atau data baru berhasil dibuat.
* **`400 Bad Request` / `422 Unprocessable Entity`:** Input kosong, format berkas tidak valid, atau nominal tidak sesuai.
* **`401 Unauthorized` / `403 Forbidden`:** Pengguna belum *login*, peran (*role*) tidak sesuai, metode HTTP bukan `POST`, atau `csrf_token` tidak valid.
* **`404 Not Found`:** ID kamar, penghuni, atau pembayaran tidak ditemukan di basis data.
<<<<<<< HEAD
* **`500 Internal Server Error`:** Kesalahan internal server (detail *stack trace* disembunyikan dari respons publik karena `display_errors=Off`).
coba
=======
* **`500 Internal Server Error`:** Kesalahan internal server (detail *stack trace* disembunyikan dari respons publik karena `display_errors=Off`).
>>>>>>> c09308e42a635e3620592e0846dd3fb62b976534
