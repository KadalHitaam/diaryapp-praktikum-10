# Diary App 10

**Private Diary App — Authentication & Authorization**

Aplikasi diary pribadi berbasis mobile. Pengguna dapat mendaftar dan login, lalu membuat dan mengelola catatan harian yang hanya dapat diakses oleh pemiliknya.

## Fitur Utama

### Backend

- Registrasi dan login akun dengan password yang di-hash menggunakan bcrypt.
- Autentikasi JWT Bearer untuk endpoint profil dan diary.
- CRUD diary dengan pemeriksaan kepemilikan pada setiap operasi.
- Endpoint health check dan validasi input.

### Mobile App

- Pendaftaran akun, login, dan logout.
- Token sesi disimpan dengan `expo-secure-store` pada perangkat native.
- Melihat daftar diary, membuka detail, membuat, mengubah, dan menghapus diary.
- Mengelola tanggal dan mood pada catatan.

## Tech Stack & Arsitektur Sistem

| Bagian | Teknologi |
| --- | --- |
| Backend | Node.js, Express 5.1, ES Modules |
| Database | MySQL, `mysql2` |
| Autentikasi | JWT (`jsonwebtoken`, HS256), `bcryptjs` |
| Mobile | React Native 0.88, Expo SDK 58, Expo Router |
| State management | Redux Toolkit, React Redux |
| Bahasa frontend | TypeScript |

Alur komunikasi: **Expo Go / aplikasi mobile → REST API (JSON, HTTP) → Express → MySQL**. Token JWT dikirim sebagai `Authorization: Bearer <token>` untuk endpoint yang memerlukan login. Backend menggunakan CORS dan mendengarkan pada `0.0.0.0` dengan port `3000` secara default.

## Struktur Folder Project

```text
modul10/
├── diary-api10/
│   ├── src/
│   │   ├── auth.js                  # Register, login, profil, middleware JWT
│   │   ├── db.js                    # Koneksi pool MySQL
│   │   ├── diaries.js               # Endpoint CRUD diary dan otorisasi pemilik
│   │   └── server.js                # Express app, health check, middleware
│   ├── schema.sql                   # Database dan tabel users/diaries
│   ├── Diary_App_10.postman_collection.json
│   ├── package.json
│   └── .env                         # Konfigurasi lokal, tidak dibagikan
├── diary-app10/
│   ├── app/
│   │   ├── (auth)/                  # Login dan registrasi
│   │   ├── (private)/               # Daftar, buat, detail, dan edit diary
│   │   └── _layout.tsx              # Layout dan navigasi Expo Router
│   ├── assets/                      # Font dan gambar aplikasi
│   ├── components/                  # Komponen pendukung
│   ├── constants/                   # Konstanta aplikasi
│   ├── src/
│   │   ├── api.ts                   # Client REST API
│   │   ├── authSlice.ts             # State autentikasi
│   │   ├── diarySlice.ts            # State dan operasi diary
│   │   ├── session.ts               # Penyimpanan token
│   │   ├── store.ts                 # Redux store
│   │   └── ui.tsx                   # Komponen dan style UI
│   ├── app.json
│   └── package.json
├── ss1.jpeg
├── ss2.jpeg
├── ss3.jpeg
├── ss4.jpeg
├── ss5.jpeg
└── README.md
```

## Daftar Endpoint REST API

Semua respons menggunakan JSON. Endpoint diary memerlukan token Bearer yang valid; data diary difilter berdasarkan pemilik token.

| Method | Endpoint | Auth | Status dan keterangan |
| --- | --- | --- | --- |
| `GET` | `/health` | Tidak | `200` — database merespons, body `{ "status": "ok" }`. |
| `POST` | `/api/auth/register` | Tidak | `201` berhasil; `400` input tidak valid; `409` email sudah digunakan. Body: `name`, `email`, `password`. |
| `POST` | `/api/auth/login` | Tidak | `200` berhasil dan mengembalikan token serta profil; `401` kredensial salah. Body: `email`, `password`. |
| `GET` | `/api/auth/me` | Bearer | `200` profil pengguna; `401` token tidak ada/tidak valid/kedaluwarsa atau akun tidak ditemukan. |
| `GET` | `/api/diaries` | Bearer | `200` daftar diary milik pengguna (array kosong jika belum ada); `401` token tidak valid. |
| `GET` | `/api/diaries/:id` | Bearer | `200` detail diary; `404` diary tidak ada atau bukan milik pengguna; `401` token tidak valid. |
| `POST` | `/api/diaries` | Bearer | `201` diary dibuat; `400` data tidak valid; `401` token tidak valid. Body: `title`, `diary_date` (`YYYY-MM-DD`), `body`, `mood`. |
| `PUT` | `/api/diaries/:id` | Bearer | `200` diary diperbarui; `400` data tidak valid; `404` diary tidak ada atau bukan milik pengguna; `401` token tidak valid. Body memuat semua field diary. |
| `DELETE` | `/api/diaries/:id` | Bearer | `200` diary dihapus; `404` diary tidak ada atau bukan milik pengguna; `401` token tidak valid. |

