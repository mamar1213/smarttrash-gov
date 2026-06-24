# 🗑️ SmartTrash Gov

> **Smart Urban Waste Management Platform** — Portal Manajemen Sampah Kota Surabaya  
> Kelompok 4 · Institut Teknologi Sepuluh Nopember · 2025

Platform manajemen sampah perkotaan berbasis web yang menghubungkan **Warga**, **Petugas Lapangan**, dan **Admin Dinas Lingkungan Hidup (DLH)** dalam satu ekosistem digital terintegrasi.

---

## 📋 Daftar Dokumen

| Dokumen | Deskripsi |
|---|---|
| [`docs/TECH_STACK.md`](docs/TECH_STACK.md) | Tech stack lengkap beserta justifikasi pilihan |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Arsitektur sistem, folder structure Laravel, alur data |
| [`docs/DOCKER_SETUP.md`](docs/DOCKER_SETUP.md) | Panduan lengkap setup Docker di laptop (XAMPP-safe) |
| [`docs/DATABASE.md`](docs/DATABASE.md) | Skema database PostgreSQL + PostGIS, migrations |
| [`docs/ROADMAP.md`](docs/ROADMAP.md) | Roadmap pengembangan 12 fase, estimasi waktu |
| [`docs/API_REFERENCE.md`](docs/API_REFERENCE.md) | Referensi endpoint API Laravel (Inertia + JSON) |

---

## 🚀 Quick Start (Docker)

> **Syarat:** Docker Desktop terinstall. XAMPP **tidak perlu dimatikan**.

```bash
# 1. Clone / buat project Laravel baru
composer create-project laravel/laravel smarttrash-gov
cd smarttrash-gov

# 2. Copy file Docker dari folder ini
cp -r /path/to/smarttrash-gov/.docker .
cp /path/to/smarttrash-gov/docker-compose.yml .

# 3. Copy .env
cp .env.example .env

# 4. Jalankan semua container
docker compose up -d

# 5. Install dependencies & setup
docker compose exec app composer install
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed

# 6. Install frontend dependencies
docker compose exec app npm install
docker compose exec app npm run dev
```

Buka browser: **http://localhost:8080**

---

## 👥 Role Pengguna

| Role | Akses | Fitur Utama |
|---|---|---|
| 🏠 **Warga** | `/warga/*` | Lapor sampah, kuis edukasi, peta TPS, poin reward |
| 🚛 **Petugas** | `/petugas/*` | Rute harian, update status TPS, laporan hambatan |
| 🏛️ **Admin DLH** | `/admin/*` | Analitik kota, manajemen TPS, monitoring petugas |

---

## 🗺️ Wilayah Pilot

Tahap awal difokuskan di **Kota Surabaya** dengan referensi TPS:
- TPS Bratang (Gubeng)
- TPS Menur (Sukolilo)  
- TPS Keputih (Sukolilo)

---

## 🏗️ Tech Stack Ringkas

```
Laravel 12 + Inertia.js v2 + React 19 + TypeScript
PostgreSQL 16 + PostGIS 3.4
Leaflet.js + OpenStreetMap (tanpa Google Maps)
OSRM (self-hosted) untuk optimasi rute
Docker Compose (PostgreSQL · Redis · OSRM · Nginx · App)
```

Lihat detail lengkap → [`docs/TECH_STACK.md`](docs/TECH_STACK.md)
