# 🗺️ Roadmap Pengembangan — SmartTrash Gov

Estimasi: **Solo developer** dengan sesi ~3–4 jam/hari.  
Total: **39–53 hari** (Fase 0–11).

---

## Status Legend

| Simbol | Arti |
|---|---|
| 🔴 | Blocker — harus selesai sebelum fase berikutnya |
| 🟡 | Core feature |
| 🟢 | Enhancement |
| ⬜ | Belum dimulai |
| 🔵 | Parallelizable (bisa dikerjakan bersamaan) |

---

## Fase 0 — Environment Setup 🔴
**Estimasi: 2–3 hari**

- [ ] Install Docker Desktop
- [ ] Buat project Laravel 12 baru
- [ ] Setup `docker-compose.yml` (Nginx, PHP, PostgreSQL+PostGIS, Redis, Soketi, OSRM)
- [ ] Verifikasi semua container berjalan (`docker compose ps`)
- [ ] Aktifkan ekstensi PostGIS di database
- [ ] Download & pre-process data OSM Jawa Timur untuk OSRM
- [ ] Setup `.env` untuk koneksi Docker

**Kriteria selesai:** `http://localhost:8080` tampil Laravel welcome page, `psql` bisa koneksi, PostGIS aktif.

---

## Fase 1 — Core Database & Models 🔴
**Estimasi: 3–4 hari**

- [ ] Install Inertia.js + React adapter (`composer require inertiajs/inertia-laravel`)
- [ ] Setup `app.blade.php` sebagai shell Inertia
- [ ] Install frontend packages (`react-leaflet`, `leaflet`, `@types/leaflet`)
- [ ] Tulis migrations: `users`, `tps_stations`, `waste_reports`, `collection_routes`, `user_stats`
- [ ] Tambahkan kolom PostGIS geometry via raw SQL di migration
- [ ] Buat Eloquent models dengan spatial scopes
- [ ] Buat seeders: user 3 role + 10 TPS Surabaya dengan koordinat nyata
- [ ] Jalankan `php artisan migrate --seed`

**Kriteria selesai:** Data TPS muncul di query `psql`, spatial index terbentuk.

---

## Fase 2 — Autentikasi Multi-Role 🔴
**Estimasi: 2–3 hari**

- [ ] Install Laravel Sanctum
- [ ] Konfigurasi password hashing ke argon2id di `config/hashing.php`
- [ ] Buat `LoginController`, `RegisterController`
- [ ] Buat middleware `CheckRole` untuk guard per role
- [ ] Definisikan route groups di `web.php` (`/warga/*`, `/petugas/*`, `/admin/*`)
- [ ] Buat halaman `Auth/Login.tsx` (port dari Onboarding.tsx prototype)
- [ ] Redirect otomatis setelah login berdasarkan role
- [ ] Test login 3 role berbeda

**Kriteria selesai:** Login warga → redirect `/warga`, login petugas → redirect `/petugas`, login admin → redirect `/admin`.

---

## Fase 3 — Peta TPS (Leaflet + PostGIS) 🔴
**Estimasi: 3–5 hari**

- [ ] Buat `TpsController` dengan query PostGIS (`ST_DWithin`, `ST_Distance`)
- [ ] Buat halaman `Warga/PetaTps.tsx` dengan `react-leaflet`
- [ ] Tampilkan marker TPS dari database (bukan hardcoded)
- [ ] Warna marker berdasarkan status (hijau=kosong, kuning=normal, merah=penuh)
- [ ] Popup per marker: nama, status, kapasitas, jadwal angkut
- [ ] Geolocation browser: deteksi lokasi warga, tampilkan marker biru
- [ ] Filter TPS berdasarkan radius dari lokasi warga

**Kriteria selesai:** Peta tampil di browser dengan minimal 3 marker TPS Surabaya dari database.

---

## Fase 4A — Portal Warga: Pelaporan 🔵
**Estimasi: 4–5 hari** _(bisa paralel dengan 4B setelah Fase 3)_