Untuk error JSON yang tidak valid, backend mengembalikan `400`; path yang tidak dikenal mengembalikan `404`. Kesalahan server tak terduga dikembalikan sebagai `500`.

Contoh body diary:

```json
{
  "title": "Catatan hari ini",
  "diary_date": "2026-12-01",
  "body": "Isi catatan pribadi.",
  "mood": "senang"
}
```

Koleksi request siap impor ke Postman tersedia di [`diary-api10/Diary_App_10.postman_collection.json`](./diary-api10/Diary_App_10.postman_collection.json).

## Instalasi & Menjalankan Project

Persyaratan: Node.js dan npm, MySQL yang berjalan, serta Expo Go atau Android Emulator untuk menjalankan aplikasi mobile.

### 1. Siapkan database

Jalankan script [`diary-api10/schema.sql`](./diary-api10/schema.sql) melalui MySQL Workbench atau MySQL CLI. Script tersebut membuat database `diary_app10` beserta tabel `users` dan `diaries`.

### 2. Konfigurasi dan jalankan backend

Buka terminal pada folder `diary-api10`, pasang dependency, lalu buat file `.env` berdasarkan konfigurasi berikut:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<password-mysql-anda>
DB_NAME=diary_app10
JWT_SECRET=<secret-acak-minimal-32-karakter>
```

Ganti nilai password dan secret dengan konfigurasi lokal Anda. Secret dapat dibuat dengan Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Jalankan backend:

```bash
npm ci
npm run dev
```

Server berjalan di port `3000` secara default. Untuk mode biasa, gunakan `npm start`. Uji koneksi dengan membuka `http://localhost:3000/health`; hasil normal adalah `{"status":"ok"}`.

### 3. Konfigurasi dan jalankan frontend

Buat atau perbarui `diary-app10/.env` dengan alamat backend yang dapat dijangkau dari perangkat:

```env
EXPO_PUBLIC_API_URL=http://<IP-LOKAL-LAPTOP>:3000
```

- **HP fisik dengan Expo Go:** gunakan alamat IPv4 Wi-Fi laptop (cek melalui `ipconfig`), pastikan HP dan laptop pada jaringan yang sama, dan izinkan koneksi masuk ke port `3000` pada firewall bila diperlukan.
- **Android Emulator:** gunakan `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`.

Lalu jalankan:

```bash
cd diary-app10
npm ci
npx expo start -c
```

Buka aplikasi melalui Expo Go dengan memindai QR code, atau pilih Android Emulator dari Expo CLI. Opsi `-c` membersihkan cache Metro sehingga konfigurasi environment terbaru dimuat.

## Screenshots / Tampilan Aplikasi

> Sebelum membagikan repository secara publik, pastikan data yang terlihat pada screenshot aman untuk dipublikasikan.

<table width="100%">
  <tbody>
    <tr>
      <td width="33%" align="center">
        <img src="./ss1.jpeg" alt="Halaman login Diary App 10" width="100%">
        <br><strong>ss1 — Login</strong><br>
        Halaman login menyediakan isian email dan password serta tautan menuju pendaftaran akun.
      </td>
      <td width="33%" align="center">
        <img src="./ss2-redacted.jpeg" alt="Form pendaftaran akun dengan data disamarkan" width="100%">
        <br><strong>ss2 — Pendaftaran terisi (data disamarkan)</strong><br>
        Form pendaftaran memperlihatkan field nama, email, password, dan konfirmasi password dengan data akun disamarkan.
      </td>
      <td width="33%" align="center">
        <img src="./ss3.jpeg" alt="Form pendaftaran akun kosong" width="100%">
        <br><strong>ss3 — Pendaftaran akun</strong><br>
        Tampilan pendaftaran akun dengan field identitas dan password yang siap diisi.
      </td>
    </tr>
    <tr>
      <td width="33%" align="center">
        <img src="./ss4.jpeg" alt="Form tambah diary" width="100%">
        <br><strong>ss4 — Tambah diary</strong><br>
        Form tambah diary memuat judul, isi catatan, mood, dan tombol simpan.
      </td>
      <td width="33%" align="center">
        <img src="./ss5.jpeg" alt="Beranda dengan daftar diary" width="100%">
        <br><strong>ss5 — Daftar diary</strong><br>
        Beranda menampilkan sapaan pengguna, aksi logout dan tambah diary, serta kartu catatan.
      </td>
      <td width="33%"></td>
    </tr>
  </tbody>
</table>

## Identitas Pembuat

- **Nama:** Naufal Alexander
- **NIM:** 2430511010
- **Program Studi:** Teknik Informatika
- **Universitas:** Universitas Muhammadiyah Sukabumi
