# Hosting Averion Coffee (dengan database)

Aplikasi ini dibungkus jadi **satu container**: Spring Boot menjalankan REST API sekaligus
menyajikan tampilan React dari alamat yang sama. Jadi hanya ada satu alamat web, tidak perlu
pengaturan CORS, dan database MySQL terhubung langsung ke backend.

Semua pengaturan database dibaca dari environment variable, jadi tidak ada file yang perlu
diubah saat pindah ke hosting.

| Variable | Isi | Bawaan (komputer sendiri) |
|---|---|---|
| `DB_HOST` | alamat server MySQL | `localhost` |
| `DB_PORT` | port MySQL | `3306` |
| `DB_NAME` | nama database | `averion_pos` |
| `DB_USER` | username MySQL | `root` |
| `DB_PASSWORD` | password MySQL | sesuai `application.properties` |
| `DB_URL` | alamat JDBC lengkap (opsional, menggantikan lima di atas) | disusun otomatis |
| `PORT` | port web, biasanya diisi otomatis oleh hosting | `8080` |

Tabel dibuat otomatis saat pertama jalan, dan data awal (produk, meja, voucher, akun demo)
terisi sendiri kalau database masih kosong.

## Opsi A — Railway (paling sederhana: aplikasi dan MySQL di satu tempat)

1. Push folder proyek ini ke GitHub (file `Dockerfile` harus ada di root repo).
2. Di railway.com buat **New Project → Deploy from GitHub repo**, pilih repo ini. Railway
   otomatis memakai `Dockerfile`.
3. Di project yang sama klik **New → Database → MySQL**.
4. Buka service aplikasi → **Variables**, lalu isi (nama `MySQL` sesuai nama service database):
   - `DB_HOST` = `${{MySQL.MYSQLHOST}}`
   - `DB_PORT` = `${{MySQL.MYSQLPORT}}`
   - `DB_NAME` = `${{MySQL.MYSQLDATABASE}}`
   - `DB_USER` = `${{MySQL.MYSQLUSER}}`
   - `DB_PASSWORD` = `${{MySQL.MYSQLPASSWORD}}`
5. Di **Settings → Networking** klik **Generate Domain**. Buka alamat itu, selesai.

## Opsi B — Vercel (aplikasi) + MySQL dari penyedia lain

Vercel tidak punya database MySQL sendiri, jadi databasenya diambil dari penyedia lain,
misalnya TiDB Cloud Starter (kompatibel MySQL, ada paket gratis).

1. Buat database di TiDB Cloud, lalu catat host, port, nama database, user, dan password.
2. Di Vercel pilih **Add New → Project**, impor repo ini. Karena ada `Dockerfile` di root,
   gunakan pengaturan container yang tersedia di project Vercel Anda.
3. Isi environment variable. Untuk TiDB, koneksi wajib memakai TLS, jadi pakai `DB_URL`:
   `jdbc:mysql://HOST:4000/NAMA_DB?sslMode=VERIFY_IDENTITY`
   beserta `DB_USER` dan `DB_PASSWORD`.
4. Deploy, lalu buka alamat dari Vercel.

## Hal yang perlu diketahui

- Pada paket gratis, aplikasi biasanya "tidur" kalau lama tidak dipakai. Permintaan pertama
  setelah tidur terasa lambat (Java perlu menyala dulu). Buka dulu beberapa menit sebelum demo.
- Gambar produk yang diunggah lewat dashboard disimpan di disk container dan bisa hilang saat
  container dibuat ulang. Gambar produk bawaan aman karena ikut di dalam aplikasi.
- Voucher `DISCOUNT10` dan `WELCOME20` di data awal berlaku sampai 31 Desember 2026.
- Untuk menjalankan di komputer sendiri tetap pakai langkah di `README.md`.