- [ ] Buat `Warga/LaporanController` (CRUD)
- [ ] Form `Warga/Laporan/Create.tsx`: kategori, foto, deskripsi, koordinat GPS
- [ ] Upload foto ke Laravel Storage (disk: local/public)
- [ ] Simpan koordinat sebagai PostGIS Point (`ST_MakePoint`)
- [ ] Lifecycle status: submitted → verified → resolved
- [ ] Halaman daftar laporan warga sendiri dengan filter status
- [ ] Berikan poin +10 setelah laporan berhasil submit
- [ ] Toast notification setelah submit berhasil

**Kriteria selesai:** Warga bisa submit laporan dengan foto, tersimpan di DB dengan koordinat spatial.

---

## Fase 4B — Portal Warga: Edukasi & Kuis 🔵
**Estimasi: 3–4 hari** _(paralel dengan 4A)_

- [ ] Port `EduGuide.tsx` dari prototype ke `Warga/Edukasi.tsx`
- [ ] Buat tabel `quiz_questions` dan `quiz_attempts`
- [ ] Simpan progress kuis per user (bukan sesi saja)
- [ ] Berikan poin +5 per kuis selesai
- [ ] Halaman sertifikat digital setelah lulus modul
- [ ] Konten 3 kategori: Organik, Anorganik, B3 (mengacu KLHK)

**Kriteria selesai:** Warga bisa ambil kuis, progress tersimpan, poin terakumulasi di `user_stats`.

---

## Fase 5 — Dashboard Petugas + Route Optimization 🟡
**Estimasi: 5–7 hari**

- [ ] Port `CrewDashboard.tsx` ke `Petugas/Dashboard.tsx`
- [ ] Implementasi `RouteOptimizationService`:
  - [ ] Primary: OSRM Trip API (`http://osrm:5000/trip/v1/driving/...`)
  - [ ] Fallback: OpenRouteService API
  - [ ] Last resort: Nearest-Neighbor algorithm (pure PHP)
- [ ] `Petugas/Rute.tsx`: tampilkan rute di Leaflet sebagai polyline
- [ ] Tombol "Tiba di Lokasi" → update status TPS ke DB
- [ ] Form hambatan jalan (jalan ditutup, TPS tidak akses)
- [ ] Simpan rute harian ke tabel `collection_routes` dengan geometry LineString

**Kriteria selesai:** Petugas dapat urutan rute optimal via OSRM, polyline tampil di peta, status TPS terupdate saat tap "Tiba".

---

## Fase 6 — Dashboard Admin DLH 🟡
**Estimasi: 4–5 hari**

- [ ] Port `AdminDashboard.tsx` ke `Admin/Dashboard.tsx`
- [ ] Statistik ringkas: laporan hari ini, TPS penuh, petugas aktif, laporan selesai
- [ ] Tabel laporan masuk dengan filter: status, kategori, kecamatan, tanggal
- [ ] Verifikasi laporan warga (ubah status ke "verified")
- [ ] Manajemen TPS: CRUD data TPS, update status manual
- [ ] Peta admin: semua marker TPS + cluster laporan per wilayah
- [ ] Leaderboard petugas: jumlah TPS selesai, ketepatan waktu

**Kriteria selesai:** Admin bisa lihat semua data, verifikasi laporan, dan monitor petugas.

---

## Fase 7 — Real-time dengan Soketi 🟡
**Estimasi: 3–4 hari**

- [ ] Setup Laravel Broadcasting dengan Soketi driver
- [ ] Buat Event: `TpsStatusUpdated`, `NewReportSubmitted`, `RouteCompleted`
- [ ] Install Laravel Echo + Soketi client di frontend
- [ ] Admin dashboard: marker TPS update otomatis saat petugas "Tiba di Lokasi"
- [ ] Notifikasi badge di admin saat laporan baru masuk
- [ ] Test WebSocket connection di Docker environment

**Kriteria selesai:** Admin lihat status TPS berubah di peta tanpa refresh halaman.

---

## Fase 8 — Analytics & Reporting Admin 🟢
**Estimasi: 3–4 hari**

