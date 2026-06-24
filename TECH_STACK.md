docker compose exec app npm run dev# 🛠️ Tech Stack — SmartTrash Gov

Dokumen ini menjelaskan setiap teknologi yang digunakan, alasan pemilihannya, dan alternatif yang dipertimbangkan.

---

## 1. Backend Framework

### Laravel 12
- **Alasan:** Ekosistem PHP terlengkap di Indonesia, dokumentasi matang, komunitas lokal besar
- **Fitur yang digunakan:** Eloquent ORM, Artisan CLI, Queue, Policy & Gate, Sanctum
- **Versi minimum:** PHP 8.2+

### Inertia.js v2
- **Alasan:** Jembatan Laravel ↔ React tanpa perlu membuat REST API terpisah. Controller Laravel return `Inertia::render()`, React menerima props langsung — tidak ada fetch/axios boilerplate
- **Pola:** Server-side routing Laravel, client-side rendering React
- **Alternatif dipertimbangkan:** Livewire (kurang fleksibel untuk map interaktif), REST API terpisah (overhead lebih besar untuk tim kecil)

---

## 2. Frontend

### React 19 + TypeScript
- **Alasan:** Port langsung dari prototype Google AI Studio yang sudah ditulis React + TS
- **TypeScript:** Type safety untuk data TPS, koordinat spatial, dan lifecycle laporan
- **Build tool:** Vite (sudah digunakan di prototype)

### Tailwind CSS v4
- **Alasan:** Utility-first, sudah digunakan di prototype, konsisten dengan design system yang ada

### react-leaflet + Leaflet.js
- **Alasan:** Wrapper React untuk Leaflet, open-source, tanpa API key, performa ringan
- **Tile provider:** OpenStreetMap (gratis, tidak ada rate limit untuk penggunaan wajar)
- **Mengapa bukan Google Maps:** Berbayar, memerlukan API key, bertentangan dengan prinsip open-source proyek ini

---

## 3. Database

### PostgreSQL 16
- **Alasan:** Database relasional paling powerful untuk data terstruktur + mendukung PostGIS
- **Mengapa bukan MySQL (XAMPP default):** MySQL tidak mendukung PostGIS dengan baik

### PostGIS 3.4
- **Alasan:** Ekstensi spatial untuk PostgreSQL — memungkinkan query geografis seperti:
  - `ST_DWithin` → TPS dalam radius X meter dari titik warga
  - `ST_MakePoint` → Simpan koordinat sebagai geometry
  - `ST_Distance` → Hitung jarak antar TPS untuk route optimization
- **EPSG:** 4326 (WGS84, standar GPS/OSM)
- **Index:** GIST index pada kolom geometry untuk performa query spatial

---

## 4. Route Optimization

### OSRM (Open Source Routing Machine) — Self-hosted
- **Alasan:** Gratis, self-hosted, performa tinggi, mendukung TSP (Travelling Salesman Problem)
- **Docker image:** `osrm/osrm-backend`
- **Data OSM:** Download `.osm.pbf` Jawa Timur dari Geofabrik

### OpenRouteService (ORS) — Fallback
- **Alasan:** Jika OSRM self-hosted bermasalah, ORS tersedia sebagai API fallback dengan free tier
- **Endpoint:** `https://api.openrouteservice.org/v2/directions`

### Nearest-Neighbor Heuristic — Last Resort
- **Alasan:** Algoritma TSP sederhana yang diimplementasi pure PHP sebagai fallback terakhir jika kedua routing engine tidak tersedia

---

## 5. Real-time

### Soketi
- **Alasan:** Self-hosted WebSocket server, kompatibel dengan Laravel Broadcasting + Pusher protocol
- **Use case:** Update status TPS real-time ke Admin dashboard saat Petugas tap "Tiba di Lokasi"
- **Alternatif dipertimbangkan:** Pusher (berbayar), Laravel Reverb (lebih baru, bisa jadi alternatif)

### Redis
- **Alasan:** Queue backend untuk Laravel Jobs (pemrosesan laporan foto, notifikasi), juga digunakan Soketi
- **Docker image:** `redis:7-alpine`

---

## 6. Auth & Security

### Laravel Sanctum
- **Alasan:** Session-based auth untuk web (SPA via Inertia), built-in CSRF protection
- **Password hashing:** `argon2id` (lebih aman dari bcrypt untuk brute-force resistance)
- **Role management:** Custom middleware (`CheckRole`) + Laravel Gate/Policy

---

## 7. Infrastructure (Docker)

### Docker Compose Services

| Service | Image | Port Internal | Port Host | Keterangan |
|---|---|---|---|---|
| `app` | `php:8.2-fpm` custom | 9000 | - | Laravel PHP-FPM |
| `nginx` | `nginx:alpine` | 80 | **8080** | Web server (aman, tidak bentrok XAMPP port 80) |
| `postgres` | `postgis/postgis:16-3.4` | 5432 | **5433** | DB spatial (aman, tidak bentrok XAMPP MySQL 3306) |
| `redis` | `redis:7-alpine` | 6379 | **6380** | Queue + cache |
| `soketi` | `quay.io/soketi/soketi` | 6001 | **6001** | WebSocket |
| `osrm` | `osrm/osrm-backend` | 5000 | **5000** | Route engine |

> **Catatan XAMPP:** XAMPP menggunakan port 80 (Apache) dan 3306 (MySQL). Docker dikonfigurasi dengan port host berbeda sehingga **keduanya bisa berjalan bersamaan** di laptop.

---

## 8. Tooling Developer

| Tool | Fungsi |
|---|---|
| `php artisan` | Scaffold migrations, controllers, models |
| `npm run dev` | Vite HMR untuk React/TypeScript |
| `php artisan queue:work` | Proses background jobs |
| `php artisan tinker` | REPL untuk test query Eloquent/PostGIS |
| `psql` via Docker | Akses langsung ke PostgreSQL |

---

## Ringkasan Pilihan Open Source

```
✅ Laravel 12          → Backend (bukan Node.js/Express)
✅ PostgreSQL+PostGIS  → Database spatial (bukan MySQL)
✅ Leaflet+OSM         → Maps (bukan Google Maps API)
✅ OSRM self-hosted    → Routing (bukan Google Directions API)
✅ Soketi              → WebSocket (bukan Pusher berbayar)
✅ Docker              → Environment (bukan bergantung XAMPP)
```

Zero biaya recurring untuk infrastruktur inti. ✊
