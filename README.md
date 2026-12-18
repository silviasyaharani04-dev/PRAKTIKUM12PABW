# SiPustaka React

Aplikasi React/Vite untuk REST API SiPustaka.

## Menjalankan

```powershell
npm install
npm run dev
```

Pastikan Laravel aktif di `http://localhost:8000` dan berkas `.env` berisi:

```env
VITE_API_URL=http://localhost:8000/api
```

Frontend dikonfigurasi untuk `http://localhost:5173`.

## Fitur

- Registrasi, login, logout, dan pemeriksaan token `/api/auth/me`
- Daftar dan detail buku tanpa login
- CRUD buku untuk pengguna login
- Upload sampul JPG/JPEG/PNG maksimal 2 MB dengan pratinjau
- Peminjaman buku dan status pengembalian milik pengguna
- Protected route untuk form buku dan peminjaman
- Penanganan error jaringan, 401, 403, 404, 409, dan 422