- [ ] Grafik volume sampah harian/mingguan per kecamatan
- [ ] Heatmap laporan warga di peta (Leaflet.heat plugin)
- [ ] Halaman `Admin/Analytics.tsx` dengan chart (recharts atau Chart.js)
- [ ] Export data ke PDF (menggunakan `barryvdh/laravel-dompdf`)
- [ ] Export data ke Excel (menggunakan `maatwebsite/excel`)
- [ ] Filter analitik: rentang tanggal, kecamatan, kategori sampah

**Kriteria selesai:** Admin bisa lihat tren dan export laporan bulanan.

---

## Fase 9 — Gamifikasi 🟢
**Estimasi: 3–4 hari**

- [ ] Sistem poin: laporan submit (+10), laporan verified (+20), kuis selesai (+5)
- [ ] Tabel `point_transactions` terintegrasi setiap aksi
- [ ] Leaderboard warga per kelurahan
- [ ] Sistem badge: "Pelapor Aktif" (10 laporan), "Pahlawan Lingkungan" (50 laporan), dll
- [ ] Halaman profil warga: total poin, badge, riwayat aktivitas
- [ ] Widget poin di navbar warga

**Kriteria selesai:** Poin terakumulasi dan tampil di leaderboard kelurahan.

---

## Fase 10 — Notifikasi & Jadwal 🟢
**Estimasi: 2–3 hari**

- [ ] Notifikasi email: konfirmasi laporan diterima, laporan selesai ditangani
- [ ] Halaman jadwal pengangkutan per kelurahan (dari kolom `jadwal_angkut` TPS)
- [ ] Warga bisa "subscribe" notifikasi kelurahan mereka
- [ ] Petugas notifikasi jika ada laporan masuk di zona rutnya

**Kriteria selesai:** Email terkirim saat laporan statusnya berubah.

---

## Fase 11 — Hardening & Deployment 🟢
**Estimasi: 3–5 hari**

- [ ] Audit keamanan: CSRF, XSS, SQL injection, file upload validation
- [ ] Rate limiting pada endpoint laporan dan kuis
- [ ] Optimasi query N+1 dengan Eager Loading
- [ ] Konfigurasi cache Redis untuk data TPS (TTL 5 menit)
- [ ] Buat `docker-compose.prod.yml` untuk production
- [ ] Konfigurasi Laravel untuk production (`APP_ENV=production`, `APP_DEBUG=false`)
- [ ] Setup `php artisan schedule:run` untuk job berkala
- [ ] Dokumentasi API lengkap

---

## Timeline Visual

```
Minggu 1-2    │ Fase 0 (Docker) → Fase 1 (DB) → Fase 2 (Auth)
Minggu 3      │ Fase 3 (Peta TPS) ← CRITICAL PATH SELESAI
Minggu 4-5    │ Fase 4A (Laporan) ─┬─ paralel
              │ Fase 4B (Kuis)    ─┘
Minggu 6-7    │ Fase 5 (Petugas + OSRM)
Minggu 8      │ Fase 6 (Admin Dashboard)
Minggu 9      │ Fase 7 (Real-time Soketi)
Minggu 10     │ Fase 8 (Analytics)
Minggu 11     │ Fase 9 (Gamifikasi) + Fase 10 (Notifikasi)
Minggu 12-13  │ Fase 11 (Hardening)
```

---

## Priority Matrix

```
                HIGH IMPACT
                     │
  Fase 3 (Peta) ─────┤───── Fase 5 (OSRM Route)
                     │
  Fase 2 (Auth) ─────┤───── Fase 6 (Admin)
                     │
LOW EFFORT ──────────┼──────────── HIGH EFFORT
                     │
  Fase 4B (Kuis) ────┤───── Fase 7 (Realtime)
                     │
  Fase 10 (Notif) ───┤───── Fase 8 (Analytics)
                     │
                LOW IMPACT
```

**Rekomendasi urutan jika waktu terbatas:**
Fase 0 → 1 → 2 → 3 → 4A → 5 → 6 *(MVP production-ready)*
