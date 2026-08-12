# SnapLam - Downloader

SnapLam adalah downloader universal realtime dengan dashboard glassmorphism, login Google, chat publik Socket.IO, dan Admin Center untuk memantau aktivitas download.

## Fitur

- Auto-detect TikTok, YouTube, Instagram, CapCut, Facebook, Pinterest, SnackVideo, Spotify, dan Terabox.
- Antrean status `QUEUED`, `PROCESSING`, `SUCCESS`, atau `FAILED`.
- Aktivitas download dan chat tersiar realtime lewat Socket.IO pada port yang sama dengan Next.js.
- NextAuth Google dengan role otomatis `ADMIN` untuk `lamzy103@gmail.com`.
- Prisma + MongoDB, chat menyimpan maksimal 500 pesan terakhir.
- Admin: statistik, grafik 7 hari, search/filter log, export CSV, dan broadcast toast.
- Lima tema Zustand yang persisten: Abu, Biru, Putih, Orange, dan Emas.
- Rate limit 20 download per IP setiap 5 menit.

## Instalasi

```bash
npm i
cp .env.example .env
npx prisma generate
npx prisma db push
npm run dev
```

Untuk menjalankan custom server Socket.IO:

```bash
node server.js
```

Atau gunakan:

```bash
npm run start
```

## Environment

Isi `.env` dengan `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, kredensial Google OAuth, dan `DATABASE_URL` MongoDB. Jangan commit `.env`.

Pada Google Cloud Console, tambahkan redirect URI:

`http://localhost:3000/api/auth/callback/google`

## Build production

```bash
npm run build
npm run start
```

## Catatan provider download

`lib/api.ts` menggunakan endpoint provider yang diminta. Provider pihak ketiga dapat mengubah format respons atau kebijakan akses; parser SnapLam sengaja menerima beberapa bentuk respons umum dan akan menampilkan status `FAILED` dengan pesan yang jelas jika provider tidak merespons.