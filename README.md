# PT. BIO NUR HAYATI — Company Profile & CMS

Aplikasi profil perusahaan dwibahasa (ID/EN) dan sistem manajemen konten (CMS) untuk **PT. Bio Nur Hayati** (*A Nature Treatment Company*), dibangun dengan **React + Vite + TypeScript + Tailwind CSS v4** dan server backend **Express (Node.js 22)**.

## Menjalankan Secara Lokal

**Prasyarat:** Node.js 22+

1. Instal dependensi:
   `npm install`
2. Salin `.env.example` menjadi `.env` dan sesuaikan variabel bila diperlukan (`PORT`, `CMS_ADMIN_PASSWORD`, `DATABASE_URL`).
3. Jalankan mode pengembangan:
   `npm run dev`

## Deploy ke VPS / Hosting

1. Build aset frontend:
   `npm run build`
2. Jalankan server produksi:
   `NODE_ENV=production npm start`

Aplikasi menggunakan antarmuka `CmsRepository` di `server/repository.ts` sehingga penyimpanan default (`data/cms-store.json`) dapat langsung diganti dengan adapter database eksternal (PostgreSQL/MySQL/SQLite) tanpa mengubah kode frontend maupun rute API.
