# ☕ Averion Coffee — Coffee Shop Management System

Tugas Besar Implementasi Perancangan Perangkat Lunak — **Kelompok 6**

| Bagian | Teknologi | Folder |
|---|---|---|
| Backend (REST API) | Java 17 · Spring Boot (MVC) · MySQL/H2 | [`backend/`](backend/) |
| Frontend (POS + Dashboard) | React 18 · TypeScript · Vite | [`frontend/`](frontend/) |

## Menjalankan (dua terminal)

**Terminal 1 — Backend** (port 8080):
```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2   # tanpa MySQL
# atau: ./mvnw spring-boot:run                          # pakai MySQL (atur password dulu)
```

**Terminal 2 — Frontend** (port 5173):
```bash
cd frontend
npm install     # sekali saja
npm run dev
```

Buka alamat yang ditampilkan Vite (mis. **http://localhost:5173**). Request `/api/**`
otomatis diteruskan ke backend lewat proxy Vite.

Login kasir: **`siti_kasir` / `cashier123`** → tab **Dashboard** untuk kelola
kategori/produk/meja/voucher/user dan lihat orders/bookings; tab **Menu** untuk
alur POS (pilih produk → meja/booking → voucher → bayar Cash/QRIS).

> Catatan: kalau backend tidak berjalan, frontend otomatis fallback ke data mock
> lokal (read-only) supaya UI tetap bisa dibuka.

## Bahasa

Pilih **EN / ID** lewat tombol bahasa di pojok layar (halaman login dan header). Pilihan
tersimpan di browser. Pesan error dari backend ikut berganti bahasa.

## Hosting

Panduan memasang aplikasi beserta database MySQL ada di [`HOSTING.md`](HOSTING.md).
