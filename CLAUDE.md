# SmartTrash Gov — Panduan untuk Claude

Platform manajemen sampah perkotaan Surabaya. Laravel 13 + Inertia.js v2 + React 19 + PostgreSQL/PostGIS + Docker.

## Stack & Versi

| Layer | Teknologi |
|---|---|
| Backend | Laravel 13 (PHP 8.3), inertia-laravel v3.1 |
| Frontend | React 19 + TypeScript, @inertiajs/react v2, Tailwind CSS v4 |
| Database | PostgreSQL 16 + PostGIS 3.4 (Docker), EPSG:4326 |
| Maps | react-leaflet v5, Leaflet.js v1.9, OpenStreetMap |
| Queue/Cache | Redis 7 |
| WebSocket | Soketi |
| Route Engine | OSRM (opsional), fallback ORS → Nearest-Neighbor PHP |
| Dev server | Docker Compose, Nginx port 8080, Vite dev port 5173 |

## Perintah Utama

```bash
# Jalankan semua container
docker compose up -d

# Artisan (migration, seeder, dll)
docker compose exec app php artisan <command>

# Composer
docker compose exec app composer <command>

# NPM / Vite dev server (HMR)
docker compose exec app npm run dev

# Build production
docker compose exec app npm run build

# Masuk shell container
docker compose exec app bash

# Masuk PostgreSQL langsung
docker compose exec postgres psql -U smarttrash_user -d smarttrash
```

## Struktur Folder Penting

```
app/Http/Controllers/
  Auth/          → LoginController, RegisterController
  Warga/         → DashboardController, LaporanController, KuisController
  Petugas/       → DashboardController, RuteController, StatusTpsController
  Admin/         → DashboardController, TpsController, LaporanController

app/Models/
  User.php       → role enum, last_location PostGIS, scopeByRole
  TpsStation.php → location PostGIS Point, scopeDekatDengan, scopeButuhAngkut
  WasteReport.php → location PostGIS Point, lifecycle status
  CollectionRoute.php → route_geometry LineString, tps_sequence JSONB
  UserStats.php  → gamifikasi poin & badge

app/Services/
  RouteOptimizationService.php → OSRM → ORS → NearestNeighbor
  WasteReportService.php

resources/js/
  app.tsx                    → Inertia bootstrap (ada workaround data-page)
  Pages/Auth/Login.tsx
  Pages/Warga/              → Dashboard, PetaTps, Laporan, Kuis
  Pages/Petugas/            → Dashboard, Rute
  Pages/Admin/              → Dashboard, TpsManagement, Analytics
  components/maps/          → TpsMap.tsx, RoutePolyline.tsx
  components/shared/        → Navbar.tsx, Sidebar.tsx
  types/models.ts           → TypeScript interfaces
```

## Database

- **Host dalam container:** `postgres` (service name Docker)
- **Host dari luar Docker:** `localhost:5433`
- **Database:** `smarttrash`, **User:** `smarttrash_user`, **Password:** `smarttrash_secret`
- PostGIS SUDAH aktif (ekstensi diinstall otomatis via init SQL)

### Aturan Kolom Spatial

Kolom geometry TIDAK bisa dibuat via Blueprint Laravel — selalu pakai raw SQL:
```php
DB::statement('ALTER TABLE nama_tabel ADD COLUMN location GEOMETRY(Point, 4326)');
DB::statement('CREATE INDEX idx_nama ON nama_tabel USING GIST(location)');
```

### Query Spatial

```php
// TPS dalam radius 2km
TpsStation::whereRaw(
    'ST_DWithin(location::geography, ST_MakePoint(?, ?)::geography, ?)',
    [$lng, $lat, 2000]
)->get();

// Insert dengan koordinat
DB::statement(
    "INSERT INTO tps_stations (name, location) VALUES (?, ST_SetSRID(ST_MakePoint(?, ?), 4326))",
    [$name, $lng, $lat]
);
```

## Routing Pattern (Inertia)

Controller tidak return JSON — langsung return Inertia render:

```php
return Inertia::render('Warga/PetaTps', [
    'tpsPoints' => TpsStation::aktif()->get(),
]);
```

Route groups per role (lihat `routes/web.php`):
- `/warga/*` → middleware `auth, role:warga`
- `/petugas/*` → middleware `auth, role:petugas`
- `/admin/*` → middleware `auth, role:admin`

## Inertia Workaround Penting

`inertia-laravel` v3 menyimpan page data di `<script data-page="app">` (bukan di `data-page` attribute pada div). `@inertiajs/react` v2 tidak otomatis membacanya.

**Fix ada di `resources/js/app.tsx`** — inject ke `div#app.dataset.page` sebelum `createInertiaApp` dipanggil. JANGAN dihapus.

## Status Fase (ikuti ROADMAP.md)

- ✅ **Fase 0** — Docker, environment, PostGIS
- 🔄 **Fase 1** — Migration selesai, Eloquent Models & Seeder BELUM
- ⬜ **Fase 2** — Auth multi-role (Sanctum, CheckRole middleware)
- ⬜ **Fase 3** — Peta TPS (Leaflet + PostGIS query)
- ⬜ **Fase 4A** — Portal Warga: Laporan sampah
- ⬜ **Fase 4B** — Portal Warga: Edukasi & Kuis
- ⬜ **Fase 5** — Dashboard Petugas + OSRM route optimization
- ⬜ **Fase 6** — Dashboard Admin DLH
- ⬜ **Fase 7** — Real-time Soketi
- ⬜ **Fase 8** — Analytics & Export
- ⬜ **Fase 9** — Gamifikasi poin & badge
- ⬜ **Fase 10** — Notifikasi & Jadwal
- ⬜ **Fase 11** — Hardening & Deployment

**Lanjutkan dari Fase 1 sisa:** buat Eloquent Models + Seeder, lalu Fase 2 Auth.

## Aturan Pengembangan

1. **Tidak ada REST API terpisah** — semua via Inertia::render(), bukan JSON response
2. **Geometry selalu via raw SQL** — Blueprint tidak support PostGIS types
3. **Password hashing: argon2id** — sudah dikonfigurasi di `.env` (`HASH_DRIVER=argon2id`)
4. **Role check via middleware** — bukan di controller langsung
5. **Named volumes Docker** — `app_vendor` dan `app_node_modules` bukan bind mount; setelah recreate container jalankan `chown -R www-data:www-data /var/www/vendor /var/www/node_modules` sebagai root
6. **OSRM bersifat opsional** — pakai Docker profile `osrm`, tidak aktif by default
7. **Tailwind v4** — konfigurasi via `@tailwindcss/vite` plugin, bukan `tailwind.config.js`
8. **TypeScript strict** — semua Page component harus punya typed props

## Referensi Dokumen

- `ROADMAP.md` — checklist lengkap semua fase dengan kriteria selesai
- `ARCHITECTURE.md` — diagram sistem, folder structure, alur data per role
- `DATABASE.md` — schema SQL lengkap, query PostGIS, Eloquent spatial scopes
- `TECH_STACK.md` — alasan pemilihan teknologi dan alternatif
- `API_REFERENCE.md` — referensi endpoint dan data format
